// Runs the engine away from the page, so that the page stays responsive while it searches.
let F,V,job=0;
onmessage=async e=>{ const m=e.data;
  try{
    if(m.op==='init'){ wasm_bindgen.initSync({module:m.wasm}); V=wasm_bindgen.Vidyut.init(); V.loadDhatupatha(m.dhatu); F=wasm_bindgen.Finder.init(m.dhatu); postMessage({id:m.id,done:true,roots:F.roots()}); }
    else if(m.op==='eval'){ const r=V.evaluateLisp(m.lisp); const d=r.blocks.flatMap(b=>b.sections.flatMap(s=>s.kind==='table'?s.table.derivations.flat(2):s.derivations)); postMessage({id:m.id,done:true,error:r.error,list:d}); }
    else if(m.op==='stop') job++;
    else if(m.op==='find'){ const me=++job, n=F.roots(), split=s=>s?s.split('\n'):[], ps=['',...split(F.prefixes(m.word).replace(/ /g,'\n'))], size=60, total=ps.length*Math.ceil(n/size); let k=0;
      postMessage({id:m.id,list:split(F.nouns(m.word)),part:0});
      for(const p of ps) for(let i=0;i<n;i+=size){ await new Promise(r=>setTimeout(r)); if(me!==job) return; postMessage({id:m.id,list:split(F.verbs(m.word,p,i,i+size)),part:++k/total}); }
      postMessage({id:m.id,done:true,list:[],part:1}); }
  }catch(err){ postMessage({id:m.id,done:true,error:String(err&&err.message||err),list:[]}); }
};
