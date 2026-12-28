import { CERT_CODE, CERT_THEORY } from './cert-bank.js';
import { DAY_MS } from './records.js';
import { createQuiz } from './quiz.js';
import { SQLD_QUESTIONS } from './sqld-bank.js';

export { isCorrect, normalizeAnswer } from './grading.js';

// 정처기 실기는 2026-12-18(KST)에 시작했고, 하루에 코드 1문제와 이론 1문제가 나와요.
// SQLD 문제는 2026-12-28부터 세 번째 문제로 같이 나와요. 그 전 날짜는 두 문제 기준 그대로예요.
export const CERT_START = Date.UTC(2026, 11, 18) / DAY_MS;
export const SQLD_START = Date.UTC(2026, 11, 28) / DAY_MS;
const quiz = createQuiz({
  table: 'cert_attempt',
  start: CERT_START,
  pools: { code: CERT_CODE, theory: CERT_THEORY, sqld: SQLD_QUESTIONS },
  slotStarts: { sqld: SQLD_START },
});

export const SLOTS = quiz.slots;
export const questionFor = quiz.questionFor;
export const certStatus = quiz.status;
export const cert = quiz.handle;
