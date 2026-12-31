// Harkare's own layout, drawn after the photograph in Huet's lecture of 2019:
// adhyāyas 6-8 above, 3-5 in the middle, 2 and 1 below, one panel for each pāda, and steps going down for 8.2-8.4.
(function(root){
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII'];
const TOPIC={'6.1':'अभ्यासः','6.3':'समासः','7.1':'आदेशः','7.3':'आगमः','3.4':'तिङ्','4.1':'सुप्, स्त्री','2.1':'समासः','2.3':'कारकम्','1.4':'कारकम्'};
const DIAL=[['sup','सुप्'],['tin','तिङ्'],['krt','कृत्'],['tad','तद्धित']];
// [adhyāya, grid row of its name, first pāda column]
const BLOCK=[[6,1,2],[7,1,6],[8,1,10],[3,4,2],[4,4,6],[5,4,10],[2,7,6],[1,9,6]];
// The kind of ending a derivation is about, for the dial
function kind(d){ if(d.sec==='sandhi'||d.sec==='sam') return ''; const has=r=>d.steps.some(s=>r.test(s.s)); return has(/^(4\.[234]|5\.)/)?'tad':has(/^3\.4\.(77|78)$/)?'tin':has(/^3\.(1\.(9[1-9]|1\d\d)|[23]\.\d+|4\.([1-6]?\d|7[0-6]))$/)?'krt':'sup'; }
// make(id) gives the lamp for one sūtra; el and skt are the page's own helpers
function build(box,ids,d,make,el,skt){
  box.textContent='';
  const put=(e,row,col,span=1,rows=1)=>{ e.style.gridArea=`${row} / ${col} / span ${rows} / span ${span}`; box.append(e); return e; };
  const side=(dev,en,row,col,rows,key)=>{ const e=el('div','side'); e.dataset.side=key; const t=el('span','v'); t.append(skt(el('span'),dev)); if(en) t.append(' '+en); e.append(t); put(e,row,col,1,rows); };
  side('प्रक्रिया','',1,1,3,'678'); side('प्रत्ययाः','',4,1,3,'345'); side('प्रकृतिः','STEM',7,5,2,'2'); side('संज्ञा','TERM',9,5,2,'1');
  const band=(t,row,col,span)=>put(skt(el('div','band'),t),row,col,span);
  band('अङ्गाधिकारः',2,5,5); band('पदाधिकारः',2,10,4); band('कृत्',5,2,4); band('तद्धितः',5,6,8);
  const pada=(a,p)=>{ const k=`${a}.${p}`, e=el('div','pada'); e.dataset.pada=k; const h=el('div','ph'); h.append(el('b','',String(p))); if(TOPIC[k]) h.append(skt(el('small'),TOPIC[k])); e.append(h);
    const l=el('div','lamps'); ids.filter(id=>id.startsWith(k+'.')).forEach(id=>l.append(make(id))); e.append(l); return e; };
  for(const [a,row,col] of BLOCK){
    put(el('div','ad',ROMAN[a]),row,col,4);
    const at=row+(row<7?2:1);
    if(a!==8){ for(let p=1;p<=4;p++) put(pada(a,p),at,col+p-1); continue; }
    put(pada(8,1),at,col);
    const st=el('div','stair'); st.append(skt(el('div','sh'),'पूर्वत्रासिद्धम्')); for(let p=2;p<=4;p++){ const e=pada(8,p); e.classList.add('st'+p); st.append(e); } put(st,at,col+1,3);
  }
  const w=el('div','wood dialbox'), dial=el('div','dial'), k=kind(d); DIAL.forEach(([id,t],n)=>{ const e=skt(el('span','d'+n+(id===k?' on':'')),t); dial.append(e); });
  const knob=el('i','knob k'+DIAL.findIndex(x=>x[0]===k)); dial.append(knob); w.append(dial); put(w,7,1,4,4);
  const n=el('div','wood cap'); n.append(el('p','','Drawn after the photograph in Gérard Huet’s lecture, 2019. One panel for each pāda. The dial shows the kind of ending, which is our guess.')); put(n,7,10,4,4);
}
// Lights the panel and the side label of the sūtra at work
function light(box,id){ const [a,p]=id.split('.'); box.querySelectorAll('.pada').forEach(e=>e.classList.toggle('lit',e.dataset.pada===`${a}.${p}`)); box.querySelectorAll('.side').forEach(e=>e.classList.toggle('lit',e.dataset.side.includes(a)));
  const s=box.parentElement, e=box.querySelector('.lit.pada'); if(e&&s&&s.scrollWidth>s.clientWidth) s.scrollLeft=e.offsetLeft-s.clientWidth/2; }
const api={kind,build,light,BLOCK}; if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.HM=api;
})(typeof window!=='undefined'?window:globalThis);
