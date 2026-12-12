/* Repack only banks containing unused clips. Keep originals outside the web root. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const hash=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const root=path.resolve(__dirname,'../public'),manifest=path.join(root,'course-purpose-audio.json');
const old=JSON.parse(fs.readFileSync(manifest)),next={};
const prompts=require('./build-course-sentence-purposes.cjs')();
const {cueId}=require('../public/reference-study-audio.js');
const keep=new Set();
function use(kind,text,voice,clip){
 assert(clip?.path,text);
 if(!clip.path.startsWith('assets/audio/course-purposes/'))return;
 const id=cueId(kind,text,voice);
 assert.equal(old[id]?.path,clip.path);
 assert.equal(old[id].text,text);
 keep.add(id);
}
for(const prompt of Object.values(prompts)){
 use('purpose',prompt.en,'female',prompt);
 for(const voice of ['male','female'])use('recall',prompt.question.en,voice,prompt.question.recordings[voice]);
}
for(const question of Object.values(require('./recorded-recall.cjs').library(prompts)))
 for(const voice of ['male','female'])use('recall',question.en,voice,question.recordings[voice]);
const banks=new Map();
for(const [id,clip] of Object.entries(old)){
 assert.match(clip.path,/^assets\/audio\/course-purposes\/[\w-]+\.mp3$/);
 if(!banks.has(clip.path))banks.set(clip.path,[]);
 banks.get(clip.path).push(id);
}
const backup=path.resolve(root,'../.local/course-backups',hash(fs.readFileSync(manifest)).slice(0,16));
const obsolete=[];
const ffmpeg=(args,input)=>execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:64000000});
const pcm=['-ar','24000','-ac','1','-f','s16le'];
for(const [file,ids] of banks){
 const bytes=fs.readFileSync(path.join(root,file));
 const live=ids.filter(id=>keep.has(id)).sort((a,b)=>old[a].start_ms-old[b].start_ms);
 assert(ids.every(id=>old[id].sha256===old[ids[0]].sha256));
 assert.equal(hash(bytes),old[ids[0]].sha256,file);
 const sorted=live.map(id=>old[id]).sort((a,b)=>a.start_ms-b.start_ms);
 const complete=sorted.every((clip,i)=>i?clip.start_ms-sorted[i-1].end_ms<=405:clip.start_ms===0)
  && sorted.length && sorted.at(-1).duration_ms-sorted.at(-1).end_ms<=2;
 if(complete&&live.length===ids.length){for(const id of ids)next[id]=old[id];continue}
 obsolete.push(file);
 if(!live.length)continue;
 const decoded=ffmpeg(['-i',path.join(root,file),...pcm,'pipe:1']);
 let offset=0;
 const parts=[];
 for(const id of live){
  const {start_ms:start,end_ms:end}=old[id];
  assert(start>=0&&end>start&&end*48<=decoded.length+48,file);
  parts.push(decoded.subarray(start*48,end*48),Buffer.alloc(400*48));
  next[id]={...old[id],start_ms:offset,end_ms:offset+end-start};
  offset+=end-start+400;
 }
 parts.pop();
 // A seekable output is required for gapless playback and accurate offsets.
 const temp=path.join(backup,path.basename(file));
 fs.mkdirSync(backup,{recursive:true});
 ffmpeg([...pcm,'-i','pipe:0','-c:a','libmp3lame','-q:a','3','-y',temp],Buffer.concat(parts));
 const data=fs.readFileSync(temp),sha256=hash(data);
 const duration_ms=Math.round(ffmpeg(['-i',temp,...pcm,'pipe:1']).length/48);
 assert(Math.abs(duration_ms-offset+400)<=1,file);
 const dest='assets/audio/course-purposes/pattern-compact-'+sha256.slice(0,12)+'.mp3';
 fs.copyFileSync(temp,path.join(root,dest));
 for(const id of live)Object.assign(next[id],{path:dest,sha256,duration_ms});
}
assert.equal(Object.keys(next).length,keep.size);
if(obsolete.length){
 fs.mkdirSync(backup,{recursive:true});
 fs.copyFileSync(manifest,path.join(backup,'course-purpose-audio.json'));
 fs.writeFileSync(manifest,JSON.stringify(next,null,2)+'\n');
 const active=new Set(Object.values(next).map(c=>c.path));
 for(const file of obsolete){
  assert(!active.has(file));
  fs.renameSync(path.join(root,file),path.join(backup,'original-'+path.basename(file)));
 }
}
console.log({kept:keep.size,removed:Object.keys(old).length-keep.size,retiredBanks:obsolete.length});
