import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker/index.js';
import { CERT_CODE, CERT_THEORY } from '../worker/cert-bank.js';
import { CERT_START, SQLD_START, certStatus, isCorrect, questionFor } from '../worker/cert.js';
import { SQLD_QUESTIONS } from '../worker/sqld-bank.js';
import { DAY_MS } from '../worker/records.js';

function memoryDb() {
  const rows = [];
  return {
    rows,
    prepare(sql) {
      const statement = values => ({
        async run() {
          if (/INSERT INTO cert_attempt/.test(sql)) {
            const [day, slot, result, answer, created_at] = values;
            rows.push({ id: rows.length + 1, day, slot, result, answer, created_at });
          }
        },
        async all() { return { results: /FROM cert_attempt/.test(sql) ? [...rows] : [] }; },
      });
      return { ...statement([]), bind: (...values) => statement(values) };
    },
  };
}

const atDay = day => day * DAY_MS - 9 * 3600_000 + 12 * 3600_000; // KST 정오

const ALL = [...CERT_CODE, ...CERT_THEORY];

test('the question bank has unique ids and every question has an answer and explanation', () => {
  assert.ok(CERT_CODE.length >= 30 && CERT_THEORY.length >= 30);
  assert.equal(new Set(ALL.map(q => q.id)).size, ALL.length);
  for (const q of ALL) assert.ok(q.answers.length && q.explain && q.code && q.prompt && q.topic, q.id);
  assert.ok(CERT_CODE.every(q => q.type === 'code' || q.type === 'sql'));
  assert.ok(CERT_THEORY.every(q => q.type === 'theory'));
  assert.equal(questionFor(CERT_START, 'code').id, 'c-pointer-step');
  assert.equal(questionFor(CERT_START + CERT_CODE.length, 'code'), CERT_CODE[0]);
  assert.equal(questionFor(CERT_START + CERT_THEORY.length, 'theory'), CERT_THEORY[0]);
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

test('a day counts only when both questions are solved, answers stay hidden until then', async t => {
  const db = memoryDb();
  const env = { STUDY_DB: db };
  const call = (day, body) => {
    t.mock.method(Date, 'now', () => atDay(day));
    const init = body ? { method: 'POST', body: JSON.stringify(body) } : {};
    return worker.fetch(new Request('http://study.test/api/cert', init), env);
  };
  const solve = (day, slot) => call(day, { slot, answer: questionFor(day, slot).answers[0] });
  const first = await (await call(CERT_START)).json();
  assert.deepEqual(first.today.map(q => [q.slot, q.status, 'answer' in q]), [['code', 'open', false], ['theory', 'open', false]]);
  assert.equal(JSON.stringify(first).includes(questionFor(CERT_START, 'code').explain), false);
  assert.equal(JSON.stringify(first).includes(questionFor(CERT_START, 'theory').explain), false);

  assert.equal((await call(CERT_START, { answer: '1' })).status, 400, 'slot is required');
  const wrong = await (await call(CERT_START, { slot: 'code', answer: '틀린 답' })).json();
  assert.equal(wrong.result, 'wrong');
  assert.deepEqual(wrong.today[0].wrongs, ['틀린 답']);

  const half = await (await solve(CERT_START, 'code')).json();
  assert.equal(half.result, 'correct');
  assert.equal(half.today[0].status, 'solved');
  assert.ok(half.today[0].answer);
  assert.equal('answer' in half.today[1], false, 'the other question stays hidden');
  assert.equal(half.status, 'open');
  assert.equal(half.streak, 0);

  const full = await (await solve(CERT_START, 'theory')).json();
  assert.equal(full.status, 'solved');
  assert.equal(full.streak, 1);
  assert.equal(full.notes.length, 1, 'only the code question had a wrong attempt');

  const again = await (await call(CERT_START, { slot: 'code', answer: 'x' })).json();
  assert.equal(again.result, 'done');

  await solve(CERT_START + 1, 'code');
  await solve(CERT_START + 1, 'theory');
  await solve(CERT_START + 2, 'code');
  const third = await (await call(CERT_START + 2)).json();
  assert.equal(third.streak, 2, 'today is half done, so the streak counts up to yesterday');

  const revealed = await (await call(CERT_START + 2, { slot: 'theory', reveal: true })).json();
  assert.equal(revealed.status, 'revealed');
  assert.ok(revealed.today[1].answer);
  assert.equal(revealed.streak, 3, 'seeing the answer still counts as attendance');

  await solve(CERT_START + 3, 'code');
  const later = await (await call(CERT_START + 4)).json();
  assert.deepEqual(later.days.map(day => day.status), ['solved', 'solved', 'revealed', 'missed', 'open']);
  assert.deepEqual(later.notes.map(note => note.no + note.slot), ['4theory', '3theory', '1code']);
  assert.equal(later.solvedCount, 3, 'the revealed day counts as attendance');

  const halfRevealed = await (await call(CERT_START + 4, { slot: 'code', reveal: true })).json();
  assert.equal(halfRevealed.status, 'open', 'the other question still has to be finished');
  assert.equal(halfRevealed.streak, 0);
});

test('SQLD joins as a third question from its start day without touching earlier days', async t => {
  assert.ok(SQLD_QUESTIONS.length >= 150);
  assert.equal(new Set([...ALL, ...SQLD_QUESTIONS].map(q => q.id)).size, ALL.length + SQLD_QUESTIONS.length);
  for (const q of SQLD_QUESTIONS) assert.ok(q.answers.length && q.explain && q.code && q.prompt && q.topic, q.id);
  assert.equal(questionFor(SQLD_START, 'sqld'), SQLD_QUESTIONS[0]);
  const areas = SQLD_QUESTIONS.map(q => q.topic.split(' · ')[0]);
  assert.ok(areas.every((area, index) => index === 0 || area !== areas[index - 1]), 'the same area never comes twice in a row');

  const db = memoryDb();
  const env = { STUDY_DB: db };
  const call = (day, body) => {
    t.mock.method(Date, 'now', () => atDay(day));
    const init = body ? { method: 'POST', body: JSON.stringify(body) } : {};
    return worker.fetch(new Request('http://study.test/api/cert', init), env);
  };
  const solve = (day, slot) => call(day, { slot, answer: questionFor(day, slot).answers[0] });
  const day = SQLD_START - 1;
  await solve(day, 'code');
  await solve(day, 'theory');
  assert.equal((await call(day, { slot: 'sqld', answer: 'x' })).status, 409, 'no SQLD question before its start day');

  const opening = await (await call(SQLD_START)).json();
  assert.deepEqual(opening.today.map(q => q.slot), ['code', 'theory', 'sqld']);
  assert.equal(opening.total.sqld, SQLD_QUESTIONS.length);
  assert.equal(opening.days.at(-2).status, 'solved', 'the day before stays a two-question day');
  assert.equal(opening.streak, 1);

  await solve(SQLD_START, 'code');
  const two = await (await solve(SQLD_START, 'theory')).json();
  assert.equal(two.status, 'open', 'the SQLD question is needed too');
  const three = await (await solve(SQLD_START, 'sqld')).json();
  assert.equal(three.status, 'solved');
  assert.equal(three.streak, 2);
});

test('the cert page is served with a nonce and linked from the header', async () => {
  const response = await worker.fetch(new Request('http://study.test/cert'));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /정처기 실기/);
  assert.match(html, /id="code"/);
  assert.match(html, /id="theory"/);
  assert.match(html, /id="sqld"/);
  assert.doesNotMatch(html, /\{\{nonce\}\}/);
  assert.match(html, /<a href="\/cert" aria-current="page">정처기<\/a>/);
});

test('certStatus before the start date reports not started', () => {
  assert.equal(certStatus(CERT_START - 1, []).started, false);
});
