const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const plan=require('./course-purpose-recording-plan.cjs');
const incoming=process.argv[2];
const output='public/course-purpose-audio.json';
const existing=JSON.parse(fs.readFileSync(output,'utf8'));
const expected=new Map(plan({pending:true}).flatMap(({pattern,cues})=>cues.map(cue=>[cue.id,{...cue,pattern}])));
const bankFiles=new Map(), merged=new Map();
assert(incoming&&expected.size,'Pass the shards for the pending purpose recordings');

for(const directory of fs.readdirSync(incoming,{withFileTypes:true})){
 if(!directory.isDirectory())continue;
 const root=path.join(incoming,directory.name);
 const fragment=JSON.parse(fs.readFileSync(path.join(root,'course-purpose-audio.json'),'utf8'));
 for(const [id,clip] of Object.entries(fragment)){
  const cue=expected.get(id);
  assert(cue&&!merged.has(id),id);
  assert.equal(clip.text,cue.text,id);
  assert.equal(clip.voice_id,cue.voice==='male'?'am_adam':'af_bella',id);
  assert.match(clip.sha256,/^[a-f0-9]{64}$/);
  assert.equal(clip.path,`assets/audio/course-purposes/pattern-${cue.pattern}-${clip.sha256.slice(0,12)}.mp3`,id);
  assert([clip.start_ms,clip.end_ms,clip.duration_ms].every(Number.isSafeInteger),id);
  assert(0<=clip.start_ms&&clip.start_ms<clip.end_ms&&clip.end_ms<=clip.duration_ms,id);
  const file=path.join(root,clip.path);
  if(!bankFiles.has(clip.path)){
   assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),clip.sha256,id);
   bankFiles.set(clip.path,{file,duration:clip.duration_ms,clips:[]});
  }
  const bank=bankFiles.get(clip.path);
  assert.equal(bank.file,file,id);
  assert.equal(bank.duration,clip.duration_ms,id);
  bank.clips.push(clip);
  merged.set(id,clip);
 }
}
assert.equal(merged.size,expected.size,'All pending purposes must be recorded before publishing');
for(const [name,bank] of bankFiles){
 const clips=bank.clips.sort((a,b)=>a.start_ms-b.start_ms);
 assert.equal(clips[0].start_ms,0,name);
 assert(clips.every((clip,index)=>!index||clip.start_ms-clips[index-1].end_ms>=399),name);
 assert(Math.abs(clips.at(-1).end_ms-bank.duration)<=2,name);
}
fs.mkdirSync('public/assets/audio/course-purposes',{recursive:true});
for(const [name,{file}] of bankFiles)fs.copyFileSync(file,path.join('public',name));
fs.writeFileSync(output,JSON.stringify({...existing,...Object.fromEntries(merged)},null,2)+'\n');
console.log(`Verified ${merged.size} exact Bella cues across ${bankFiles.size} recordings`);
