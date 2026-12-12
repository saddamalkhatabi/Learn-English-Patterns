const {cueId}=require('../public/reference-study-audio.js');
const bank=require('../public/course-purpose-audio.json');
const {chooseDetail}=require('./recall-details.cjs');
const key=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

function voiced(question){
 const recordings={};
 for(const voice of ['male','female']){
  const clip=bank[cueId('recall',question.en,voice)];
  if(clip?.sha256&&clip.text===question.en){
   const {path,start_ms,end_ms}=clip;
   recordings[voice]={path,start_ms,end_ms};
  }
 }
 return {...question,recordings};
}

// Keep authored questions first. For repeated prompts, elicit a missing part
// of the exact sentence, without displaying the complete answer.
function uniqueQuestion(row,preferred,used){
 const text=row.en.trim().replace(/[.!?]+$/,'');
 const words=text.split(/\s+/);
 const options=[];
 function add(en,ar){options.push({en,ar})}
 if(preferred)options.push(preferred);
 const reason=text.match(/^(.+?) because (.+)$/i);
 if(reason)add(`What reason did you hear after “${reason[1]}”?`,`ما السبب الذي سمعته بعد «${reason[1]}»؟`);
 const clause=text.match(/^((?:When|While|If|After|Before|Although|As soon as) .+?), (.+)$/i);
 if(clause)add(`What comes after “${clause[1]}”?`,`ماذا يأتي بعد «${clause[1]}»؟`);
 const contrast=text.match(/^(.+?)(?:,? but |\. However, )(.+)$/i);
 if(contrast)add(`What contrast did you hear after “${contrast[1]}”?`,`ما الفكرة المقابلة التي سمعتها بعد «${contrast[1]}»؟`);
 const result=text.match(/^(.+?), so (.+)$/i);
 if(result)add(`What happened as a result of “${result[1]}”?`,`ما النتيجة التي جاءت بعد «${result[1]}»؟`);
 const sequence=text.match(/^(.+?) (before|after|when|while|if|unless|until|as soon as) (.+)$/i);
 if(sequence){
  const [,first,link,last]=sequence;
  if(/^(before|after)$/i.test(link))add(`What did you hear just before “${link} ${last}”?`,`ما العبارة التي سبقت «${link} ${last}»؟`);
  if(link==='if')add(`Under what condition did the speaker say “${first}”?`,`ما الشرط المرتبط بقول المتحدث «${first}»؟`);
  if(link==='when'||link==='while')add(`What did the speaker say just before “${link} ${last}”?`,`ماذا قال المتحدث قبل «${link} ${last}»؟`);
  add(`What follows “${first} ${link}”?`,`كيف تكمل «${first} ${link}»؟`);
 }
 const time=text.match(/^(.+?) (today|tomorrow|yesterday|last night|this (?:morning|evening|week)|every (?:day|week|morning)|next (?:week|year)|on (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))$/i);
 if(time)add(`What time expression followed “${time[1]}”?`,`ما تعبير الزمن الذي جاء بعد «${time[1]}»؟`);
 const place=text.match(/^(.+?) (?:at|in|to) (?:the |my |our )?(?:school|park|station|office|airport|kitchen|library|garden|room|shop|hospital|city|classroom|market|hotel)$/i);
 if(place)add(`Which place did the speaker mention after “${place[1]}”?`,`ما المكان الذي ذكره المتحدث بعد «${place[1]}»؟`);
 const request=text.match(/^(Could you|Can you|Would you mind|Would you|May I|Can I|Could I) (.+)$/i);
 if(request)add(`How did the question ending in “${request[2]}” start?`,`كيف بدأ السؤال الذي انتهى بـ «${request[2]}»؟`);
 const question=row.en.trim().endsWith('?');
 let half=Math.ceil(words.length/2);
 while(half<words.length-1&&/^(the|a|an|my|his|her|your|our|their|to|in|at|of|for)$/i.test(words[half-1]))half++;
 for(let size=half;size<words.length;size++){
  const start=words.slice(0,size).join(' ').replace(/[,;:]$/,'');
  const end=words.slice(-size).join(' ').replace(/^[,;:] /,'');
  if(question)add(`How would you finish the question “${start}…”?`,`كيف تكمل السؤال «${start}…»؟`);
  else if(size===half&&/^(I|We|They|You|He|She) /i.test(text))
   add(`Can you complete the thought “${start}…”?`,`كيف تُكمل الفكرة «${start}…»؟`);
  else add(`What comes after “${start}”?`,`كيف تكمل الجملة بعد «${start}»؟`);
  add(`How did the line ending in “${end}” begin?`,`كيف بدأت العبارة التي انتهت بـ «${end}»؟`);
 }
 const q=options.find(x=>!used.has(key(x.en))&&key(x.en)!==key(text));
 if(!q)throw Error('Needs a custom recall question: '+row.id+' '+text);
 used.add(key(q.en));
 return voiced(q);
}
function library(prompts){
 const used=new Set(Object.values(prompts).map(p=>key(p.question.en)));
 const matched=new Map();
 for(const file of ['pilot','expansion-media']){
  for(const row of require('../public/'+file+'.json').sentences)
   matched.set(row.en.trim().toLowerCase(),prompts[row.id].question);
 }
 const result={},usage=new Map();
 for(const row of require('../public/source-corpus.json').sentences){
  const exact=row.en.trim().toLowerCase();
  const detail=chooseDetail({...row,pattern_id:row.id},usage);
  result[row.id]=matched.get(exact)||uniqueQuestion(row,detail,used);
  matched.set(exact,result[row.id]);
 }
 result.explain=voiced({en:'What is the speaker trying to do?',ar:'ما الغرض من هذه العبارة؟'});
 result.say=voiced({en:'How would you say that in a complete sentence?',ar:'كيف تعبّر عن ذلك بجملة كاملة؟'});
 return result;
}
module.exports={uniqueQuestion,library};
