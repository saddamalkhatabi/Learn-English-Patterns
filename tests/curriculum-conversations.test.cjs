const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const series=require('../content/curriculum/series.json');
const build=require('../scripts/curriculum/conversations.cjs');
const catalogue=require('../public/curriculum-conversations.json');

test('every curriculum conversation matches the printed turns in order',()=>{
 assert.deepEqual(catalogue,build());
 const items=new Map(catalogue.dialogues.map(row=>[row.lessonId,row]));
 assert.equal(items.size,catalogue.dialogues.length);
 for(const id of series.order){
  const book=require('../content/curriculum/'+id+'.json');
  assert.ok(fs.existsSync(path.join(__dirname,'../public/curriculum-qr-'+id+'.svg')));
  for(const lesson of book.lessons){
   const dialogue=items.get(lesson.id);
   assert.equal(dialogue.bookId,id);
   assert.deepEqual(dialogue.lines.map(({speaker,en})=>[speaker,en]),lesson.dialogue);
   if(dialogue.illustration){
    assert.ok(dialogue.illustration.label,lesson.id);
    assert.match(dialogue.illustration.svg,/^<svg[ >]/,lesson.id);
   }
   assert.ok((dialogue.audioTitle||dialogue.en).split(/\s+/).every(word=>/[a-z\d]/i.test(word)),lesson.id);
   if(dialogue.tier===1)assert.ok(dialogue.lines.every(line=>line.ar),lesson.id);
  }
 }
});

test('curriculum audio, when present, verifies exact turns, timings and file hashes',()=>{
 const media=require('../public/dialogue-audio.json');
 for(const dialogue of catalogue.dialogues){
  const audio=media[dialogue.id];
  if(!audio&&process.env.DIALOGUE_AUDIO_REQUIRED!=='1')continue;
  assert.ok(audio,dialogue.id);
  assert.deepEqual(audio.signature,dialogue.lines.map(line=>[line.en,line.voice]),dialogue.id);
  assert.equal(audio.turns.length,dialogue.lines.length,dialogue.id);
  let previous=audio.intro.end_ms;
  for(const [index,turn] of audio.turns.entries()){
   assert.ok(previous<=turn.start_ms&&turn.start_ms<turn.end_ms&&turn.end_ms<=audio.duration_ms,dialogue.id);
   assert.equal(turn.words.length,dialogue.lines[index].en.split(/\s+/).length,dialogue.id);
   assert.ok(turn.words.every(word=>turn.start_ms<=word.start_ms&&word.start_ms<word.end_ms&&word.end_ms<=turn.end_ms),dialogue.id);
   previous=turn.end_ms;
  }
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../public',audio.path))).digest('hex'),audio.sha256);
 }
});

test('the 180 core patterns retain their starting conversations and each sentence has its own context',()=>{
 const short=require('../public/pattern-conversations.json').dialogues;
 const prompts=require('../public/course-sentence-purposes.json');
 const course=['pilot','expansion-media'].flatMap(name=>require('../public/'+name+'.json').sentences);
 for(const id of new Set(course.map(row=>row.pattern_id))){
  assert.ok(short.filter(row=>row.after===id).length>=2,id);
  const texts=course.filter(row=>row.pattern_id===id).map(row=>{
   assert.ok(prompts[row.id]?.ar && prompts[row.id]?.en,row.id);
   return prompts[row.id].en;
  });
  assert.ok(new Set(texts).size>=8,id);
 }
});
