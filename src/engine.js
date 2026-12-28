// Pure helpers: word-strip notation, sūtra order, bulb states, IAST. No DOM here, so Node can test it.
(function(root){
const ROLES={prakrti:'prakṛti',vikarana:'vikaraṇa',pratyaya:'pratyaya',adesa:'ādeśa',agama:'āgama',pada:'pada',rupa:'rūpa'};
// "राम{prakrti} + स्{pratyaya}[उ]" -> [{role, parts:[{t,it}]}]
function parseWord(w){
  return w.split(' + ').map(chunk=>{
    const parts=[]; let role=null, left=chunk;
    while(left){
      let m;
      if((m=left.match(/^\[([^\]]+)\]/))) parts.push({t:m[1],it:true});
      else if((m=left.match(/^([^{[\]]+)\{(\w+)\}/))){ if(role) throw Error('Two roles in one slot: '+chunk); role=m[2]; parts.push({t:m[1],it:false}); }
      else throw Error('Cannot read slot: '+chunk);
      left=left.slice(m[0].length);
    }
    if(!ROLES[role]) throw Error('Unknown role in slot: '+chunk);
    return {role,parts};
  });
}
// for display only: a zero-width non-joiner keeps र् and a following marker उ from joining into one shape
const show=slot=>slot.parts.map((p,n,a)=>({it:p.it,t:p.t+(n<a.length-1&&p.t.endsWith('्')?'\u200c':'')}));
const key=s=>s.split('.').map(Number);
const cmp=(a,b)=>{const x=key(a),y=key(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];};
// State of every bulb for derivation d at step i (0-based)
function bulbs(ids,d,i){
  const out={};
  for(const id of ids){
    const at=d.steps.map((s,k)=>s.s===id?k:-1).filter(k=>k>=0);
    out[id]= at.length===0?'off': at.includes(i)?'now': at.some(k=>k<i)?'done':'wait';
  }
  const st=d.steps[i];
  if(st.blocks) out[st.blocks]='blocked';
  d.steps.slice(0,i).forEach(s=>{ if(s.blockedBy&&out[s.s]==='done') out[s.s]='blocked'; });
  return out;
}
// Step to jump to when a bulb is pressed: the next firing after i, else the first
function jump(d,id,i){
  const at=d.steps.map((s,k)=>s.s===id?k:-1).filter(k=>k>=0);
  if(!at.length) return -1;
  const n=at.find(k=>k>i); return n===undefined?at[0]:n;
}
function check(d,sutras){
  if(!d||typeof d.id!=='string'||!d.form||!Array.isArray(d.steps)||!d.steps.length) throw Error('A derivation needs id, form and steps.');
  d.steps.forEach((s,k)=>{
    if(!s.s||!sutras[s.s]) throw Error(`Step ${k+1}: sūtra ${s.s} is not in the sūtra list.`);
    for(const x of [s.blocks,s.blockedBy]) if(x&&!sutras[x]) throw Error(`Step ${k+1}: sūtra ${x} is not in the sūtra list.`);
    parseWord(String(s.w||''));
  });
  return d;
}
const V={'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'};
const M={'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','े':'e','ै':'ai','ो':'o','ौ':'au'};
const C={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḻ'};
const X={'ँ':'m̐','ं':'ṃ','ः':'ḥ','ऽ':'’','।':'|'};
function iast(s){
  const ch=[...s.replace(/\u200c/g,'')]; let o='';
  for(let i=0;i<ch.length;i++){
    const c=ch[i],n=ch[i+1];
    if(C[c]){ o+=C[c]; if(n==='्') i++; else if(M[n]){o+=M[n];i++;} else o+='a'; }
    else o+=V[c]||X[c]||c;
  }
  return o;
}
const api={ROLES,parseWord,show,cmp,bulbs,jump,check,iast};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.HY=api;
})(typeof window!=='undefined'?window:globalThis);
