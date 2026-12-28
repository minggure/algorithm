import { quizPage } from './quiz-page.js';

export const CERT_PAGE = quizPage({
  nav: 'cert',
  title: '정처기 실기',
  heading: '정처기 실기 · 하루 세 문제',
  description: '정보처리기사 실기·SQLD 하루 세 문제',
  api: '/api/cert',
  slots: [
    { slot: 'code', name: '💻 코드 문제', icon: '💻', short: '코드' },
    { slot: 'theory', name: '📘 이론 문제', icon: '📘', short: '이론' },
    { slot: 'sqld', name: '🗄️ SQLD 문제', icon: '🗄️', short: 'SQLD' },
  ],
  startNote: '12월 18일부터 시작해요.',
  doneText: '🔥 오늘 문제 끝! 출석 완료',
  solvedLegend: '다 맞힘',
});
