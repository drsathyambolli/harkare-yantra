(function(){
const $=s=>document.querySelector(s), H=window.HY;
const S=JSON.parse($('#sutras').textContent), D=JSON.parse($('#derivations').textContent);
const ALL=Object.keys(S).sort(H.cmp), ids=l=>[...new Set(l.flatMap(x=>x.steps.map(s=>s.s)))].sort(H.cmp), NINE=ids(D.filter(x=>x.group==='Harkare'||x.group==='Paradigm')); let ORDER=NINE;
// Topics. "nine" holds the nine forms of the ISCLS 2027 paper, which also appear under their own topic.
const SEC=[['nine','Nine forms'],['sandhi','सन्धिः'],['pum','पुंलिङ्गम्'],['stri','स्त्रीलिङ्गम्'],['nap','नपुंसकम्'],['karaka','कारकम्'],['tin','तिङन्तम्'],['krt','कृदन्तम्'],['tad','तद्धितान्तम्'],['sam','समासः'],['added','Added']];
const inSec=(x,k)=>k==='added'?x.group==='Added':k==='nine'?x.group==='Harkare'||x.group==='Paradigm':x.sec===k&&x.group!=='Added';
let sec='nine';
const TYPE={s:'saṃjñā',a:'adhikāra',v:'vidhi',n:'niṣedha'};
const slots=s=>H.parseWord(s.w);
const about=s=>S[s];
let d=D.find(x=>x.id==='atitheya'), i=0, timer=null, latin=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const skt=(e,x)=>{ if(latin){e.removeAttribute('lang');e.textContent=H.iast(x);} else {e.lang='sa';e.textContent=x;} return e; };

function tabs(){
  const b=$('#secs'); b.textContent='';
  for(const [k,n] of SEC){ if(!D.some(x=>inSec(x,k))) continue; const e=el('button'); e.type='button'; /^[A-Z]/.test(n)?e.textContent=n:skt(e,n); e.setAttribute('aria-pressed',k===sec);
    e.onclick=()=>{ sec=k; d=k==='nine'?D.find(x=>x.id==='atitheya'):D.find(x=>inSec(x,k)); [...b.children].forEach(x=>x.setAttribute('aria-pressed',x===e)); menu(); show(d); }; b.append(e); }
}
function menu(){
  const f=$('#form'); f.textContent='';
  const list=D.filter(x=>inSec(x,sec)), own=x=>['Harkare','Thesis','Poem'].includes(x.group);
  for(const [t,l] of [['From Prabhāvatī-Pradyumnam',list.filter(own)],['Other examples',list.filter(x=>!own(x))]]){ if(!l.length) continue;
    const o=el('optgroup'); o.label=sec==='nine'&&t[0]==='O'?'Paradigm forms':t; l.forEach(x=>{const p=el('option','',`${latin?H.iast(x.form):x.form} — ${own(x)&&x.at?x.at+', ':''}${(x.source||x.id).replace('Prabhāvatī-Pradyumnam ','')}`);p.value=x.id;o.append(p);}); f.append(o); }
  f.value=d.id;
}
const bulbEls={}; let view='word';   // word: only the bulbs of this word; list: every bulb; own: Harkare's own layout
function lamp(id){
  const x=about(id), e=el('button'); e.type='button'; e.dataset.k='lamp'; e.style.setProperty('--c',`var(--${x[1]})`);
  e.title=`${id} ${H.iast(x[0])} (${TYPE[x[1]]})${x[2]&&': '+x[2]}`; e.setAttribute('aria-label',`${id} ${x[0]}`);
  e.append(el('span','l slow'),el('b','',id.split('.')[2])); e.onclick=()=>{const k=H.jump(d,id,i); if(k>=0){stop();go(k);}}; return bulbEls[id]=e;
}
function board(){
  const b=$('#board'); b.textContent=''; b.hidden=view==='own'; $('#mbox').hidden=view!=='own'; b.classList.toggle('few',view==='word');
  for(const k in bulbEls) delete bulbEls[k];
  if(view==='own') return window.HM.build($('#machine'),ORDER,d,lamp,el,skt);
  for(const id of ORDER){
    const x=about(id), e=el('button'), t=el('span','x'); e.type='button'; e.dataset.k='bulb'; e.style.setProperty('--c',`var(--${x[1]})`);
    e.title=`${id} ${H.iast(x[0])} (${TYPE[x[1]]})${x[2]&&': '+x[2]}`;
    t.append(el('b','',id),skt(el('span'),x[0])); e.append(el('span','l slow'),t);
    e.onclick=()=>{const k=H.jump(d,id,i); if(k>=0){stop();go(k);}}; b.append(e); bulbEls[id]=e;
  }
}
function state(s,into){ slots(s).forEach((slot,n)=>{ if(n) into.append(' + '); H.show(slot).forEach(p=>into.append(skt(el(p.it?'s':'span'),p.t))); }); return into; }
function log(){
  const l=$('#log'); l.textContent='';
  d.steps.forEach((s,k)=>{ if(k>i) return; const li=el('li',k===i?'now':''),b=el('button'); b.type='button';
    b.append(el('i','',k+1+'.'),el('span','',s.s),skt(el('span'),about(s.s)[0])); b.title=state(s,el('span')).textContent; b.onclick=()=>{stop();go(k);}; if(k===i) b.setAttribute('aria-current','step'); li.append(b); l.append(li); });
}
function go(k){
  i=Math.max(0,Math.min(k,d.steps.length-1)); const s=d.steps[i], info=about(s.s);
  const st=$('#strip'); st.textContent='';
  slots(s).forEach((slot,n)=>{ if(n) st.append(el('span','plus','+'));
    const e=el('div','slot'); e.style.setProperty('--c',`var(--${slot.role})`); const b=el('b');
    H.show(slot).forEach(p=>b.append(skt(el(p.it?'s':'span'),p.t)));
    e.append(b,el('small','',H.ROLES[slot.role]+(slot.parts.some(p=>p.it)?', it':''))); st.append(e); });
  const r=$('#rule'); r.style.setProperty('--c',`var(--${info[1]})`); r.textContent='';
  const h=el('h3'); h.append(el('b','',s.s),skt(el('span'),info[0])); r.append(h,el('p','',s.g||''),info[2]?el('p','en',`${TYPE[info[1]]}: ${info[2]}`):'');
  if(Array.isArray(s.k)){const k=el('p','en'); k.append(skt(el('span'),String(s.k[0])),` in Harkare’s Pratyayakośa: p. ${s.k[1]}`); r.append(k);}
  const state=H.bulbs(ORDER,d,i);
  for(const id of ORDER){ const e=bulbEls[id]; e.className=e.dataset.k+' slow '+state[id]; e.disabled=H.jump(d,id,i)<0; }
  if(view==='own') window.HM.light($('#machine'),s.s);
  $('#count').textContent=`step ${i+1} / ${d.steps.length}`;
  $('#first').disabled=$('#prev').disabled=i===0; $('#next').disabled=i===d.steps.length-1;
  $('#src').textContent=[d.group==='Harkare'?'Harkare, '+d.source:d.source,d.meaning].filter(Boolean).join(': ')+(d.at?`. ${d.group==='Student'?'Also in':'In'} Prabhāvatī-Pradyumnam ${d.at}`:d.group==='Thesis'?'. Explained in the thesis; no verse number is given':''); $('#src').lang='en';
  const q=$('#verse'); q.hidden=!d.verse; if(d.verse) skt(q,d.verse);
  log();
}
function stop(){ clearInterval(timer); timer=null; $('#run').textContent='Run'; }
function run(){ if(timer) return stop(); if(i===d.steps.length-1) go(0); $('#run').textContent='Pause';
  timer=setInterval(()=>{ go(i+1); if(i===d.steps.length-1) stop(); },1800); }
function show(x,at=0){ stop(); d=x; ORDER=view==='word'?ids([x]):sec==='nine'?NINE:view==='own'?ids(D.filter(y=>inSec(y,sec))):ALL; board(); go(at); }
$('#form').onchange=e=>{ show(D.find(x=>x.id===e.target.value)); e.target.blur(); };
$('#first').onclick=()=>{stop();go(0);}; $('#prev').onclick=()=>{stop();go(i-1);}; $('#next').onclick=()=>{stop();go(i+1);}; $('#run').onclick=run;
document.querySelectorAll('#view button').forEach(b=>b.onclick=()=>{ view=b.dataset.v; document.querySelectorAll('#view button').forEach(x=>x.setAttribute('aria-pressed',x===b)); show(d,i); });
$('#script').onclick=()=>{latin=!latin;document.body.classList.toggle('latin',latin);$('#script').textContent=latin?'देवनागरी':'IAST';tabs();menu();board();go(i);};
$('#theme').onclick=()=>{const r=document.documentElement,k=r.dataset.theme==='dark';r.dataset.theme=k?'light':'dark';$('#theme').textContent=k?'Dark':'Light';};
$('#file').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const m=$('#msg');
  try{ let a=JSON.parse(await f.text()); a=Array.isArray(a)?a:[a]; if(!a.length) throw Error('The file has no derivations.'); a.forEach(x=>H.check(x,S));
    a.forEach(x=>{const y={...x,group:'Added'};const k=D.findIndex(z=>z.id===x.id&&z.group==='Added'); if(k>=0) D[k]=y; else {while(D.some(z=>z.id===y.id)) y.id+='-added'; D.push(y);} d=y;});
    sec='added'; tabs(); menu(); show(d); m.textContent=''; scrollTo({top:0});
  }catch(err){ m.textContent='Not loaded. '+err.message; } e.target.value=''; };
document.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,input,summary')) return;
  if(e.key==='ArrowRight'){stop();go(i+1);} else if(e.key==='ArrowLeft'){stop();go(i-1);} else if(e.key==='Home'){e.preventDefault();stop();go(0);} else if(e.key===' '&&!e.target.matches('button')){e.preventDefault();run();} });
// Learning and practice: questions are generated only from the derivations encoded in this project.
const study=$('#study-form'), question=$('#practice-question'), options=$('#practice-options'), feedback=$('#practice-feedback');
let activeQuestion=null, correct=0, answered=0;
try { const p=JSON.parse(localStorage.getItem('hy-practice-v1')||'{}'); correct=Number.isInteger(p.correct)?p.correct:0; answered=Number.isInteger(p.answered)?p.answered:0; } catch(_){}
function score(){ $('#practice-score').textContent=`${correct} / ${answered}`; }
function studyMenu(){
  study.textContent='';
  D.filter(x=>x.steps.length>1).forEach(x=>{const o=el('option','',`${x.form} — ${x.source||x.id}`);o.value=x.id;study.append(o);});
}
$('#study-open').onclick=()=>{const x=D.find(y=>y.id===study.value);if(!x)return;sec=x.sec||'nine';if(!D.some(y=>inSec(y,sec)))sec='nine';tabs();menu();const f=$('#form');f.value=x.id;show(x,0);$('#h-p').scrollIntoView({behavior:'smooth',block:'start'});};
function newQuestion(){
  const pool=D.filter(x=>x.steps.length>1);
  const x=pool[Math.floor(Math.random()*pool.length)], step=Math.floor(Math.random()*x.steps.length), answer=x.steps[step].s;
  const candidates=[...new Set(x.steps.map(s=>s.s).filter(s=>s!==answer))];
  const others=ALL.filter(s=>s!==answer&&!candidates.includes(s));
  while(candidates.length<3&&others.length){const n=Math.floor(Math.random()*others.length);candidates.push(others.splice(n,1)[0]);}
  const choices=[answer,...candidates.slice(0,3)].sort(()=>Math.random()-.5);
  activeQuestion={x,step,answer,locked:false};
  question.textContent=`In the derivation of ${x.form}, which sūtra is recorded at step ${step+1}?`;
  options.textContent=''; feedback.textContent='';
  choices.forEach(id=>{const b=el('button','practice-choice',id);b.type='button';b.onclick=()=>answerQuestion(id,b);options.append(b);});
}
function answerQuestion(id,button){
  if(!activeQuestion||activeQuestion.locked)return;
  activeQuestion.locked=true; answered++;
  const ok=id===activeQuestion.answer;if(ok)correct++;
  [...options.children].forEach(b=>{b.disabled=true;if(b.textContent===activeQuestion.answer)b.classList.add('correct');else if(b===button&&!ok)b.classList.add('incorrect');});
  const step=activeQuestion.x.steps[activeQuestion.step], rule=S[step.s];
  feedback.textContent=`${ok?'Correct.':'Not quite. The recorded sūtra is '+activeQuestion.answer+'.'} ${rule[0]} — ${step.g||'No explanatory note is recorded for this step.'}`;
  score();try{localStorage.setItem('hy-practice-v1',JSON.stringify({correct,answered}));}catch(_){}
}
$('#practice-new').onclick=newQuestion;
studyMenu();score();newQuestion();
tabs(); menu(); show(d);
})();
