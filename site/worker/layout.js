export const SITE_STYLES = `
:root{
  --bg:#f6f5f1;--paper:#fff;--ink:#18191b;--text:#35383c;--muted:#6a6e74;--faint:#8d9096;
  --line:#e4e2dc;--line-strong:#cdcac2;--accent:#1d5bb8;--accent-hover:#164a97;--accent-ink:#fff;
  --done:#2c7a4b;--done-bg:#e2f0e6;--pass:#8f6210;--pass-bg:#f5ead3;--miss:#b23b34;--miss-bg:#f7e2df;--idle-bg:#efeee9;--red:#d64f5c;--red-deep:#8e2f45;--blue:#3d8bd9;--blue-deep:#245589;--spark:#e9a73b;
  --heat-0:#ebeae5;--heat-1:#c6e3cf;--heat-2:#8fc7a1;--heat-3:#4f9e6b;--heat-4:#2c7a4b;
  --width:1080px;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#141517;--paper:#1b1c1f;--ink:#efefec;--text:#d4d4d0;--muted:#9d9fa3;--faint:#7d8085;
  --line:#2b2d31;--line-strong:#3b3e43;--accent:#8ab4ff;--accent-hover:#b0ccff;--accent-ink:#0f1a2e;
  --done:#7fcf9c;--done-bg:#1f3428;--pass:#e5be74;--pass-bg:#3a3020;--miss:#ef9a92;--miss-bg:#3d2624;--idle-bg:#24262a;--red:#ff6e78;--red-deep:#902f49;--blue:#63b8ff;--blue-deep:#245589;--spark:#ffc978;
  --heat-0:#26282c;--heat-1:#1f4a31;--heat-2:#2b6b45;--heat-3:#3f9461;--heat-4:#7fcf9c;
}}
*,*::before,*::after{box-sizing:border-box}
html{scroll-padding-top:24px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 Pretendard,'Pretendard Variable','Apple SD Gothic Neo','Malgun Gothic',system-ui,-apple-system,sans-serif;word-break:keep-all;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--accent-hover)}
a:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:3px}
h1,h2,h3,p{margin:0}
h1,h2,h3{color:var(--ink);font-weight:700;letter-spacing:-.02em}
h2{font-size:1.25rem}h3{font-size:1rem}
.secondary{font-size:.875rem;color:var(--muted)}
[hidden]{display:none!important}
.wrap{width:min(var(--width),100% - 48px);margin-inline:auto}

/* header */
.top{border-bottom:1px solid var(--line);background:var(--paper)}
.top-inner{min-height:60px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.brand{color:var(--ink);font-weight:700;font-size:1.0625rem;text-decoration:none;white-space:nowrap}
.brand:hover{color:var(--ink)}
.nav{display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px;font-size:.9375rem}
.nav a{color:var(--muted);text-decoration:none;white-space:nowrap}
.nav a:hover{color:var(--ink)}
.nav a[aria-current=page]{color:var(--accent);font-weight:700;text-decoration:underline}
.nav .repo{padding-left:22px;border-left:1px solid var(--line)}
.main{padding:40px 0 56px}
.foot{display:flex;justify-content:space-between;gap:12px;margin-top:56px;padding-top:16px;border-top:1px solid var(--line);font-size:.875rem;color:var(--muted)}

@media (max-width:560px){
  .wrap{width:calc(100% - 32px)}
  .top-inner{flex-direction:column;align-items:flex-start;gap:4px;padding:12px 0}
  .nav{gap:4px 16px;font-size:.875rem}
  .nav .repo{padding-left:16px}
  .main{padding-top:28px}
}
`;

export function siteHeader(patchNotes = false) {
  const home = patchNotes ? '/' : '';
  const active = patchNotes ? ' aria-current="page"' : '';
  return `<header class="top"><div class="wrap top-inner">
<a class="brand" href="/">알고리즘 스터디</a>
<nav class="nav" aria-label="스터디 메뉴">
<a href="${home}#today">오늘의 문제</a>
<a href="${home}#attendance">출석</a>
<a href="${home}#archive">학습 기록</a>
<a href="/patch-notes"${active}>패치 노트</a>
<a class="repo" href="https://github.com/minggure/algorithm">GitHub</a>
</nav>
</div></header>`;
}

export const SITE_FOOTER = `<footer class="foot"><span>알고리즘 스터디 · minggure/algorithm</span><a href="https://github.com/minggure/algorithm">GitHub 저장소 보기</a></footer>`;
