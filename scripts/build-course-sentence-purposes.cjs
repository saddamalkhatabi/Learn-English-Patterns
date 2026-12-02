const fs=require('node:fs');
const path=require('node:path');
const overrides=require('../content/course-example-purposes.json');
const main=require('../public/course-purpose-prompts.js');
const references=require('../public/reference-purpose-context.js');
const {normalize}=require('../public/vocabulary-core.js');
const {cueId}=require('../public/reference-study-audio.js');

function buildCourseSentencePurposes(){
 const root=path.join(__dirname,'../public');
 const load=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
 const recordings=load('training-audio');
 const course=['pilot','expansion-media'].flatMap(name=>load(name).sentences);
 const songByRecording=new Map(Object.values(load('song-study')).flat().map(entry=>[entry.sentence,entry.purpose]));
 const referenceByText=new Map(load('source-corpus').sentences.filter(row=>references[row.id]).map(row=>[normalize(row.en),references[row.id]]));
 const firstIds=new Map();
 const prompts={};
 for(const row of course){
  if(!firstIds.has(row.pattern_id))firstIds.set(row.pattern_id,row.id);
  const authored=overrides[row.id]||(firstIds.get(row.pattern_id)===row.id?main[row.pattern_id]:null);
  const song=Object.values(row.recordings).map(clip=>songByRecording.get(clip.path)).find(Boolean);
  const contextual=authored||(!song&&referenceByText.get(normalize(row.en)));
  if(contextual){
   const [ar,en]=contextual;
   const cue=recordings[cueId('purpose',en,'female')];
   prompts[row.id]={ar,en,...(cue?.text===en&&cue.sha256?{path:cue.path}:{})};
  }else if(song?.en&&song.ar&&song.path)prompts[row.id]={ar:song.ar,en:song.en,path:song.path};
 }
 for(const id of Object.keys(overrides))if(!prompts[id])throw new Error('Unknown course sentence for purpose: '+id);
 return prompts;
}

module.exports=buildCourseSentencePurposes;
