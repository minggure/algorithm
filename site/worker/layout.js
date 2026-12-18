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
.nav .quit{padding:4px 12px;border:0;border-radius:6px;background:#d93636;color:#fff;font:inherit;font-size:.875rem;font-weight:700;cursor:pointer;white-space:nowrap}
.nav .quit:hover{background:#b82a2a}
.nav .quit:focus-visible,.quit-actions button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.quit-dialog{width:min(400px,100% - 32px);padding:28px 24px 20px;border:1px solid var(--line-strong);border-radius:12px;background:var(--paper);color:var(--text);text-align:center;box-shadow:0 20px 65px #0005}
.quit-dialog::backdrop{background:rgb(7 10 16 / 64%)}
.quit-dialog h2{font-size:1.25rem}
.quit-cost{margin-top:12px;font-size:1.0625rem}
.quit-cost strong{color:#d93636;font-size:1.375rem;font-variant-numeric:tabular-nums}
.quit-actions{display:flex;justify-content:center;gap:10px;margin-top:22px}
.quit-actions button{min-width:96px;padding:9px 16px;border:1px solid var(--line-strong);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.quit-actions .quit-yes{border-color:#d93636;background:#d93636;color:#fff}
.quit-note{margin-top:18px;font-size:.75rem;color:var(--faint)}
.quit-overlay{width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:24px;border:0;background:#b3122a;color:#fff;text-align:center}
.quit-overlay[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px}
.quit-overlay::backdrop{background:#b3122a}
.quit-overlay .quit-flag{font-size:clamp(4rem,14vw,9rem);line-height:1}
.quit-overlay h2{color:#fff;font-size:clamp(2rem,6vw,4.5rem);line-height:1.25;letter-spacing:-.03em}
.quit-overlay-note{font-size:1.0625rem;opacity:.85}
.quit-overlay-note:empty{display:none}
.quit-overlay button{padding:12px 28px;border:2px solid #fff;border-radius:10px;background:transparent;color:#fff;font:inherit;font-size:1.0625rem;font-weight:700;cursor:pointer}
.quit-overlay button:hover{background:#fff;color:#b3122a}
.quit-overlay button:focus-visible{outline:3px solid #fff;outline-offset:4px}
body:has(.quit-dialog[open]),body:has(.quit-overlay[open]){overflow:hidden}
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

export function siteHeader(current = '') {
  const home = current ? '/' : '';
  const active = page => (current === page ? ' aria-current="page"' : '');
  return `<header class="top"><div class="wrap top-inner">
<a class="brand" href="/">알고리즘 스터디</a>
<nav class="nav" aria-label="스터디 메뉴">
<a href="${home}#today">오늘의 문제</a>
<a href="${home}#attendance">출석</a>
<a href="${home}#archive">학습 기록</a>
<a href="/cert"${active('cert')}>정처기</a>
<a href="/cs"${active('cs')}>CS 면접</a>
<a href="/patch-notes"${active('patch-notes')}>패치 노트</a>
<a class="repo" href="https://github.com/minggure/algorithm">GitHub</a>
<button type="button" class="quit" id="quit-open">스터디 포기하기</button>
</nav>
</div></header>
<dialog id="quit-dialog" class="quit-dialog" aria-labelledby="quit-title">
<h2 id="quit-title">정말로 중도 포기 하시겠습니까?</h2>
<p class="quit-cost">포기비용 : <strong>100,000원</strong></p>
<div class="quit-actions"><button type="button" class="quit-yes" id="quit-yes">예</button><button type="button" id="quit-no" autofocus>아니오</button></div>
<p class="quit-note">* 취업 시 면제</p>
</dialog>
<dialog id="quit-overlay" class="quit-overlay" aria-labelledby="quit-overlay-title">
<p class="quit-flag" aria-hidden="true">🏳️</p>
<h2 id="quit-overlay-title"></h2>
<p id="quit-overlay-note" class="quit-overlay-note"></p>
<button type="button" id="quit-close">닫기</button>
</dialog>
<script nonce="{{nonce}}">
(()=>{
  const dialog=document.getElementById('quit-dialog');
  const overlay=document.getElementById('quit-overlay');
  const title=document.getElementById('quit-overlay-title');
  const note=document.getElementById('quit-overlay-note');
  const SEEN='algorithm-study:quit-seen',MINE='algorithm-study:quit-mine',RECENT_MS=86400000;
  const read=key=>{try{return localStorage.getItem(key);}catch{return null;}};
  const write=(key,value)=>{try{localStorage.setItem(key,String(value));}catch{}};
  const mine=()=>(read(MINE)||'').split(',').filter(Boolean).map(Number);
  function announce(lines,detail){
    title.replaceChildren();
    lines.forEach((line,index)=>{if(index)title.append(document.createElement('br'));title.append(line);});
    note.textContent=detail;
    if(!overlay.open){if(dialog.open)dialog.close();overlay.showModal();}
  }
  async function check(){
    if(overlay.open) return;
    try{
      const response=await fetch('/api/quit',{cache:'no-store'});
      if(!response.ok) return;
      const {latest}=await response.json();
      if(!latest || latest.id<=Number(read(SEEN)||0) || mine().includes(latest.id)) return;
      write(SEEN,latest.id);
      if(Date.now()-latest.at>RECENT_MS) return;
      announce(['상대방이 스터디를','포기했습니다'],'');
    }catch{}
  }
  document.getElementById('quit-open').addEventListener('click',()=>dialog.showModal());
  document.getElementById('quit-no').addEventListener('click',()=>dialog.close());
  document.getElementById('quit-yes').addEventListener('click',async()=>{
    dialog.close();
    announce(['스터디를','포기했습니다'],'상대방에게 알리는 중이에요…');
    try{
      const response=await fetch('/api/quit',{method:'POST'});
      const {latest}=await response.json();
      if(!response.ok || !latest) throw new Error();
      write(MINE,[...mine(),latest.id].slice(-20).join(','));
      write(SEEN,Math.max(latest.id,Number(read(SEEN)||0)));
      note.textContent='상대방이 사이트에 들어오면 알림이 떠요.';
    }catch{note.textContent='알림을 보내지 못했어요. 잠시 후 다시 시도해 주세요.';}
  });
  document.getElementById('quit-close').addEventListener('click',()=>overlay.close());
  check();
  setInterval(check,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
})();
</script>`;
}

export const SITE_FOOTER = `<footer class="foot"><span>알고리즘 스터디 · minggure/algorithm</span><a href="https://github.com/minggure/algorithm">GitHub 저장소 보기</a></footer>`;
