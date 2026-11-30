const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {followLyrics}=require('../public/song-follow.js');
const songs=require('../public/speaking-songs.json');
const manifest=require('../public/offline-manifest.json');

test('each speaking song has timed bilingual lyrics and the corresponding offline recording',()=>{
 const media=new Map(manifest.media.map(asset=>[asset.path,asset]));
 assert(manifest.shell.includes('speaking-songs.json'));
 assert.deepEqual(songs.map(song=>[song.id,song.level]),[
  ['EP-SONG-19','C1'],['EP-SONG-20','C2'],['EP-SONG-21','C1'],['EP-SONG-22','C2']
 ]);
 for(const song of songs){
  const {lyrics,timing,duration,title}=song;
  const lines=lyrics.text.split('\n');
  const sung=lines.flatMap((line,index)=>line.trim()&&!line.startsWith('[')?[index]:[]);
  assert(duration>0&&duration<=180,title);
  assert.equal(timing.sha256,createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../public',song.path))).digest('hex'));
  assert.equal(media.get(song.path)?.sha256,timing.sha256);
  assert(media.get(song.path).groups.includes('all'));
  assert(media.get(song.cover)?.groups.includes('all'));
  assert.deepEqual(followLyrics(lines,timing.lines,duration*1000,{measuredOnly:true}).map(cue=>cue.line),sung);
  assert(song.speakingTask.lines.every(index=>sung.includes(index)),title);
  let previousLineEnd=0;
  for(const {line,start_ms,end_ms,words} of timing.lines){
   assert.match(lyrics.translations[line],/\p{Script=Arabic}/u);
   assert(start_ms>=previousLineEnd&&end_ms>start_ms&&end_ms<=duration*1000,title);
   let previousWordEnd=start_ms,previousOffset=0;
   assert(words.length>0,title);
   for(const [from,to,start,end] of words){
    assert(from>=previousOffset&&to>from&&to<=lines[line].length,title);
    assert(start>=previousWordEnd&&end>start&&end<=end_ms,title);
    previousWordEnd=end;
    previousOffset=to;
   }
   previousLineEnd=end_ms;
  }
 }
});
