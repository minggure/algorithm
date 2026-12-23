import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker/index.js';
import { CS_QUESTIONS } from '../worker/cs-bank.js';
import { CS_START, csQuestionFor } from '../worker/cs.js';
import { DAY_MS } from '../worker/records.js';

// 표 이름별로 따로 저장하는 가짜 D1이에요.
function memoryDb() {
  const tables = {};
  return {
    tables,
    prepare(sql) {
      const statement = values => ({
        async run() {
          const insert = sql.match(/INSERT INTO (\w+)/);
          if (insert) {
            const [day, slot, result, answer, created_at] = values;
            (tables[insert[1]] ??= []).push({ day, slot, result, answer, created_at });
          }
        },
        async all() {
          const from = sql.match(/FROM (\w+)/);
          return { results: [...(tables[from?.[1]] ?? [])] };
        },
      });
      return { ...statement([]), bind: (...values) => statement(values) };
    },
  };
}

const atDay = day => day * DAY_MS - 9 * 3600_000 + 12 * 3600_000; // KST 정오

test('the CS bank is large, unique and every question can be graded and explained', () => {
  assert.ok(CS_QUESTIONS.length >= 200, `only ${CS_QUESTIONS.length} questions`);
  assert.equal(new Set(CS_QUESTIONS.map(q => q.id)).size, CS_QUESTIONS.length);
  for (const q of CS_QUESTIONS) {
    assert.ok(q.answers.length && q.explain && q.code && q.prompt && q.topic, q.id);
    assert.ok(q.answers.every(answer => typeof answer === 'string' && answer.trim()), q.id);
    assert.ok(['code', 'theory'].includes(q.type), q.id);
  }
  const areas = CS_QUESTIONS.slice(0, 6).map(q => q.topic.split(' · ')[0]);
  assert.equal(new Set(areas).size, areas.length, 'the first days rotate through different areas');
});

test('CS is one question a day and its attendance is separate from the cert tab', async t => {
  const env = { STUDY_DB: memoryDb() };
  const call = (path, day, body) => {
    t.mock.method(Date, 'now', () => atDay(day));
    const init = body ? { method: 'POST', body: JSON.stringify(body) } : {};
    return worker.fetch(new Request(`http://study.test${path}`, init), env);
  };
  const first = await (await call('/api/cs', CS_START)).json();
  assert.equal(first.today.length, 1);
  assert.equal(first.today[0].status, 'open');
  assert.equal('answer' in first.today[0], false);
  assert.ok(first.today[0].hint.initials, 'an open question carries a hint');

  const wrong = await (await call('/api/cs', CS_START, { answer: '전혀 아닌 답' })).json();
  assert.equal(wrong.result, 'wrong');
  const solved = await (await call('/api/cs', CS_START, { answer: csQuestionFor(CS_START).answers[0] })).json();
  assert.equal(solved.result, 'correct');
  assert.equal(solved.status, 'solved');
  assert.equal(solved.streak, 1);
  assert.match(solved.today[0].explain, /\S/);
  assert.equal('hint' in solved.today[0], false);
  assert.equal(solved.notes.length, 1, 'the wrong attempt goes to the CS note');

  const cert = await (await call('/api/cert', CS_START)).json();
  assert.equal(cert.status, 'open', 'solving CS does not touch the cert attendance');
  assert.equal(cert.streak, 0);
  assert.deepEqual(Object.keys(env.STUDY_DB.tables), ['cs_attempt']);

  const next = await (await call('/api/cs', CS_START + 2)).json();
  assert.deepEqual(next.days.map(day => day.status), ['solved', 'missed', 'open']);
  assert.equal(next.streak, 0);
});

test('the CS page is served with a nonce and linked from the header', async () => {
  const response = await worker.fetch(new Request('http://study.test/cs'));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /CS 면접 · 하루 한 문제/);
  assert.match(html, /id="cs"/);
  assert.match(html, /"api":"\/api\/cs"/);
  assert.doesNotMatch(html, /\{\{nonce\}\}/);
  assert.match(html, /<a href="\/cs" aria-current="page">CS 면접<\/a>/);
  assert.match(html, /<a href="\/cert">정처기<\/a>/);
});
