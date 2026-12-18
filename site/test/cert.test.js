import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker/index.js';
import { CERT_QUESTIONS } from '../worker/cert-bank.js';
import { CERT_START, certStatus, isCorrect, questionFor } from '../worker/cert.js';
import { DAY_MS } from '../worker/records.js';

function memoryDb() {
  const rows = [];
  return {
    rows,
    prepare(sql) {
      const statement = values => ({
        async run() {
          if (/INSERT INTO cert_attempt/.test(sql)) {
            const [day, result, answer, created_at] = values;
            rows.push({ id: rows.length + 1, day, result, answer, created_at });
          }
        },
        async all() { return { results: /FROM cert_attempt/.test(sql) ? [...rows] : [] }; },
      });
      return { ...statement([]), bind: (...values) => statement(values) };
    },
  };
}

const atDay = day => day * DAY_MS - 9 * 3600_000 + 12 * 3600_000; // KST 정오

test('the question bank has unique ids and every question has an answer and explanation', () => {
  assert.ok(CERT_QUESTIONS.length >= 60);
  assert.equal(new Set(CERT_QUESTIONS.map(q => q.id)).size, CERT_QUESTIONS.length);
  for (const q of CERT_QUESTIONS) {
    assert.ok(q.answers.length && q.explain && q.code && q.prompt && q.topic, q.id);
  }
  assert.equal(questionFor(CERT_START), CERT_QUESTIONS[0]);
  assert.equal(questionFor(CERT_START + CERT_QUESTIONS.length), CERT_QUESTIONS[0]);
});

test('grading ignores spacing, case and punctuation but not the content', () => {
  const question = { answers: ['[20, 40] [50, 60] 60'] };
  assert.ok(isCorrect(question, '[20,40] [50,60] 60'));
  assert.ok(isCorrect(question, ' [20, 40]  [50, 60]  60 '));
  assert.ok(!isCorrect(question, '[20, 40] [50, 60] 50'));
  assert.ok(isCorrect({ answers: ['내용 결합도', 'Content Coupling'] }, 'content coupling'));
  assert.ok(!isCorrect({ answers: ['Lee -10'] }, 'Lee 10'));
  assert.ok(!isCorrect({ answers: ['2'] }, '   '));
});

test('answers stay hidden until solved, wrong answers are kept, and the streak counts solved days', async t => {
  const db = memoryDb();
  const env = { STUDY_DB: db };
  const call = (day, body) => {
    t.mock.method(Date, 'now', () => atDay(day));
    const init = body ? { method: 'POST', body: JSON.stringify(body) } : {};
    return worker.fetch(new Request('http://study.test/api/cert', init), env);
  };
  const first = await (await call(CERT_START)).json();
  assert.equal(first.today.status, 'open');
  assert.equal(first.today.no, 1);
  assert.equal('answer' in first.today, false);
  assert.equal(JSON.stringify(first).includes(CERT_QUESTIONS[0].explain), false);

  const wrong = await (await call(CERT_START, { answer: '틀린 답' })).json();
  assert.equal(wrong.result, 'wrong');
  assert.deepEqual(wrong.today.wrongs, ['틀린 답']);
  assert.equal('answer' in wrong.today, false);

  const right = await (await call(CERT_START, { answer: CERT_QUESTIONS[0].answers[0] })).json();
  assert.equal(right.result, 'correct');
  assert.equal(right.today.status, 'solved');
  assert.equal(right.today.answer, CERT_QUESTIONS[0].answers[0]);
  assert.equal(right.streak, 1);
  assert.equal(right.notes.length, 1, 'a day with a wrong attempt goes to the notes');

  const again = await (await call(CERT_START, { answer: 'x' })).json();
  assert.equal(again.result, 'done');
  assert.equal(db.rows.length, 2);

  await call(CERT_START + 1, { answer: questionFor(CERT_START + 1).answers[0] });
  const third = await (await call(CERT_START + 2)).json();
  assert.equal(third.streak, 2, 'today is still open, so the streak counts up to yesterday');

  const revealed = await (await call(CERT_START + 2, { reveal: true })).json();
  assert.equal(revealed.today.status, 'revealed');
  assert.ok(revealed.today.answer);
  assert.equal(revealed.streak, 0);

  const later = await (await call(CERT_START + 4)).json();
  assert.deepEqual(later.days.map(day => day.status), ['solved', 'solved', 'revealed', 'missed', 'open']);
  assert.deepEqual(later.notes.map(note => note.no), [4, 3, 1]);
  assert.equal(later.solvedCount, 2);
});

test('the cert page is served with a nonce and linked from the header', async () => {
  const response = await worker.fetch(new Request('http://study.test/cert'));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /정처기 실기/);
  assert.doesNotMatch(html, /\{\{nonce\}\}/);
  assert.match(html, /<a href="\/cert" aria-current="page">정처기<\/a>/);
  assert.equal(html.includes(CERT_QUESTIONS[0].answers[0] + "'"), false);
});

test('certStatus before the start date reports not started', () => {
  assert.equal(certStatus(CERT_START - 1, []).started, false);
});
