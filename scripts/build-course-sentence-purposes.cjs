const fs=require('node:fs');
const path=require('node:path');
const overrides={...require('../content/course-example-purposes.json'),...require('../content/course-recorded-contexts.json')};
const main=require('../public/course-purpose-prompts.js');
const references=require('../public/reference-purpose-context.js');
const {normalize}=require('../public/vocabulary-core.js');
const {cueId}=require('../public/reference-study-audio.js');
const {sentencePractice,courseFocuses,focusPurpose}=require('./course-recall.cjs');

function conversationContext(dialogues){
 const contexts=new Map();
 for(const {lines} of dialogues) for(const [index,line] of lines.entries()){
  const before=lines[index-1];
  if(!before?.ar||!line.en||before.voice===line.voice)continue;
  const id=normalize(line.en);
  if(contexts.has(id))continue;
  if(before.en.endsWith('?')&&!line.en.endsWith('?')&&before.en.split(/\s+/).length<=12)
   contexts.set(id,[before.ar,before.en]);
 }
 return contexts;
}

function buildCourseSentencePurposes(){
 const root=path.join(__dirname,'../public');
 const load=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
 const recordings=load('training-audio');
 const dedicated=load('course-purpose-audio');
 const course=['pilot','expansion-media'].flatMap(name=>load(name).sentences);
 const regional=load('english-usage-audio').sentences;
 const songByRecording=new Map(Object.values(load('song-study')).flat().map(entry=>[entry.sentence,entry.purpose]));
 const referenceByText=new Map(load('source-corpus').sentences.filter(row=>references[row.id]).map(row=>[normalize(row.en),references[row.id]]));
 const conversation=conversationContext(['curriculum-conversations','dialogues','pattern-conversations'].flatMap(name=>load(name).dialogues));
 const firstIds=new Map();
 const contexts=new Map();
 const focuses=courseFocuses(course);
 const prompts={},usage=new Map(),usedQuestions=new Set();
 for(const row of course){
  const options=focuses.get(row.id).options;
  const practice=sentencePractice(row,options,usage);
  practice.question=require('./recorded-recall.cjs').uniqueQuestion(row,practice.question,usedQuestions);
  if(!firstIds.has(row.pattern_id))firstIds.set(row.pattern_id,row.id);
  const authored=overrides[row.id]||(firstIds.get(row.pattern_id)===row.id?main[row.pattern_id]:null);
  const song=[...Object.values(row.recordings),...Object.values(regional[row.id]||{})].map(clip=>songByRecording.get(clip.path)).find(Boolean);
  const reference=!song&&referenceByText.get(normalize(row.en));
  const exchange=conversation.get(normalize(row.en));
  if(!contexts.has(row.pattern_id))contexts.set(row.pattern_id,new Set());
  const used=contexts.get(row.pattern_id);
  if(!practice.authoredPurpose&&!authored&&song?.en&&song.ar&&song.path&&song.en.split(/\s+/).length<=13){
   used.add(normalize(song.en));
   prompts[row.id]={ar:song.ar,en:song.en,path:song.path,source:'song',question:practice.question};continue;
  }
  const concise=[authored,reference,exchange].find(pair=>pair?.[1]?.split(/\s+/).length<=15&&pair[0]?.split(/\s+/).length<=15);
  const contextual=practice.contextualPurpose;
  const [ar,en]=practice.authoredPurpose?practice.purpose:concise||
   (contextual&&contextual[1].split(/\s+/).length<=15?contextual:focusPurpose(practice.purpose,options,used,row));
  used.add(normalize(en));
  const id=cueId('purpose',en,'female');
  const legacy=recordings[id];
  const clip=dedicated[id];
  const media=legacy?.text===en&&legacy.sha256?{path:legacy.path}:
   clip?.text===en&&clip.sha256?{path:clip.path,start_ms:clip.start_ms,end_ms:clip.end_ms}:{};
  prompts[row.id]={ar,en,source:practice.authoredPurpose||concise&&concise===authored?'authored':concise&&concise===reference?'reference':concise&&concise===exchange?'conversation':'practice',
   question:practice.question,...media};
 }
 // These lessons refer to an elevator, not the verb "to lift".
 prompts['pattern-9163-09'].ar='المصعد. اطلب تأكيد معلومة بأدب.';
 prompts['pattern-9163-09'].question.ar='ماذا سألت عن المصعد؟';
 prompts['pattern-9066-05'].ar='المصعد. اسأل إن كان المصعد متوفرًا في المبنى.';
 for(const id of Object.keys(overrides))if(!prompts[id])throw new Error('Unknown course sentence for purpose: '+id);
 return prompts;
}

module.exports=buildCourseSentencePurposes;
