(function(root,factory){
 const api=typeof module!=='undefined'&&module.exports?factory(require('./vocabulary-core.js')):factory(root.EPVocabulary);
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.EPVocabularyReview=api;
})(globalThis,function(vocabulary){
 'use strict';
 const storageKey='patterns-saved-vocabulary-v1';
 const text=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
 function record(value){
  if(!value||typeof value!=='object')return null;
  const en=text(value.en,360),ar=text(value.ar,640);
  if(!en||!/[a-z\p{Script=Latin}]/iu.test(en))return null;
  const entryId=typeof value.entryId==='string'&&/^[\w-]{1,80}$/.test(value.entryId)?value.entryId:'';
  const pos=Object.hasOwn(vocabulary.types,value.pos)?value.pos:'X';
  const sample=value.sample&&text(value.sample.en,500)?
   {en:text(value.sample.en,500),ar:text(value.sample.ar,750)}:null;
  const id=JSON.stringify([entryId,vocabulary.normalize(en),pos,entryId?'':vocabulary.normalize(ar)]);
  return {id,entryId,en,ar,pos,sample};
 }
 function read(storage){
  try{
   const saved=JSON.parse(storage?.getItem(storageKey)||'[]');
   if(!Array.isArray(saved))return [];
   return [...new Map(saved.map(record).filter(Boolean).map(row=>[row.id,row])).values()];
  }catch{return []}
 }
 function save(storage,values){
  const rows=new Map(read(storage).map(row=>[row.id,row]));
  for(const value of values){
   const next=record(value);
   if(next&&!rows.has(next.id))rows.set(next.id,next);
  }
  storage.setItem(storageKey,JSON.stringify([...rows.values()]));
 }
 function remove(storage,id){
  storage.setItem(storageKey,JSON.stringify(read(storage).filter(row=>row.id!==id)));
 }
 function fromLookup(match,result,sample){
  const entry=result?.entry;
  if(!entry&&result?.parts?.length){
   return result.parts.map(part=>record({
    en:match.lang==='en'?part.text:part.value,ar:match.lang==='en'?part.value:part.text,sample
   })).filter(Boolean);
  }
  const en=match.lang==='en'?match.text:entry?.en||result?.speech||result?.en;
  const row=record({
   entryId:entry?.id,en,ar:match.lang==='ar'?match.text:result?.ar,pos:entry?.pos,sample
  });
  return row?[row]:[];
 }

 // Extra frequent forms alongside the verb table in the structured course.
 const extraVerbs=Object.fromEntries([
  'ask asks asked asked asking','answer answers answered answered answering','book books booked booked booking',
  'call calls called called calling','change changes changed changed changing','close closes closed closed closing',
  'cook cooks cooked cooked cooking','dance dances danced danced dancing','finish finishes finished finished finishing',
  'help helps helped helped helping','listen listens listened listened listening','open opens opened opened opening',
  'remember remembers remembered remembered remembering','talk talks talked talked talking','try tries tried tried trying',
  'visit visits visited visited visiting','walk walks walked walked walking','watch watches watched watched watching',
  'wait waits waited waited waiting','carry carries carried carried carrying','move moves moved moved moving',
  'arrive arrives arrived arrived arriving','clean cleans cleaned cleaned cleaning','borrow borrows borrowed borrowed borrowing',
  'lend lends lent lent lending','build builds built built building','catch catches caught caught catching',
  'cut cuts cut cut cutting','draw draws drew drawn drawing','drive drives drove driven driving',
  'fall falls fell fallen falling','fly flies flew flown flying','grow grows grew grown growing',
  'hold holds held held holding','learn learns learned learned learning','let lets let let letting',
  'mean means meant meant meaning','ride rides rode ridden riding','sell sells sold sold selling',
  'show shows showed shown showing','sit sits sat sat sitting','stand stands stood stood standing',
  'swim swims swam swum swimming','teach teaches taught taught teaching','understand understands understood understood understanding',
  'win wins won won winning','wear wears wore worn wearing','wake wakes woke woken waking','spend spends spent spent spending',
  'sing sings sang sung singing','ring rings rang rung ringing',
  'shut shuts shut shut shutting','hit hits hit hit hitting','hurt hurts hurt hurt hurting',
  'shake shakes shook shaken shaking','throw throws threw thrown throwing','fight fights fought fought fighting',
  'hide hides hid hidden hiding','stick sticks stuck stuck sticking','deal deals dealt dealt dealing'
 ].map(line=>{const forms=line.split(' ');return [forms[0],forms]}));
 function verbForms(entry,courseVerbs=[]){
  if(!entry||!['VERB','AUX'].includes(entry.pos))return null;
  const base=vocabulary.normalize(entry.lemma||entry.en);
  return courseVerbs.find(verb=>verb.en===base)?.forms||(Object.hasOwn(extraVerbs,base)?extraVerbs[base]:null);
 }
 function relatedEntries(entries,entry){
  if(!entry)return {roles:[],surfaces:[]};
  const base=vocabulary.normalize(entry.lemma||entry.en),name=vocabulary.normalize(entry.en);
  const roles=[],surfaces=[];
  for(const candidate of entries){
   if(candidate.id===entry.id||candidate.pos==='X'||candidate.pos==='PHRASE'||candidate.pos==='CONTR')continue;
   const surface=vocabulary.normalize(candidate.en);
   if(candidate.pos===entry.pos&&candidate.lemma===base&&surface!==name)surfaces.push(candidate);
   if(candidate.pos!==entry.pos&&candidate.ar&&vocabulary.normalize(candidate.ar)!==vocabulary.normalize(entry.ar)&&
    (surface===base||surface===name))roles.push(candidate);
  }
  return {roles,surfaces};
 }
 return {storageKey,record,read,save,remove,fromLookup,verbForms,relatedEntries};
});
