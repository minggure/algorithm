import { SITE_FOOTER, SITE_STYLES, siteHeader } from './layout.js';

export function quizPage(config) {
  const { nav, title, heading, description, api, slots, startNote, doneText, solvedLegend } = config;
  const client = JSON.stringify({ api, startNote, slots: slots.map(({ slot, icon, short }) => ({ slot, icon, short })) }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${description}">
<meta name="color-scheme" content="light dark">
<title>${title} · 알고리즘 스터디</title>
<style nonce="{{nonce}}">
${SITE_STYLES}
.cert-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;padding-bottom:12px;margin-bottom:20px;border-bottom:1px solid var(--line-strong)}
.cert-head h1{font-size:clamp(1.5rem,4vw,2rem);line-height:1.25}
.cert-stats{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.9375rem;color:var(--muted);font-variant-numeric:tabular-nums}
.cert-stats strong{color:var(--ink)}
.panel{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:22px 24px;min-width:0}
.panel + .panel{margin-top:20px}
.questions .panel{margin-top:0}
.questions{margin-bottom:20px}
.day-done{margin-bottom:20px}
.questions{display:grid;grid-template-columns:repeat(${Math.min(slots.length, 2)},minmax(0,1fr));gap:20px;align-items:start}
.questions>.question:last-of-type:nth-of-type(odd){grid-column:1/-1}
@media (max-width:900px){.questions{grid-template-columns:minmax(0,1fr)}}
.day-done{padding:12px 16px;border-radius:8px;background:var(--done-bg);color:var(--done);font-weight:700;text-align:center}
.panel-title{min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 10px;margin-bottom:14px}
.tag{display:inline-block;padding:2px 9px;border-radius:999px;background:var(--idle-bg);color:var(--ink);font-size:.8125rem;font-weight:600}
.prompt{font-weight:600;color:var(--ink);margin-bottom:10px}
.code{margin:0 0 16px;padding:14px 16px;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:14px/1.5 Consolas,'D2Coding',ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-ligatures:none;tab-size:4;white-space:pre;overflow-x:auto;color:var(--ink)}
.theory{font-family:inherit;font-size:1rem;line-height:1.6;white-space:pre-wrap}
.answer-form{display:flex;flex-wrap:wrap;gap:8px}
.answer-form input{flex:1 1 220px;min-width:0;padding:10px 12px;border:1px solid var(--line-strong);border-radius:6px;background:var(--paper);color:var(--ink);font:inherit}
.answer-form input:focus-visible,.cert-btn:focus-visible,.reveal:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.cert-btn{padding:10px 18px;border:0;border-radius:6px;background:var(--accent);color:var(--accent-ink);font:inherit;font-weight:600;cursor:pointer}
.cert-btn:hover{background:var(--accent-hover)}
.cert-btn:disabled{opacity:.6;cursor:wait}
.question-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:10px}
.hint-btn{padding:5px 12px;border:1px solid var(--line-strong);border-radius:999px;background:var(--paper);color:var(--ink);font:inherit;font-size:.8125rem;font-weight:600;cursor:pointer}
.hint-btn:hover{background:var(--idle-bg)}
.hint-btn:focus-visible,.hint-close:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.hint-dialog{width:min(420px,100% - 32px);padding:24px;border:1px solid var(--line-strong);border-radius:12px;background:var(--paper);color:var(--text);box-shadow:0 20px 65px #0005}
.hint-dialog::backdrop{background:rgb(7 10 16 / 55%)}
.hint-dialog h2{font-size:1.125rem;margin-bottom:4px}
.hint-topic{color:var(--muted);font-size:.875rem;margin-bottom:16px}
.hint-step{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;border-radius:8px;background:var(--bg);margin-bottom:10px}
.hint-step span{color:var(--muted);font-size:.8125rem}
.hint-step b{color:var(--ink)}
.hint-step .initials{font-size:1.75rem;font-weight:700;line-height:1.5;letter-spacing:.12em;color:var(--ink);word-break:break-all}
.hint-more{padding:6px 14px;font-size:.875rem}
.hint-note{color:var(--muted);font-size:.8125rem;margin:4px 0 14px}
.hint-dialog form{text-align:right}
.hint-close{padding:8px 16px;border:1px solid var(--line-strong);border-radius:6px;background:none;color:var(--ink);font:inherit;cursor:pointer}
.reveal{padding:0;border:0;background:none;color:var(--muted);font:inherit;font-size:.8125rem;text-decoration:underline;cursor:pointer}
.feedback{margin-top:12px;font-weight:600}
.feedback[data-kind=correct]{color:var(--done)}
.feedback[data-kind=wrong]{color:var(--miss)}
.result{margin-top:14px;padding:14px 16px;border-radius:8px;background:var(--done-bg)}
.result[data-status=revealed]{background:var(--pass-bg)}
.result p+p{margin-top:6px}
.explain{white-space:pre-line}
.result b{color:var(--ink)}
.wrongs{margin-top:8px;font-size:.875rem;color:var(--muted)}
.grass{display:flex;flex-wrap:wrap;gap:4px}
.grass span{width:18px;height:18px;border-radius:4px;background:var(--idle-bg)}
.grass [data-status=solved]{background:var(--done)}
.grass [data-status=revealed]{background:var(--spark)}
.grass [data-status=missed]{background:var(--miss-bg);border:1px solid var(--miss)}
.grass [data-status=open]{border:2px solid var(--accent)}
.legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:.8125rem;color:var(--muted)}
.notes{list-style:none;margin:0;padding:0}
.notes li{border-top:1px solid var(--line)}
.notes li:first-child{border-top:0}
.notes details{padding:12px 0}
.notes summary{cursor:pointer;color:var(--ink);font-weight:600}
.notes summary span{color:var(--muted);font-weight:400;font-size:.875rem;font-variant-numeric:tabular-nums}
.notes .code{margin-top:10px}
.empty{color:var(--muted);font-size:.9375rem}
@media (max-width:560px){.panel{padding:18px 16px;border-radius:8px}.code{font-size:13px}}
</style>
</head>
<body>
${siteHeader(nav)}
<main class="wrap main">
<div class="cert-head">
  <h1>${heading}</h1>
  <div class="cert-stats" id="stats" aria-live="polite"></div>
</div>
<p id="load-note" class="empty" role="status">문제를 불러오는 중이에요.</p>
<div id="cert" hidden>
<div class="questions">
${slots.map(({ slot, name }) => `<article class="panel question" id="${slot}" aria-labelledby="${slot}-title">
  <div class="panel-title"><h2 id="${slot}-title">${name}</h2><span class="tag" data-part="tag"></span></div>
  <p class="prompt" data-part="prompt"></p>
  <pre class="code" data-part="code"></pre>
  <form class="answer-form" data-part="form" autocomplete="off">
    <input name="answer" maxlength="300" placeholder="답을 입력하세요" aria-label="${name} 답">
    <button type="submit" class="cert-btn">제출</button>
  </form>
  <div class="question-tools"><button type="button" class="hint-btn" data-part="hint">💡 힌트</button><button type="button" class="reveal" data-part="reveal">정답 보기</button></div>
  <p class="feedback" data-part="feedback" role="status"></p>
  <p class="wrongs" data-part="wrongs"></p>
  <div class="result" data-part="result" hidden></div>
</article>`).join('\n')}
</div>
<dialog id="hint-dialog" class="hint-dialog" aria-labelledby="hint-title">
  <h2 id="hint-title">💡 힌트</h2>
  <p class="hint-topic" id="hint-topic"></p>
  <p class="hint-step"><span>1단계</span><b id="hint-shape"></b></p>
  <div class="hint-step"><span>2단계 · 초성</span><button type="button" class="cert-btn hint-more" id="hint-more">초성 보기</button><strong class="initials" id="hint-initials" hidden></strong></div>
  <p class="hint-note">힌트를 봐도 출석은 그대로 인정돼요.</p>
  <form method="dialog"><button class="hint-close">닫기</button></form>
</dialog>
<p id="day-done" class="day-done" hidden>${doneText}</p>
<article class="panel" aria-labelledby="grass-title">
  <div class="panel-title"><h2 id="grass-title">출석 잔디</h2><span class="secondary">한국시간 자정 마감</span></div>
  <div id="grass" class="grass"></div>
  <div class="legend"><span>🟩 ${solvedLegend}</span><span>🟨 정답 보고 출석</span><span>🟥 안 풂</span><span>🔲 오늘</span></div>
</article>
<article class="panel" aria-labelledby="notes-title">
  <div class="panel-title"><h2 id="notes-title">오답 노트</h2><span class="secondary">틀렸거나 못 푼 문제</span></div>
  <p id="notes-empty" class="empty">아직 오답이 없어요. 이대로 쭉 가요.</p>
  <ul id="notes" class="notes"></ul>
</article>
</div>
${SITE_FOOTER}
</main>
<script nonce="{{nonce}}">
(()=>{
  const CONFIG=${client};
  const ICON=Object.fromEntries(CONFIG.slots.map(s=>[s.slot,s.icon]));
  const byId=id=>document.getElementById(id);
  const node=(tag,className,text)=>{const item=document.createElement(tag);if(className)item.className=className;if(text!==undefined)item.textContent=text;return item;};
  const STATUS={solved:'정답',revealed:'정답 보기',missed:'안 풂',open:'오늘'};
  const short=date=>Number(date.slice(5,7))+'/'+Number(date.slice(8,10));

  function fillCode(element,q){
    element.textContent=q.code;
    element.classList.toggle('theory',q.type==='theory');
  }
  const part=(slot,name)=>byId(slot).querySelector('[data-part='+name+']');
  const hints={};
  function openHint(slot){
    const item=hints[slot];
    if(!item||!item.hint) return;
    byId('hint-topic').textContent=item.topic;
    byId('hint-shape').textContent=item.hint.shape;
    byId('hint-initials').textContent=item.hint.initials;
    byId('hint-initials').hidden=true;
    byId('hint-more').hidden=false;
    byId('hint-dialog').showModal();
  }
  byId('hint-more').addEventListener('click',()=>{byId('hint-initials').hidden=false;byId('hint-more').hidden=true;});
  function renderQuestion(q){
    part(q.slot,'tag').textContent=q.no+'일차 · '+q.topic;
    part(q.slot,'prompt').textContent=q.prompt;
    fillCode(part(q.slot,'code'),q);
    const open=q.status==='open';
    part(q.slot,'form').hidden=!open;
    part(q.slot,'reveal').hidden=!open;
    part(q.slot,'hint').hidden=!open||!q.hint;
    hints[q.slot]=open?{hint:q.hint,topic:q.topic}:null;
    part(q.slot,'wrongs').textContent=q.wrongs.length?'오늘 틀린 답: '+q.wrongs.join(' / '):'';
    const box=part(q.slot,'result');
    box.hidden=open;
    if(open) return;
    box.dataset.status=q.status;
    const head=node('p');
    head.append(q.status==='solved'?'✅ 정답! ':'정답: ',node('b','',q.answer));
    box.replaceChildren(head,node('p','explain',q.explain));
  }
  function render(data){
    byId('load-note').hidden=true;
    byId('cert').hidden=false;
    const stats=byId('stats');
    stats.replaceChildren();
    const stat=(label,value)=>{const item=node('span','',label+' ');item.append(node('strong','',value));stats.append(item);};
    stat('🔥 연속',data.streak+'일');
    stat('출석',data.solvedCount+'일');
    stat('문제 은행',CONFIG.slots.map(s=>(s.short?s.short+' ':'')+data.total[s.slot]+'개').join(' · '));
    if(!data.started){
      byId('load-note').hidden=false;
      byId('load-note').textContent=CONFIG.startNote;
      byId('cert').hidden=true;
      return;
    }
    for(const {slot} of CONFIG.slots) byId(slot).hidden=!data.today.some(q=>q.slot===slot);
    data.today.forEach(renderQuestion);
    byId('day-done').hidden=data.status!=='solved'&&data.status!=='revealed';
    const grass=byId('grass');
    grass.replaceChildren(...data.days.map(day=>{
      const cell=node('span');
      cell.dataset.status=day.status;
      cell.title=short(day.date)+' '+STATUS[day.status];
      cell.setAttribute('aria-label',cell.title);
      cell.setAttribute('role','img');
      return cell;
    }));

    const list=byId('notes');
    list.replaceChildren(...data.notes.map(note=>{
      const details=node('details');
      const summary=node('summary','',ICON[note.slot]+' '+note.topic+' ');
      summary.append(node('span','',short(note.date)+' · '+STATUS[note.status]+(note.wrongs.length?' · 오답 '+note.wrongs.length+'번':'')));
      const code=node('pre','code');
      fillCode(code,note);
      details.append(summary,node('p','prompt',note.prompt),code);
      const answer=node('p');
      answer.append('정답: ',node('b','',note.answer));
      details.append(answer,node('p','secondary explain',note.explain));
      if(note.wrongs.length) details.append(node('p','wrongs','내 오답: '+note.wrongs.join(' / ')));
      const item=node('li');
      item.append(details);
      return item;
    }));
    byId('notes-empty').hidden=data.notes.length>0;
  }
  async function load(){
    try{
      const response=await fetch(CONFIG.api,{cache:'no-store'});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error);
      render(data);
    }catch(error){byId('load-note').textContent=error.message||'문제를 불러오지 못했어요.';}
  }
  const busy={};
  async function send(slot,body){
    if(busy[slot]) return;
    busy[slot]=true;
    const button=byId(slot).querySelector('.cert-btn');
    button.disabled=true;
    const feedback=part(slot,'feedback');
    try{
      const response=await fetch(CONFIG.api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slot,...body})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error);
      render(data);
      feedback.dataset.kind=data.result;
      feedback.textContent=data.result==='correct'?(data.status!=='open'?'정답이에요! 오늘 출석 완료 🔥':'정답이에요! 나머지 문제도 풀어야 출석이에요.'):data.result==='wrong'?'틀렸어요. 다시 생각해 보세요.':data.result==='reveal'?(data.status!=='open'?'정답을 확인했어요. 오늘 출석 완료 🔥 오답 노트에도 저장했어요.':'정답을 확인했어요. 나머지 문제도 끝내면 출석이에요.'):'';
      if(data.result==='wrong') byId(slot).querySelector('input').select();
    }catch(error){feedback.dataset.kind='wrong';feedback.textContent=error.message||'제출하지 못했어요.';}
    finally{busy[slot]=false;button.disabled=false;}
  }
  for(const {slot} of CONFIG.slots){
    part(slot,'form').addEventListener('submit',event=>{
      event.preventDefault();
      const answer=byId(slot).querySelector('input').value.trim();
      if(answer) send(slot,{answer});
    });
    part(slot,'hint').addEventListener('click',()=>openHint(slot));
    part(slot,'reveal').addEventListener('click',()=>{
      if(confirm('정답을 볼까요? 이 문제는 오답 노트에 저장돼요.')) send(slot,{reveal:true});
    });
  }
  load();
})();
</script>
</body>
</html>`;
}
