const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const test=require('node:test');
const prompts=require('../public/course-sentence-purposes.json');
const recordings=require('../public/course-purpose-audio.json');
const {cueId}=require('../public/reference-study-audio.js');
const recordingPlan=require('../scripts/course-purpose-recording-plan.cjs');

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
 assert(canonical.every(cue=>cue.id===cueId('purpose',cue.text,'female')));
});
