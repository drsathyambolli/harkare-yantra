(function(){
const $=s=>document.querySelector(s), H=window.HY;
const S=JSON.parse($('#sutras').textContent), D=JSON.parse($('#derivations').textContent);
const BASE=Object.keys(S).sort(H.cmp); let ORDER=BASE;
const TYPE={s:'saṃjñā',a:'adhikāra',v:'vidhi',n:'niṣedha',u:'atideśa'};
// A step made by the engine carries its slots; a hand-made one is written in the word notation
const slots=s=>s.slots||H.parseWord(s.w);
const about=s=>S[s]||d.extra&&d.extra[s]||['','u',''];
let d=D[1], i=0, timer=null, latin=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const skt=(e,x)=>{ if(latin){e.removeAttribute('lang');e.textContent=H.iast(x);} else {e.lang='sa';e.textContent=x;} return e; };

function menu(){
  const f=$('#form'); f.dataset.v=f.value; f.textContent='';
  for(const g of [...new Set(D.map(x=>x.group||'Added'))]){
    const o=el('optgroup'); o.label=g==='Harkare'?'Harkare’s own forms':g==='Paradigm'?'Paradigm forms':'Added forms';
    D.filter(x=>(x.group||'Added')===g).forEach(x=>{const p=el('option','',`${latin?H.iast(x.form):x.form} — ${x.source||x.id}`);p.value=x.id;o.append(p);}); f.append(o);
  }
  const was=f.dataset.v; f.value=d.engine?was||D[1].id:d.id; f.dataset.v=f.value;
}
const bulbEls={}; let own=false;   // own: Harkare's own layout in place of the list of tiles
function lamp(id){
  const x=about(id), e=el('button'); e.type='button'; e.dataset.k='lamp'; e.style.setProperty('--c',`var(--${x[1]})`);
  e.title=`${id} ${H.iast(x[0])} (${TYPE[x[1]]})${x[2]&&': '+x[2]}`; e.setAttribute('aria-label',`${id} ${x[0]}`);
  e.append(el('span','l slow'),el('b','',id.split('.')[2])); e.onclick=()=>{const k=H.jump(d,id,i); if(k>=0){stop();go(k);}}; return bulbEls[id]=e;
}
function board(){
  const b=$('#board'); b.textContent=''; b.hidden=own; $('#mbox').hidden=!own;
  for(const k in bulbEls) delete bulbEls[k];
  if(own) return window.HM.build($('#machine'),ORDER,d,lamp,el,skt);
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
  if(own) window.HM.light($('#machine'),s.s);
  $('#count').textContent=`step ${i+1} / ${d.steps.length}`;
  $('#first').disabled=$('#prev').disabled=i===0; $('#next').disabled=i===d.steps.length-1;
  $('#src').textContent=d.engine?d.source:[d.group==='Harkare'?'Harkare, '+d.source:d.source,d.meaning].filter(Boolean).join(': ');
  const q=$('#verse'); q.hidden=!d.verse; if(d.verse) skt(q,d.verse);
  log();
}
function stop(){ clearInterval(timer); timer=null; $('#run').textContent='Run'; }
function run(){ if(timer) return stop(); if(i===d.steps.length-1) go(0); $('#run').textContent='Pause';
  timer=setInterval(()=>{ go(i+1); if(i===d.steps.length-1) stop(); },1800); }
// Shows any derivation; the board keeps the 51 sūtras and adds what this one needs
function show(x,at=0){ stop(); d=x; ORDER=x.extra?[...new Set([...BASE,...x.steps.map(s=>s.s).filter(s=>/^\d\.\d\.\d+$/.test(s))])].sort(H.cmp):BASE; $('#ukey').hidden=!x.extra; board(); go(at); }
$('#form').onchange=e=>show(D.find(x=>x.id===e.target.value));
$('#first').onclick=()=>{stop();go(0);}; $('#prev').onclick=()=>{stop();go(i-1);}; $('#next').onclick=()=>{stop();go(i+1);}; $('#run').onclick=run;
document.querySelectorAll('#view button').forEach(b=>b.onclick=()=>{ own=b.dataset.v==='own'; document.querySelectorAll('#view button').forEach(x=>x.setAttribute('aria-pressed',x===b)); board(); go(i); });
$('#script').onclick=()=>{latin=!latin;document.body.classList.toggle('latin',latin);$('#script').textContent=latin?'देवनागरी':'IAST';menu();board();go(i);document.dispatchEvent(new Event('script'));};
$('#theme').onclick=()=>{const r=document.documentElement,k=r.dataset.theme==='dark';r.dataset.theme=k?'light':'dark';$('#theme').textContent=k?'Dark':'Light';};
$('#file').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const m=$('#msg');
  try{ let a=JSON.parse(await f.text()); a=Array.isArray(a)?a:[a]; if(!a.length) throw Error('The file has no derivations.'); a.forEach(x=>H.check(x,S));
    a.forEach(x=>{const y={...x,group:'Added'};const k=D.findIndex(z=>z.id===x.id&&z.group==='Added'); if(k>=0) D[k]=y; else {while(D.some(z=>z.id===y.id)) y.id+='-added'; D.push(y);} d=y;});
    const added=d; document.querySelector('[data-m=nine]').click(); d=added; menu(); show(d); m.textContent=''; scrollTo({top:0});
  }catch(err){ m.textContent='Not loaded. '+err.message; } e.target.value=''; };
document.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,input,summary')) return;
  if(e.key==='ArrowRight'){stop();go(i+1);} else if(e.key==='ArrowLeft'){stop();go(i-1);} else if(e.key==='Home'){e.preventDefault();stop();go(0);} else if(e.key===' '&&!e.target.matches('button')){e.preventDefault();run();} });
menu(); show(d);
window.HA={el,skt,show,nine:()=>D.find(x=>x.id===$('#form').value)};
})();
