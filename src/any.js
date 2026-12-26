// "Any word": asks the embedded engine (vidyut-prakriya) and hands its derivations to the machine.
(function(){
const $=s=>document.querySelector(s), W=window.HW, H=window.HY, {el,skt,show}=window.HA;
const S=JSON.parse($('#sutras').textContent);
let T=null, known, roots, ready=null, post, next=1, last=null, shown=null, word='', got=[], limit=2;
const wait=new Map();

async function unpack(id){ const b=Uint8Array.from(atob($(id).textContent),c=>c.charCodeAt(0));
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const heard=m=>{ const w=wait.get(m.id); if(!w) return; if(w.each&&!m.error) w.each(m); if(m.done){ wait.delete(m.id); m.error&&!m.list?.length?w.no(Error(m.error)):w.yes(m); } };
const call=(m,each)=>new Promise((yes,no)=>{ m.id=next++; wait.set(m.id,{yes,no,each}); post(m); });
// Opens the engine once. It runs in a worker, or in the page itself where a worker is refused.
function open(){ return ready=ready||(async()=>{
  const [wasm,t]=await Promise.all([unpack('#wasm'),unpack('#texts')]); T=JSON.parse(new TextDecoder().decode(t)); known=new Set(T.stems);
  roots=T.dhatu.split('\n').slice(1).filter(Boolean).map(l=>l.split('\t')).map(([c,d,a])=>({c,d,a}));
  const glue=$('#glue').textContent, code=$('#worker').textContent, init=()=>call({op:'init',wasm,dhatu:T.dhatu});
  try{ const w=new Worker(URL.createObjectURL(new Blob([glue+'\n'+code],{type:'text/javascript'})));
    post=m=>w.postMessage(m); w.onmessage=e=>heard(e.data);
    await new Promise((yes,no)=>{ w.onerror=()=>no(Error('worker')); init().then(yes,no); });
  }catch(e){ wait.clear(); const s=el('script'); s.textContent=glue+`\nwindow.HWork=(postMessage=>{let onmessage;${code}\nreturn onmessage;})(m=>setTimeout(()=>window.HHeard(m)));`;
    window.HHeard=heard; document.body.append(s); post=m=>window.HWork({data:m}); await init(); }
})().catch(e=>{ ready=null; throw e; }); }

const GANA={BvAdi:1,adAdi:2,juhotyAdi:3,divAdi:4,svAdi:5,tudAdi:6,ruDAdi:7,tanAdi:8,kryAdi:9,curAdi:10};
const say=x=>{ $('#say').textContent=x; };
const small=t=>el('em','',t);
function head(g){
  const p=el('p','h'), up=g.root&&g.root.up;
  if(g.kind==='noun') p.append(g.known?'':small('if a stem: '),skt(el('b'),W.toDeva(g.stem)));
  else if(g.kind==='matup') p.append(skt(el('b'),W.toDeva(g.stem)),' + matup');
  else { if(up) p.append(skt(el('span'),W.toDeva(up)),' + '); p.append('√',skt(el('b'),W.toDeva(g.root.root)),small(` class ${GANA[g.root.gana]||'–'}`)); if(g.krt) p.append(' + '+(W.KRT[g.krt]||H.iast(W.toDeva(g.krt)))); }
  p.append(small(`, ${g.what}`)); return p;
}
function list(){
  const a=W.group(got,known,word), f=$('#found'); f.textContent='';
  a.slice(0,limit).forEach(g=>{ const r=el('div','a'), c=el('div','cells');
    g.cells.forEach(x=>{ const b=el('button','',x.cell||'derive'); b.type='button'; b.setAttribute('aria-pressed',x.lisp===shown); b.onclick=()=>derive(x.lisp,g,x.cell,true); c.append(b); });
    r.append(head(g),c); f.append(r); });
  const m=$('#more'); m.hidden=a.length<=limit; m.textContent=`Show ${a.length-limit} less likely`; return a;
}
$('#more').onclick=()=>{ limit=1e3; list(); };

function label(g,cell){ const st=g.stem&&H.iast(W.toDeva(g.stem)), rt=g.root&&(g.root.up?H.iast(W.toDeva(g.root.up))+' + ':'')+'√'+H.iast(W.toDeva(g.root.root));
  return [g.kind==='matup'?st+' + matup':st||(g.krt?`${rt} + ${W.KRT[g.krt]||g.krt}`:rt),g.what,cell].filter(Boolean).join(', ')+'. Derived by vidyut-prakriya, not by hand.'; }
function text(id){ const [k,c]=id.split(' '); if(!c) return T.sutra[k]?W.toDeva(T.sutra[k]):''; return k==='varttika'&&T.varttika[c]?W.toDeva(T.varttika[c]):''; }
const NAMES={varttika:'vārttika',dhatupatha:'Dhātupāṭha',kaumudi:'Kaumudī',kashika:'Kāśikā',unadipatha:'Uṇādipāṭha',linganushasana:'Liṅgānuśāsana',phit:'Phiṭsūtra'};
async function derive(lisp,g,cell,jump){
  const r=await call({op:'eval',lisp}); if(!r.list.length) throw Error(r.error||'The engine gives no form here.');
  const want=W.norm(word), der=word&&r.list.find(x=>W.norm(x.text)===want)||r.list[0], o=W.steps(der,H.iast), extra={};
  o.steps.forEach(s=>{ const [k,c]=s.s.split(' '), id=s.s; if(c){ s.s=`${NAMES[k]||k} ${c}`; extra[s.s]=[text(id),'u','']; } else if(!S[k]) extra[k]=[text(k),o.types[k],'']; });
  shown=lisp; last={lisp,g,cell}; show({id:'any',engine:true,form:W.toDeva(der.text),source:label(g,cell),steps:o.steps,extra});
  document.querySelectorAll('#found .cells button').forEach(b=>b.setAttribute('aria-pressed','false')); if(got.length) list();
  if(jump&&innerWidth<=1020) $('#play').scrollIntoView({block:'start'});
  return r.list.map(x=>W.toDeva(x.text));
}
const fail=e=>say(typeof DecompressionStream==='undefined'?'This browser is too old for the engine. Use Chrome 103, Safari 16.4, Firefox 113 or later.':'The engine could not finish: '+(e&&e.message||e));

let turn=0;
$('#ask').onsubmit=async e=>{ e.preventDefault(); const raw=$('#word').value.trim(), me=++turn; 
  if(!raw) return say('Type a word first.');
  if(/\s/.test(raw)) return say('Type one word at a time.');
  const w=W.toSlp(raw); if(!w) return say('Write the word in Devanagari or IAST, for example गच्छन्ति or gacchanti.');
  if(w.length>40) return say('This word is too long for the search.');
  word=w; got=[]; limit=2; shown=null; list(); say('Opening the engine…');
  try{ await open(); if(me!==turn) return; let first=true;
    await call({op:'find',word:w},m=>{ if(me!==turn) return; if(m.list.length){ got.push(...m.list); const a=list(); if(first&&a[0].score<=20){ first=false; const c=a[0].cells[0]; derive(c.lisp,a[0],c.cell).catch(fail); } }
      if(!m.done) say(`Searching the roots… ${Math.round(m.part*100)}%`); });
    if(me!==turn) return; const a=list();
    if(!a.length) return say('No form found. Check the spelling, undo any sandhi with the next word, or build the form from its parts.');
    say(`${a.length} possible ${a.length===1?'analysis':'analyses'}, likelier ones first. Press one to derive it.`);
    if(first||!shown){ const c=a[0].cells[0]; await derive(c.lisp,a[0],c.cell); }
  }catch(err){ if(me===turn) fail(err); } };

// Build from parts
const fill=(id,o)=>{ const s=$(id); s.textContent=''; o.forEach(([v,t])=>{ const p=el('option','',t); p.value=v; s.append(p); }); };
const UP=['pra','parA','apa','sam','anu','ava','nis','nir','dus','dur','vi','AN','ni','aDi','api','ati','su','ud','aBi','prati','pari','upa'];
fill('#mu',[['','none'],...UP.map(u=>[u,H.iast(W.toDeva(u))])]);
fill('#ml',Object.entries(W.LAK).filter(x=>x[0]!=='laN'));
fill('#mp',[['kartari','kartari, active'],['karmaRi','karmaṇi, passive'],['BAve','bhāve, impersonal']]);
fill('#mo',Object.entries(W.PUR)); fill('#mg',Object.entries(W.LIN)); fill('#mc',Object.entries(W.VIB)); fill('#mn',Object.entries(W.VAC));
fill('#mx',['kta','ktavatu~','Satf~','SAnac','tavya','anIyar','Ryat','tfc','Rvu~l','GaY','lyu~w','ktin','ktvA','tumu~n','Ramu~l'].map(k=>[k,W.KRT[k]]));
const AVY=/^(ktvA|tumu~n|Ramu~l)$/;
function kind(){ const k=$('#mk').value; document.querySelectorAll('#make label[class]').forEach(l=>l.hidden=!l.classList.contains(k)); const a=k==='krt'&&AVY.test($('#mx').value); ['#mg','#mc','#mn'].forEach(x=>{ if(a) $(x).closest('label').hidden=true; else if(x==='#mn') $(x).closest('label').hidden=false; }); }
$('#mk').onchange=$('#mx').onchange=kind; kind();
const bare=d=>{ const nas=/[^aAiIuUfFxeEoO]i~$/.test(d.replace(/[\\^]/g,'')); let t=d.replace(/[\\^]/g,'').replace(/^(Yi|wu|qu)(?=.)/,'').replace(/^u~(?=.)/,''); t=t.replace(/ir$/,m=>/i~r$/.test(t)?'':m).replace(/i~r$/,''); if(/[aAiIuUfFxeEoO]~?[YNzwRrkcpmSs]$/.test(t)&&/~.$|[YN]$/.test(t)) t=t.slice(0,-1); t=t.replace(/(.)~$/,''); if(nas) t=t.slice(0,-1)+({k:'N',K:'N',g:'N',G:'N',c:'Y',C:'Y',j:'Y',J:'Y',w:'R',W:'R',q:'R',Q:'R',p:'m',P:'m',b:'m',B:'m'}[t.slice(-1)]||'n')+t.slice(-1); return t; };
const plain=s=>s.replace(/^zW/,'sT').replace(/^zw/,'st').replace(/^zR/,'sn').replace(/^z(?=.)/,'s').replace(/^R(?=.)/,'n');
async function which(){ const r=W.toSlp($('#mr').value.trim()); if(!r) return fill('#mw',[]); await open();
  const hit=roots.filter(x=>x.r===undefined?(x.r=bare(x.d),true):true).filter(x=>x.r===r||plain(x.r)===r||x.d.replace(/[\\^]/g,'')===r||x.r.replace(/[aiu]$/,'')===r);
  const CL=['BvAdi','adAdi','juhotyAdi','divAdi','svAdi','tudAdi','ruDAdi','tanAdi','kryAdi','curAdi'];
  const best=x=>(x.d==='qukf\\Y'?0:1); hit.sort((a,b)=>best(a)-best(b));
  fill('#mw',hit.map(x=>[`(${x.d} ${CL[+x.c.slice(0,2)-1]})`,`${W.toDeva(x.d)} ${W.toDeva(x.a)}, class ${+x.c.slice(0,2)}`])); if(!hit.length) fill('#mw',[['','no such root']]); }
$('#mr').onchange=()=>which().catch(fail);
$('#make').onsubmit=async e=>{ e.preventDefault(); const v=x=>$(x).value, k=v('#mk'), end=`${v('#mg')} ${v('#mc')} ${v('#mn')}`; turn++;
  try{ say('Opening the engine…'); await open(); let lisp;
    if(k==='noun'){ const s=W.toSlp(v('#ms').trim()); if(!s) return say('Give a stem in Devanagari or IAST, for example राम.');
      const m=s.match(/^(.+)([vm])at$/); lisp=v('#mg')!=='strI'&&m&&!['Bavat','mahat'].includes(s)?`(sup (:tadDita (:prAtipadika ${m[1]}) matup) ${end})`:`(sup (:${v('#mg')==='strI'&&/[AI]$/.test(s)&&!/^(lakzmI|SrI|tantrI|tarI|strI|DI|BI|hrI)$/.test(s)?'nyAp':'prAtipadika'} ${s}) ${end})`;
    }else{ if(!v('#mw')) await which(); if(!v('#mw')) return say('Give a root from the Dhātupāṭha, for example गम् or भू.');
      const d=`(:DAtu ${v('#mw')}${v('#mu')?` (upasarga ${v('#mu')})`:''})`, x=v('#mx'), more=/^S/.test(x)?' (lakAra la~w) (prayoga kartari)':'';
      lisp=k==='verb'?`(tiN ${d} (${v('#ml')} ${v('#mp')} ${v('#mo')} ${v('#mn')}))`:AVY.test(x)?`(kft ${d} ${x})`:`(sup (:kft ${d} ${x}${more}) ${end})`; }
    word=''; got=[]; $('#found').textContent=''; $('#more').hidden=true;
    const g=W.describe(lisp), all=await derive(lisp,g,g.cell,true);
    say(all.length>1?`The engine allows ${[...new Set(all)].join(', ')}. The first is shown.`:'');
  }catch(err){ fail(err); } };

function mode(m){ document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m)); $('#any').hidden=m!=='any'; $('#form').hidden=m==='any';
  if(m==='any'){ open().catch(fail); if(last) derive(last.lisp,last.g,last.cell).catch(fail); } else show(window.HA.nine()); }
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>mode(b.dataset.m));
document.addEventListener('script',()=>{ if(got.length) list(); });
})();
