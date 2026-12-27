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

// Any word: the engine that index.html carries
const zlib=require('zlib'),W=require('../src/words.js'),D8=fs.readFileSync(path.join(R,'engine/data/dhatupatha.tsv'),'utf8');
const eng=new Function(rd('engine/dist/engine.js')+';return wasm_bindgen')(); eng.initSync({module:zlib.gunzipSync(fs.readFileSync(path.join(R,'engine/dist/engine.wasm.gz')))});
const V=eng.Vidyut.init(); V.loadDhatupatha(D8); const F=eng.Finder.init(D8), known=new Set(rd('engine/data/shabdapatha.tsv').split('\n').slice(1).map(l=>l.split('\t')[0]));
const ev=l=>{ const r=V.evaluateLisp(l); return r.blocks.flatMap(b=>b.sections.flatMap(s=>s.kind==='table'?s.table.derivations.flat(2):s.derivations)); };
const find=x=>{ const w=W.toSlp(x), sp=s=>s.split('\n').filter(Boolean); return W.group([...sp(F.nouns(w)),...['',...F.prefixes(w).split(' ').filter(Boolean)].flatMap(p=>sp(F.verbs(w,p,0,F.roots())))],known,w); };
t('SLP1, Devanagari and IAST agree',()=>['रामेण','गच्छन्ति','संस्कृतम्','पितॄणाम्','ऐक्षत','अहःसु'].forEach(x=>{ assert.equal(W.toDeva(W.toSlp(x)),x); assert.equal(W.toSlp(H.iast(x)),W.toSlp(x)); }));
t('the engine derives the nine forms',()=>{ const q={ramah:'(sup (:prAtipadika rAma) puM praTamA eka)',ramau:'(sup (:prAtipadika rAma) puM praTamA dvi)',ramaah:'(sup (:prAtipadika rAma) puM praTamA bahu)',ramam:'(sup (:prAtipadika rAma) puM dvitIyA eka)',ramena:'(sup (:prAtipadika rAma) puM tftIyA eka)',bhavati:'(tiN (:DAtu (BU BvAdi)) (la~w kartari praTama eka))',atitheya:'(sup (:tadDita (:prAtipadika atiTi) QaY) puM praTamA eka)',kutratya:'(sup (:tadDita (:tadDita (:prAtipadika kim) tral) tyap) puM praTamA eka)',dhyayam:'(kft (:DAtu (DyE BvAdi)) Ramul)'};
  assert.equal(Object.keys(q).length,9); for(const id in q) assert.equal(W.norm(ev(q[id])[0].text),W.norm(W.toSlp(by(id).form.split(' ').pop())),id); });
t('the word search puts the expected analysis first',()=>{ const say=g=>(g.stem||g.root.root.replace(/[\\^]/g,'')+(g.krt?'+'+g.krt:'')+(g.root.up?'<'+g.root.up:''))+' '+g.cells[0].cell;
  const want={'रामेण':'rAma 3rd case singular','गच्छन्ति':'gamx~ 3rd person plural','विद्यया':'vidyA 3rd case singular','सीतायाः':'sItA 5th case singular','भगवान्':'Baga 1st case singular','दृष्ट्वा':'dfSi~r+ktvA ','आगच्छन्ति':'gamx~<AN 3rd person plural','राज्ञा':'rAjan 3rd case singular'};
  for(const x in want) assert.equal(say(find(x)[0]),want[x],x); });
t('every analysis that the search offers derives the word that was typed, and can be drawn',()=>['भवति','क्रियमाणम्','देवेषु','कर्तव्यम्'].forEach(x=>{ const w=W.norm(W.toSlp(x)); find(x).forEach(g=>g.cells.forEach(c=>{ const d=ev(c.lisp).find(y=>W.norm(y.text)===w); assert(d,c.lisp);
  const s=W.steps(d,H.iast).steps; assert(s.length>3); s.forEach(y=>{ assert(y.slots.length&&y.g); y.slots.forEach(z=>assert(H.ROLES[z.role])); }); })); }));
t('a word that is not Sanskrit script is refused',()=>{ assert.equal(W.toSlp('కమలం'),null); assert.equal(W.toSlp('xyz1'),null); });
t('the example form in examples/ is valid',()=>{ const x=JSON.parse(rd('examples/my-form-example.json')); H.check(x,JSON.parse(rd('data/sutras.json'))); });
