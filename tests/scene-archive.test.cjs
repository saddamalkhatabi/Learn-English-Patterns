const test=require('node:test'),assert=require('node:assert/strict');
const archive=require('../public/scene-archive.json');
const rows=[...require('../public/pilot.json').sentences,...require('../public/source-corpus.json').sentences,...require('../public/expansion-media.json').sentences];
const visible=new Set(['assistant-reviewed','visually_reviewed','imported-unreviewed']);
test('Scene practice covers every lesson with bilingual examples and positioned vocabulary',()=>{
 const fs=require('node:fs');
 const {asset,sha,webpSize}=require('../scripts/media-validation.cjs');
 const {scenes,topics}=require('../public/idea-scenes.json');
 const offline=new Map(require('../public/offline-manifest.json').media.map(row=>[row.path,row]));
 assert(scenes.length>=200);
 assert.equal(new Set(scenes.map(s=>s.sha256)).size,scenes.length);
 assert.equal(new Set(scenes.map(s=>s.taskEn)).size,scenes.length);
 const patternIds=new Set([...require('../public/pilot.json').patterns,...require('../public/expansion-media.json').patterns].map(p=>p.id));
 assert.deepEqual(new Set(scenes.flatMap(scene=>scene.patterns.filter(pattern=>pattern.en&&pattern.ar).map(pattern=>pattern.id))),patternIds);
 const morning=scenes.filter(scene=>scene.topic==='morning'&&!scene.curriculum);
 assert.equal(morning.length,6);
 assert(morning.every(scene=>scene.words.length>=8&&scene.words.filter(word=>Number.isFinite(word.x)).length>=7));
 assert(scenes.reduce((n,scene)=>n+scene.words.filter(w=>w.x!==undefined).length,0)>=970);
 for(const topic of ['routine','market','journey','classroom','team','civic','field','care','workshop','gathering']){
  const advanced=scenes.filter(scene=>scene.topic===topic&&!scene.curriculum);
  assert(advanced.length>=10,topic);
  for(const scene of advanced.slice(0,10)){
   assert(scene.patterns[0]?.en&&scene.patterns[0]?.ar,scene.id);
   assert(scene.words.filter(word=>word.x!==undefined).length>=2,scene.id);
  }
 }
 const verify=image=>{
  const file=asset(process.cwd(),image.path);
  assert.equal(sha(file),image.sha256);
  assert.deepEqual(webpSize(fs.readFileSync(file)),[image.width,image.height]);
  assert(offline.get(image.path)?.groups.includes('course'),image.id);
 };
 for(const scene of scenes){
  verify(scene);
  const conversation=scene.topic==='conversation';
  assert(scene.sentenceEn&&scene.sentenceAr&&scene.taskAr&&scene.words.length>=(conversation?2:4));
  assert(topics.some(topic=>topic.id===scene.topic),scene.id);
  assert(scene.words.every(word=>word.en&&word.ar&&['object','action','description','phrase'].includes(word.kind)),scene.id);
  for(const word of scene.words){
   assert((word.x===undefined&&word.y===undefined)||[word.x,word.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100),scene.id);
  }
  assert((conversation||scene.curriculum||scene.patterns.length>=2)&&scene.patterns.every(pattern=>patternIds.has(pattern.id)),scene.id);
 }
 const dialogues=new Map([...require('../public/dialogues.json').dialogues,...require('../public/english-practice.json').dialogues].map(d=>[d.id,d]));
 for(const [id,entry] of Object.entries(require('../public/conversation-scenes.json').scenes)){
  assert(dialogues.has(id),id);
  if(entry.cover)verify(entry.cover);
  for(const [turn,image] of Object.entries(entry.turns)){
   assert(+turn>0&&+turn<=dialogues.get(id).lines.length,id);
   verify(image);
  }
 }
});
test('coursebook photos use real lesson links and authored questions in the shared guide',()=>{
 const book=require('../content/curriculum/pre-a1.json');
 const {scenes}=require('../public/idea-scenes.json');
 const levels=require('../public/learning-levels.json').scenes;
 const guide=require('../public/scene-guide.js');
 const preA1=scenes.filter(scene=>scene.curriculum?.bookId===book.id);
 const fastLibrary=require('../public/curriculum-photo-scenes.json');
 const {asset,sha,webpSize}=require('../scripts/media-validation.cjs');
 const fs=require('node:fs');
 const fastPreA1=fastLibrary.scenes.filter(scene=>scene.curriculum.bookId===book.id);
 assert.deepEqual(fastPreA1.map(({thumbnail,...scene})=>scene),preA1);
 for(const {thumbnail,path} of fastPreA1){
  const file=asset(process.cwd(),thumbnail.path);
  assert.equal(sha(file),thumbnail.sha256);
  assert(webpSize(fs.readFileSync(file))[0]<=360);
  assert(fs.statSync(file).size<fs.statSync(asset(process.cwd(),path)).size);
 }
 assert.equal(preA1.length,24);
 assert.equal(preA1.filter(scene=>scene.curriculum.type==='review').length,2);
 const lessonPhotos=preA1.filter(scene=>scene.curriculum.type==='lesson');
 assert.deepEqual([...new Set(lessonPhotos.flatMap(scene=>scene.curriculum.lessonIds))].sort(),book.lessons.map(lesson=>lesson.id));
 assert.deepEqual([...new Set(preA1.filter(scene=>scene.curriculum.reviewQuestions?.length)
  .map(scene=>scene.curriculum.unitId))],book.units.map(unit=>unit.id));
 for(const scene of preA1){
  const {unitId,lessonIds,questions,reviewQuestions=[]}=scene.curriculum;
  assert(book.units.some(unit=>unit.id===unitId),scene.id);
  assert(lessonIds.every(id=>book.lessons.some(lesson=>lesson.id===id)),scene.id);
  assert.equal(levels[scene.id],book.level);
  const rounds=guide.make(scene,undefined,book.level).questions;
  assert.deepEqual(rounds.map(({en})=>en),[...questions,...reviewQuestions].map(({en})=>en));
  assert(rounds.slice(questions.length).every(round=>round.goal?.every(Boolean)),scene.id);
 }
});
test('scene archive covers every displayable binding with bilingual search topics and retained briefs',()=>{
 const topics=new Map(archive.topics.map(t=>[t.id,t]));
 const expected=rows.filter(s=>visible.has(s.image?.status)).map(s=>s.id).sort();
 assert.deepEqual(archive.scenes.map(s=>s.id).sort(),expected);
 for(const entry of archive.scenes){
  assert(entry.descriptionAr,entry.id);
  assert(!/[\u0600-\u06ff]/.test(entry.description),entry.id);
  assert(entry.keywords.every(k=>typeof k==='string'),entry.id);
  assert(entry.topics.length&&entry.topics.every(id=>topics.has(id)),entry.id);
  for(const id of entry.topics){assert(topics.get(id).ar&&topics.get(id).en)}
 }
 const bilingual=archive.scenes.find(s=>s.id==='want-01');
 assert(bilingual.keywords.includes('notebook')&&bilingual.keywords.includes('دفتر'));
 assert.match(bilingual.descriptionAr,/دفتر/);
});
test('every photo of a sentence has bilingual pins and matching timing for both voices',()=>{
 const {sentences}=require('../public/scene-vocabulary.json');
 const reviewed=require('../production/scene-word-maps.json');
 const detected=require('../production/scene-detected-words.json').scenes;
 const images=new Map(rows.map(row=>[row.id,row]));
 assert.deepEqual([...Object.keys(reviewed),...Object.keys(detected)].sort(),archive.scenes.map(scene=>scene.id).sort());
 for(const {id} of archive.scenes){
  const expected=reviewed[id]||detected[id];
  const {words,reviewed:manual}=sentences[id];
  const pins=words.filter(word=>word.x!==undefined||word.y!==undefined);
  assert(expected.length>0,id);
  assert.equal(manual,Boolean(reviewed[id]),id);
  assert.deepEqual(pins,expected,id);
  for(const word of pins){
   assert(word.en&&word.ar&&[word.x,word.y].every(point=>Number.isFinite(point)&&point>=0&&point<=100),id);
  }
  const row=images.get(id);
  for(const voice of ['male','female']){
   const recording=row.recordings[voice];
   assert.equal(recording.words.length,(recording.text||row.en).trim().split(/\s+/).length,id);
  }
 }
});
test('comparison panels cover all course patterns and have recorded samples with scenes',()=>{
 const patterns=new Set([...require('../public/pilot.json').patterns,...require('../public/expansion-media.json').patterns].map(p=>p.id));
 const comparisons=require('../public/comparisons.json');
 const sentences=new Map(rows.map(sentence=>[sentence.id,sentence]));
 const seen=new Set();
 assert.equal(new Set(comparisons.map(item=>item.id)).size,comparisons.length);
 for(const item of comparisons){
  assert.equal(new Set(item.patterns).size,item.patterns.length,item.id);
  assert.equal(item.examples.length,item.patterns.length,item.id);
  assert(item.options[item.answer],item.id);
  assert(item.samples.length>=2&&item.samples.length>=item.patterns.length,item.id);
  for(const [index,sample] of item.samples.entries()){
   const sentence=sentences.get(sample.sentenceId);
   assert(sentence,sample.sentenceId);
   if(index<item.patterns.length){
    assert.equal(sentence.pattern_id,item.patterns[index],item.id);
    seen.add(sentence.pattern_id);
   }else{
    assert(sample.form&&sentence.id.startsWith('ref-'),item.id);
   }
   for(const voice of ['male','female']){
    const recording=sentence.recordings[voice];
    assert(recording?.sha256&&recording.words.length===sentence.en.split(/\s+/).length,sample.sentenceId);
   }
   const scene=sentences.get(sample.sceneId||sample.sentenceId);
   assert(visible.has(scene?.image?.status),sample.sentenceId);
  }
 }
 assert.deepEqual(seen,patterns);
 assert([2,3,4,5].every(size=>comparisons.some(c=>c.samples.length===size)));
 assert.deepEqual(new Set(comparisons.map(c=>c.level)),new Set(['basic','intermediate','advanced']));
});
