const a=require('../public/goal-library'),audio=require('../public/goal-audio.json'),p=require('../public/course-sentence-purposes.json'),q=require('../public/reference-recall.json'),ctx=require('../public/reference-purpose-context'),study=require('../public/reference-study-audio'),teaching=require('../public/teaching-core'),cues=require('../public/training-audio.json');
const rows=a.collect(['pilot','expansion-media'].flatMap(k=>require('../public/'+k+'.json').sentences),require('../public/source-corpus.json').sentences);
const plan={};
function add(c,text){
 if(c?.path&&!c.words?.length)plan[c.path+'@'+(c.start_ms||0)]=[text,c.end_ms];
}
for(const row of rows){
 if(row.fresh){for(const pair of Object.values(audio[row.id]))for(const clip of Object.values(pair))add(clip,clip.text);continue}
 const prompt=p[row.id],question=prompt?.question||q[row.id];
 const text=prompt?.en||ctx[row.id]?.[1]||study.purposePrompt(row,teaching.describeReference(row,row.en)).en;
 add(prompt||cues[study.cueId('purpose',text,'female')],text);
 for(const clip of Object.values(question.recordings))add(clip,question.en);
}
console.log(JSON.stringify(plan));
