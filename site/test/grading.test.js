import assert from 'node:assert/strict';
import test from 'node:test';
import { CERT_CODE, CERT_THEORY } from '../worker/cert-bank.js';
import { CS_QUESTIONS } from '../worker/cs-bank.js';
import { CS_START, csQuestionFor, csStatus } from '../worker/cs.js';
import { answerIndex, isCorrect } from '../worker/grading.js';

// 실제 사이트처럼 탭마다 따로 채점해요.
const BANKS = [[...CERT_CODE, ...CERT_THEORY], CS_QUESTIONS].map(questions => ({ questions, known: answerIndex(questions) }));
const check = (first, answer) => {
  const results = BANKS.flatMap(({ questions, known }) => questions
    .filter(q => q.type === 'theory' && q.answers[0] === first).map(q => isCorrect(q, answer, known)));
  assert.ok(results.length, `no question for ${first}`);
  assert.equal(new Set(results).size, 1, `${first} is graded differently per tab`);
  return results[0];
};

test('term questions accept the core keyword, added words and small typos', () => {
  for (const [first, answer] of [
    ['전송 계층', '전송'], ['힙', '힙(heap) 영역이요'], ['개체 무결성', '개체'], ['순환 대기', '순환'],
    ['3-way handshake', '3웨이 핸드쉐이크'], ['교착 상태', '정답은 데드락입니다'], ['옵저버', '옵저버 패턴이요'],
  ]) assert.ok(check(first, answer), `${first} <= ${answer}`);
});

test('a different concept is still wrong', () => {
  for (const [first, answer] of [
    ['내용 결합도', '내부'], ['내용 결합도', '자료'], ['내용 결합도', '결합도'], ['제어 결합도', '제어 응집도'],
    ['전송 계층', '네트워크'], ['전송 계층', '계층'], ['반정규화', '정규화'], ['Checked Exception', 'Unchecked Exception'],
    ['낙관적 락', '비관적 락'], ['대칭키', '비대칭키'], ['제2정규형', '제3정규형'], ['전송 계층', '전송 네트워크 물리'],
  ]) assert.ok(!check(first, answer), `${first} <= ${answer}`);
});

test('output questions stay exact and numbers must match', () => {
  assert.ok(!isCorrect({ type: 'code', answers: ['[20, 40] [50, 60] 60'] }, '10 20,50'));
  assert.ok(!isCorrect({ type: 'code', answers: ['A D C B'] }, 'A D C B 입니다'));
  const status = CS_QUESTIONS.find(q => q.id === 'net-301');
  assert.ok(isCorrect(status, '301 Moved Permanently'));
  assert.ok(!isCorrect(status, '302'));
  assert.ok(!isCorrect(status, '3012'));
});

test('an answer that was unfairly marked wrong is regraded, even if the answer was revealed later', () => {
  const day = CS_START + 2;
  assert.equal(csQuestionFor(day).id, 'net-osi-transport');
  const rows = ['네트워크', '전송', '표현'].map(answer => ({ day, slot: 'cs', result: 'wrong', answer }));
  const status = csStatus(day, [...rows, { day, slot: 'cs', result: 'reveal', answer: null }]);
  assert.equal(status.status, 'solved');
  assert.equal(status.streak, 1);
  assert.deepEqual(status.today[0].wrongs, ['네트워크']);
});
