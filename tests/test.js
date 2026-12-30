// Run: node tests/test.js
const assert=require('assert'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const S=JSON.parse(rd('data/sutras.json')),D=JSON.parse(rd('data/derivations.json')),H=require('../src/engine.js');
const t=(n,f)=>{f();console.log('ok -',n);};
const by=id=>D.find(d=>d.id===id), plain=w=>H.parseWord(w).map(s=>s.parts.filter(p=>!p.it).map(p=>p.t).join('')).join('+');
t('counts in the ISCLS 2027 paper: 9 forms, 95 steps, 51 sūtras',()=>{
  assert.equal(D.length,9); assert.equal(D.reduce((n,d)=>n+d.steps.length,0),95); assert.equal(Object.keys(S).length,51);
  assert.equal(new Set(D.flatMap(d=>d.steps.map(s=>s.s))).size,51); });
t('step counts in Table 1',()=>{ const n=(...a)=>a.reduce((x,id)=>x+by(id).steps.length,0);
  assert.deepEqual([n('dhyayam'),n('atitheya'),n('kutratya'),n('ramah','ramau','ramaah'),n('ramam','ramena'),n('bhavati')],[10,12,12,31,13,17]); });
t('Figure 1: ātitheyaḥ, step 9 of 12',()=>{ const d=by('atitheya');
  assert.deepEqual(d.steps.slice(0,9).map(s=>s.s),['1.2.45','4.4.104','1.2.46','2.4.71','1.3.3','1.3.9','7.1.2','6.4.148','7.2.117']);
  assert.equal(plain(d.steps[8].w),'आतिथ्+एय'); const b=H.bulbs(Object.keys(S),d,8);
  assert.equal(b['7.2.117'],'now'); assert.equal(b['4.1.2'],'wait'); assert.equal(b['1.1.38'],'off'); });
t('every derivation is valid and ends in its form',()=>D.forEach(d=>{ H.check(d,S); assert.equal(plain(d.steps.at(-1).w),d.form); assert.match(d.steps.at(-1).w,/\{rupa\}$/); }));
t('markers are struck through only before 1.3.9 removes them',()=>D.forEach(d=>d.steps.forEach((s,k)=>{ if(s.s==='1.3.9'){ assert(!s.w.includes('['),d.id); assert(d.steps[k-1].w.includes('['),d.id+' '+k); assert.equal(plain(s.w),plain(d.steps[k-1].w)); } })));
t('rāmau: 6.1.102 is blocked by 6.1.104 before 6.1.88',()=>{ const d=by('ramau'),i=d.steps.findIndex(s=>s.s==='6.1.104');
  assert.equal(d.steps[i-1].s,'6.1.102'); assert.equal(d.steps[i+1].s,'6.1.88'); assert.equal(H.bulbs(Object.keys(S),d,i)['6.1.102'],'blocked'); assert.equal(H.bulbs(Object.keys(S),d,i+1)['6.1.102'],'blocked'); });
t('a bulb jumps to its next firing',()=>{ const d=by('kutratya'); assert.equal(H.jump(d,'1.3.3',0),1); assert.equal(H.jump(d,'1.3.3',1),7); assert.equal(H.jump(d,'1.3.3',7),1); assert.equal(H.jump(d,'8.4.2',0),-1); });
t('IAST',()=>{ assert.equal(H.iast('ध्यायं ध्यायम्'),'dhyāyaṃ dhyāyam'); assert.equal(H.iast('तद्धितेष्वचामादेः'),'taddhiteṣvacāmādeḥ'); assert.equal(H.iast('एचोऽयवायावः'),'eco’yavāyāvaḥ'); });
t('Pratyayakośa references are a headword and a page of the 323-page book',()=>D.forEach(d=>d.steps.forEach(s=>{ if(s.k) assert(typeof s.k[0]==='string'&&Number.isInteger(s.k[1])&&s.k[1]>0&&s.k[1]<=323); })));
t('a faulty derivation is refused',()=>{ assert.throws(()=>H.check({id:'x',form:'x',steps:[{s:'9.9.9',w:'a{prakrti}'}]},S)); assert.throws(()=>H.parseWord('राम')); });
t('index.html is up to date and needs no network',()=>{ const h=rd('index.html'); assert(h.includes(rd('src/app.js'))&&h.includes(rd('src/engine.js'))); 
  assert.deepEqual(JSON.parse(h.match(/id="derivations">(.*?)<\/script>/s)[1]),D); assert(!/<link|<img|src="?https?:|url\(["']?http|fetch\(/.test(h.replace(/<script type="text\/plain" id="glue">.*?<\/script>/s,''))); });

t('the example form in examples/ is valid',()=>{ const x=JSON.parse(rd('examples/my-form-example.json')); H.check(x,JSON.parse(rd('data/sutras.json'))); });

// Any word
const vm=require('vm'),W=require('../src/words.js'),box={}; box.self=box; vm.createContext(box); vm.runInContext(rd('engine/prakriya-yantra.js'),box); const P=box.PD;
t('Any word: the usual analysis comes first and its steps can be shown',()=>{ for(const [w,b] of Object.entries({'रामेण':'राम','गच्छन्ति':'√गम्','ददाति':'√दा','अयम्':'इदम्','सख्युः':'सखि','श्रियै':'श्री','पन्थाः':'पथिन्','राज्ञः':'राजन्','कृत्वा':'√कृ + ktvā','आगच्छन्ति':'आ + √गम्','युनक्ति':'√युज्','अभविष्यत्':'√भू','बभूव':'√भू','हन्ति':'√हन्','जुहोति':'√हु','आह':'√ब्रू','उवाच':'√वच्','अकार्षीत्':'√कृ','मम':'अस्मद्'})){
  const g=P.find(w)[0]; assert.equal(g.base.flat().join(''),b,w); const r=P.derive(g.cells[0].x,P.stem(w))[0], d=W.steps(r); assert.equal(d.steps.at(-1).slots[0].role,'rupa');
  d.steps.forEach(s=>{ assert(H.ROLES[s.slots[0].role]&&s.slots.every(x=>H.ROLES[x.role]&&x.parts.length),w+' '+s.s); assert(d.extra[s.s][0]&&d.extra[s.s][2],s.s); }); } });
t('Any word: the parts of gacchanti have their roles',()=>{ const x=P.find('गच्छन्ति')[0].cells[0].x, d=W.steps(P.derive(x)[0]), roles=d.steps.map(s=>s.slots.map(x=>x.role).join()); assert(roles.includes('prakrti,pratyaya')&&roles.includes('prakrti,vikarana,pratyaya'),roles.join(' ')); });
t('no part of any other engine is inside',()=>assert(!/vidyut-|ambuda|WebAssembly/i.test(rd('index.html').replace(/base64,[\w+/=]+/g,'')+rd('README.md'))));
t('र् and the marker उ do not join on screen',()=>{ const s=H.parseWord('राम{prakrti} + र्{adesa}[उ]')[1]; assert.equal(H.show(s).map(p=>p.t).join(''),'र्\u200cउ'); assert.equal(H.iast('र्\u200c'),'r'); });

// Harkare's own layout
const M=require('../src/machine.js');
t('the dial follows the kind of ending',()=>assert.deepEqual(D.map(d=>M.kind(d)),['krt','tad','tad','sup','sup','sup','sup','sup','tin']));
t('the panels hold the eight adhyāyas once each',()=>assert.deepEqual(M.BLOCK.map(b=>b[0]).sort(),[1,2,3,4,5,6,7,8]));
