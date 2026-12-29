import { SITE_FOOTER, SITE_STYLES, siteHeader } from './layout.js';
import { PATCH_DIALOG } from './patch-notes.js';

export const PAGE = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="알고리즘 스터디의 오늘 문제, 풀이, 주간·월간 출석">
<meta name="color-scheme" content="light dark">
<title>알고리즘 스터디</title>
<style nonce="{{nonce}}">
${SITE_STYLES}
/* section frame */
.section{margin-top:56px}
.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-bottom:12px;margin-bottom:20px;border-bottom:1px solid var(--line-strong)}
.section-head time,.section-head .secondary{font-variant-numeric:tabular-nums}
.panel{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:22px 24px;min-width:0}
.panel-title{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:14px}

/* patch announcement */
.patch-dialog{width:min(480px,100% - 32px);max-height:calc(100% - 32px);padding:24px;border:1px solid var(--line-strong);border-radius:12px;background:var(--paper);color:var(--text);box-shadow:0 20px 65px #0005}
.patch-dialog::backdrop{background:rgb(7 10 16 / 64%)}
.patch-dialog time{display:block;margin-bottom:5px;color:var(--muted);font-size:.875rem;font-variant-numeric:tabular-nums}
.patch-dialog h2{font-size:1.375rem}
.patch-dialog ul{margin:14px 0 22px;padding-inline-start:1.2em}
.patch-dialog li+li{margin-top:6px}
.patch-actions{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:10px 18px}
.patch-actions button{border:0;font:inherit;font-weight:600;cursor:pointer}
.patch-actions button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.patch-actions .patch-optout{margin-right:auto;padding:0;background:none;color:var(--muted);font-size:.75rem;font-weight:400;text-decoration:underline}
body:has(.patch-dialog[open]){overflow:hidden}
.settle-dialog{text-align:center}
.settle-dialog h2{margin-top:6px;font-size:1.5rem}
.settle-dialog h2 b{color:var(--miss)}
.settle-score{margin-top:8px;color:var(--muted);font-variant-numeric:tabular-nums}
.settle-account{display:grid;gap:4px;margin:20px 0 22px;padding:14px;border-radius:10px;background:var(--bg)}
.settle-account span{font-size:.8125rem;color:var(--muted)}
.settle-account strong{color:var(--ink);font-size:1.125rem;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.settle-copy{justify-self:center;margin-top:4px;padding:4px 12px;border:1px solid var(--line-strong);border-radius:6px;background:var(--paper);color:var(--ink);font:inherit;font-size:.8125rem;cursor:pointer}
.settle-dialog .patch-actions{justify-content:center}

/* today */
.today-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px;align-items:start}
.problem{padding:8px 0 4px}
.deadline{margin-bottom:6px;font-size:.875rem;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}
.deadline[data-urgent=true]{color:var(--miss)}
.problem-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:.9375rem;color:var(--muted)}
.problem-meta span+span::before{content:'·';margin-right:10px;color:var(--faint)}
.problem-meta span:empty{display:none}
.problem h1{font-size:clamp(2rem,4.6vw,2.75rem);line-height:1.2;margin:8px 0 22px}
.action{display:inline-block;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:600;padding:10px 18px;border-radius:6px}
.action:hover{background:var(--accent-hover);color:var(--accent-ink)}
.hint{margin-top:18px;max-width:560px}
.hint summary{cursor:pointer;color:var(--ink);font-weight:600;font-size:.9375rem}
.hint p{margin-top:8px;padding:12px 14px;background:var(--paper);border-left:3px solid var(--line-strong);color:var(--text)}
.course{margin-top:28px;max-width:420px}
.course-row{display:flex;justify-content:space-between;font-size:.875rem;color:var(--muted);margin-bottom:6px;font-variant-numeric:tabular-nums}
.course-row strong{color:var(--ink);font-weight:600}
progress{appearance:none;-webkit-appearance:none;display:block;width:100%;height:6px;border:0;border-radius:3px;background:var(--idle-bg);overflow:hidden}
progress::-webkit-progress-bar{background:var(--idle-bg)}
progress::-webkit-progress-value{background:var(--ink);border-radius:3px}
progress::-moz-progress-bar{background:var(--ink);border-radius:3px}

.people{display:grid}
.person{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.person:last-child{border-bottom:1px solid var(--line)}
.avatar{display:none}
.member-detail{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;line-height:1.45}
.member-detail strong{color:var(--ink);font-weight:600}
.member-detail small{color:var(--muted);font-size:.8125rem}
.status-link{font-size:.8125rem;flex-basis:100%}
.result{font-size:.8125rem;font-weight:600;white-space:nowrap;color:var(--muted)}
.result.done{color:var(--done)}
.result.done::before{content:'✓ '}
.result-side{display:grid;justify-items:end;gap:1px}
.result-side time{font-size:.75rem;color:var(--muted);font-variant-numeric:tabular-nums}
.streak{align-self:center;padding:1px 7px;border-radius:999px;background:var(--idle-bg);color:var(--ink);font-size:.75rem;font-weight:600;white-space:nowrap}
.tier{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:14px;font-size:.875rem}
.tier p{color:var(--muted)}
.tier strong{color:var(--ink);margin-right:6px}
.tier strong.silver{color:var(--accent)}
.sync{margin-top:14px;font-size:.8125rem;color:var(--faint);min-height:1.4em}
.sync[data-error=true]{color:var(--miss)}

/* attendance */
#attendance-note{margin-bottom:16px}
.records-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:20px}
.table-wrap{overflow-x:auto}
.week{border-collapse:collapse;width:100%;table-layout:fixed}
.week th,.week td{text-align:center;padding:8px 2px;vertical-align:middle}
.week thead th{font-size:.8125rem;color:var(--muted);font-weight:500;line-height:1.35;border-bottom:1px solid var(--line)}
.week thead th time{display:block;font-size:.75rem;color:var(--faint);font-variant-numeric:tabular-nums}
.week thead th[data-current]{color:var(--ink);font-weight:700}
.week thead th[data-current] time{color:var(--ink)}
.week tbody tr+tr th,.week tbody tr+tr td{border-top:1px solid var(--line)}
.week th:first-child{text-align:left;width:64px;font-size:.875rem;white-space:nowrap}
.week tbody th{color:var(--ink);font-weight:600}
.mark-cell{position:relative;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;font-size:.8125rem;font-weight:700;color:var(--faint);background:transparent;border:1.5px dashed var(--line-strong);line-height:1;vertical-align:middle;flex:none}
.mark-cell::before,.mark-cell::after{position:absolute;inset:0;margin:auto}
.mark-cell[data-state=done]{background:var(--done-bg);color:var(--done);border:0}
.mark-cell[data-state=done]::before{content:'';width:.62em;height:.34em;border-left:2px solid;border-bottom:2px solid;transform:translateY(-.08em) rotate(-45deg)}
.mark-cell[data-state=pass]{background:var(--pass-bg);color:var(--pass);border:0}
.mark-cell[data-state=missed]{background:var(--miss-bg);color:var(--miss);border:0}
.mark-cell[data-state=missed]::before,.mark-cell[data-state=missed]::after{content:'';width:.61em;height:1.5px;border-radius:99px;background:currentColor}
.mark-cell[data-state=missed]::before{transform:rotate(45deg)}
.mark-cell[data-state=missed]::after{transform:rotate(-45deg)}
.mark-cell[data-state=pending]{color:var(--muted)}
.mark-cell[data-state=pending]::before{content:'';width:.39em;height:.39em;border-radius:50%;background:currentColor}
.mark-cell[data-state=future]{border:0;color:var(--line-strong)}
.legend{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;margin:14px 0 18px;padding:10px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:.8125rem;line-height:1;color:var(--muted)}
.legend>span{display:inline-flex;align-items:center;gap:6px;height:18px}
.legend .mark-cell{width:18px;height:18px;font-size:.6875rem}
.passes{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.passes-title{font-size:.875rem;font-weight:600;color:var(--ink);margin-bottom:8px}
.pass-card{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 12px;padding:14px 16px;background:var(--bg);border-radius:8px}
.pass-name{font-size:.875rem;font-weight:600;color:var(--ink)}
.pass-count{grid-row:span 2;font-size:2rem;line-height:1;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.pass-count small{font-size:.875rem;font-weight:500;color:var(--muted);margin-left:2px}
.pass-card[data-empty] .pass-count{color:var(--faint)}
.pass-progress{display:flex;align-items:center;gap:6px;font-size:.75rem;color:var(--muted)}
.pass-dots{display:inline-flex;gap:3px}
.pass-dots i{width:8px;height:8px;border-radius:50%;background:var(--line-strong)}
.pass-dots i[data-on]{background:var(--done)}
.details{border-top:1px solid var(--line);margin-top:16px}
.details summary{cursor:pointer;color:var(--ink);font-weight:600;font-size:.9375rem;padding:12px 0 4px}
.details p,.details ul{margin:8px 0;color:var(--text);font-size:.9375rem}
.details ul{padding-left:20px}
.details li+li{margin-top:4px}
.duel{display:block;width:100%;max-width:300px;height:auto;margin:0 auto 4px;overflow:visible}
.duel .ground{stroke:var(--line-strong)}
.duel .outline{fill:var(--ink)}
.duel .skin{fill:#ffe0bd}
.duel .eye{fill:#171723}
.duel .red .tone{fill:var(--red)}.duel .red .shade{fill:var(--red-deep)}
.duel .blue .tone{fill:var(--blue)}.duel .blue .shade{fill:var(--blue-deep)}
.duel .spark{fill:var(--spark)}
.duel .vs{fill:var(--muted);font-size:14px;font-weight:800;letter-spacing:.06em}
@keyframes duel{0%,100%{transform:translate(0,0)}50%{transform:translate(4px,-5px)}}
@keyframes spark{50%{opacity:.45;transform:scale(.92)}}
.duel .red,.duel .blue{animation:duel 1.9s ease-in-out infinite}
.duel .blue{animation-delay:-.55s}
.duel .spark{transform-box:fill-box;transform-origin:center;animation:spark 1.9s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.duel .red,.duel .blue,.duel .spark{animation:none}}
.arena-lead{text-align:center;font-size:.9375rem;font-weight:600;color:var(--ink);margin-bottom:14px}
.score{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:8px;margin:4px 0 6px;text-align:center}
.score div:first-of-type strong{color:var(--red)}.score div:last-of-type strong{color:var(--blue)}
.score div{display:grid;gap:2px}
.score strong{font-size:2.75rem;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums;font-weight:700;letter-spacing:-.03em}
.score span{font-size:.875rem;color:var(--muted)}
.score>b{font-size:1.5rem;color:var(--faint);padding-bottom:22px;font-weight:400}

.month-panel{margin-top:20px}
.month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.month-weekdays{margin-bottom:6px}
.month-weekdays span{text-align:left;padding-left:8px;font-size:.8125rem;color:var(--muted)}
.month-day{min-height:62px;padding:6px 8px;border-radius:6px;background:var(--bg)}
.month-day[data-current]{outline:2px solid var(--ink);outline-offset:-2px}
.month-day time{font-size:.8125rem;color:var(--muted);font-variant-numeric:tabular-nums}
.month-day[data-current] time{color:var(--ink);font-weight:700}
.month-day .marks{display:flex;gap:4px;margin-top:4px}
.month-day .mark-cell{width:18px;height:18px;font-size:.6875rem}
.month-day .mark-cell[data-state=future]{visibility:hidden}
.month-day[data-current]{outline-width:1.5px}
button.month-day{display:block;width:100%;border:0;font:inherit;color:inherit;text-align:left;cursor:pointer}
button.month-day:hover{background:var(--line)}
button.month-day:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.month-day[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--accent)}
.week-solutions{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:12px}
.week-solutions strong{display:block;margin-bottom:4px;color:var(--ink);font-size:.875rem;font-variant-numeric:tabular-nums}
.week-solution{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-size:.875rem}
.week-solver{min-width:44px;color:var(--muted)}
.month-detail{margin-top:12px;padding:12px 14px;border-radius:6px;background:var(--bg)}
.month-detail h4{margin:0 0 8px;font-size:.9375rem}
.month-detail ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}
.month-detail li{font-size:.875rem}
.month-detail li b{margin-right:6px}
.month-detail .solved-time{margin:0 10px 0 6px;color:var(--muted);font-size:.8125rem;font-variant-numeric:tabular-nums}
.month-detail a{margin-right:10px}

/* archive */
.study-bottom{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:20px}
.archive{border-collapse:collapse;width:100%;font-size:.9375rem;margin-top:10px}
.archive th,.archive td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line)}
.archive th{font-size:.8125rem;font-weight:500;color:var(--muted);border-bottom-color:var(--line-strong)}
.archive td:first-child,.archive th:first-child{white-space:nowrap;color:var(--muted);font-variant-numeric:tabular-nums;padding-left:0}
.archive td a{overflow-wrap:anywhere}
.archive-problem{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 7px}
.archive-pager{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:14px}
.archive-pager button{min-width:34px;height:34px;padding:0 10px;border:1px solid var(--line-strong);border-radius:6px;background:transparent;color:var(--ink);font:inherit;font-size:.875rem;font-variant-numeric:tabular-nums;cursor:pointer}
.archive-pager button[aria-current=page]{background:var(--ink);border-color:var(--ink);color:var(--bg);opacity:1}
.archive-pager button:disabled:not([aria-current]){opacity:.35;cursor:default}
.archive-count{margin-left:auto;color:var(--muted);font-size:.8125rem}
.review-chip{display:inline-flex;align-items:center;gap:3px;margin-left:6px;padding:1px 8px;border:1px solid var(--line-strong);border-radius:999px;background:transparent;color:var(--ink);font:inherit;font-size:.75rem;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer}
.review-chip[data-band=high]{border-color:var(--done,#2f9e5b);color:var(--done,#2f9e5b)}
.review-chip[data-band=low]{border-color:var(--miss,#d9534f);color:var(--miss,#d9534f)}
.review-chip.pending{cursor:default;color:var(--muted);font-weight:400}
.review-score{display:flex;align-items:baseline;gap:10px;margin:10px 0 4px}
.review-score strong{font-size:2rem;font-variant-numeric:tabular-nums}
.review-score span{color:var(--muted);font-size:.875rem}
.review-summary{margin:6px 0 4px;color:var(--ink)}
.review-breakdown{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;margin:12px 0 4px!important;padding:0!important;list-style:none}
.review-breakdown li{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin:0!important;font-size:.8125rem;color:var(--muted)}
.review-breakdown progress{width:100%;height:6px;accent-color:var(--accent)}
.review-breakdown b{color:var(--ink);font-variant-numeric:tabular-nums}
#review-style{margin-top:6px}
.review-dialog h3{margin-top:14px;font-size:.9375rem}
.review-dialog ul{margin:6px 0 0}
.archive-platform{padding:0 5px;border:1px solid var(--line-strong);border-radius:4px;color:var(--muted);font-size:.8125rem;white-space:nowrap}
.levels{margin-bottom:28px}
.levels-legend{display:flex;gap:12px;font-size:.8125rem;color:var(--muted)}
.levels-legend span::before{content:'';display:inline-block;width:8px;height:8px;margin-right:5px;border-radius:50%;background:var(--red)}
.levels-legend span+span::before{background:var(--blue)}
.level-rows{display:grid;gap:10px}
.level-row{display:grid;grid-template-columns:52px 1fr 1fr;gap:14px;align-items:center;font-size:.875rem}
.level-name{color:var(--ink);font-weight:600;white-space:nowrap}
.level-cell{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}
.level-cell b{min-width:2.6em;text-align:right;color:var(--muted);font-size:.8125rem;font-weight:500;font-variant-numeric:tabular-nums}
.level-cell progress::-webkit-progress-value{background:var(--red)}
.level-cell progress::-moz-progress-bar{background:var(--red)}
.level-cell+.level-cell progress::-webkit-progress-value{background:var(--blue)}
.level-cell+.level-cell progress::-moz-progress-bar{background:var(--blue)}
.course-list{display:grid;gap:0;padding:0;margin:8px 0;list-style:none}
.course-list li{display:grid;grid-template-columns:76px 1fr;gap:12px;padding:7px 0;border-bottom:1px solid var(--line)}
.course-list li:last-child{border-bottom:0}
.course-list strong{color:var(--muted);font-weight:500;font-size:.875rem;font-variant-numeric:tabular-nums}
.profiles{display:grid;gap:14px;margin-top:10px}
.profile a{font-size:.9375rem}
.contribution-scroll{overflow-x:auto;padding:6px 0}
.contribution{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,9px);grid-auto-columns:9px;gap:3px;width:max-content}
.contribution span{border-radius:2px;background:var(--heat-0)}
.contribution span[data-level='1']{background:var(--heat-1)}
.contribution span[data-level='2']{background:var(--heat-2)}
.contribution span[data-level='3']{background:var(--heat-3)}
.contribution span[data-level='4']{background:var(--heat-4)}

@media (max-width:820px){
  .today-grid,.records-grid,.study-bottom{grid-template-columns:1fr}
  .section{margin-top:44px}
}
@media (max-width:560px){
  .panel{padding:18px 16px;border-radius:8px}
  .passes{grid-template-columns:1fr}
  .week th,.week td{padding:7px 0}
  .week th:first-child{width:52px;font-size:.8125rem}
  .week .mark-cell{width:22px;height:22px}
  .month-grid{gap:3px}
  .month-weekdays span{padding-left:4px}
  .month-day{min-height:52px;padding:4px}
  .month-day .marks{gap:2px}
  .month-day .mark-cell{width:14px;height:14px;font-size:.5625rem}
  .archive th,.archive td{padding:8px 4px}
}
</style>
</head>
<body>
${siteHeader()}
<main class="wrap main">
<section aria-labelledby="today">
<div class="section-head"><h2 id="today">오늘의 문제</h2><time id="date" class="secondary" hidden></time></div>
<div class="today-grid">
<div class="problem">
<p id="deadline" class="deadline" role="timer" hidden></p>
<p class="problem-meta"><span id="platform"></span><span id="level" class="level"></span></p>
<h1 id="problem">불러오는 중</h1>
<a id="problem-link" class="action" target="_blank" rel="noopener noreferrer" hidden></a>
<details id="hint" class="hint" hidden><summary>힌트 보기</summary><p></p></details>
<div class="course"><div class="course-row"><span>90일 과정</span><strong id="course" hidden></strong></div><progress id="course-progress" max="90" value="0" hidden></progress></div>
</div>
<aside class="panel status-panel" aria-labelledby="progress">
<div class="panel-title"><h3 id="progress">오늘 풀이 현황</h3><p id="count" class="secondary"></p></div>
<div id="people" class="people"></div>
<div id="tier" class="tier" hidden><p><strong id="tier-name"></strong>공동 스터디 티어</p><span id="tier-count" class="secondary" title="공개된 백준 실버 문제를 두 사람 모두 풀 때 집계됩니다."></span></div>
<p id="sync" class="sync" role="status">GitHub에서 최신 기록을 확인하는 중이에요.</p>
</aside>
</div>
</section>
<section class="section" aria-labelledby="attendance"><div class="section-head"><h2 id="attendance">스터디 출석</h2><span class="secondary">한국시간 기준</span></div><p id="attendance-note" class="secondary" role="status">지난 풀이 커밋을 확인하는 중이에요.</p>
<div id="attendance-data" hidden><div class="records-grid"><article class="panel"><div class="panel-title"><h3>이번 주 출석</h3><span id="week-label" class="secondary"></span></div><div class="table-wrap"><table class="week" aria-label="이번 주 멤버별 출석"><thead id="week-head"></thead><tbody id="week-body"></tbody></table></div><div id="legend" class="legend"></div><p class="passes-title">남은 패스권</p><div id="passes" class="passes"></div><details class="details"><summary>패스권 규칙</summary><p>3일 연속 출석할 때마다 1장이 쌓여요. 지난 날짜에 풀이가 없으면 1장을 자동으로 쓰고 그날을 출석으로 인정해요. 단, 연속 출석은 끊기고 다음 날 풀면 1일부터 다시 세요. 패스권은 최대 2장까지 가질 수 있고, 2장을 가진 동안 푼 날은 출석으로만 인정하고 연속 출석은 늘어나지 않아요. 패스권은 유통기한 없이 계속 보관돼요.</p></details><details class="details"><summary>이번 주 풀이 전체 보기</summary><ul id="week-solutions" class="week-solutions"></ul></details></article>
<article class="panel"><div class="panel-title"><h3>주간 아레나</h3><span class="secondary">월요일 00:00 마감</span></div><svg class="duel" viewBox="0 0 300 92" aria-hidden="true" focusable="false"><path class="ground" d="M20 84h260" stroke-width="2"/><g transform="translate(40 12) scale(1.35)"><g class="red"><path class="outline" d="M8 3h26v6h7v24h-6v11h-5v9H14v-9H8V33H3V10h5Z"/><path class="shade" d="M10 6h23v6h5v19H6V12h4Z"/><path class="tone" d="M13 7h20v7h4v12H7V15h6Z"/><path class="skin" d="M13 21h21v13H13Z"/><path class="eye" d="M28 24h3v5h-3Z"/><path class="tone" d="M12 34h21v10H12Z"/><path class="shade" d="M15 43h6v7h-6Zm11 0h6v7h-6Z"/></g></g><g transform="translate(260 12) scale(-1.35 1.35)"><g class="blue"><path class="outline" d="M8 3h26v6h7v24h-6v11h-5v9H14v-9H8V33H3V10h5Z"/><path class="shade" d="M10 6h23v6h5v19H6V12h4Z"/><path class="tone" d="M13 7h20v7h4v12H7V15h6Z"/><path class="skin" d="M13 21h21v13H13Z"/><path class="eye" d="M28 24h3v5h-3Z"/><path class="tone" d="M12 34h21v10H12Z"/><path class="shade" d="M15 43h6v7h-6Zm11 0h6v7h-6Z"/></g></g><path class="spark" d="m151 6-14 30h11l-7 22 23-31h-12l8-21Z"/><text class="vs" x="150" y="80" text-anchor="middle">VS</text></svg><div id="arena" class="score"></div><p id="arena-lead" class="arena-lead"></p><p class="secondary">오늘의 문제를 당일에 풀거나 패스를 쓰면 +1점이에요. 자정에 둘 다 없으면 −1점이에요. 주간 우승은 최종 점수로 결정하며 동점이면 공동 우승이에요.</p><details class="details"><summary>지난 우승 기록</summary><ul id="arena-history"></ul></details></article></div>
<article class="panel month-panel"><div class="panel-title"><h3>이번 달 출석 달력</h3><span id="month-label" class="secondary"></span></div><div id="month-head" class="month-grid month-weekdays" aria-hidden="true"></div><div id="month" class="month-grid" aria-label="월간 출석 기록"></div><div id="month-detail" class="month-detail" aria-live="polite" hidden></div></article></div>
</section>
<section class="section" aria-labelledby="archive"><div class="section-head"><h2 id="archive">학습 기록</h2></div><div class="study-bottom">
<article class="panel"><div class="panel-title"><h3>지난 문제</h3><span class="secondary">두 사람의 풀이 링크</span></div><p id="archive-empty" class="secondary">공개된 문제를 확인하는 중이에요.</p><div class="table-wrap"><table id="archive-table" class="archive" hidden><thead id="archive-head"></thead><tbody id="archive-body"></tbody></table></div><nav id="archive-pager" class="archive-pager" aria-label="지난 문제 페이지" hidden></nav></article>
<article class="panel"><div id="levels" class="levels" hidden><div class="panel-title"><h3>난이도별 풀이</h3><span id="levels-legend" class="levels-legend"></span></div><div id="level-rows" class="level-rows"></div></div><h3>스터디 자료</h3><details class="details" open><summary>90일 학습 순서</summary><ol class="course-list"><li><strong>1–14일</strong><span>반복문과 누적 계산</span></li><li><strong>15–28일</strong><span>조건문과 반복문</span></li><li><strong>29–44일</strong><span>문자열 추출·변환</span></li><li><strong>45–60일</strong><span>배열과 리스트</span></li><li><strong>61–75일</strong><span>정렬·집합·해시</span></li><li><strong>76–90일</strong><span>스택과 큐</span></li></ol></details><details id="contributions" class="details"><summary>두 사람의 GitHub 기여 기록</summary><div id="profiles" class="profiles"></div></details></article>
</div></section>
${SITE_FOOTER}
<noscript><p>풀이와 출석 현황을 보려면 자바스크립트를 켜주세요.</p></noscript>
</main>
${PATCH_DIALOG}
<dialog id="review-dialog" class="patch-dialog review-dialog" aria-labelledby="review-title">
  <time id="review-date"></time>
  <h2 id="review-title"></h2>
  <div class="review-score"><strong id="review-score"></strong><span id="review-complexity"></span></div>
  <p id="review-summary" class="review-summary"></p>
  <ul id="review-breakdown" class="review-breakdown"></ul>
  <div id="review-good-box"><h3>👍 잘한 점</h3><ul id="review-good"></ul></div>
  <div id="review-improve-box"><h3>🔧 개선하면 좋은 점</h3><ul id="review-improve"></ul></div>
  <div id="review-style-box"><h3>🪞 평소 스타일과 비교</h3><p id="review-style"></p></div>
  <div class="patch-actions"><form method="dialog"><button type="submit" class="action" autofocus>닫기</button></form></div>
</dialog>
<dialog id="settle-dialog" class="patch-dialog settle-dialog" aria-labelledby="settle-title">
  <time id="settle-week"></time>
  <h2 id="settle-title"></h2>
  <p id="settle-score" class="settle-score"></p>
  <div class="settle-account"><span>입금 계좌</span><strong id="settle-number">카카오뱅크 7942-39-90630</strong><button type="button" id="settle-copy" class="settle-copy">계좌번호 복사</button></div>
  <div class="patch-actions"><form method="dialog"><button type="submit" class="action" autofocus>확인</button></form></div>
</dialog>
<script nonce="{{nonce}}">
const byId = id => document.getElementById(id);
const weekday = ['월','화','수','목','금','토','일'];
const states = {done:['','출석'],pass:['P','패스 사용'],missed:['','미출석'],pending:['','오늘 대기'],future:['–','예정']};
const labels = new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeZone:'Asia/Seoul'});
const clock = new Intl.DateTimeFormat('ko-KR',{timeStyle:'medium',timeZone:'Asia/Seoul'});
const hourMinute = new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Seoul'});
const staticMembers = [{account:'minggure',name:'전민규'},{account:'ehdduddl',name:'최동영'}];
let priorDate;
let loading = false;
let refreshTimer;
let patchChecked = false;
const fingerprints = {};
let settleChecked=false;
function showSettlement(arena,members,monday){
  if(settleChecked || document.hidden) return;
  const result=arena.previous[0];
  const lastWeek=new Date(utcDate(monday).getTime()-7*86400000).toISOString().slice(0,10);
  if(!result || result.week!==lastWeek) return;
  settleChecked=true;
  const [first,second]=result.scores;
  if(first===second) return;
  const key='algorithm-study:settle-seen:'+result.week;
  const stores=['localStorage','sessionStorage'];
  for(const name of stores){ try{if(window[name].getItem(key)==='1') return;}catch{} }
  if(document.cookie.split('; ').includes('settle-seen='+result.week)) return;
  const dialog=byId('settle-dialog');
  if(typeof dialog.showModal!=='function') return;
  const loser=members[first<second?0:1].name;
  set('settle-week',shortDate(result.week)+'–'+shortDate(new Date(utcDate(result.week).getTime()+6*86400000).toISOString().slice(0,10))+' 주간 아레나 결과');
  const title=byId('settle-title');
  title.replaceChildren('지난주 패자는 ',node('b','',loser),'님입니다');
  set('settle-score',members[0].name+' '+first+' : '+second+' '+members[1].name);
  const open=()=>{
    if(document.hidden || dialog.open) return;
    for(const name of stores){ try{window[name].setItem(key,'1');}catch{} }
    document.cookie='settle-seen='+result.week+'; max-age=31536000; path=/; SameSite=Lax';
    dialog.showModal();
  };
  const patch=byId('patch-dialog');
  if(patch?.open) patch.addEventListener('close',open,{once:true}); else open();
}
byId('settle-copy')?.addEventListener('click',async event=>{
  try{await navigator.clipboard.writeText('7942-39-90630');event.target.textContent='복사했어요';}
  catch{event.target.textContent='복사하지 못했어요';}
});
function showLatestPatch(){
  if(document.hidden || patchChecked) return;
  patchChecked=true;
  const dialog=byId('patch-dialog');
  if(typeof dialog?.showModal!=='function') return;
  try{if(localStorage.getItem('algorithm-study:patch-optout')==='1') return;}catch{}
  byId('patch-optout')?.addEventListener('click',()=>{
    try{localStorage.setItem('algorithm-study:patch-optout','1');}catch{}
    dialog.close();
  });
  const key='algorithm-study:patch-seen:'+dialog.dataset.release;
  const stores=['localStorage','sessionStorage'];
  for(const name of stores){
    try{if(window[name].getItem(key)==='1') return;}catch{}
  }
  dialog.showModal();
  window.addEventListener('pagehide',()=>dialog.close(),{once:true});
  for(const name of stores){
    try{window[name].setItem(key,'1');break;}catch{}
  }
}
function node(tag,className,text){
  const item=document.createElement(tag);
  if(className) item.className=className;
  if(text!==undefined) item.textContent=text;
  return item;
}
function set(id, value){ byId(id).textContent=value; }
function link(text,url,label){
  const item=node('a','',text);
  item.href=url;
  if(label) item.setAttribute('aria-label',label);
  return item;
}
function mark(state, label){
  const item=node('span','mark-cell',states[state][0]);
  item.dataset.state=state;
  item.setAttribute('aria-label',label || states[state][1]);
  item.title=label || states[state][1];
  return item;
}
function changed(key,value){
  const serialized=JSON.stringify(value);
  if(fingerprints[key]===serialized) return false;
  fingerprints[key]=serialized;
  return true;
}
function shortDate(date){ return date.slice(5).replace('-','/'); }
function dateObject(date){ return new Date(date+'T00:00:00+09:00'); }
function utcDate(date){ return new Date(date+'T00:00:00Z'); }
// 풀이 코드 AI 리뷰: 1분마다 새로 받아오고, 점수 칩을 누르면 자세한 리뷰를 보여줘요.
let reviewData={};
let reviewsFetchedAt=0;
const reviewDetails=new Map();
async function loadReviews(){
  if(Date.now()-reviewsFetchedAt<60000) return false;
  reviewsFetchedAt=Date.now();
  try{
    const response=await fetch('/api/reviews',{cache:'no-store'});
    if(!response.ok) return false;
    const data=await response.json();
    if(JSON.stringify(data.reviews)===JSON.stringify(reviewData)) return false;
    reviewData=data.reviews||{};
    return true;
  }catch{return false;}
}
function reviewChip(key,name,title){
  const review=reviewData[key];
  if(!review) return null;
  if(review.status!=='done'){
    const waiting=node('span','review-chip pending','🤖 리뷰 중');
    waiting.title='AI가 코드를 읽고 있어요';
    return waiting;
  }
  const chip=node('button','review-chip','🤖 '+review.score+'점');
  chip.type='button';
  chip.dataset.band=review.score>=85?'high':review.score<60?'low':'mid';
  chip.dataset.review=key;
  chip.setAttribute('aria-label',name+' '+title+' AI 리뷰 '+review.score+'점 보기');
  reviewDetails.set(key,{name,title});
  return chip;
}
function openReview(key){
  const review=reviewData[key];
  const info=reviewDetails.get(key);
  if(!review||review.status!=='done'||!info) return;
  set('review-date',shortDate(review.reviewedAt.slice(0,10))+' AI 리뷰');
  set('review-title',info.name+' · '+info.title);
  set('review-score',review.score+'점');
  set('review-complexity',review.complexity?'시간복잡도 '+review.complexity:'');
  set('review-summary',review.summary);
  byId('review-good').replaceChildren(...review.good.map(item=>node('li','',item)));
  byId('review-improve').replaceChildren(...review.improve.map(item=>node('li','',item)));
  const breakdown=review.breakdown||[];
  byId('review-breakdown').replaceChildren(...breakdown.map(part=>{
    const item=node('li');
    const bar=node('progress');
    bar.max=part.max;
    bar.value=part.points;
    bar.setAttribute('aria-label',part.label+' '+part.points+' / '+part.max+'점');
    item.append(node('span','',part.label),bar,node('b','',part.points+'/'+part.max));
    return item;
  }));
  byId('review-breakdown').hidden=!breakdown.length;
  set('review-style',review.style||'');
  byId('review-style-box').hidden=!review.style;
  byId('review-good-box').hidden=!review.good.length;
  byId('review-improve-box').hidden=!review.improve.length;
  byId('review-dialog').showModal();
}
document.addEventListener('click',event=>{
  const chip=event.target.closest('button[data-review]');
  if(chip) openReview(chip.dataset.review);
});
function showProblem(status){
  const {date,day,total,problem,members,tier,attendance}=status;
  const dateElement=byId('date');
  dateElement.dateTime=date;
  dateElement.textContent=labels.format(dateObject(date));
  dateElement.hidden=false;
  if (priorDate!==date) byId('hint').open=false;
  priorDate=date;
  byId('course').hidden=false;
  set('course',day+'일차 / '+total+'일');
  const bar=byId('course-progress');
  bar.max=total;
  bar.value=day;
  bar.hidden=false;
  set('problem',problem?.title ?? total+'일 과정 완료');
  set('level',problem?.level ?? '');
  set('platform',problem ? problem.platform+' '+problem.id+'번' : '');
  const hint=byId('hint');
  const action=byId('problem-link');
  hint.hidden=!problem?.hint;
  action.hidden=!problem;
  if(problem){
    action.href=problem.url;
    action.textContent=problem.platform+'에서 풀기';
    action.setAttribute('aria-label',action.textContent+' (새 탭)');
    hint.querySelector('p').textContent=problem.hint;
  }
  const streaks=attendance?.passes.map(pass=>pass.run ?? pass.streak) ?? [];
  const solvedAt=attendance?.solvedAt ?? [];
  if(changed('people',[members,Boolean(problem),streaks,solvedAt,reviewData])){
    set('count',problem ? members.filter(member=>member.url).length+' / '+members.length+'명 완료' : '');
    byId('people').replaceChildren(...(problem ? members.map((member,index)=>{
      const card=node('article','person');
      const avatar=node('span','avatar',member.name[0]);
      avatar.setAttribute('aria-hidden','true');
      const detail=node('div','member-detail');
      detail.append(node('strong','',member.name),node('small','',member.language));
      if(streaks[index]>0){
        const streak=node('span','streak','🔥 '+streaks[index]+'일');
        streak.title=streaks[index]+'일 연속 출석';
        detail.append(streak);
      }
      if(member.url){
        const solution=link('풀이 보기',member.url,member.name+' 풀이 보기');
        const line=node('span','status-link');
        line.append(solution);
        const chip=reviewChip(member.account+'/'+problem.site+'/'+problem.id,member.name,problem.title);
        if(chip) line.append(chip);
        detail.append(line);
      }
      const side=node('div','result-side');
      side.append(node('span',member.url?'result done':'result',member.url?'풀이 완료':'미풀이'));
      if(member.url && solvedAt[index]){
        const time=node('time','',hourMinute.format(new Date(solvedAt[index]))+' 제출');
        time.dateTime=solvedAt[index];
        side.append(time);
      }
      card.append(avatar,detail,side);
      return card;
    }) : []));
  }
  if(tier){
    byId('tier').hidden=false;
    set('tier-name',tier.name);
    byId('tier-name').classList.toggle('silver',tier.shared>=tier.target);
    set('tier-count','공동 실버 풀이 '+tier.shared+' / '+tier.target);
  }
}
function showAttendance(status){
  const {attendance,date,members}=status;
  const note=byId('attendance-note');
  note.hidden=Boolean(attendance && !attendance.pending);
  if(!note.hidden) note.textContent=attendance ? '새 풀이 기록을 확인 중이에요.' : '지난 풀이 커밋을 확인 중이에요. 잠시 후 자동으로 다시 확인해요.';
  byId('attendance-data').hidden=!attendance;
  if(!attendance || !changed('attendance',[attendance,date])) return;
  const {week,month,passes,arena}=attendance;
  showSettlement(arena,members,week[0].date);
  lastMembers=members;
  set('week-label',shortDate(week[0].date)+'–'+shortDate(week.at(-1).date));
  const header=node('tr');
  const memberHeading=node('th','','멤버'); memberHeading.scope='col'; header.append(memberHeading);
  week.forEach((entry,index)=>{
    const th=node('th','',''+weekday[index]); th.scope='col';
    const day=node('time','',shortDate(entry.date)); day.dateTime=entry.date;
    if(entry.date===date) th.dataset.current='true';
    th.append(day); header.append(th);
  });
  byId('week-head').replaceChildren(header);
  byId('week-body').replaceChildren(...members.map((member,index)=>{
    const row=node('tr');
    const th=node('th','',member.name); th.scope='row'; row.append(th);
    for(const entry of week){const td=node('td');td.append(mark(entry.states[index]));row.append(td);}
    return row;
  }));
  byId('passes').replaceChildren(...passes.map((pass,index)=>{
    const item=node('div','pass-card');
    const count=node('strong','pass-count',String(pass.balance));
    count.append(node('small','','장'));
    if(!pass.balance) item.dataset.empty='true';
    const filled=pass.streak%pass.target;
    const dots=node('span','pass-dots');
    for(let i=0;i<pass.target;i++){const dot=node('i');if(i<filled) dot.dataset.on='true';dots.append(dot);}
    const progress=node('span','pass-progress');
    const full=pass.balance>=pass.max;
    if(full) item.dataset.full='true';
    progress.append(dots,full?'최대 '+pass.max+'장 · 연속 출석 멈춤':(pass.target-filled)+'일 더 출석하면 +1장');
    item.setAttribute('aria-label',members[index].name+' 패스 '+pass.balance+'장, '+pass.streak+'일 연속 출석');
    item.append(node('span','pass-name',members[index].name),count,progress);
    return item;
  }));
  const solvedDays=week.map((entry,index)=>({entry,index})).filter(({entry})=>entry.solutions.some(list=>list.length));
  byId('week-solutions').replaceChildren(...(solvedDays.length?solvedDays.map(({entry,index})=>{
    const row=node('li');
    row.append(node('strong','',shortDate(entry.date)+' ('+weekday[index]+')'));
    entry.solutions.forEach((items,player)=>{
      if(!items.length) return;
      const line=node('div','week-solution');
      line.append(node('span','week-solver',members[player].name));
      items.forEach(item=>line.append(link(item.title,item.url,members[player].name+' '+item.title+' 풀이 보기')));
      row.append(line);
    });
    return row;
  }):[node('li','','이번 주 풀이 기록이 아직 없어요.')]));
  const scores=arena.scores.map((score,index)=>{
    const person=node('div');person.append(node('strong','',String(score)),node('span','',members[index].name));return person;
  });
  byId('arena').replaceChildren(scores[0],node('b','',':'),scores[1]);
  const [left,right]=arena.scores;
  set('arena-lead',left===right?'동점':members[left>right?0:1].name+' '+Math.abs(left-right)+'점 앞서는 중');
  byId('arena-history').replaceChildren(...(arena.previous.length?arena.previous.map(entry=>{
    const [first,second]=entry.scores;
    const winner=first===second?'공동 우승':members[first>second?0:1].name+' 우승';
    return node('li','',shortDate(entry.week)+' 주간 · '+winner+' ('+first+':'+second+')');
  }):[node('li','','첫 주가 끝나면 우승 기록이 표시돼요.')]));
  set('month-label',date.slice(0,4)+'년 '+Number(date.slice(5,7))+'월');
  const firstWeekday=(utcDate(month[0].date).getUTCDay()+6)%7;
  const blank=Array.from({length:firstWeekday},()=>node('div'));
  const cells=month.map(entry=>{
    const solved=entry.solutions.some(list=>list.length);
    const cell=node(solved?'button':'div','month-day');
    if(solved){
      cell.type='button';
      cell.dataset.date=entry.date;
      cell.setAttribute('aria-pressed',String(entry.date===selectedDay));
      cell.title=entry.solutions.flatMap((list,index)=>list.map(item=>members[index].name+' · '+item.title+(item.at?' · '+hourMinute.format(new Date(item.at)):''))).join('\\n');
      cell.addEventListener('click',()=>{selectedDay=selectedDay===entry.date?null:entry.date;showMonthDetail();});
    }
    const day=node('time','',String(Number(entry.date.slice(-2))));day.dateTime=entry.date;
    if(entry.date===date) cell.dataset.current='true';
    const marks=node('div','marks');
    marks.append(...entry.states.map((state,index)=>mark(state,members[index].name+' '+states[state][1])));
    cell.append(day,marks);return cell;
  });
  byId('month').replaceChildren(...blank,...cells);
  monthDays=month;
  showMonthDetail();
}
let selectedDay=null,monthDays=[],lastMembers=[];
function showMonthDetail(){
  const detail=byId('month-detail');
  const entry=monthDays.find(item=>item.date===selectedDay);
  for(const cell of byId('month').querySelectorAll('button.month-day')) cell.setAttribute('aria-pressed',String(cell.dataset.date===selectedDay));
  if(!entry){detail.hidden=true;return;}
  const members=lastMembers;
  const list=node('ul');
  entry.solutions.forEach((items,index)=>{
    const row=node('li');
    row.append(node('b','',members[index].name));
    if(items.length) items.forEach(item=>{
      row.append(link(item.title,item.url,members[index].name+' '+item.title+' 풀이 보기'));
      if(item.at){const time=node('time','solved-time',hourMinute.format(new Date(item.at))+' 풀이');time.dateTime=item.at;row.append(time);}
    });
    else row.append(node('span','secondary',entry.states[index]==='pass'?'패스권 사용':'풀이 없음'));
    list.append(row);
  });
  detail.replaceChildren(node('h4','',Number(entry.date.slice(5,7))+'월 '+Number(entry.date.slice(8))+'일 풀이'),list);
  detail.hidden=false;
}
let rolloverAt=0;
function showDeadline(){
  const deadline=byId('deadline');
  const remaining=rolloverAt-Date.now();
  if(!rolloverAt || remaining<=0){deadline.hidden=true;return;}
  const minutes=Math.ceil(remaining/60000);
  const hours=Math.floor(minutes/60);
  deadline.textContent='마감까지 '+(hours?hours+'시간 ':'')+(minutes%60)+'분';
  deadline.dataset.urgent=String(remaining<=3*3600000);
  deadline.hidden=false;
}
function showLevels(levels,members){
  if(!levels?.length || !changed('levels',levels)) return;
  byId('levels').hidden=false;
  byId('levels-legend').replaceChildren(...members.map(member=>node('span','',member.name)));
  byId('level-rows').replaceChildren(...levels.map(level=>{
    const row=node('div','level-row');
    row.append(node('span','level-name',level.label));
    level.solved.forEach((count,index)=>{
      const cell=node('div','level-cell');
      const bar=node('progress');
      bar.max=level.total;
      bar.value=count;
      bar.setAttribute('aria-label',members[index].name+' '+level.label+' '+count+' / '+level.total+'문제');
      cell.append(bar,node('b','',count+'/'+level.total));
      row.append(cell);
    });
    return row;
  }));
}
// 지난 문제는 10개씩 페이지로 나눠 보여줘요. 자동 새로고침이 돼도 보던 페이지는 그대로예요.
const ARCHIVE_PAGE_SIZE=10;
let archiveState={archive:[],members:[],page:0};
function showArchive(archive,members){
  if(!changed('archive',[archive,reviewData])) return;
  archiveState={archive,members,page:archiveState.page};
  byId('archive-empty').hidden=archive.length>0;
  set('archive-empty','공개된 지난 문제가 아직 없어요.');
  byId('archive-table').hidden=archive.length===0;
  const header=node('tr');
  for(const name of ['날짜','문제',...members.map(member=>member.name)]){const cell=node('th','',name);cell.scope='col'; header.append(cell);}
  byId('archive-head').replaceChildren(header);
  showArchivePage(archiveState.page);
}
function showArchivePage(page){
  const {archive,members}=archiveState;
  const pages=Math.max(1,Math.ceil(archive.length/ARCHIVE_PAGE_SIZE));
  page=Math.min(Math.max(page,0),pages-1);
  archiveState.page=page;
  const shown=archive.slice(page*ARCHIVE_PAGE_SIZE,(page+1)*ARCHIVE_PAGE_SIZE);
  byId('archive-body').replaceChildren(...shown.map(problem=>{
    const row=node('tr');
    const title=node('td');
    const problemLabel=node('div','archive-problem');
    problemLabel.append(node('span','archive-platform',problem.platform),link(problem.title,problem.url,problem.platform+' '+problem.title));
    title.append(problemLabel);
    row.append(node('td','',shortDate(problem.date)),title);
    for(let index=0;index<problem.links.length;index++){
      const url=problem.links[index];const td=node('td');
      if(url){
        td.append(link('보기',url,members[index].name+' '+problem.title+' 풀이'));
        const chip=reviewChip(members[index].account+'/'+problem.site+'/'+problem.id,members[index].name,problem.title);
        if(chip) td.append(chip);
      }
      else td.textContent='–';
      row.append(td);
    }
    return row;
  }));
  const pager=byId('archive-pager');
  pager.hidden=pages<2;
  if(pages<2){pager.replaceChildren();return;}
  const button=(label,target,aria,current)=>{
    const item=node('button','',label);
    item.type='button';
    item.dataset.page=String(target);
    if(aria) item.setAttribute('aria-label',aria);
    if(current) item.setAttribute('aria-current','page');
    item.disabled=target<0||target>=pages||current;
    return item;
  };
  // 페이지가 많아도 버튼은 현재 페이지 주변 5개만 보여줘요.
  const first=Math.max(0,Math.min(page-2,pages-5));
  const numbers=[];
  for(let index=first;index<Math.min(pages,first+5);index++) numbers.push(button(String(index+1),index,(index+1)+'페이지',index===page));
  pager.replaceChildren(button('‹',page-1,'이전 페이지'),...numbers,button('›',page+1,'다음 페이지'),node('span','archive-count',archive.length+'문제'));
}
async function refresh(){
  if(loading || document.hidden) return;
  clearTimeout(refreshTimer);
  loading=true;
  const started=performance.now();
  let delay=8000;
  try{
    const response=await fetch('/api/status',{cache:'no-store'});
    if(!response.ok) throw new Error('sync');
    const status=await response.json();
    await loadReviews();
    showProblem(status);
    showAttendance(status);
    showArchive(status.archive || [],status.members);
    showLevels(status.levels,status.members);
    rolloverAt=status.problem ? Date.now()+status.nextRolloverMs-(performance.now()-started) : 0;
    showDeadline();
    byId('sync').dataset.error='false';
    const checked='최근 GitHub 확인 · '+clock.format(new Date(status.syncedAt));
    set('sync',status.stale ? '저장된 기록을 표시 중이에요. '+checked : checked);
    const untilMidnight=status.nextRolloverMs-(performance.now()-started);
    delay=Math.min(delay,Math.max(100,untilMidnight));
  }catch{
    if(!priorDate) set('problem','문제를 불러오지 못했어요');
    set('sync','GitHub 기록을 확인하지 못했어요. 잠시 후 다시 확인해요.');
    byId('sync').dataset.error='true';
  }finally{
    loading=false;
    refreshTimer=setTimeout(refresh,delay);
  }
}
let profileState='idle';
async function showContributions(){
  if(!byId('contributions').open || profileState!=='idle') return;
  profileState='loading';
  const nodes=staticMembers.map(member=>{const part=node('div','profile');part.append(link(member.name+' GitHub 프로필','https://github.com/'+member.account+'#contribution-graph'));return part;});
  byId('profiles').replaceChildren(...nodes);
  const success=await Promise.all(staticMembers.map(async (member,index)=>{
    const part=nodes[index];
    try{
      const response=await fetch('/api/contributions?member='+encodeURIComponent(member.account));
      if(!response.ok) throw new Error('profile');
      const days=await response.json();
      const scroll=node('div','contribution-scroll');
      const grid=node('div','contribution');
      grid.setAttribute('role','img');
      grid.setAttribute('aria-label',member.name+' GitHub 기여 기록 · 활동한 날짜 '+days.filter(([,level])=>level>0).length+'일');
      const blank=utcDate(days[0][0]).getUTCDay();
      for(let i=0;i<blank;i++) grid.append(node('i'));
      for(const [date,level] of days){const dot=node('span');dot.dataset.level=String(level);dot.title=date+' · 기여 단계 '+level;grid.append(dot);}
      scroll.append(grid);part.append(scroll);return true;
    }catch{part.append(node('p','secondary','그래프를 불러오지 못했어요. 위 링크에서 확인할 수 있어요.'));return false;}
  }));
  profileState=success.every(Boolean)?'ready':'idle';
}
byId('legend').replaceChildren(...['done','pass','missed','pending'].map(state=>{const item=node('span');item.append(mark(state),states[state][1]);return item;}));
byId('month-head').replaceChildren(...weekday.map(day=>node('span','',day)));
byId('archive-pager').addEventListener('click',event=>{
  const target=event.target.closest('button[data-page]');
  if(target&&!target.disabled) showArchivePage(Number(target.dataset.page));
});
byId('contributions').addEventListener('toggle',showContributions);
document.addEventListener('visibilitychange',refresh);
setInterval(showDeadline,30000);
document.addEventListener('visibilitychange',showLatestPatch);
showLatestPatch();
refresh();
</script>
</body>
</html>`;
