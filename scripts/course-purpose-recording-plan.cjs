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
 return [...groups].map(([pattern,cues])=>({pattern,cues}));
}

module.exports=coursePurposeRecordingPlan;
if(require.main===module)process.stdout.write(JSON.stringify(coursePurposeRecordingPlan({pending:process.argv.includes('--pending')})));
