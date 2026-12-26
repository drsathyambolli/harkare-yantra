// Pure helpers for "Any word": SLP1 conversion, reading the engine's answers, ranking. No DOM.
(function(root){
const VO={a:'अ',A:'आ',i:'इ',I:'ई',u:'उ',U:'ऊ',f:'ऋ',F:'ॠ',x:'ऌ',X:'ॡ',e:'ए',E:'ऐ',o:'ओ',O:'औ'};
const MA={a:'',A:'ा',i:'ि',I:'ी',u:'ु',U:'ू',f:'ृ',F:'ॄ',x:'ॢ',X:'ॣ',e:'े',E:'ै',o:'ो',O:'ौ'};
const CO={k:'क',K:'ख',g:'ग',G:'घ',N:'ङ',c:'च',C:'छ',j:'ज',J:'झ',Y:'ञ',w:'ट',W:'ठ',q:'ड',Q:'ढ',R:'ण',t:'त',T:'थ',d:'द',D:'ध',n:'न',p:'प',P:'फ',b:'ब',B:'भ',m:'म',y:'य',r:'र',l:'ल',v:'व',S:'श',z:'ष',s:'स',h:'ह',L:'ळ'};
const OT={M:'ं',H:'ः','~':'ँ',"'":'ऽ'};
function toDeva(s){ let o='',c=false; for(const ch of s){ if('\\^'.includes(ch)) continue;
  if(CO[ch]){ if(c) o+='्'; o+=CO[ch]; c=true; } else if(VO[ch]!==undefined){ o+=c?MA[ch]:VO[ch]; c=false; } else { if(c) o+='्'; o+=OT[ch]||ch; c=false; } }
  return c?o+'्':o; }
const inv=m=>Object.fromEntries(Object.entries(m).filter(x=>x[1]).map(([a,b])=>[b,a]));
const iV=inv(VO),iM=inv(MA),iC=inv(CO),iO=inv(OT);
const IA=[['kh','K'],['gh','G'],['ch','C'],['jh','J'],['ṭh','W'],['ḍh','Q'],['th','T'],['dh','D'],['ph','P'],['bh','B'],['ai','E'],['au','O'],['ā','A'],['ī','I'],['ū','U'],['ṛ','f'],['ṝ','F'],['ḷ','x'],['ṅ','N'],['ñ','Y'],['ṭ','w'],['ḍ','q'],['ṇ','R'],['ś','S'],['ṣ','z'],['ṃ','M'],['ṁ','M'],['ḥ','H'],['’',"'"]];
// Devanagari or IAST -> SLP1; null if a character is neither
function toSlp(s){
  s=s.normalize('NFC').replace(/[\s\u200c\u200d।॥]/g,''); if(!s) return '';
  let o='';
  if(/[\u0900-\u097f]/.test(s)){ const c=[...s]; for(let i=0;i<c.length;i++){ const x=c[i],n=c[i+1];
      if(iC[x]){ o+=iC[x]; if(n==='्') i++; else if(iM[n]){ o+=iM[n]; i++; } else o+='a'; } else if(iV[x]||iO[x]) o+=iV[x]||iO[x]; else return null; } return o; }
  s=s.toLowerCase(); for(let i=0;i<s.length;){ const p=IA.find(a=>s.startsWith(a[0],i)); if(p){ o+=p[1]; i+=p[0].length; } else if(/[aiueokgcjtdnpbmyrlvsh']/.test(s[i])) o+=s[i++]; else return null; }
  return o;
}
function norm(s){ return [...s].map((c,i,a)=>{ const n=a[i+1]; if('NYRnmM'.includes(c)&&(n?'kKgGcCjJwWqQtTdDpPbB'.includes(n):'mM'.includes(c))) return 'M'; if(!n&&'dt'.includes(c)) return 't'; if(!n&&'sr'.includes(c)) return 'H'; return c; }).join(''); }
function sexp(s){ const t=s.match(/[()]|[^\s()]+/g)||[]; let i=0; const rd=()=>{ if(t[i]==='('){ i++; const l=[]; while(i<t.length&&t[i]!==')') l.push(rd()); i++; return l; } return t[i++]; }; return rd(); }

const LIN={puM:'masculine',strI:'feminine',napuMsaka:'neuter'}, VAC={eka:'singular',dvi:'dual',bahu:'plural'};
const VIB={praTamA:'1st case',dvitIyA:'2nd case',tftIyA:'3rd case',caturTI:'4th case',paYcamI:'5th case',zazWI:'6th case',saptamI:'7th case',samboDanam:'vocative'};
const PUR={praTama:'3rd person',maDyama:'2nd person',uttama:'1st person'}, PRA={kartari:'',karmaRi:'passive',BAve:'impersonal'};
const LAK={'la~w':'laṭ, present','li~w':'liṭ, perfect','lu~w':'luṭ, periphrastic future','lf~w':'lṛṭ, future','lo~w':'loṭ, imperative','laN':'laṅ, imperfect','la~N':'laṅ, imperfect','viDili~N':'vidhiliṅ, optative','ASIrli~N':'āśīrliṅ, benedictive','lu~N':'luṅ, aorist','lf~N':'lṛṅ, conditional'};
const opt=(l,k)=>{ const x=l.find(a=>Array.isArray(a)&&a[0]===k); return x&&x[1]; };
// One answer of the finder -> {base key, words for the reader, cell}
function describe(lisp){
  const e=sexp(lisp), d=x=>({root:x[1][0],gana:x[1][1],up:opt(x,'upasarga')});
  if(e[0]==='tiN'){ const r=d(e[1]),[la,pr,pu,va]=e[2]; return {kind:'verb',key:'v'+JSON.stringify(e[1])+la+pr,root:r,what:[LAK[la],PRA[pr]].filter(Boolean).join(', '),cell:`${PUR[pu]} ${VAC[va]}`,lisp}; }
  if(e[0]==='kft') return {kind:'krt',key:'k'+JSON.stringify(e),root:d(e[1]),krt:e[2],what:'indeclinable',cell:'',lisp};
  const b=e[1], cell=`${VIB[e[3]]} ${VAC[e[4]]}`;
  if(b[0]===':kft') return {kind:'krt',key:'k'+JSON.stringify(b)+e[2],root:d(b[1]),krt:b[2],what:LIN[e[2]]+((opt(b,'prayoga')==='karmaRi')?', passive':''),cell,lisp};
  if(b[0]===':tadDita') return {kind:'matup',key:'t'+b[1][1]+e[2],stem:b[1][1],what:LIN[e[2]],cell,lisp,voc:e[3]==='samboDanam'};
  return {kind:'noun',key:'n'+b[1]+e[2],stem:b[1],what:LIN[e[2]],cell,lisp,voc:e[3]==='samboDanam'};
}
// Groups the cells of one stem or root together and puts the likelier answers first
function group(list,known,word){
  const m=new Map();
  for(const l of list){ const x=describe(l); if(!m.has(x.key)) m.set(x.key,{...x,cells:[]}); m.get(x.key).cells.push({cell:x.cell,lisp:l,voc:x.voc}); }
  const score=g=>{ let s=g.kind==='verb'?20:g.kind==='krt'?30:g.kind==='matup'?38:known.has(g.stem)?10:50;
    if(g.root&&g.root.gana==='curAdi') s+=5; if(g.root&&g.root.up) s+=1; if(g.root&&g.root.root==='qukf\\Y') s-=1;
    if(g.kind==='krt'&&!/^(kta|ktavatu~|Satf~|SAnac|ktvA|tumu~n|tavya|anIyar|Ryat|yat)$/.test(g.krt)) s+=20;
    if(g.kind==='noun'){ if(/[AI]$/.test(g.stem)&&/y(A|AH|Am|E|os|oH)$/.test(word)&&word.startsWith(g.stem.slice(0,-1))&&g.stem.length<word.length-1&&!/Ay[AI]$/.test(g.stem)) s-=20;
      if(/[^t]f$|[eEoOU]$/.test(g.stem)) s+=25; if(/a$/.test(g.stem)&&g.stem!==word) s-=9; if(/([^aAiIuUfFxeEoO])[^aAiIuUfFxeEoO]$/.test(g.stem)||/[aAiIuU][tdpkgbDTBPKGCcjwWqQmR]$/.test(g.stem)&&!known.has(g.stem)) s+=15; if(g.cells.every(c=>c.voc)) s+=30; if(g.stem===word) s+=12; if(/(an|at|ant|as)$/.test(g.stem)&&!known.has(g.stem)) s+=6; if(!/a$/.test(g.stem)) s+=3; if(g.what!=='masculine') s+=1; }
    return s; };
  const out=[...m.values()]; out.forEach(g=>{ g.cells.sort((a,b)=>!!a.voc-!!b.voc); g.score=score(g); g.known=!/noun|matup/.test(g.kind)||known.has(g.stem); }); return out.sort((a,b)=>a.score-b.score);
}

const ITS={'1.3.2':1,'1.3.3':1,'1.3.5':1,'1.3.6':1,'1.3.7':1,'1.3.8':1};
// Which characters of an upadeśa a marker rule names
function mark(t,rule,set){ const real=[...t].map((c,i)=>i).filter(i=>!'\\^'.includes(t[i]));
  if(rule==='1.3.2'){ for(let i=1;i<t.length;i++) if(t[i]==='~'){ set.add(i); let j=i-1; while('\\^'.includes(t[j])) j--; set.add(j); } }
  else if(rule==='1.3.3'){ const l=real.filter(i=>!set.has(i)&&t[i]!=='~').pop(); if(l!==undefined&&CO[t[l]]) set.add(l); }
  else if(rule==='1.3.5') real.slice(0,2).forEach(i=>set.add(i));
  else if(real.length) set.add(real[0]); }
function parts(t,set){ const o=[]; [...t].forEach((c,i)=>{ const it=set.has(i),l=o[o.length-1]; if(l&&l.it===it) l.t+=c; else o.push({t:c,it}); }); return o.map(p=>({t:toDeva(p.t),it:p.it})).filter(p=>p.t); }
const NAME={prAtipadika:'prātipadika',pratyaya:'pratyaya',viBakti:'vibhakti',sup:'sup',tiN:'tiṅ',aNga:'aṅga',DAtu:'dhātu',Ba:'bha',pada:'pada',sArvaDAtuka:'sārvadhātuka',ArDaDAtuka:'ārdhadhātuka',vfdDa:'vṛddha',kft:'kṛt',tadDita:'taddhita'};
// Engine derivation -> steps in the form that the page draws
function steps(der,iast){
  const flat=[], walk=d=>{ (d.bases||[]).forEach(walk); flat.push(...d.history); }; walk(der);
  const nm=s=>NAME[s]||iast(toDeva(s)), out=[], types={}; let marks=[], prev=[];
  flat.forEach((h,k)=>{
    const code=h.rule.code, ash=h.rule.source==='ashtadhyayi', id=ash?code:h.rule.source+' '+code, terms=h.result;
    terms.forEach((t,i)=>{ if(!marks[i]||marks[i].t!==t.text) marks[i]={t:t.text,set:new Set(),vik:marks[i]&&marks[i].vik}; }); marks.length=terms.length;
    if(terms.length>prev.length){ const a=code.split('.').map(Number); if(ash&&a[0]===3&&a[1]===1&&a[2]>=33&&a[2]<=90) terms.forEach((t,i)=>{ if((t.addedSamjnas||[]).includes('pratyaya')) marks[i].vik=true; }); }
    if(ITS[code]&&ash) terms.forEach((t,i)=>{ if(t.wasChanged) mark(t.text,code,marks[i].set); });
    const slots=terms.map((t,i)=>({role:t.isAgama?'agama':marks[i].vik?'vikarana':(t.samjnas||[]).includes('pratyaya')?'pratyaya':(t.samjnas||[]).some(x=>x==='upasarga')?'pada':'prakrti',parts:parts(t.text,marks[i].set),raw:t.text})).filter(s=>s.raw&&s.parts.length);
    const plain=a=>a.map(t=>t.text).join(' '), changed=plain(terms)!==plain(prev), g=[];
    const say=x=>iast(toDeva(x)).replace(/ँ/g,'m̐');
    const insert=terms.length!==prev.length, keep=!prev.length||insert||!changed;
    if(!prev.length&&terms.length) g.push(`Start from ${terms.map(t=>say(t.text)).join(' + ')}.`);
    else if(terms.length>prev.length) terms.forEach(t=>{ if(t.wasChanged&&!prev.some(p=>p.text===t.text)) g.push(`${say(t.text)} is added.`); });
    else if(terms.length===prev.length) terms.forEach((t,i)=>{ if(t.text!==prev[i].text) g.push(t.text?`${say(prev[i].text)||'The empty place'} becomes ${say(t.text)}.`:`${say(prev[i].text)} is dropped.`); });
    else if(changed) g.push(`The form is now ${terms.map(t=>say(t.text)).join(' + ')}.`);
    terms.forEach(t=>{ const a=(t.addedSamjnas||[]); if(!a.length) return; const it=a.filter(x=>/it$/.test(x)&&x.length<=5), o=a.filter(x=>!it.includes(x)&&(x!=='pada'||code==='1.4.17'));
      if(it.length) g.push(`${say(t.text)||'It'} is marked ${it.map(nm).join(', ')}.`); if(o.length&&prev.length&&keep) g.push(`${say(t.text)||'It'} is called ${o.map(nm).join(', ')}.`); });
    if(ash&&code==='1.4.14') g.splice(0,9,'What ends in a sup or tiṅ suffix is a pada.');
    if(ash&&code==='8.4.68') g.splice(0,9,'The word is complete.');
    if(!g.length) g.push('The rule applies, but the form does not change.');
    if(ash&&!types[code]) types[code]=changed&&prev.length?'v':/^1\.[134]\./.test(code)&&terms.some(t=>(t.addedSamjnas||[]).length)?'s':'u';
    out.push({s:id,slots,g:g.join(' ')}); prev=terms;
  });
  if(out.length){ const l=out[out.length-1]; l.slots=[{role:'rupa',parts:[{t:toDeva(der.text),it:false}]}]; }
  return {steps:out,types};
}
const KRT={kta:'kta','ktavatu~':'ktavatu','Satf~':'śatṛ',SAnac:'śānac',ktvA:'ktvā','tumu~n':'tumun',tavya:'tavya',anIyar:'anīyar',Ryat:'ṇyat',yat:'yat',tfc:'tṛc','Rvu~l':'ṇvul',GaY:'ghañ','lyu~w':'lyuṭ',ktin:'ktin',Ramul:'ṇamul','Ramu~l':'ṇamul',lyap:'lyap'};
const api={KRT,toDeva,toSlp,norm,sexp,describe,group,steps,LIN,VAC,VIB,PUR,PRA,LAK};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.HW=api;
})(typeof window!=='undefined'?window:globalThis);
