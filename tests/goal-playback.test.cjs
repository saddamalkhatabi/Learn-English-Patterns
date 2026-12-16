const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const source=name=>fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8');
function player(options={}){
 const events=[],nodes={},data=[0,1].map(i=>{
  const pair=role=>Object.fromEntries(['male','female'].map(v=>[v,{path:[i,role,v].join('/')}]));
  return {en:'row '+i,recordings:pair('line'),goalPurposeAudio:pair('goal'),goalRecall:{en:'question',recordings:pair('question')}};
 });
 const context=vm.createContext({EP:{ar:x=>x},goalLibrary:{},stopSpeech(){},route:{pause(){},session:{rate:1}},document:{querySelectorAll:()=>[]},
  localStorage:{getItem:()=>JSON.stringify(options)},epFetchJSON:async()=>({}),Audio:class{},picturePracticePurpose:()=>({en:'goal'}),
  $:id=>nodes[id]??={isConnected:true,parentElement:{scrollIntoView(){}}},
  playVocabularyClip:clip=>{events.push(clip.path);return {done:Promise.resolve(true),stop(){}}},
  setTimeout:fn=>{events.push('wait');queueMicrotask(fn)},clearTimeout(){},data});
 const sequence=source('purpose-experience').split('function runCourseSpeakingSequence')[1].split('function playCourseRecall')[0];
 vm.runInContext('function runCourseSpeakingSequence'+sequence,context);
 vm.runInContext(source('goal-panel').replace('return {panel,trainingClip,start,download','rows=data;return {panel,trainingClip,start,download'),context);
 return {events,run:expr=>vm.runInContext(expr,context)};
}
test('goal listening alternates per filtered sentence with optional tracks disabled',async()=>{
 const {events,run}=player();
 await run('goalPanel.play()');
 assert.deepEqual(events,['0/line/male','1/line/female']);
});
test('goal listening orders purpose, both voices, recall, delay and replay',async()=>{
 const {events,run}=player({voice:'both',purpose:'on',recall:'on',wait:'7'});
 await run('goalPanel.play()');
 assert.deepEqual(events,[0,1].flatMap(i=>[i+'/goal/male',i+'/line/male',i+'/line/female',i+'/question/male',...Array(7).fill('wait'),i+'/line/female']));
});
test('single previews avoid the other prompts and stop cancels subsequent playback',async()=>{
 const {events,run}=player({voice:'female',purpose:'on',recall:'on'});
 await run('goalPanel.play(1,2)');
 assert.deepEqual(events,['1/question/female']);
 await run('const playing=goalPanel.play();goalPanel.stop();playing');
 assert.deepEqual(events,['1/question/female','0/goal/female']);
});

