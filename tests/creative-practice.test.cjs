const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../public/creative-practice.js'),'utf8');

function trainer(rows=[{id:'a'},{id:'b'}].map(row=>({...row,en:row.id,practicePurpose:{en:row.id,path:row.id+'-purpose'},
 practiceSentenceRecording:{path:row.id+'-sentence'}}))){
 const timers=new Map(),played=[];
 let number=0;
 const env=vm.createContext({labels:{},document:{addEventListener(){}},window:{addEventListener(){}},
  T:(ar,en)=>en,setTimeout:(fn,delay)=>{timers.set(++number,{fn,delay});return number},clearTimeout:id=>timers.delete(id),
  trainingAudioReady:Promise.resolve(),state:{rate:1},picturePracticePurpose:row=>row.practicePurpose,englishAmerican:text=>text,
  playPurposeTrack:track=>{played.push(track.recording.path);return {done:Promise.resolve(true),stop(){}}},rows});
 const run=expression=>vm.runInContext(expression,env);
 run(source);
 run('paintCreativeStage=()=>{};creativeRows=rows');
 async function advance(){const next=timers.entries().next().value;assert(next);timers.delete(next[0]);await next[1].fn();await new Promise(resolve=>setImmediate(resolve))}
 return {run,advance,played,timers};
}

test('creative recall reveals only the requested words',()=>{
 const {run}=trainer();
 assert.equal(run("creativeHintText('Could you open it?', 'some', 0)"),'____ you ____ it?');
 assert.equal(run("creativeHintText('Could you open it?', 'some', 1)"),'Could you ____ it?');
 assert.equal(run("creativeHintText('Two words.', 'all', 0)"),'____ ____');
 assert.equal(run("creativeHintText('Two words.', 'none', 0)"),'Two words.');
});

test('both autoplay directions play every filtered row once and stop at its end',async()=>{
 for(const mode of ['say','explain']){
  const {run,advance,played,timers}=trainer();
  await run(`creativeSettings.mode='${mode}';creativePlaying=true;creativeTimedRound(creativeGeneration,true)`);
  for(let i=0;i<4;i++)await advance();
  const order=mode==='say'?['purpose','sentence']:['sentence','purpose'];
  assert.deepEqual(played,['a','b'].flatMap(id=>order.map(track=>id+'-'+track)));
  assert.equal(run('creativePlaying'),false);
  assert.equal(timers.size,0);
 }
});

test('stopping the round cancels pending audio transitions',async()=>{
 const {run,timers,played}=trainer();
 await run('creativePlaying=true;creativeTimedRound(creativeGeneration,true)');
 run('stopCreativePlayback()');
 assert.equal(timers.size,0);
 assert.equal(played.length,1);
});

test('manual rounds play a song’s recorded cue and reveal its recorded answer after the selected delay',async()=>{
 const model=Object.values(require('../public/song-study.json'))[0][0];
 const rows=[{id:'song',en:'We plan to travel.',practicePurpose:model.purpose,practiceSentenceRecording:{path:model.sentence}}];
 for(const [mode,first,answer] of [['say',model.purpose.path,model.sentence],['explain',model.sentence,model.purpose.path]]){
  const {run,advance,played,timers}=trainer(rows);
  await run(`creativeSettings.mode='${mode}';creativeSettings.wait='4';creativeTimedRound(creativeGeneration,false)`);
  assert.deepEqual(played,[first]);
  assert.equal(timers.values().next().value.delay,4000);
  await advance();
  assert.deepEqual(played,[first,answer]);
  assert.equal(run('creativeRevealed'),true);
  assert.equal(timers.size,0);
 }
});

test('optional creative questions play once before the response timer in both directions',async()=>{
 for(const mode of ['say','explain']){
  const {run,played,timers,advance}=trainer();
  await run(`
   const recorded=en=>({en,recordings:{female:{path:en}}});
   const PILOT={referenceRecall:{say:recorded("say cue"),explain:recorded("explain cue")}};
   const recallFor=()=>recorded('What do you think of the idea?');
   creativeSettings.mode='${mode}';
   creativeSettings.recall='on';
   creativeTimedRound(creativeGeneration,false)
  `);
  assert.deepEqual(played,mode==='say'?['a-purpose','What do you think of the idea?']:['a-sentence','explain cue']);
  assert.equal(timers.size,1);
  await advance();
  assert.equal(played.length,3);
  assert.equal(played.at(-1),mode==='say'?'a-sentence':'a-purpose');
  assert.equal(timers.size,0);
 }
});

test('goal practice can mute the purpose and repeat the answer with Adam then Bella',async()=>{
 const row={id:'one',en:'One.',fresh:true,goalVoice:'male',goalBoth:true,goalSpeakPurpose:false,
  practicePurpose:{en:'Ask.'},goalRecall:{en:'What next?',recordings:{male:{path:'question'}}},
  recordings:{male:{path:'adam'},female:{path:'bella'}}};
 const {run,advance,played,timers}=trainer([row]);
 await run("creativeSettings.mode='say';creativeSettings.wait='4';creativeSettings.recall='on';creativePlaying=true;creativeTimedRound(creativeGeneration,true)");
 assert.deepEqual(played,['question']);
 assert.equal([...timers.values()][0].delay,4000);
 await advance();
 assert.deepEqual(played,['question','adam','bella']);
});
