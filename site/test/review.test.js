import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../worker/index.js';
import { DAY_MS, FIRST_DAY } from '../worker/records.js';
import { DAILY_LIMIT, parseReview, reviewTargets, runReviews } from '../worker/review.js';

// D1과 같은 모양(prepare → bind → run/all/first)으로 SQLite를 감싸요.
function sqliteD1() {
  const db = new DatabaseSync(':memory:');
  const statement = (sql, values = []) => ({
    async run() { const info = db.prepare(sql).run(...values); return { meta: { changes: Number(info.changes) } }; },
    async all() { return { results: db.prepare(sql).all(...values) }; },
    async first() { return db.prepare(sql).get(...values) ?? null; },
  });
  return { raw: db, prepare: sql => ({ ...statement(sql), bind: (...values) => statement(sql, values) }) };
}

const catalog = [
  { site: 'BAEKJOON', id: '1000', title: 'A+B', level: 'Bronze V', hint: '두 수를 더해요' },
  { site: 'BAEKJOON', id: '1001', title: 'A-B', level: 'Bronze V', hint: '두 수를 빼요' },
  { site: 'BAEKJOON', id: '1002', title: '터렛', level: 'Silver III', hint: '원의 교점' },
];
const snapshot = {
  revision: 'abc',
  catalog,
  solutions: {
    'minggure/BAEKJOON/1000': 'minggure/백준/Bronze/1000. A+B/A+B.java',
    'ehdduddl/BAEKJOON/1000': 'ehdduddl/백준/Bronze/1000. A+B/A+B.py',
    'minggure/BAEKJOON/1001': 'minggure/백준/Bronze/1001. A-B/A-B.java',
    'minggure/BAEKJOON/1002': 'minggure/백준/Silver/1002. 터렛/터렛.java',
  },
};
const noon = day => day * DAY_MS + 3 * 3600_000; // KST 정오

function fakeAi(reply) {
  const calls = [];
  return {
    calls,
    async run(model, input) {
      calls.push({ model, input });
      return { response: typeof reply === 'function' ? reply(calls.length, model) : reply };
    },
  };
}
const GOOD = '리뷰예요:\n```json\n{"score": 88, "complexity": "O(1)", "summary": "깔끔해요", "good": ["입출력이 간단해요"], "improve": ["BufferedReader를 써 보세요", "", "변수 이름", "넷째"]}\n```';

test('parseReview pulls the JSON out of chatty output and checks the score', () => {
  assert.deepEqual(parseReview(GOOD), {
    score: 88, complexity: 'O(1)', summary: '깔끔해요', good: ['입출력이 간단해요'], improve: ['BufferedReader를 써 보세요', '변수 이름', '넷째'],
  });
  assert.equal(parseReview({ score: 70.4, summary: 'ok', good: 'x' }).score, 70);
  assert.throws(() => parseReview('{"score": 140, "summary": "x"}'));
  assert.throws(() => parseReview('점수는 80점이에요'));
  assert.throws(() => parseReview('{"score": 80, "summary": ""}'));
});

test('only released problems with a solution are reviewed, newest first', () => {
  const targets = reviewTargets(snapshot, FIRST_DAY + 1);
  assert.deepEqual(targets.map(item => item.key), ['minggure/BAEKJOON/1001', 'minggure/BAEKJOON/1000', 'ehdduddl/BAEKJOON/1000']);
});

test('reviews run one at a time, are stored once, and show up in /api/reviews', async () => {
  const db = sqliteD1();
  const ai = fakeAi(GOOD);
  const env = { STUDY_DB: db, AI: ai };
  const read = [];
  const readFile = async path => { read.push(path); return 'class Main {}'; };
  const now = noon(FIRST_DAY + 1);

  const first = await runReviews(env, snapshot, readFile, now);
  assert.equal(first.key, 'minggure/BAEKJOON/1001');
  assert.equal(first.score, 88);
  assert.equal(ai.calls.length, 1);
  assert.match(ai.calls[0].input.messages[1].content, /백준 1001번 「A-B」/);
  assert.match(ai.calls[0].input.messages[1].content, /언어: Java/);

  assert.equal((await runReviews(env, snapshot, readFile, now + 1000)).key, 'minggure/BAEKJOON/1000');
  assert.equal((await runReviews(env, snapshot, readFile, now + 2000)).key, 'ehdduddl/BAEKJOON/1000');
  assert.equal(await runReviews(env, snapshot, readFile, now + 3000), null, 'everything released is reviewed');
  assert.equal(ai.calls.length, 3);
  assert.deepEqual(read, ['minggure/백준/Bronze/1001. A-B/A-B.java', 'minggure/백준/Bronze/1000. A+B/A+B.java', 'ehdduddl/백준/Bronze/1000. A+B/A+B.py']);

  const response = await worker.fetch(new Request('http://study.test/api/reviews'), env);
  const { reviews } = await response.json();
  assert.deepEqual(Object.keys(reviews).sort(), ['ehdduddl/BAEKJOON/1000', 'minggure/BAEKJOON/1000', 'minggure/BAEKJOON/1001']);
  assert.equal(reviews['minggure/BAEKJOON/1001'].score, 88);
  assert.deepEqual(reviews['minggure/BAEKJOON/1001'].improve, ['BufferedReader를 써 보세요', '변수 이름', '넷째']);
});

test('a failed review falls back to the second model, then retries later, and the daily limit holds', async () => {
  const db = sqliteD1();
  const readFile = async () => 'print(1)';
  const now = noon(FIRST_DAY + 2);

  const broken = fakeAi('잘 모르겠어요');
  assert.equal(await runReviews({ STUDY_DB: db, AI: broken }, snapshot, readFile, now), null);
  assert.equal(broken.calls.length, 2, 'both models were tried');
  assert.equal(db.raw.prepare("SELECT status FROM code_review WHERE key = 'minggure/BAEKJOON/1002'").get().status, 'failed');

  const fixed = fakeAi((count, model) => (model.includes('gemma') ? GOOD : 'oops'));
  const soon = await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 1000);
  assert.equal(soon.key, 'minggure/BAEKJOON/1001', 'the failed one waits an hour; the next solution goes first');
  const later = await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 2 * 3600_000);
  assert.equal(later.key, 'minggure/BAEKJOON/1002');
  assert.equal(db.raw.prepare("SELECT attempts FROM code_review WHERE key = 'minggure/BAEKJOON/1002'").get().attempts, 2);

  db.raw.prepare('UPDATE review_usage SET calls = ?').run(DAILY_LIMIT);
  db.raw.prepare("DELETE FROM code_review WHERE key = 'ehdduddl/BAEKJOON/1000'").run();
  assert.equal(await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 3 * 3600_000), null, 'daily limit reached');
});

test('without the AI binding nothing happens', async () => {
  assert.equal(await runReviews({ STUDY_DB: sqliteD1() }, snapshot, async () => ''), null);
});
