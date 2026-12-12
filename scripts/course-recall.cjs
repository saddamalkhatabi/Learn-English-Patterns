const fs=require('node:fs');
const path=require('node:path');
const {patterns}=require('../public/pattern-catalog.json');
const {normalize}=require('../public/vocabulary-core.js');
const atlas=require('../public/vocabulary-index.json');

function readTable(name){
 const [, ...lines]=fs.readFileSync(path.join(__dirname,'../content',name+'.tsv'),'utf8').trim().split(/\r?\n/);
 return new Map(lines.map(line=>{
  const [id,purposeAr,purposeEn,questionEn,questionAr,...storyQuestions]=line.split('\t');
  return [id,{purpose:[purposeAr,purposeEn],question:{en:questionEn,ar:questionAr},storyQuestions}];
 }));
}

const patternPractice=readTable('course-recall');
const examplePractice=readTable('course-recall-examples');

function courseFocuses(course){
 const rows=new Map(course.map(row=>[row.id,{row,options:[]}]));
 for(const {en,ar,pos,sourceIds} of atlas.entries){
  if(!['NOUN','PROPN','VERB','ADJ','ADV'].includes(pos)||!ar||ar.includes('/')||
    en.length<3||en.split(' ').length>3||/^(?:say|said|make|get|did|done|more|really|when|where|how|person)$/i.test(en))continue;
  for(const index of sourceIds){
   const source=atlas.sources[index],entry=source?.type==='sentence'&&rows.get(source.id);
   if(entry)entry.options.push({en,ar:ar.split('؛')[0],pos});
  }
 }
 const frequencies=new Map();
 for(const {row,options} of rows.values()){
  for(const en of new Set(options.map(option=>normalize(option.en)))){
   const key=row.pattern_id+' '+en;
   frequencies.set(key,(frequencies.get(key)||0)+1);
  }
 }
 for(const {row,options} of rows.values()){
  const full=' '+normalize(row.en)+' ',arText=row.ar.replace(/[ًٌٍَُِّْـ]/gu,'');
  const score=option=>{
   const word=normalize(option.en);
   return (full.includes(' '+word+' ')?14:0)+(arText.includes(option.ar.replace(/[ًٌٍَُِّْـ]/gu,''))?4:0)+
    (option.pos==='NOUN'||option.pos==='PROPN'?8:0)+word.split(' ').length-
    2*frequencies.get(row.pattern_id+' '+word);
  };
  options.sort((a,b)=>score(b)-score(a));
 }
 return rows;
}

function followsText(row,focus){return (' '+normalize(row.en)+' ').includes(' '+normalize(focus.en)+' ')}
function focusPurpose(base,options,used,row){
 for(const focus of options){
  if(row&&!followsText(row,focus))continue;
  const context=focus.en[0].toUpperCase()+focus.en.slice(1);
  const en=context+'. '+base[1],ar=focus.ar+'. '+base[0];
  if(!used.has(normalize(en))&&en.split(/\s+/).length<=15&&ar.split(/\s+/).length<=15)return [ar,en];
 }
 return base;
}

const lastStories={
 9:[['Sam had one minute left to hand in his drawing.','بقيت لسام دقيقة واحدة لتسليم رسمته.'],
     ['He was trying to finish a picture of the moon.','كان يحاول إنهاء رسمة للقمر.'],
     ['When the bell rang, he smiled and said, “I managed to finish on time.”','عندما رن الجرس، ابتسم وقال: تمكنت من الانتهاء في الوقت المحدد.']],
 10:[['Lina packs a book into her bag.','تضع لينا كتابًا في حقيبتها.'],
      ['She is going to the library around the corner.','ستذهب إلى المكتبة القريبة.'],
      ['Her brother asks about the walk. Lina says, “It takes ten minutes to get there.”','يسألها أخوها عن مدة المشي. تقول لينا: يستغرق الوصول إلى هناك عشر دقائق.']],
 11:[['Omar makes a paper plane at his desk.','يصنع عمر طائرة ورقية على مكتبه.'],
      ['His first plane drops to the floor.','تسقط طائرته الأولى على الأرض.'],
      ['He looks at the wings and says, “It’s worth trying again.”','ينظر إلى الجناحين ويقول: الأمر يستحق المحاولة مرة أخرى.']],
 12:[['Salma steps out of a café in a new town.','تخرج سلمى من مقهى في مدينة جديدة.'],
      ['She is looking for the train station.','تبحث عن محطة القطار.'],
      ['She sees a shopkeeper and asks, “Do you know where the station is?”','ترى صاحب متجر وتسأله: هل تعرف أين تقع المحطة؟']]
};

function buildRecallStories(course){
 const ids=new Map(course.map(row=>[row.id,row.pattern_id]));
 return Object.fromEntries(patterns.map(pattern=>{
  const exampleIds=pattern.published_sentence_ids||pattern.examples.map(row=>row.id);
  const id=exampleIds.map(example=>ids.get(example)).find(Boolean);
  const content=pattern.story?.[0]?.lines||lastStories[id]?.map(([en,ar])=>({en,ar}));
  const questions=patternPractice.get(String(id))?.storyQuestions;
  if(!id||content?.length!==3||questions?.length!==2||questions.some(q=>!q.endsWith('?')))
   throw Error('Incomplete mini-story for pattern '+pattern.id);
  return [id,content.map(({ar,en},index)=>({ar,en,...(index?{question:questions[index-1]}:{})}))];
 }));
}

const indirectQuestions=new Set([9059,9060,9061,9062,9063]);
function indirectQuestionPurpose(row){
 if(!indirectQuestions.has(row.pattern_id))return null;
 const match=row.en.match(/^(Where|When|Why|How|What) do you (.+)\?$/i);
 if(!match||/[,:;]/.test(match[2]))return null;
 const [,word,topic]=match;
 const action=topic.replace(/\b(?:you are|you're)\b/gi,'they are').replace(/\byour\b/gi,'their')
  .replace(/\byou\b/gi,'they').replace(/\bmy\b/gi,'your');
 return [`استفسر: ${row.ar}`,`Ask ${word.toLowerCase()} they ${action}.`];
}

const timeWords=[
 ['yesterday','أمس'],['tomorrow','غدًا',/غد[اً]+/u],['tonight','الليلة'],
 ['last week','الأسبوع الماضي'],['next week','الأسبوع القادم',/الأسبوع (?:القادم|المقبل)/u],
 ['after lunch','بعد الغداء'],['after dinner','بعد العشاء'],['after class','بعد الدرس',/بعد (?:الدرس|الحصة)/u],
 ['before bed','قبل النوم'],['on Sunday','يوم الأحد'],['on Monday','يوم الاثنين'],
 ['on Friday','يوم الجمعة'],['this morning','هذا الصباح'],['this evening','هذا المساء']
];
const timedPatterns=new Set([1,2,13,9017,9018,9023,9024,9025,9026,9028,9033,9074,9075,9078,9079,9080,9081,9084,9089,9090,9092,9093,9100,9101,9102,9116]);
function exampleTime(row,skill){
 if(!timedPatterns.has(row.pattern_id)||/[?!]/.test(row.en))return null;
 const en=row.en.toLowerCase().replace(/\.$/,'');
 const time=timeWords.find(([phrase,ar,localized])=>en.endsWith(' '+phrase)&&(localized?.test(row.ar)||row.ar.includes(ar)));
 if(!time)return null;
 const [phrase,ar]=time;
 return {en:skill.question.en.replace(/\?$/,` ${phrase}?`),ar:skill.question.ar.replace(/؟$/,` ${ar}؟`)};
}

const ambiguousTopics=new Set(['like','move','need','use','start','open','close','ask','check','help','take','show','leave','stop']);
function questionAboutTopic(row,options){
 if(!row.en.endsWith('?'))return null;
 const text=' '+normalize(row.en)+' ';
 const topic=options.find(({en,pos})=>['NOUN','PROPN'].includes(pos)&&!ambiguousTopics.has(normalize(en))&&
  (!en.endsWith('ing')||/^(?:meeting|building|evening|morning|training)$/i.test(en))&&text.includes(' '+normalize(en)+' '));
 if(!topic)return null;
 const subject=topic.pos==='PROPN'?topic.en:'the '+topic.en;
 const subjectAr=topic.pos==='NOUN'&&/^[\p{Script=Arabic}]+$/u.test(topic.ar)&&!topic.ar.startsWith('ال')?'ال'+topic.ar:topic.ar;
 return {en:`What did you ask about ${subject}?`,ar:`ماذا سألت عن ${subjectAr}؟`};
}

const clauseQuestions={
 9029:['Before','what comes first?','ما العمل الذي يسبق ذلك؟'],
 9030:['After','what do I do next?','ماذا أفعل بعد ذلك؟'],
 9087:['While','what happened?','ماذا حدث؟'],
 9088:['When','what happened next?','ماذا حدث بعد ذلك؟'],
 9104:['If','what will happen?','ماذا سيحدث؟'],
 9105:['When','what will I do?','ماذا سأفعل؟'],
 9106:['As soon as','what will I do right away?','ماذا سأفعل فورًا؟'],
 9146:['Although','what happened anyway?','ماذا حدث مع ذلك؟'],
 9147:['Even though','what went ahead?','ماذا حصل رغم ذلك؟'],
 9157:['Even if','what will happen anyway?','ماذا سيحدث رغم ذلك؟'],
 9169:['If','what would I do?','ماذا كنت سأفعل؟'],
 9170:['If','what would have happened?','ماذا كان سيحدث؟'],
 9174:['By the time','what had already happened?','ما الذي كان قد حدث بالفعل؟']
};
function questionAfterClause(row){
 const spec=clauseQuestions[row.pattern_id];
 if(!spec||!row.en.toLowerCase().startsWith(spec[0].toLowerCase()+' ')||
  !row.en.includes(',')||!row.ar.includes('،')||row.en.endsWith('?'))return null;
 const before=row.en.split(',')[0],beforeAr=row.ar.split('،')[0];
 if(before.split(' ').length>10||beforeAr.split(' ').length>10)return null;
 return {en:`${before}, ${spec[1]}`,ar:`${beforeAr}، ${spec[2]}`};
}

function sentencePractice(row,options,usage=new Map()){
 const skill=patternPractice.get(String(row.pattern_id));
 if(!skill)throw Error('Missing recall questions for pattern '+row.pattern_id);
 const example=examplePractice.get(row.id);
 const question=example?.question||questionAfterClause(row)||exampleTime(row,skill)||questionAboutTopic(row,options)||require('./recall-details.cjs').chooseDetail(row,usage)||skill.question;
 if(!question.en.endsWith('?')||!question.ar.endsWith('؟'))throw Error('Incomplete recall question for '+row.id);
 const contextualPurpose=indirectQuestionPurpose(row);
 const purpose=example?.purpose[0]?example.purpose:contextualPurpose||skill.purpose;
 return {purpose,question,authoredPurpose:Boolean(example?.purpose[0]),contextualPurpose};
}

module.exports={sentencePractice,buildRecallStories,courseFocuses,focusPurpose};
