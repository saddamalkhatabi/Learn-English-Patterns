const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const path=require('node:path');
const {normalize,includesTerm}=require('../public/vocabulary-core.js');
const {describeReference}=require('../public/teaching-core.js');
const {makeReferenceStudy}=require('../scripts/reference-study.cjs');
const corpus=require('../public/source-corpus.json').sentences;
const course=[require('../public/pilot.json'),require('../public/expansion-media.json')];
const study=require('../public/reference-study.json');
const atlas=require('../public/vocabulary-index.json');

test('every course sentence can play a recorded purpose and new prompts match their recorded audio',()=>{
 const prompts=require('../public/course-sentence-purposes.json');
 const recordings=require('../public/training-audio.json');
 const {forCourseSentence}=require('../public/purpose-tree.js');
 const {cueId}=require('../public/reference-study-audio.js');
 const verify=cue=>assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../public',cue.path))).digest('hex'),cue.sha256);
 for(const row of course.flatMap(part=>part.sentences)){
  const recording=prompts[row.id]?.path||recordings[`purpose-category-${forCourseSentence(row)}-female`]?.path;
  assert(recording&&fs.existsSync(path.join(__dirname,'../public',recording)),row.id);
 }
 for(const [id,[ar,en]] of Object.entries(require('../content/course-example-purposes.json'))){
  const prompt=prompts[id];
  if(prompt.en!==en)continue;
  const cue=recordings[cueId('purpose',en,'female')];
  assert.equal(prompt.ar,ar,id);
  assert.equal(prompt.path,cue.path,id);
  assert.equal(cue.text,en);
  verify(cue);
 }
});

test('guided listening stores separate positions and the core sequence plays only example sentences',()=>{
 const positions=new Map();
 const dependencies={
  EPReferenceStudyAudio:require('../public/reference-study-audio.js'),
  referenceStudySentenceTrack:(row,voice)=>({text:row.en,recording:row.recordings[voice]}),
  localStorage:{getItem:key=>positions.get(key),setItem:(key,value)=>positions.set(key,value)},
  trainingAudioReady:{then(){}},pilotReady:{then(){}},window:{addEventListener(){}},
  document:{body:{dataset:{}}},stopSpeech(){},PILOT:{},COURSE_CATALOG:{}
 };
 const load=()=>vm.createContext({...dependencies});
 const source=fs.readFileSync(require.resolve('../public/reference-guided.js'),'utf8');
 const guide=load();
 vm.runInContext(source,guide);
 const stories=['ref-0001','ref-0002'];
 guide.saveReferenceListening({slot:guide.referenceListeningSlot('purpose',false),ids:stories,
  index:1,stage:4,track:1,resume:{seconds:2.1}});
 guide.saveReferenceListening({slot:guide.referenceListeningSlot('study',false),ids:stories,
  index:0,stage:2,track:3,resume:{seconds:1.2}});
 const reopened=load();
 vm.runInContext(source,reopened);
 assert.equal(reopened.referenceListeningCheckpoint('purpose',false).seconds,2.1);
 assert.equal(reopened.referenceListeningCheckpoint('study',false).track,3);
 assert.equal(reopened.referenceListeningCheckpoint('study',true),null);
 const [base,...examples]=course[0].sentences.filter(row=>row.pattern_id===5);
 const tracks=reopened.referenceGuidedTrackList({lesson:{base,examples},voice:'female',full:false},5);
 assert.deepEqual(Array.from(tracks,track=>track.row.id),[base,...examples].map(row=>row.id));
 assert(tracks.every(track=>track.kind==='sentence'&&track.recording.path));
 reopened.saveReferenceListening({slot:reopened.referenceListeningSlot('study',false),complete:true});
 assert.equal(reopened.referenceListeningCheckpoint('study',false),null);
 assert.equal(reopened.referenceListeningCheckpoint('purpose',false).index,1);
});

test('direct listening keeps reference order and inserts only the matching course examples when enabled',()=>{
 const guide=vm.createContext({
  EPReferenceStudyAudio:require('../public/reference-study-audio.js'),
  EPVocabulary:require('../public/vocabulary-core.js'),
  referenceStudySentenceTrack:(row,voice)=>({text:row.en,recording:row.recordings[voice]}),
  referencePlayer:{rows:new Map(corpus.map(row=>[row.id,row])),
   ready:row=>['male','female'].every(voice=>row?.recordings?.[voice]?.path)},
  englishDisplay:text=>text,
  PILOT:{sentences:course.flatMap(part=>part.sentences)},
  COURSE_CATALOG:require('../public/pattern-catalog.json'),
  trainingAudioReady:{then(){}},pilotReady:{then(){}},
  window:{addEventListener(){}},stopSpeech(){},corpus,study
 });
 vm.runInContext(fs.readFileSync(require.resolve('../public/reference-guided.js'),'utf8'),guide);
 vm.runInContext('referenceDirectLinks=buildReferenceDirectLinks(corpus,COURSE_CATALOG.patterns,study)',guide);
 const ids=['ref-0001','ref-0002','ref-0007'];
 const tracks=(id,enabled)=>Array.from(guide.referenceGuidedTrackList({
  lesson:guide.referenceDirectLesson(id,enabled),voice:'male',full:false
 },6));
 assert.deepEqual(ids.flatMap(id=>tracks(id,false).map(track=>track.row.id)),ids);
 const first=tracks(ids[0],true),second=tracks(ids[1],true);
 assert.deepEqual(first.map(track=>track.row.id),['ref-0001',...course[0].sentences.filter(row=>row.pattern_id===5).slice(1).map(row=>row.id)]);
 assert.equal(second[0].row.id,'ref-0002');
 assert(second.slice(1).every(track=>track.row.pattern_id===105));
 assert.deepEqual(tracks(ids[2],true).map(track=>track.row.id),[ids[2]]);
 assert([...first,...second].every(track=>track.kind==='sentence'&&track.recording.path));
 assert.deepEqual(tracks(5,false).map(track=>track.row.id),['this-01']);
 assert.equal(tracks(5,true).length,12);
 assert.notEqual(guide.referenceListeningSlot('direct',false),guide.referenceListeningSlot('direct',false,true));
 assert.notEqual(guide.referenceListeningSlot('direct',true,true),guide.referenceListeningSlot('direct',false,true));
 const share=require('../public/share-model.js');
 const plan=share.normalize('reference-plan',{plan:{version:1,directExamples:true}}).plan;
 assert.equal(plan.sentenceStrategy,'direct');
 assert.equal(plan.patternStrategy,'direct');
 assert.equal(plan.directExamples,true);
});

test('reference expansions reuse a matching course pattern and separate easily confused constructions',()=>{
 const hasExamples=ids=>ids.every(id=>Object.hasOwn(study.examples,id));
 assert.equal(study.rows['ref-0004'].lessonId,2);
 assert.equal(study.rows['ref-0004'].group,'obligation');
 assert.equal(study.rows['ref-0008'].lessonId,114);
 assert.equal(study.rows['ref-0009'].lessonId,107);
 assert.equal(study.rows['ref-0010'].lessonId,1);
 assert.equal(study.rows['ref-0013'].group,'offer');
 assert.equal(study.rows['ref-0020'].group,'permission');
 assert(study.rows['ref-0020'].examples.includes('study-service-return'));
 assert.equal(study.rows['ref-0023'].group,'optional');
 assert.equal(study.rows['ref-0054'].group,'accustomed');
 assert(!study.rows['ref-0054'].examples.includes('ref-0045'));
 assert.equal(study.rows['ref-0276'].group,'up-all-night');
 assert(hasExamples(study.rows['ref-0276'].examples));
 assert.notEqual(study.rows['ref-0483'].lessonId,9127);
 assert.equal(study.rows['ref-0632'].lessonId,9127);
 assert.notEqual(study.rows['ref-0378'].lessonId,9106);
 const adjective=corpus.find(row=>row.en==='This is rather expensive.');
 assert.notEqual(study.rows[adjective.id].lessonId,5);
 assert.equal(study.rows['ref-0936'].group,'question-tag');
 assert.match(study.groups['past-habit'].caution[1],/did/);
});

test('every study example, pattern link and word resolves to the material shown',()=>{
 const levels=require('../public/learning-levels.json').sentences;
 const expected=makeReferenceStudy(corpus,course,levels);
 const examples=new Map([...corpus,...course.flatMap(book=>book.sentences),...Object.values(study.examples)].map(row=>[row.id,row]));
 const patterns=new Set(course.flatMap(book=>book.patterns.map(pattern=>pattern.id)));
 const entries=new Map([...atlas.entries,...atlas.regional].map(entry=>[entry.id,entry]));
 for(const origin of corpus){
  const row=study.rows[origin.id],validSources=new Set([origin.id,...row.examples]);
  assert.deepEqual(row.examples,expected.rows[origin.id].examples,origin.id);
  if(row.lessonId)assert(patterns.has(row.lessonId),origin.id);
  if(row.group)assert(study.groups[row.group],origin.id);
  const text=row.examples.map(id=>normalize(examples.get(id).en));
  assert(!text.includes(normalize(origin.en)),origin.id);
  assert.equal(text.length,new Set(text).size,origin.id);
  for(const id of row.terms){
   const entry=entries.get(id);
   assert(entry?.ar&&entry.sourceIds.some(index=>validSources.has(atlas.sources[index].id)),origin.id+' '+id);
  }
  if(row.comparison)assert(describeReference(origin).form,origin.id);
 }
});

test('regional study pairs cite a usage source and are indexed with both forms in context',()=>{
 const expected=makeReferenceStudy(corpus,course,require('../public/learning-levels.json').sentences);
 for(const example of Object.values(expected.examples).filter(row=>row.uk)){
  assert.match(example.source,/^https:\/\/dictionary\.cambridge\.org\//);
  const index=atlas.sources.findIndex(source=>source.id===example.id);
  assert(index>=0,example.id);
  const source=atlas.sources[index];
  assert.equal(source.uk,example.uk);
  assert.equal(source.referenceId,example.referenceId);
  const pairs=atlas.regional.filter(entry=>entry.sourceIds.includes(index));
  assert(pairs.length,example.id);
  for(const entry of pairs){
   assert(includesTerm(source.en,entry.en),example.id+' '+entry.en);
   assert(includesTerm(source.uk,entry.uk),example.id+' '+entry.uk);
  }
 }
});

test('contextual vocabulary uses different sentences and excludes basic auxiliaries and contractions',()=>{
 const {studyWords,eligibleWord}=require('../public/reference-study-audio.js');
 const entries=new Map([...atlas.entries,...atlas.regional].map(entry=>[entry.id,entry]));
 const rows=new Map([...corpus,...course.flatMap(book=>book.sentences),...Object.values(study.examples)]
  .map(row=>[row.id,row]));
 for(const word of ['is',"it's",'was','be']){
  assert(!eligibleWord({en:word,ar:'معنى',pos:'VERB'}),word);
 }
 for(const id of ['ref-0001','ref-0004','ref-0020','ref-0632']){
  const {terms,examples}=study.rows[id];
  const selected=studyWords(terms,entries,atlas.sources,key=>rows.get(key),[id,...examples].map(key=>rows.get(key)));
  assert(selected.length>2,id);
  assert.equal(new Set(selected.map(item=>normalize(item.row.en))).size,selected.length);
  for(const term of selected)assert(includesTerm(term.row.en,term.en),term.en);
 }
});

test('the purpose route gives each statement or question a recorded female cue and a male sentence recording',()=>{
 const {cueId,purposePrompt}=require('../public/reference-study-audio.js');
 const cues=require('../public/training-audio.json');
 const offline=new Set(require('../public/offline-manifest.json').media
  .filter(row=>row.groups.includes('library')).map(row=>row.path));
 assert.equal(purposePrompt(corpus[0],describeReference(corpus[0])).en,'Whose house is this?');
 for(const row of corpus){
  const {en,ar}=purposePrompt(row,describeReference(row));
  const cue=cues[cueId('purpose',en,'female')];
  assert(ar&&cue?.text===en,row.id);
  assert(offline.has(cue.path)&&offline.has(row.recordings.male.path),row.id);
 }
});
