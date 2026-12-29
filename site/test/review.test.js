import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../worker/index.js';
import { DAY_MS, FIRST_DAY } from '../worker/records.js';
import { BACKLOG_LIMIT, DAILY_LIMIT, REVIEW_VERSION, parseReview, performanceOf, reviewTargets, runReviews } from '../worker/review.js';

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
const GOOD = '리뷰예요:\n```json\n{"approach": 38, "efficiency": 27, "readability": 15, "language": 8, "complexity": "O(1)", "summary": "깔끔해요", "good": ["입출력이 간단해요"], "improve": ["BufferedReader를 써 보세요", "", "변수 이름", "넷째"], "style": "평소처럼 짧은 변수 이름을 써요"}\n```';

test('parseReview pulls the JSON out of chatty output and checks the score', () => {
  assert.deepEqual(parseReview(GOOD), {
    score: 88, breakdown: { approach: 38, efficiency: 27, readability: 15, language: 8 },
    complexity: 'O(1)', summary: '깔끔해요', good: ['입출력이 간단해요'], improve: ['BufferedReader를 써 보세요', '변수 이름', '넷째'],
    style: '평소처럼 짧은 변수 이름을 써요',
  });
  assert.equal(parseReview({ approach: 40, efficiency: 29.6, readability: 20, language: 10, summary: 'ok' }).score, 100, 'the total is the sum of the parts');
  assert.throws(() => parseReview('{"approach": 45, "efficiency": 30, "readability": 20, "language": 10, "summary": "x"}'), 'a part over its maximum');
  assert.throws(() => parseReview('{"score": 80, "summary": "x"}'), 'parts are required');
  assert.throws(() => parseReview('점수는 80점이에요'));
  assert.throws(() => parseReview('{"approach": 30, "efficiency": 20, "readability": 10, "language": 5, "summary": ""}'));
  assert.equal(performanceOf('### 성능 요약\n\n메모리: 14216 KB, 시간: 128 ms\n'), '메모리 14216 KB, 시간 128 ms');
  assert.equal(performanceOf(null), null);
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
  const readFile = async path => {
    read.push(path);
    if (path.endsWith('README.md')) return '메모리: 14216 KB, 시간: 128 ms';
    return `// ${path}`;
  };
  const now = noon(FIRST_DAY + 1);

  const first = await runReviews(env, snapshot, readFile, now);
  assert.equal(first.key, 'minggure/BAEKJOON/1001');
  assert.equal(first.score, 88);
  assert.equal(ai.calls.length, 1);
  assert.match(ai.calls[0].input.messages[1].content, /백준 1001번 「A-B」/);
  assert.match(ai.calls[0].input.messages[1].content, /언어: Java/);
  assert.match(ai.calls[0].input.messages[1].content, /실행 결과: 메모리 14216 KB, 시간 128 ms/);
  assert.match(ai.calls[0].input.messages[1].content, /예전에 푼 다른 문제 코드 1개[\s\S]*「A\+B」[\s\S]*A\+B\.java/, 'the older Java solution is shown for the style comment');
  assert.doesNotMatch(ai.calls[0].input.messages[1].content, /A\+B\.py/, 'other people and languages are not mixed in');

  assert.equal((await runReviews(env, snapshot, readFile, now + 1000)).key, 'minggure/BAEKJOON/1000');
  assert.equal((await runReviews(env, snapshot, readFile, now + 2000)).key, 'ehdduddl/BAEKJOON/1000');
  assert.equal(await runReviews(env, snapshot, readFile, now + 3000), null, 'everything released is reviewed');
  assert.equal(ai.calls.length, 3);
  assert.equal(ai.calls[2].input.messages[1].content.includes('예전에 푼'), false, 'no past code, no style comparison');

  const response = await worker.fetch(new Request('http://study.test/api/reviews'), env);
  const { reviews } = await response.json();
  assert.deepEqual(Object.keys(reviews).sort(), ['ehdduddl/BAEKJOON/1000', 'minggure/BAEKJOON/1000', 'minggure/BAEKJOON/1001']);
  assert.equal(reviews['minggure/BAEKJOON/1001'].score, 88);
  assert.deepEqual(reviews['minggure/BAEKJOON/1001'].improve, ['BufferedReader를 써 보세요', '변수 이름', '넷째']);
  assert.equal(reviews['minggure/BAEKJOON/1001'].style, '평소처럼 짧은 변수 이름을 써요');
  assert.deepEqual(reviews['minggure/BAEKJOON/1001'].breakdown.map(part => part.points + '/' + part.max), ['38/40', '27/30', '15/20', '8/10']);
});

test('reviews from an older rubric are redone later, and stay visible meanwhile', async () => {
  const db = sqliteD1();
  const env = { STUDY_DB: db, AI: fakeAi(GOOD) };
  const readFile = async () => 'x';
  const now = noon(FIRST_DAY + 1);
  for (let index = 0; index < 3; index++) await runReviews(env, snapshot, readFile, now + index);
  db.raw.prepare('UPDATE code_review SET version = 1, score = 50, updated_at = ?, claimed_at = ?').run(now, now);
  assert.equal(await runReviews(env, snapshot, readFile, now + 1000), null, 'just reviewed, so it waits an hour');

  const slow = { STUDY_DB: db, AI: { async run() {
    const { reviews } = await (await worker.fetch(new Request('http://study.test/api/reviews'), { STUDY_DB: db })).json();
    assert.equal(reviews['minggure/BAEKJOON/1001'].score, 50, 'the old review is still shown while it is redone');
    return { response: GOOD };
  } } };
  const redone = await runReviews(slow, snapshot, readFile, now + 2 * 3600_000);
  assert.equal(redone.key, 'minggure/BAEKJOON/1001');
  assert.equal(db.raw.prepare("SELECT version FROM code_review WHERE key = 'minggure/BAEKJOON/1001'").get().version, REVIEW_VERSION);
});

test('a failed review falls back to the second model, then retries later, and the daily limit holds', async () => {
  const db = sqliteD1();
  const readFile = async () => 'print(1)';
  const now = noon(FIRST_DAY + 2);

  const broken = fakeAi('잘 모르겠어요');
  assert.equal(await runReviews({ STUDY_DB: db, AI: broken }, snapshot, readFile, now), null);
  assert.equal(broken.calls.length, 2, 'both models were tried');
  assert.equal(db.raw.prepare("SELECT status FROM code_review WHERE key = 'minggure/BAEKJOON/1002'").get().status, 'failed');

  const fixed = fakeAi((count, model) => (model.includes('qwen') ? GOOD : 'oops'));
  const soon = await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 1000);
  assert.equal(soon.key, 'minggure/BAEKJOON/1001', 'the failed one waits an hour; the next solution goes first');
  const later = await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 2 * 3600_000);
  assert.equal(later.key, 'minggure/BAEKJOON/1002');
  assert.deepEqual({ ...db.raw.prepare("SELECT status, attempts FROM code_review WHERE key = 'minggure/BAEKJOON/1002'").get() }, { status: 'done', attempts: 0 });

  db.raw.prepare('UPDATE review_usage SET calls = ?').run(DAILY_LIMIT);
  db.raw.prepare("DELETE FROM code_review WHERE key = 'ehdduddl/BAEKJOON/1000'").run();
  assert.equal(await runReviews({ STUDY_DB: db, AI: fixed }, snapshot, readFile, Date.now() + 3 * 3600_000), null, 'daily limit reached');
});

test('old solutions stop at the backlog limit so new solutions always get reviewed the same day', async () => {
  const db = sqliteD1();
  const env = { STUDY_DB: db, AI: fakeAi(GOOD) };
  const today = FIRST_DAY + 10;
  db.raw.exec('CREATE TABLE review_usage (day INTEGER PRIMARY KEY, calls INTEGER NOT NULL)');
  db.raw.prepare('INSERT INTO review_usage VALUES (?, ?)').run(today, BACKLOG_LIMIT);
  const late = { ...snapshot, catalog: [...catalog, ...Array.from({ length: 8 }, (_, index) => ({ site: 'BAEKJOON', id: String(2000 + index), title: `문제 ${index}`, level: 'Bronze I', hint: '-' }))] };
  assert.equal(await runReviews(env, late, async () => 'x', noon(today)), null, 'old problems wait for tomorrow');
  late.solutions = { ...late.solutions, 'ehdduddl/BAEKJOON/2007': 'ehdduddl/백준/Bronze/2007. 문제 7/문제 7.py' };
  assert.equal((await runReviews(env, late, async () => 'x', noon(today) + 1000)).key, 'ehdduddl/BAEKJOON/2007', "today's solution still goes through");
});

test('without the AI binding nothing happens', async () => {
  assert.equal(await runReviews({ STUDY_DB: sqliteD1() }, snapshot, async () => ''), null);
});
