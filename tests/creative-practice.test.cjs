const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../public/creative-practice.js'),'utf8');

function trainer(){
 const timers=new Map(),played=[];
 let number=0;
 const env=vm.createContext({labels:{},document:{addEventListener(){}},window:{addEventListener(){}},
  T:(ar,en)=>en,setTimeout:fn=>{timers.set(++number,fn);return number},clearTimeout:id=>timers.delete(id),
  played});
 const run=expression=>vm.runInContext(expression,env);
 run(source);
 run(`paintCreativeStage=()=>{};creativeRows=[{id:'a'},{id:'b'}];
 creativeTrack=(row,purpose)=>{played.push([row.id,purpose]);return {done:Promise.resolve(true),stop(){}}}`);
 async function advance(){const next=timers.entries().next().value;assert(next);timers.delete(next[0]);await next[1]();await new Promise(resolve=>setImmediate(resolve))}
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
  await run(`creativeSettings.mode='${mode}';creativePlaying=true;creativeAutoRound(creativeGeneration)`);
  for(let i=0;i<4;i++)await advance();
  assert.deepEqual(Array.from(played,p=>Array.from(p)),[
   ['a',mode==='say'],['a',mode!=='say'],['b',mode==='say'],['b',mode!=='say']]);
  assert.equal(run('creativePlaying'),false);
  assert.equal(timers.size,0);
 }
});

test('stopping the round cancels pending audio transitions',async()=>{
 const {run,timers,played}=trainer();
 await run('creativePlaying=true;creativeAutoRound(creativeGeneration)');
 run('stopCreativePlayback()');
 assert.equal(timers.size,0);
 assert.equal(played.length,1);
});
