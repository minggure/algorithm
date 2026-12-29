import { SITE_FOOTER, SITE_STYLES, siteHeader } from './layout.js';

// Add new releases at the top with a unique ID, even for multiple patches on the same date.
const releases = [
  {
    id: '2026-12-29.2',
    date: '2026-12-29',
    title: 'AI 리뷰 채점 기준 강화 · 스타일 비교',
    changes: [
      '점수를 풀이 방식 40 · 효율 30 · 가독성 20 · 언어 활용 10점으로 나눠 기준표대로 매기고, 리뷰 창에서 항목별 점수를 볼 수 있어요.',
      '더 똑똑한 추론 모델로 바꾸고, 백준 실행 시간·메모리도 같이 보고 채점해요. 예전 리뷰는 차례로 새 기준으로 다시 채점돼요.',
      '같은 사람이 예전에 푼 코드와 비교해서 "평소 스타일과 비교" 코멘트를 한 줄 남겨요.',
    ],
  },
  {
    id: '2026-12-29.1',
    date: '2026-12-29',
    title: '풀이 코드 AI 리뷰',
    changes: [
      '풀이를 커밋하면 AI가 코드를 읽고 100점 만점 점수와 피드백(잘한 점, 개선점, 시간복잡도)을 남겨요.',
      '오늘 풀이 현황과 지난 문제 표의 🤖 점수를 누르면 자세한 리뷰를 볼 수 있어요. 리뷰는 보통 몇 분 안에 붙어요.',
      'Cloudflare 무료 AI라 하루 리뷰 수에 제한이 있어요. 예전 풀이는 며칠에 걸쳐 차례로 리뷰돼요.',
    ],
  },
  {
    id: '2026-12-28.2',
    date: '2026-12-28',
    title: '정처기 탭에 SQLD 문제 추가',
    changes: [
      '정처기 탭에 하루 한 문제씩 SQLD 문제가 같이 나와요. 데이터 모델링 개념 157개, SQL 결과·빈칸 123개, 총 280개예요.',
      '오늘(12/28)부터 코드·이론·SQLD 세 문제를 다 풀거나 정답을 확인해야 출석이에요. 어제까지 기록은 두 문제 기준 그대로예요.',
    ],
  },
  {
    id: '2026-12-28.1',
    date: '2026-12-28',
    title: '지난 문제 페이지 나누기',
    changes: [
      '학습 기록의 지난 문제를 한 페이지에 10개씩 보여주고, 아래 번호 버튼으로 넘겨 볼 수 있어요.',
    ],
  },
  {
    id: '2026-12-23.2',
    date: '2026-12-23',
    title: '정답을 봐도 출석 인정',
    changes: [
      '정처기 · CS 탭에서 정답 보기를 눌러도 그날 출석과 🔥 연속 기록이 인정돼요. 지난 기록에도 똑같이 적용했어요.',
      '정답을 본 날은 잔디에 노란색으로 표시되고, 그 문제는 오답 노트에 저장돼요.',
    ],
  },
  {
    id: '2026-12-23.1',
    date: '2026-12-23',
    title: '정처기 · CS 힌트 팝업',
    changes: [
      '문제마다 💡 힌트 버튼이 생겼어요. 1단계로 답의 모양(몇 단어, 몇 글자)을 보여줘요.',
      '그래도 모르겠으면 초성 보기를 눌러요. 한글은 초성, 영어·숫자는 첫 글자만 보여줘요. 예: 전송 계층 → ㅈㅅ ㄱㅊ',
      '힌트를 봐도 출석과 🔥 연속 기록은 그대로 인정돼요.',
    ],
  },
  {
    id: '2026-12-22.1',
    date: '2026-12-22',
    title: '출석 달력에 푼 시간 표시',
    changes: [
      '이번 달 출석 달력에서 날짜를 누르면 풀이 옆에 몇 시에 풀었는지(첫 커밋 시각, 한국시간) 나와요.',
      '날짜 칸에 마우스를 올려도 풀이 제목과 시간이 같이 보여요.',
    ],
  },
  {
    id: '2026-12-21.1',
    date: '2026-12-21',
    title: '정처기 · CS 채점이 너그러워졌어요',
    changes: [
      '용어 문제는 핵심 키워드만 맞으면 정답이에요. "전송 계층"을 "전송"이라고 써도 맞아요.',
      '"힙(heap)이요"처럼 말을 덧붙이거나, 긴 용어에서 글자 하나를 살짝 틀려도 정답으로 봐요.',
      '전에 억울하게 틀린 답도 새 기준으로 다시 채점해서 출석과 연속 기록에 반영했어요.',
      '코드 실행 결과와 숫자 문제는 그대로 정확히 맞혀야 해요.',
    ],
  },
  {
    id: '2026-12-18.3',
    date: '2026-12-18',
    title: 'CS 면접 하루 한 문제',
    changes: [
      '메뉴에 CS 면접 탭이 생겼어요. Java·Spring·네트워크·웹·OS·DB·자료구조 면접 질문이 하루에 한 문제씩 나와요.',
      '정답을 맞히거나 정답 보기를 누르면 해설과 함께 면접에서 그대로 말할 수 있는 모범 답변이 나와요.',
      'CS 출석과 🔥 연속 기록은 코딩테스트·정처기 기록과 완전히 따로 계산돼요.',
    ],
  },
  {
    id: '2026-12-18.2',
    date: '2026-12-18',
    title: '정처기 하루 두 문제 · 문제 293개',
    changes: [
      '정처기 탭에서 이제 하루에 코드 문제 1개와 이론 문제 1개가 나와요. 두 문제를 모두 맞혀야 그날 출석이 찍혀요.',
      '문제 은행을 코드 171문제(C·Java·Python·SQL), 이론 122문제로 늘렸어요. 3월 시험까지 매일 새 문제가 나와요.',
      '코드·SQL 문제의 정답은 모두 실제로 실행해서 확인했어요.',
    ],
  },
  {
    id: '2026-12-18.1',
    date: '2026-12-18',
    title: '정처기 실기 하루 한 문제',
    changes: [
      '상단 메뉴에 「정처기」 탭이 생겼어요. 정보처리기사 실기 대비 문제가 하루에 한 문제씩 나와요.',
      'C·Java·Python 코드 결과, SQL, 이론 단답형을 섞어서 내요. 답을 입력하면 바로 채점하고, 공백·대소문자 차이는 정답으로 인정해요.',
      '정답이면 그날 출석이 찍히고 🔥 연속 기록이 올라가요. 정답 보기를 누르면 그날은 실패로 기록돼요.',
      '틀렸거나 못 푼 문제는 정답과 해설과 함께 오답 노트에 모여요.',
    ],
  },
  {
    id: '2026-12-16.1',
    date: '2026-12-16',
    title: '🔥 연속 출석 표시 유지',
    changes: [
      '이름 옆 🔥 연속 출석은 주마다 초기화되지 않고 계속 이어져요.',
      '패스권을 쓴 날도 🔥 연속 출석은 끊기지 않아요. 패스권 없이 못 푼 날에만 0일로 돌아가요.',
      '패스권 적립(3일 연속)은 기존 규칙 그대로예요. 🔥 표시는 보여주기용이에요.',
    ],
  },
  {
    id: '2026-12-14.1',
    date: '2026-12-14',
    title: '주간 아레나 결과 알림',
    changes: [
      '주간 아레나가 마감되는 한국시간 월요일 00:00(일요일 자정)이 지나면, 사이트에 들어올 때 지난주 패자와 입금 계좌를 알려주는 창이 한 번 떠요.',
      '동점이면 패자가 없어서 창이 뜨지 않아요.',
    ],
  },
  {
    id: '2026-12-09.2',
    date: '2026-12-09',
    title: '패스권 유통기한 없음',
    changes: [
      '월요일 00:00에 남은 패스권을 초기화하던 규칙을 없앴어요. 이제 패스권은 쓰기 전까지 계속 보관돼요.',
      '최대 2장 규칙은 그대로예요.',
    ],
  },
  {
    id: '2026-12-09.1',
    date: '2026-12-09',
    title: '패스권 최대 2장',
    changes: [
      '패스권은 최대 2장까지 가질 수 있어요.',
      '2장을 가진 동안 문제를 풀면 출석으로는 인정하지만 연속 출석은 늘어나지 않아요. 패스권을 써서 2장 미만이 되면 다시 쌓여요.',
    ],
  },
  {
    id: '2026-12-08.3',
    date: '2026-12-08',
    title: '패스권 규칙 안내',
    changes: [
      '패스권을 쓴 날은 출석으로 인정하지만 연속 출석은 인정하지 않아요. 다음 날 풀면 연속 출석을 1일부터 다시 세요.',
      '최동영님에게 패스권 1장을 추가로 지급했어요.',
    ],
  },
  {
    id: '2026-12-08.2',
    date: '2026-12-08',
    title: '스터디 포기하기 버튼',
    changes: [
      '상단 메뉴 오른쪽 끝에 빨간 "스터디 포기하기" 버튼이 생겼어요. 누르기 전에 포기비용을 꼭 확인하세요.',
    ],
  },
  {
    id: '2026-12-08.1',
    date: '2026-12-08',
    title: '달력에서 그날 푼 문제 보기',
    changes: [
      '이번 달 출석 달력에서 풀이가 있는 날짜를 누르면 그날 두 사람이 푼 문제와 풀이 링크가 아래에 펼쳐져요.',
      '날짜에 마우스를 올리면 그날 푼 문제 이름을 바로 볼 수 있어요.',
    ],
  },
  {
    id: '2026-12-07.4',
    date: '2026-12-07',
    title: '마감 시간과 난이도별 풀이',
    changes: [
      '오늘의 문제 위에 한국시간 자정 마감까지 남은 시간을 보여줘요. 3시간 이내로 남으면 빨간색으로 바뀌어요.',
      '학습 기록에서 공개된 문제를 난이도별로 묶어 두 사람이 몇 문제씩 풀었는지 보여줘요.',
      '오늘 풀이 현황에 연속 출석 일수와 오늘 제출 시각을 표시해요.',
    ],
  },
  {
    id: '2026-12-07.3',
    date: '2026-12-07',
    title: '패스권 주간 초기화',
    changes: [
      '주간 아레나가 마감되는 한국시간 월요일 00:00에 남은 패스권이 초기화돼요.',
      '직전 주에 사용한 패스권은 그 주 아레나 점수에 반영돼요.',
    ],
  },
  {
    id: '2026-12-07.2',
    date: '2026-12-07',
    title: '새 패치 안내',
    changes: [
      '홈에서 새 패치 내용을 처음 방문할 때 한 번 보여줘요.',
      '상단 패치 노트 탭에서 지난 변경 내역도 볼 수 있어요.',
    ],
  },
  {
    id: '2026-12-06.1',
    date: '2026-12-06',
    title: '주간 아레나 점수 규칙 변경',
    changes: [
      '패스권을 쓴 날도 오늘의 문제를 푼 날과 똑같이 +1점을 받아요.',
      '패스 점수를 포함한 최종 점수로 우승을 정해요. 동점이면 공동 우승이에요.',
    ],
  },
  {
    id: '2026-12-04.1',
    date: '2026-12-04',
    title: '스터디 대시보드 개편',
    changes: [
      '한국시간 자정에 오늘의 문제가 바뀌고, Worker가 GitHub에서 풀이 기록을 직접 가져와요.',
      '주간·월간 출석, 패스권, 아레나를 사이트에서 확인할 수 있어요.',
      '화면 가독성을 높이고 시스템 설정에 맞춰 다크 모드를 표시해요.',
      '출석 아이콘을 원 가운데에 맞춰 출석, 패스 사용, 미출석, 오늘 대기를 구분하기 쉽게 했어요.',
      '지난 문제에 백준·프로그래머스 구분을 추가했어요.',
      '오늘의 문제를 풀러 가는 버튼이 새 탭에서 열려요.',
    ],
  },
];

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeHtml = value => value.replace(/[&<>"]/g, character => htmlEntities[character]);
const releaseDate = date => `<time datetime="${escapeHtml(date)}">${escapeHtml(date.replaceAll('-', '.'))}</time>`;
const changeList = changes => `<ul>${changes.map(change => `<li>${escapeHtml(change)}</li>`).join('')}</ul>`;

const latest = releases[0];
export const PATCH_DIALOG = `<dialog id="patch-dialog" class="patch-dialog" aria-labelledby="patch-dialog-title" data-release="${escapeHtml(latest.id)}">
  ${releaseDate(latest.date)}
  <h2 id="patch-dialog-title">${escapeHtml(latest.title)}</h2>
  ${changeList(latest.changes)}
  <div class="patch-actions">
    <a href="/patch-notes">전체 패치 노트</a>
    <button type="button" id="patch-optout" class="patch-optout">다시 보지 않기</button>
    <form method="dialog"><button type="submit" class="action" autofocus>확인</button></form>
  </div>
</dialog>`;

export const PATCH_NOTES_PAGE = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="알고리즘 스터디 사이트의 업데이트 기록">
<meta name="color-scheme" content="light dark">
<title>패치 노트 · 알고리즘 스터디</title>
<style nonce="{{nonce}}">
${SITE_STYLES}
.patch-title{font-size:clamp(2rem,5vw,2.75rem);line-height:1.2;margin-bottom:26px}
.patch-list{max-width:850px;border-top:1px solid var(--line-strong)}
.patch{display:grid;grid-template-columns:8rem minmax(0,1fr);gap:10px 22px;padding:24px 0;border-bottom:1px solid var(--line)}
.patch time{color:var(--muted);font-size:.9375rem;font-variant-numeric:tabular-nums}
.patch h2{font-size:1.125rem;line-height:1.45}
.patch ul{margin:10px 0 0;padding-inline-start:1.2em}
.patch li+li{margin-top:6px}
@media (max-width:560px){
  .patch{grid-template-columns:1fr;gap:6px;padding:18px 0}
  .patch-title{margin-bottom:20px}
}
</style>
</head>
<body>
${siteHeader('patch-notes')}
<main class="wrap main">
<h1 class="patch-title" id="patch-title">패치 노트</h1>
<section class="patch-list" aria-labelledby="patch-title">
${releases.map(({ date, title, changes }) => `<article class="patch">
  ${releaseDate(date)}
  <div><h2>${escapeHtml(title)}</h2>${changeList(changes)}</div>
</article>`).join('\n')}
</section>
${SITE_FOOTER}
</main>
</body>
</html>`;
