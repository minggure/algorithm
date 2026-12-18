import { CS_QUESTIONS } from './cs-bank.js';
import { quizPage } from './quiz-page.js';
import { DAY_MS } from './records.js';
import { createQuiz } from './quiz.js';

// CS 면접 문제는 2026-12-18(KST)에 시작했고 하루 한 문제예요.
// 기록은 cs_attempt 표에만 남아서 코딩테스트·정처기 출석과 전혀 섞이지 않아요.
export const CS_START = Date.UTC(2026, 11, 18) / DAY_MS;
const quiz = createQuiz({ table: 'cs_attempt', start: CS_START, pools: { cs: CS_QUESTIONS } });

export const csQuestionFor = day => quiz.questionFor(day, 'cs');
export const csStatus = quiz.status;
export const cs = quiz.handle;

export const CS_PAGE = quizPage({
  nav: 'cs',
  title: 'CS 면접',
  heading: 'CS 면접 · 하루 한 문제',
  description: '개발자 면접 CS 지식 하루 한 문제',
  api: '/api/cs',
  slots: [{ slot: 'cs', name: '🧠 오늘의 CS 질문', icon: '🧠', short: '' }],
  startNote: '12월 18일부터 시작해요.',
  doneText: '🔥 정답! 오늘 CS 출석 완료',
  solvedLegend: '정답',
});
