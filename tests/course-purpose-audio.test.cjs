const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const test=require('node:test');
const vm=require('node:vm');
const prompts=require('../public/course-sentence-purposes.json');
const recordings=require('../public/course-purpose-audio.json');
const {cueId}=require('../public/reference-study-audio.js');
const recordingPlan=require('../scripts/course-purpose-recording-plan.cjs');
const stories=require('../public/course-recall-stories.json');

test('each course sentence has a concise purpose and a separate question, with a story for each pattern',()=>{
 const rows=['pilot','expansion-media'].flatMap(file=>require('../public/'+file+'.json').sentences);
 const patterns=new Set(rows.map(row=>row.pattern_id));
 assert.equal(Object.keys(prompts).length,2160);
 assert.equal(Object.keys(stories).length,180);
 for(const row of rows){
  const {ar,en,question}=prompts[row.id];
  assert(ar.trim()&&en.trim()&&en.split(/\s+/).length<=15,row.id);
  assert(!en.includes('Use this situation:'),row.id);
  assert(question.en.endsWith('?')&&question.ar.endsWith('؟'),row.id);
  assert.notEqual(question.en,en,row.id);
  assert.notEqual(question.en,row.en,row.id);
 }
 for(const id of patterns){
  const story=stories[id];
  assert.equal(story.length,3);
  assert.equal(story.filter(turn=>turn.question?.endsWith('?')).length,2);
 }
});

test('every contextual purpose has its exact Bella recording in a full release',()=>{
 const required=process.env.COURSE_PURPOSE_AUDIO_REQUIRED==='1';
 const referenced=new Map();
 for(const [sentence,prompt] of Object.entries(prompts)){
  if(required)assert.ok(prompt.path,`No purpose recording for ${sentence}`);
  if(prompt.path)assert.ok(fs.existsSync(path.join(__dirname,'../public',prompt.path)),sentence);
  if(prompt.start_ms==null)continue;
  const id=cueId('purpose',prompt.en,'female'),clip=recordings[id];
  assert.ok(clip,sentence);
  assert.equal(clip.text,prompt.en,sentence);
  assert.equal(clip.voice_id,'af_bella',sentence);
  assert.equal(clip.path,prompt.path,sentence);
  assert.equal(clip.start_ms,prompt.start_ms,sentence);
  assert.equal(clip.end_ms,prompt.end_ms,sentence);
  assert(0<=clip.start_ms&&clip.start_ms<clip.end_ms&&clip.end_ms<=clip.duration_ms,sentence);
  referenced.set(clip.path,clip.sha256);
 }
 for(const [file,hash] of referenced){
  const bytes=fs.readFileSync(path.join(__dirname,'../public',file));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,file);
 }
 if(required)assert.equal(recordingPlan({pending:true}).length,0);
});

test('the purpose recording plan deduplicates exact texts across patterns',()=>{
 const canonical=recordingPlan().flatMap(row=>row.cues);
 assert.equal(new Set(canonical.map(cue=>cue.id)).size,canonical.length);
 assert(canonical.every(cue=>cue.id===cueId(cue.voice?'recall':'purpose',cue.text,cue.voice||'female')));
});

test('recall uses the selected recorded voice before replaying the answer',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../public/purpose-experience.js'),'utf8');
 const queue=source.slice(source.indexOf('function runCourseSpeakingSequence'),source.indexOf('function lessonStoryMarkup'));
 const steps=[];
 const play=vm.runInNewContext(queue+'\nplayCourseRecall',{
  PILOT:{sentencePurposes:{line:{question:{en:'What happened?',recordings:{male:{path:'adam.mp3'},female:{path:'bella.mp3'}}}}}},
  setTimeout:(fn)=>{queueMicrotask(fn);return 1},clearTimeout(){},
  playRecordedSentencePurpose:clip=>{steps.push(clip.path);return {done:Promise.resolve(true)}},
  synthesizeTrainingCue:()=>assert.fail('a recording was available'),
  referenceStudySentenceTrack:()=>({recording:{path:'answer.mp3'}}),
  playVocabularyClip:clip=>{steps.push(clip.path);return {done:Promise.resolve(true)}}
 });
 await play({id:'line'},1,'male',step=>steps.push(step)).done;
 assert.deepEqual(steps,['question','adam.mp3','answer','answer.mp3']);
});

test('a stalled contextual cue retries the same recording and preserves its measured range',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../public/purpose-experience.js'),'utf8');
 const helper=source.slice(source.indexOf('function playRecordedSentencePurpose'),source.indexOf('function playPurposeTrack'));
 const clip={path:'bank.mp3',start_ms:400,end_ms:750};
 const played=[],fetched=[],revoked=[];
 let startRetry;
 const play=vm.runInNewContext(`${helper}\nplayRecordedSentencePurpose`,{
  Audio:class { readyState=0 },AbortController,
  setTimeout:callback=>{startRetry=callback},clearTimeout() {},
  fetch:async file=>{fetched.push(file);return {ok:true,blob:async()=>new Blob(['audio'])}},
  URL:{createObjectURL:()=> 'blob:purpose',revokeObjectURL:url=>revoked.push(url)},
  playVocabularyClip(recording,{audio,rate}){
   played.push({recording,audio,rate});
   return {done:recording.path===clip.path?new Promise(()=>{}):Promise.resolve(true),stop() {}};
  }
 });
 const attempt=play(clip,0.9);
 startRetry();
 assert.equal(await attempt.done,true);
 assert.deepEqual(fetched,[clip.path]);
 assert.equal(played[1].audio,played[0].audio);
 assert.equal(played[1].rate,0.9);
 assert.equal(played[1].recording.path,'blob:purpose');
 assert.equal(played[1].recording.start_ms,clip.start_ms);
 assert.equal(played[1].recording.end_ms,clip.end_ms);
 assert.deepEqual(revoked,['blob:purpose']);
});

test('recorded cues wait for the media position when the wall-clock timer fires early',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../public/vocabulary-ui.js'),'utf8');
 const helper=source.slice(source.indexOf('function playVocabularyClip'),source.indexOf('function playVocabularyEntry'));
 const audio={currentTime:0,play:async()=>{},pause(){this.paused=true}};
 let check;
 const play=vm.runInNewContext(`${helper}\nplayVocabularyClip`,{
  setTimeout:callback=>{check=callback},clearTimeout() {},requestAnimationFrame() {},cancelAnimationFrame() {}
 });
 const clip=play({path:'bank.mp3',start_ms:400,end_ms:750},{audio,rate:1});
 audio.onloadedmetadata();
 audio.onplaying();
 audio.currentTime=0.6;
 check();
 assert.equal(audio.paused,undefined);
 audio.currentTime=0.75;
 check();
 assert.equal(await clip.done,true);
 assert.equal(audio.paused,true);
});

test('recall prompts stay specific across a pattern and the reference library',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../public/purpose-experience.js'),'utf8');
 const sentences=['pilot','expansion-media'].flatMap(file=>require('../public/'+file+'.json').sentences);
 const referenceRecall=require('../public/reference-recall.json');
 const recall=vm.runInNewContext(source.slice(source.indexOf('let recallIndex;'),source.indexOf('function courseRecallMarkup'))+'\nrecallFor',
  {PILOT:{sentences,sentencePurposes:prompts,referenceRecall}});
 const group=sentences.filter(row=>row.pattern_id===5);
 assert.equal(new Set(group.map(row=>recall(row).en)).size,12);
 assert.equal(prompts['this-03'].question.en,'What do you think of the idea?');
 assert.match(prompts['this-03'].en,/suggests studying together/);
 const frequency=new Map();
 for(const row of sentences){
  const q=recall(row);
  frequency.set(q.en,(frequency.get(q.en)||0)+1);
 }
 assert.equal(frequency.size,sentences.length);
 for(const id of new Set(sentences.map(row=>row.pattern_id))){
  const rows=sentences.filter(row=>row.pattern_id===id);
  assert.equal(new Set(rows.map(row=>prompts[row.id].en)).size,rows.length,id);
 }
 for(const row of require('../public/source-corpus.json').sentences){
  const q=recall(row);
  assert(q.en.endsWith('?')&&q.ar.endsWith('؟'),row.id);
  assert.notEqual(q.en,row.en,row.id);
  for(const [voice,clip] of Object.entries(q.recordings||{}))
   assert.equal(recordings[cueId('recall',q.en,voice)].path,clip.path);
 }
});
test('course audio banks contain only referenced prompts and questions',()=>{
 const required=new Set();
 for(const p of Object.values(prompts)){
  if(p.path?.startsWith('assets/audio/course-purposes/'))required.add(cueId('purpose',p.en,'female'));
  for(const voice of Object.keys(p.question.recordings))required.add(cueId('recall',p.question.en,voice));
 }
 for(const q of Object.values(require('../public/reference-recall.json')))
  for(const voice of Object.keys(q.recordings))required.add(cueId('recall',q.en,voice));
 assert.deepEqual(new Set(Object.keys(recordings)),required);
});

test('full release has distinct recall prompts and exact audio in both voices',()=>{
 const library=require('../public/reference-recall.json');
 const groups=[Object.values(prompts).map(p=>p.question),
  require('../public/source-corpus.json').sentences.map(row=>library[row.id])];
 assert.deepEqual(groups.map(rows=>rows.length),[2160,1000]);
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 for(const group of groups){
  assert.equal(new Set(group.map(q=>normalize(q.en))).size,group.length);
 }
 const banks=new Map();
 for(const q of [...groups.flat(),library.say,library.explain]){
  assert(q.ar.endsWith('؟')&&q.en.endsWith('?'),q.en);
  for(const voice of ['male','female']){
   const clip=q.recordings[voice];
   if(!clip&&process.env.COURSE_PURPOSE_AUDIO_REQUIRED!=='1')continue;
   assert.ok(clip,voice+' '+q.en);
   const id=cueId('recall',q.en,voice);
   const meta=recordings[id];
   assert.equal(meta.text,q.en);
   assert.equal(meta.voice_id,voice==='female'?'af_bella':'am_adam');
   assert.deepEqual(clip,{path:meta.path,start_ms:meta.start_ms,end_ms:meta.end_ms});
   assert(0<=clip.start_ms&&clip.start_ms<clip.end_ms&&clip.end_ms<=meta.duration_ms,id);
   if(!banks.has(meta.path))banks.set(meta.path,new Map());
   banks.get(meta.path).set(id,meta);
  }
 }
 for(const [file,clips] of banks){
  const entries=[...clips.values()].sort((a,b)=>a.start_ms-b.start_ms);
  const bytes=fs.readFileSync(path.join(__dirname,'../public',file));
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  assert(entries.every((clip,i)=>clip.sha256===digest&&(!i||clip.start_ms>=entries[i-1].end_ms)),file);
 }
 const directory='assets/audio/course-purposes/';
 const disk=fs.readdirSync(path.join(__dirname,'../public',directory)).filter(name=>name.endsWith('.mp3'));
 assert.deepEqual(new Set(disk.map(f=>directory+f)),new Set(Object.values(recordings).map(x=>x.path)));
});
