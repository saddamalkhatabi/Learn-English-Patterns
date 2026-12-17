const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const goals=require('../public/goal-library.js');
const sets=['pilot','expansion-media'].map(k=>require('../public/'+k+'.json'));
const patterns=sets.flatMap(d=>d.patterns);
const course=sets.flatMap(d=>d.sentences);
const refs=require('../public/source-corpus.json').sentences;
const rows=goals.collect(course,refs);
const normalized=s=>s.replace(/’/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
test('Goal rows resolve to unique examples and real patterns',()=>{
 assert.equal(rows.length,442);
 assert.equal(new Set(rows.map(s=>normalized(s.en))).size,rows.length);
 const known=new Set([...course,...refs].map(s=>normalized(s.en)));
 for(const row of rows){
  assert.ok(row.ar&&goals.types[row.type]&&[...row.goals].every(g=>goals.topics[g]));
  assert.ok(row.pid===0||patterns.some(p=>p.id===row.pid));
  if(row.fresh){
   assert.ok(row.practicePurpose.en&&row.goalRecall.en);
   assert.ok(!known.has(normalized(row.en)),row.en);
   assert.ok(!row.recordings);
  }
 }
});
test('Source membership includes overlap, with a distinct outside-both choice',()=>{
 for(const [source,count] of Object.entries({both:21,reference:39,pattern:408,free:34,outside:16})){
  assert.equal(rows.filter(r=>goals.matches(r,{source})).length,count);
 }
 for(const topic of ['p','t','e'])assert.ok(goals.matches(rows.find(r=>r.id==='ref-0585'),{topic,source:'both',type:'r',pattern:'9037'}));
 assert.ok(!goals.matches(rows.find(r=>r.id==='ref-0585'),{topic:'b'}));
});
test('Existing sentence, purpose and recall tracks resolve on disk',()=>{
 const purpose=require('../public/course-sentence-purposes.json'),recall=require('../public/reference-recall.json');
 const context=require('../public/reference-purpose-context.js'),audio=require('../public/reference-study-audio.js');
 const teaching=require('../public/teaching-core.js'),cues=require('../public/training-audio.json');
 function check(clip){
  assert.ok(clip?.path);
  assert.ok(fs.statSync(path.resolve(__dirname,'../public',clip.path)).size>0);
  if(clip.start_ms!=null)assert.ok(clip.end_ms>clip.start_ms);
 }
 for(const r of rows.filter(x=>!x.fresh)){
  const p=purpose[r.id],q=p?.question||recall[r.id];
  if(p)check(p);
  else{
   const text=context[r.id]?.[1]||audio.purposePrompt(r,teaching.describeReference(r,r.en)).en;
   const cue=cues[audio.cueId('purpose',text,'female')];
   assert.equal(cue?.text,text);
   check(cue);
  }
  for(const voice of ['male','female']){
   check(r.recordings[voice]);check(q.recordings[voice]);
   assert.ok(r.recordings[voice].words.length);
  }
 }
});
test('Study map preserves filters, stable source ids and unique branch ids',()=>{
 for(const topic of ['',...Object.keys(goals.topics)]){
  const list=rows.filter(r=>goals.matches(r,{topic}));
  const map=JSON.parse(JSON.stringify(goals.mindMap(list,patterns,topic)));
  const ids=new Set(),texts=new Set();
  function walk(n){
   assert.ok(!ids.has(n.id));ids.add(n.id);
   if(n.children)n.children.forEach(walk);
   else{
    texts.add(n.text);
    assert.ok(n.notes.html.includes(list.find(r=>r.en===n.text).id));
   }
  }
  walk(map.root);
  assert.equal(texts.size,list.length);
  if(topic)assert.equal(map.root.children.length,1);
 }
});
test('Personal route and six speaking tasks cover one hundred lines without duplication',()=>{
 const personal=rows.filter(r=>goals.matches(r,{topic:'a'}));
 assert.equal(personal.length,100);
 assert.equal(new Set(rows.filter(r=>r.pid).map(r=>r.pid)).size,180);
 assert.equal(personal.filter(r=>r.pid===0).length,8);
 const sections=goals.mindMap(personal,patterns,'a').root.children[0].children;
 assert.equal(sections.length,6);
 for(const [i,task] of Object.keys(goals.steps).entries()){
  const result=personal.filter(r=>goals.matches(r,{task,topic:'a'}));
  assert.ok(result.length>=5);
  assert.deepEqual(sections[i].children.map(n=>n.text),result.map(r=>r.en));
 }
});
test('Goal audio has both correct voices, texts, hashes and offline membership',()=>{
 const crypto=require('node:crypto'),audio=require('../public/goal-audio.json');
 const offline=new Map(require('../public/offline-manifest.json').media.map(r=>[r.path,r]));
 const fresh=rows.filter(r=>r.fresh);
 assert.equal(fresh.length,Object.keys(audio).length);
 for(const r of fresh){
  assert.ok(r.practicePurpose.ar&&r.goalRecall.ar);
  for(const [role,text] of Object.entries({sentence:r.en,purpose:r.practicePurpose.en,recall:r.goalRecall.en})){
   for(const [voice,id] of [['male','am_adam'],['female','af_bella']]){
    const clip=audio[r.id][role][voice];
    assert.equal(clip.text,text);
    assert.equal(clip.voice_id,id);
    assert.ok(clip.duration_ms>450);
    const data=fs.readFileSync(path.resolve(__dirname,'../public',clip.path));
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'),clip.sha256);
    assert.equal(offline.get(clip.path)?.sha256,clip.sha256);
    assert.ok(offline.get(clip.path).groups.includes('course'));
   }
  }
 }
});
test('Every recorded goal cue has an ordered acoustic span per displayed word',()=>{
 const plan=JSON.parse(require('node:child_process').execFileSync(process.execPath,['scripts/goal-alignment-plan.cjs'],{cwd:path.resolve(__dirname,'..')}));
 const timing=require('../public/goal-timing.json');
 for(const [key,[text,end]] of Object.entries(plan)){
  const [model,spans]=timing[key];
  assert.equal(model,text);
  assert.equal(spans.length,text.trim().split(/\s+/).length);
  let last=0;
  for(const [a,b] of spans){
   assert.ok(a>=last&&b>a,key);
   last=b;
  }
  if(end)assert.ok(last<=end-Number(key.split('@').at(-1)),key);
 }
});
test('Learn Anything Through AI preserves the approved order and distinguishes grammar from catalog membership',()=>{
 const selected=rows.filter(r=>goals.matches(r,{topic:'l'}));
 const units=require('../public/grammar-study.json').units;
 assert.equal(selected.length,20);
 assert.equal(selected.filter(r=>!r.pid).length,6);
 assert.equal(selected[0].en,'Can you explain that in simpler English?');
 assert.equal(selected.at(-1).en,'Can we continue from where we left off?');
 selected.forEach((r,i)=>{
  assert.equal(r.id,'learn-ai-'+String(i+1).padStart(2,'0'));
  assert.ok(units[r.grammarUnit]&&r.structure&&r.practicePurpose.ar&&r.goalRecall.en);
 });
});

test('essential phrases and combined goals use a unique union',()=>{
 const pick=topic=>rows.filter(r=>goals.matches(r,{topic}));
 assert.equal(pick('s').length,60);
 assert.equal(pick('s,v').length,new Set([...pick('s'),...pick('v')]).size);
 assert.equal(goals.mindMap(pick('s,v'),patterns,'s,v').theme,'circuit');
 assert.equal(goals.mindMap(pick('s,v'),patterns,'s,v').root.children.length,2);
});
