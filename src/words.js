// Turns a derivation of Prakriyā-Dīpikā into the steps that the machine shows. No DOM.
(function(root){
const TYPES={'saṃjñā':'s','adhikāra':'a','paribhāṣā':'a','vidhi':'v','niṣedha':'n','atideśa':'u'};
const text=s=>s.parts.map(p=>p.t).join('');
// The role of a term that rule s adds
const roleOf=s=>{ const [a,b,c]=s.split('.').map(Number); return a===3&&b===1&&c>=33&&c<=90?'vikarana':a===6&&b===4&&(c===71||c===72)||a===6&&b===1&&c===73?'agama':a===1&&b===4?'pada':'pratyaya'; };
function steps(der){
  let was=[], role=[]; const extra={};
  const out=der.steps.map(x=>{ const now=x.slots.map(text);
    if(!was.length) role=now.map(()=>'prakrti');
    else if(now.length!==was.length){ let i=0; while(i<now.length&&i<was.length&&now[i]===was[i]) i++; const n=now.length-was.length;
      if(n>0) role.splice(x.s==='6.4.71'||x.s==='6.4.72'?0:Math.min(i,role.length),0,...Array(n).fill(roleOf(x.s))); else { role.splice(Math.max(i,1),-n); if(!role.includes('prakrti')) role[0]='prakrti'; } }
    if(x.s==='1.4.59') role=['pada','prakrti']; if(now.length===1) role=['prakrti']; was=now; extra[x.s]=[x.sutra,TYPES[x.type]||'u',x.meaning];
    return {s:x.s,slots:x.slots.map((s,i)=>({role:role[i]||'pratyaya',parts:s.parts})),g:x.g}; });
  out[out.length-1].slots=[{role:'rupa',parts:[{t:der.form,it:false}]}];
  return {steps:out,extra};
}
const api={steps,TYPES}; if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.HW=api;
})(typeof self!=='undefined'?self:globalThis);
