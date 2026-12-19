const test=require('node:test');
const assert=require('node:assert/strict');
const lab=require('../public/pattern-lab');
const maps=require('../public/study-map');
const content=require('../public/asking-content');
const catalog=require('../public/pattern-catalog.json').patterns;
const {createServer}=require('../server');

test('all catalog lessons include an authored AI row and preserve the source text',()=>{
 assert.equal(Object.keys(content.ai).length,180);
 for(const p of catalog){
  const id=p.planned_pattern_id||p.id;
  const table=lab.table(id,p.examples);
  assert.equal(table[p.examples.length?1:0][0],'حوار المساعد · AI');
  assert.ok(content.ai[id].every(Boolean));
  const sentences=new Set(table.map(r=>r.slice(1,4).filter(Boolean).join(' ')));
  p.examples.forEach(ex=>assert.ok(sentences.has(ex.en.trim().replace(/\s+/g,' '))));
  assert.equal(table.filter(r=>/^حوار [12] ·/.test(r[0])).length,5);
  assert.ok(table.every(row=>row.length===5&&/[ء-ي]/.test(row[4])),p.form);
  assert.ok(table.length<=100);
 }
 for(const row of require('../public/source-corpus.json').sentences){
  assert.equal(lab.table(0,[row])[0].slice(1,4).filter(Boolean).join(' '),row.en.trim().replace(/\s+/g,' '));
 }
});
test('editable tables escape text and reject arbitrary cells',()=>{
 const input={text:'<Test>',kind:'pattern',table:lab.table(1,[{en:'I want to <b> learn.',ar:'<img>'}])};
 const map=maps.build(input);
 assert.match(map.root.notes.html,/<thead>/);
 assert.doesNotMatch(map.root.notes.html,/<img>|<b>|<Test>/);
 assert.equal(map.root.notes.aiPurposes[0].label,'بدائل النمط');
 assert.throws(()=>maps.build({...input,table:[['bad']]}));
 assert.equal(content.phrases.length,176);
 assert.equal(lab.dialogues().children.filter(t=>t.children.length===4).length,12);
});
test('companion map works without a database, with direct editor CORS',async t=>{
 const server=createServer({});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const url='http://127.0.0.1:'+server.address().port+'/api/mind-maps/english-through-ai.mind-api30';
 const origin='https://mind-maps.yem1.com';
 const response=await fetch(url+'?bodyonly=1',{headers:{origin}});
 assert.equal(response.status,200);
 assert.equal(response.headers.get('access-control-allow-origin'),origin);
 const nodes=[];
 function walk(node){nodes.push(node);node.children?.forEach(walk)}
 walk((await response.json()).root);
 assert.equal(nodes.length,new Set(nodes.map(n=>n.id)).size);
 assert.equal(nodes.filter(n=>n.id.startsWith('lab')&&n.notes.html.includes('<table')).length,180);
 assert.equal((await fetch(url,{method:'POST'})).status,405);
 assert.equal((await fetch(url,{method:'HEAD'})).status,200);
});

test('every pattern has twelve complete, distinct field examples, a correction and an importable map purpose',()=>{
 const fields=require('../public/lab-fields');
 for(const p of catalog){
  const id=p.planned_pattern_id||p.id;
  const rows=fields.rows(id);
  assert.equal(rows.length,12,p.form);
  assert.equal(new Set(rows.map(row=>row.slice(1,4).join(' '))).size,12,p.form);
  assert.ok(rows.every(r=>r.length===5&&r.every(Boolean)&&/[?.!]$/.test(r[3])));
  const correction=lab.correction(id);
  assert.equal(correction.length,5);
  assert.notEqual(correction[1],correction[3]);
  const {root}=maps.build({text:p.form,kind:'pattern',lesson:String(id),table:rows,correction});
  assert.match(root.notes.html,/البرمجة/);
  assert.match(root.notes.html,/<del>/);
  assert.match(root.notes.aiPurposes[0].prompt,new RegExp('"lesson":"'+id+'"'));
 }
});

test('the AI exchange binds imported phrases to their pattern or selected sentence',()=>{
 const lesson='1:want-01';
 const rows=[['Business','I want to','compare','the offers.','أريد مقارنة العروض.']];
 const block=JSON.stringify({lesson,rows});
 assert.deepEqual(lab.importRows('```json\n'+block+'\n```',lesson),rows);
 assert.throws(()=>lab.importRows(block,'1'));
 assert.throws(()=>lab.importRows(JSON.stringify({lesson,rows:[['wrong']]}),lesson));
 assert.throws(()=>lab.importRows(JSON.stringify({lesson,rows:Array(61).fill(rows[0])}),lesson));
 assert.ok(lab.prompt(lesson,'I want to + verb','I want to compare prices.','Business').includes(lesson));
});

test('a duplicated token can be replaced in place and neighbours swapped without rebuilding',()=>{
 const {toggleTile,swapTile,wordOrderMatches}=require('../public/learning-practice');
 const words=['I','think','I','can.'],order=[2,1,0,3];
 assert.ok(wordOrderMatches(words,order));
 toggleTile(order,1);
 assert.deepEqual(order,[2,null,0,3]);
 assert.ok(!wordOrderMatches(words,order));
 toggleTile(order,1);
 assert.ok(wordOrderMatches(words,order));
 swapTile(order,2);
 assert.deepEqual(order,[2,1,3,0]);
 swapTile(order,2);
 assert.ok(wordOrderMatches(words,order));
});

test('backups preserve learning storage and roll back writes on failed map transaction',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const local=new Map([['nasaq-v1','old'],['unrelated','keep'],['ep-lab-v1:1','[]']]);
 const session=new Map([['patterns-recent-photo-terms','[]']]);
 const storage=m=>({get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 const env={module:{exports:{}},EPStudyMap:maps,localStorage:storage(local),sessionStorage:storage(session),
  epMapStore:async()=>[{id:'one',created:1,root:{text:'Study'}}]};
 vm.runInNewContext(fs.readFileSync('public/learner-backup.js','utf8'),env);
 const backup=env.module.exports;
 const data=backup.parse(JSON.stringify(await backup.snapshot()));
 assert.equal(data.values.unrelated,undefined);
 assert.equal(data.maps.length,1);
 assert.equal(data.session['patterns-recent-photo-terms'],'[]');
 assert.equal(data.values['ep-lab-v1:1'],'[]');
 local.set('nasaq-v1','current');
 env.epMapStore=async()=>{throw Error('quota')};
 await assert.rejects(backup.restore(data));
 assert.equal(local.get('nasaq-v1'),'current');
 assert.equal(backup.parse(JSON.stringify({schema:1,project:data.project,values:{}})).maps.length,0);
 assert.throws(()=>backup.parse(JSON.stringify({...data,values:{unrelated:'fail'}})));
});

test('course map keeps every lesson node, previews three core rows and separates the full CSV',()=>{
 const all=['pilot','expansion-media'].flatMap(name=>require('../public/'+name+'.json').sentences);
 const children=catalog.map(p=>{
  const id=p.planned_pattern_id||p.id;
  const rows=all.filter(r=>r.pattern_id===id);
  return {text:p.form,kind:'pattern',lesson:String(id),children:rows.map(r=>({text:r.en,kind:'sentence'})),...lab.mapTables(id,rows)};
 });
 const tree={text:'Library',kind:'library',children};
 assert.ok(maps.hasCsv(tree));
 const light=maps.withoutCsv(tree);
 assert.equal(maps.hasCsv(light),false);
 assert.deepEqual(maps.parts(light).map(p=>p.children.length),maps.parts(tree).map(p=>p.children.length));
 let count=0;
 for(const piece of maps.parts(tree)){
  const map=maps.build(piece);
  assert.deepEqual(map.noteProfile.editors,['html','csv']);
  for(const [index,node] of map.root.children.entries()){
   const input=piece.children[index];
   assert.equal(node.children.length,12);
   assert.equal(node.notes.csv.length,93);
   assert.deepEqual(node.notes.csv[0],lab.headings);
   assert.equal(node.notes.html.match(/<td /g).length,15);
   assert.deepEqual(input.table.map(row=>row.slice(1,4).filter(Boolean).join(' ')),input.children.slice(0,3).map(r=>r.text.trim().replace(/\s+/g,' ')));
   assert.ok(node.notes.aiPurposes.some(goal=>goal.label.includes('CSV')));
   count+=node.children.length;
  }
 }
 assert.equal(count,2160);
 const small=maps.build(light.children[0]).root;
 assert.equal(small.children.length,12);
 assert.equal(small.notes.csv,undefined);
 assert.deepEqual(small.noteEditors,['html']);
 assert.ok(!small.notes.aiPurposes.some(goal=>goal.label.includes('CSV')));
});
test('CSV is editable literal text and rejects malformed input',()=>{
 const csv=[['=1+2','@name','-2','+4','معنى']];
 const node=maps.build({text:'Example',csv}).root;
 assert.deepEqual(node.notes.csv[1],["'=1+2","'@name","'-2","'+4",'معنى']);
 assert.throws(()=>maps.build({text:'Example',csv:[[{}]]}));
 assert.throws(()=>maps.build({text:'Example',csv:Array(101).fill(csv[0])}));
});
