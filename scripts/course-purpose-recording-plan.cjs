const fs=require('node:fs');
const path=require('node:path');
const {cueId}=require('../public/reference-study-audio.js');
const build=require('./build-course-sentence-purposes.cjs');
const root=path.resolve(__dirname,'../public');

function coursePurposeRecordingPlan({pending=false}={}){
 const prompts=build();
 const groups=new Map(),seen=new Set();
 for(const row of ['pilot','expansion-media'].flatMap(part=>require('../public/'+part+'.json').sentences)){
  const prompt=prompts[row.id], id=cueId('purpose',prompt.en,'female');
  if(seen.has(id)||prompt.source==='song')continue;
  seen.add(id);
  if(pending&&prompt.path&&fs.existsSync(path.join(root,prompt.path)))continue;
  if(!groups.has(row.pattern_id))groups.set(row.pattern_id,[]);
  groups.get(row.pattern_id).push({id,text:prompt.en});
 }
 const audio=require("../public/course-purpose-audio.json");
 const questions=[...new Set([...Object.values(prompts).map(p=>p.question.en),...Object.values(require('./recorded-recall.cjs').library(prompts)).map(q=>q.en)])];
 for(const voice of ["male","female"])for(const [index,text] of questions.entries()){
  const id=cueId("recall",text,voice);
  if(pending&&audio[id]?.text===text&&fs.existsSync(path.join(root,audio[id].path)))continue;
  const group="recall-"+voice+"-"+Math.floor(index/12);
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push({id,text,voice});
 }
 if(pending){
  // Pack small revisions together without changing the published banks.
  const batches=[];
  for(const voice of ['purpose','male','female']){
   const cues=[...groups.values()].flat().filter(cue=>(cue.voice||'purpose')===voice);
   for(let i=0;i<cues.length;i+=12)batches.push({pattern:'update-'+voice+'-'+i/12,cues:cues.slice(i,i+12)});
  }
  return batches;
 }
 return [...groups].map(([pattern,cues])=>({pattern,cues}));
}

module.exports=coursePurposeRecordingPlan;
if(require.main===module)process.stdout.write(JSON.stringify(coursePurposeRecordingPlan({pending:process.argv.includes('--pending')})));
