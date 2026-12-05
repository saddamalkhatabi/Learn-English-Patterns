const fs=require('node:fs');
const path=require('node:path');
const overrides=require('../content/course-example-purposes.json');
const main=require('../public/course-purpose-prompts.js');
const references=require('../public/reference-purpose-context.js');
const {normalize}=require('../public/vocabulary-core.js');
const {cueId}=require('../public/reference-study-audio.js');
const purposes=require('../public/purpose-tree.js');

function conversationContext(dialogues){
 const contexts=new Map();
 for(const {lines} of dialogues) for(const [index,line] of lines.entries()){
  const before=lines[index-1],after=lines[index+1];
  if(!before?.ar||!line.en||before.voice===line.voice)continue;
  const id=normalize(line.en);
  if(contexts.has(id))continue;
  if(before.en.endsWith('?')&&!line.en.endsWith('?'))contexts.set(id,[`أجِب عن هذا السؤال: ${before.ar}`,before.en]);
  else if(!before.en.endsWith('?')&&line.en.endsWith('?')&&after?.en){
   contexts.set(id,[`اطرح سؤال متابعة بعد هذه العبارة: ${before.ar}`,`Ask a follow-up after this: ${before.en}`]);
  }
 }
 return contexts;
}

function situationalPurpose(row){
 const purpose=purposes.get(purposes.forCourseSentence(row));
 const situation=row.context||row.ar;
 const scene=row.scene_description||'';
 const englishScene=/^[a-z]/i.test(scene)?scene.replace(/[.!?]+$/,''):'';
 const topic=englishScene||row.en.replace(/^(?:Yes, |No, |I (?:would like to|want to|need to|have to|can|will|am going to) |(?:Can|Could|Would) you )/i,'').replace(/[.!?]+$/,'');
 const action=purpose.en.replace(/[.!?]+$/,'');
 return [`${purpose.ar} في هذا الموقف: ${situation.replace(/[.!؟?]+$/,'')}.`,`${action}. Use this situation: ${topic}.`];
}

function buildCourseSentencePurposes(){
 const root=path.join(__dirname,'../public');
 const load=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
 const recordings=load('training-audio');
 const dedicated=load('course-purpose-audio');
 const course=['pilot','expansion-media'].flatMap(name=>load(name).sentences);
 const songByRecording=new Map(Object.values(load('song-study')).flat().map(entry=>[entry.sentence,entry.purpose]));
 const referenceByText=new Map(load('source-corpus').sentences.filter(row=>references[row.id]).map(row=>[normalize(row.en),references[row.id]]));
 const conversation=conversationContext(['curriculum-conversations','dialogues','pattern-conversations'].flatMap(name=>load(name).dialogues));
 const firstIds=new Map();
 const prompts={};
 for(const row of course){
  if(!firstIds.has(row.pattern_id))firstIds.set(row.pattern_id,row.id);
  const authored=overrides[row.id]||(firstIds.get(row.pattern_id)===row.id?main[row.pattern_id]:null);
  const song=Object.values(row.recordings).map(clip=>songByRecording.get(clip.path)).find(Boolean);
  const reference=!song&&referenceByText.get(normalize(row.en));
  const exchange=conversation.get(normalize(row.en));
  if(!authored&&song?.en&&song.ar&&song.path){prompts[row.id]={ar:song.ar,en:song.en,path:song.path,source:'song'};continue;}
  const [ar,en]=authored||reference||exchange||situationalPurpose(row);
  const id=cueId('purpose',en,'female');
  const legacy=recordings[id];
  const clip=dedicated[id];
  const media=legacy?.text===en&&legacy.sha256?{path:legacy.path}:
   clip?.text===en&&clip.sha256?{path:clip.path,start_ms:clip.start_ms,end_ms:clip.end_ms}:{};
  prompts[row.id]={ar,en,source:authored?'authored':reference?'reference':exchange?'conversation':'situation',...media};
 }
 for(const id of Object.keys(overrides))if(!prompts[id])throw new Error('Unknown course sentence for purpose: '+id);
 return prompts;
}

module.exports=buildCourseSentencePurposes;
