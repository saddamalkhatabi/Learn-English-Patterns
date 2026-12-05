const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const test=require('node:test');
const Route=require('../public/route-player.js');
const EPShare=require('../public/share-model.js');
const {dialogues}=require('../public/pattern-conversations.json');
const audio=require('../public/pattern-conversation-audio.json');
const existing=require('../public/dialogues.json').dialogues;
const input=['pilot','expansion-media'].map(key=>require('../public/'+key+'.json'));
const patterns=input.flatMap(row=>row.patterns);
const sentences=new Map(input.flatMap(row=>row.sentences).map(row=>[row.id,row]));

test('all 180 core patterns have two distinct bilingual and fully timed short conversations',()=>{
 const ids=new Set();
 const originals=new Set(existing.map(row=>row.id));
 assert.equal(dialogues.length,360);
 for(const pattern of patterns){
  const pair=dialogues.filter(row=>row.after===pattern.id);
  assert.deepEqual(pair.map(row=>row.tier),[1,2],pattern.id);
  assert.equal(new Set(pair.map(row=>row.sourceSentenceId)).size,2,pattern.id);
  for(const row of pair){
   assert.ok(!ids.has(row.id)&&!originals.has(row.id),row.id);
   ids.add(row.id);
   assert.equal(row.lines.length,row.tier+1,row.id);
   const target=row.lines[row.targetTurn], source=sentences.get(target.sourceSentenceId);
   assert.equal(source.pattern_id,pattern.id);
   assert.equal(target.en,source.en);
   assert.equal(target.ar,source.ar);
   assert.deepEqual(target.patterns,[pattern.id]);
   assert.ok(row.lines.every(line=>line.en.trim()&&line.ar.trim()));
   assert.equal(new Set(row.lines.map(line=>line.en)).size,row.lines.length);
   const clip=audio[row.id];
   assert.deepEqual(clip.signature,row.lines.map(line=>[line.en,line.voice]),row.id);
   assert.notEqual(clip.sources[row.targetTurn],'kokoro','Original target clip should be reused');
   assert.equal(clip.turns.length,row.lines.length,row.id);
   assert.ok(clip.turns.every((turn,i)=>turn.start_ms>=(clip.turns[i-1]?.end_ms||0)&&turn.end_ms>turn.start_ms&&turn.end_ms<=clip.duration_ms+2),row.id);
   const bytes=fs.readFileSync('public/'+clip.path);
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),clip.sha256,row.id);
  }
 }
 assert.equal(ids.size,360);
});

test('conversation playback and the book lab cover all selected tiers with durable links',()=>{
 const short=dialogues.map(dialogue=>({...dialogue,audio:audio[dialogue.id]}));
 const legacy=existing.filter(dialogue=>dialogue.after===113).map(dialogue=>({...dialogue,audio:{path:'existing.mp3'}}));
 const route=Object.create(Route.prototype);
 route.dialoguesByPattern=new Map([[113,[...short.filter(row=>row.after===113),...legacy]]]);
 route.session={dialogueTier:'graded',dialoguesPerPattern:1,dialogueOrder:'random',includeDialogues:true,ids:['name-01'],cursor:0};
 route.data={sentences:[{id:'name-01',pattern_id:113}]};
 route.startDialogue=id=>{route.started=id};
 assert.deepEqual(route.dialogueQueueForPattern(113).map(row=>row.tier||3),[1,2,3]);
 route.continueAfterComparison();
 assert.equal(route.session.dialogueRemaining,3);
 assert.equal(route.started,'pattern-113-conversation-1');
 for(const tier of ['1','2','3']){
  route.session={dialogueTier:tier,dialoguesPerPattern:1,dialogueOrder:'ordered'};
  const queue=route.dialogueQueueForPattern(113);
  assert.ok(queue.length&&queue.every(row=>String(row.tier||3)===tier));
 }
 const shared=EPShare.normalize('coach-plan',{plan:{version:1,patternIds:[113],dialogueTier:'graded'}});
 assert.equal(shared.plan.dialogueTier,'graded');
 const {books}=require('../public/course-books.json');
 const indices=books.flatMap(book=>require('../public/'+book.data).conversationIndex);
 assert.equal(indices.length,180);
 for(const item of indices)for(const link of item.dialogues){
  for(const route of [link.href,link.practiceHref]){
   const url=new URL(route,'https://learn-english.yem1.com/');
   const parsed=EPShare.read(url.searchParams);
   assert.equal(parsed.item,link.id);
   assert.ok(['dialogue','recall'].includes(parsed.action));
  }
 }
});
