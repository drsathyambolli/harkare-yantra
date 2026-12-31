// Run: node tests/test.js
const assert=require('assert'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const S=JSON.parse(rd('data/sutras.json')),D=JSON.parse(rd('data/derivations.json')),H=require('../src/engine.js');
const t=(n,f)=>{f();console.log('ok -',n);};
const N9=D.filter(d=>d.group==='Harkare'||d.group==='Paradigm'); const S51=[...new Set(N9.flatMap(d=>d.steps.map(s=>s.s)))];
const by=id=>D.find(d=>d.id===id), plain=w=>H.parseWord(w).map(s=>s.parts.filter(p=>!p.it).map(p=>p.t).join('')).join('+');
t('counts in the ISCLS 2027 paper: 9 forms, 95 steps, 51 sūtras',()=>{
  assert.equal(N9.length,9); assert.equal(N9.reduce((n,d)=>n+d.steps.length,0),95); assert.equal(S51.length,51); JSON.parse(rd('data/nine.json')).forEach(x=>assert.deepEqual(by(x.id).steps,x.steps)); });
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

t('no Any word tab and no engine inside',()=>assert(!/Any word|PRAKRIYA|window\.PD|data-m=/.test(rd('index.html'))));
t('र् and the marker उ do not join on screen',()=>{ const s=H.parseWord('राम{prakrti} + र्{adesa}[उ]')[1]; assert.equal(H.show(s).map(p=>p.t).join(''),'र्\u200cउ'); assert.equal(H.iast('र्\u200c'),'r'); });

// Harkare's own layout
const M=require('../src/machine.js');
t('the dial follows the kind of ending',()=>assert.deepEqual(N9.map(d=>M.kind(d)).sort(),['krt','sup','sup','sup','sup','sup','tad','tad','tin']));
t('the panels hold the eight adhyāyas once each',()=>assert.deepEqual(M.BLOCK.map(b=>b[0]).sort(),[1,2,3,4,5,6,7,8]));

t('116 forms, 237 sūtras, every sūtra is used',()=>{ assert.equal(D.length,116); assert.equal(Object.keys(S).length,237); assert.equal(new Set(D.map(d=>d.id)).size,116); assert.deepEqual([...new Set(D.flatMap(d=>d.steps.map(s=>s.s)))].sort(H.cmp),Object.keys(S)); });
t('a blocked sūtra and the one that blocks it point to each other',()=>D.forEach(d=>d.steps.forEach((s,k)=>{ if(s.blockedBy) assert.equal(d.steps[k+1].blocks,s.s,d.id); })));
t('forms of the poem: 26 of the thesis and 20 nouns, each with canto, verse and line',()=>{ const n=g=>D.filter(d=>d.group===g); assert.equal(n('Thesis').length,26); assert.equal(n('Poem').length,20);
  assert.deepEqual([...n('Thesis'),...n('Poem')].filter(d=>!d.at).map(d=>d.id),['utkah']); D.filter(d=>d.at).forEach(d=>{ assert.match(d.at,/^[1-5]\/\d+$/); assert(d.verse); }); });
