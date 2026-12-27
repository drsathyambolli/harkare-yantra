// "Any word": asks Prakriyā-Dīpikā, the engine by the same author, and hands its derivations to the machine.
(function(){
const $=s=>document.querySelector(s), W=window.HW, P=window.PD, H=window.HY, {el,skt,show}=window.HA, ROOTS=P.roots(), S=JSON.parse($('#sutras').textContent);
let word='', got=[], limit=2, last=null, ready=null, turn=0;
const say=x=>{ $('#say').textContent=x; }, small=t=>el('em','',t), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// The word list is made once, in small parts, so that the page stays alive
const prepare=()=>ready=ready||(async()=>{ let k=0; while((k=P.prepare(12))<1){ say(`Getting ready… ${Math.round(k*100)}%`); await new Promise(r=>setTimeout(r)); } say(''); })();
const base=(x,p)=>{ P.base(x).forEach(b=>p.append(Array.isArray(b)?skt(el('b'),b[0]):b)); return p; };
function list(){ const f=$('#found'); f.textContent='';
  got.slice(0,limit).forEach(g=>{ const r=el('div','a'), p=el('p','h'), c=el('div','cells'); if(g.note==='if a stem') p.append(small('if a stem: ')); base(g.x,p).append(small(', '+[g.what,g.note==='if a stem'?'':g.note].filter(Boolean).join(', ')));
    g.cells.forEach(y=>{ const b=el('button','',y.cell||'derive'); b.type='button'; b.setAttribute('aria-pressed',!!last&&same(y.x,last)); b.onclick=()=>{ derive(y.x); jump(); }; c.append(b); }); r.append(p,c); f.append(r); });
  const m=$('#more'); m.hidden=got.length<=limit; m.textContent=`Show ${got.length-limit} less likely`; }
$('#more').onclick=()=>{ limit=1e3; list(); };
const jump=()=>{ if(innerWidth<=1020) $('#play').scrollIntoView({block:'start'}); };
const label=x=>[P.base(x).map(b=>Array.isArray(b)?H.iast(b[0]):b).join(''),P.what(x),P.cell(x)].filter(Boolean).join(', ')+'. Derived by Prakriyā-Dīpikā, not by hand.';
function derive(x){ const all=P.derive(x,word), d=W.steps(all[0]), extra={}; for(const k in d.extra) if(!S[k]) extra[k]=d.extra[k];
  last=x; show({id:'any',engine:true,form:all[0].form,source:label(x),steps:d.steps,extra}); if(got.length) list(); return all.map(y=>y.form); }
const fail=e=>say(String(e&&e.message||e));
$('#ask').onsubmit=async e=>{ e.preventDefault(); const me=++turn; try{ const w=P.stem($('#word').value); got=[]; limit=2; last=null; list(); await prepare(); if(me!==turn) return; word=w; got=P.find($('#word').value); list();
    if(!got.length) return say(`No form found. The engine knows ${ROOTS.filter(r=>!r.caus).length} roots and the common kinds of stem. Check the spelling, undo any sandhi with the next word, or build the form from its parts.`);
    say(`${got.length} possible ${got.length===1?'analysis':'analyses'}, likelier ones first. Press one to derive it.`); derive(got[0].cells[0].x); }catch(err){ fail(err); } };

// Build from parts
const fill=(id,o)=>{ const s=$(id), was=s.value; s.textContent=''; o.forEach(([v,t])=>{ const p=el('option','',t); p.value=v; s.append(p); }); if(o.some(x=>String(x[0])===was)) s.value=was; };
fill('#mr',ROOTS.filter(r=>!r.caus).map(r=>[r.id,`${r.name} ${r.en} (${r.g})`]).sort((a,b)=>a[1].localeCompare(b[1],'sa')));
fill('#mu',[['','none'],...P.UP]); fill('#mp',[['kartari','kartari, active'],['karmaRi','karmaṇi, passive']]); fill('#mq',[['P','parasmaipada'],['A','ātmanepada']]);
fill('#mo',P.PER.map((x,i)=>[i,x])); fill('#mg',Object.entries(P.GEN)); fill('#mc',P.CASE.map((x,i)=>[i,x])); fill('#mn',P.NUM.map((x,i)=>[i,x]));
function root(){ const r=ROOTS[+$('#mr').value]; return $('#ma').value?ROOTS.find(x=>x.caus&&x.name===r.name&&x.en.startsWith('cause to '+r.en.split(',')[0])):r; }
function kind(){ const k=$('#mk').value; let R=root(); if(!R&&k!=='noun'){ $('#ma').value=''; R=root(); say('This version has no causative of that root.'); }
  if(k!=='noun'){ fill('#ml',($('#mp').value==='karmaRi'?R.passive:R.active).map(x=>[x,P.LA[x][2]])); fill('#mx',R.krts.map(x=>[x,P.KRT[x][3]])); }
  const ind=k==='krt'&&P.IND.includes($('#mx').value); document.querySelectorAll('#make label[class]').forEach(l=>l.hidden=!l.classList.contains(k)); if(ind) ['#mg','#mc'].forEach(x=>$(x).closest('label').hidden=true); $('#mn').closest('label').hidden=ind;
  $('#mq').closest('label').hidden=!(k==='verb'&&R.p==='U'&&$('#mp').value==='kartari'); }
$('#make').onchange=()=>{ say(''); kind(); }; kind();
$('#make').onsubmit=e=>{ e.preventDefault(); turn++; const v=x=>$(x).value, k=v('#mk'), up=v('#mu')||undefined, R=root(), end={g:v('#mg'),c:+v('#mc'),n:+v('#mn')}; word=''; got=[]; list(); say('');
  try{ let x; if(k==='noun'){ const stem=P.stem(v('#ms')); if(!P.can(stem,end.g)) return say('The engine does not decline that stem in that gender. Give the bare stem, for example राम, नदी or राजन्.'); x={k,stem,...end}; }
    else if(k==='verb'){ if(!v('#ml')) return say('The engine has no such forms for this root.'); x={k,root:R.id,la:v('#ml'),pr:v('#mp'),pa:v('#mp')==='karmaRi'?'A':R.p==='U'?v('#mq'):R.p,pu:+v('#mo'),n:end.n,up}; }
    else x=P.IND.includes(v('#mx'))?{k,root:R.id,kr:v('#mx'),up}:{k,root:R.id,kr:v('#mx'),up,...end};
    const all=derive(x); jump(); if(all.length>1) say(`Also allowed: ${all.slice(1).join(', ')}.`); }catch(err){ fail(err); } };

function mode(m){ document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m)); $('#any').hidden=m!=='any'; $('#form').hidden=m==='any';
  if(m==='any'){ prepare(); if(last) derive(last); } else show(window.HA.nine()); }
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>mode(b.dataset.m));
document.addEventListener('script',()=>{ if(got.length) list(); });
})();
