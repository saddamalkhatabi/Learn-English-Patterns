const {normalize}=require('../public/vocabulary-core.js');
const english=require('../public/english-definitions.json');
module.exports=function enrich(atlas,edits=require('../content/atlas-overrides.json')){
 const entries=[...atlas.entries,...atlas.regional];
 const byKey=new Map(entries.map(e=>[normalize(e.en)+'|'+e.pos,e]));
 const seen=new Set();
 for(const row of edits){
  if(!Array.isArray(row)||row.length!==4||row.some(x=>typeof x!=='string'||!x.trim()||x.length>500))throw Error('Invalid atlas row');
  const [word,pos,ar,definition]=row,key=normalize(word)+'|'+pos;
  if(seen.has(key)||!byKey.has(key)||!/[a-z]/i.test(definition)||!/[\u0600-\u06ff]/.test(ar))throw Error('Review atlas key '+key);
  seen.add(key);
  Object.assign(byKey.get(key),{ar,definition,definitionSource:'editorial'});
 }
 for(const entry of entries){
  if(entry.definition)continue;
  if(entry.expansion){
   entry.definition='Short for '+entry.expansion+'.';
   entry.definitionSource='contraction';
   continue;
  }
  const forms=[entry.lemma,entry.en,entry.uk].filter(Boolean).map(normalize);
  if(entry.pos==='NOUN'){
   const noun=normalize(entry.en);
   if(noun.endsWith("'s"))forms.push(noun.slice(0,-2));
   else if(noun.endsWith('ies'))forms.push(noun.slice(0,-3)+'y');
   else if(noun.endsWith('s')&&!noun.endsWith('ss'))forms.push(noun.slice(0,-1));
  }
  for(const form of forms){
   if(!Object.hasOwn(english,form))continue;
   const senses=english[form];
   const definition=senses[entry.pos]||(['PHRASE','INTJ','X'].includes(entry.pos)&&Object.values(senses)[0]);
   if(definition){Object.assign(entry,{definition,definitionSource:'WordNet'});break}
  }
 }
 console.log('English definitions:',entries.filter(e=>e.definition).length,'/',entries.length);
};
