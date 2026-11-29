const fs=require('node:fs');
const path=require('node:path');
const {categories,levels}=require('../public/advanced-reference-core.js');
const grammar=require('../public/advanced-curriculum.js');
const practice=require('../content/advanced-reference/practice.cjs');

const root=path.resolve(__dirname,'..');
const published=Object.fromEntries(
 ['pilot','expansion-media'].flatMap(file=>require(`../public/${file}.json`).patterns).map(pattern=>[pattern.id,pattern])
);
const tokens=text=>` ${text.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']+/g,' ').trim()} `;
const course=['pilot','expansion-media'].flatMap(file=>require(`../public/${file}.json`).sentences)
 .map(row=>({kind:'lesson',id:row.id,en:row.en,ar:row.ar,patternId:row.pattern_id,pattern:published[row.pattern_id].form}));
const archive=require('../public/source-corpus.json').sentences
 .map(row=>({kind:'archive',id:row.id,en:row.en,ar:row.ar}));
const index=rows=>rows.map(row=>({...row,tokens:tokens(row.en),patternTokens:tokens(row.pattern||'')}));
const courseIndex=index(course),archiveIndex=index(archive);

function findEvidence(example,hints){
 const picked=[],usedText=new Set(),usedPatterns=new Set();
 for(const rows of [courseIndex,archiveIndex]){
  // Only phrases specified for this use (or the identical authored example) qualify.
  // Prefer a lesson that teaches the phrase in its pattern rather than incidental occurrences.
  const limit=rows===courseIndex?2:1;
  let count=0;
  for(const phrase of [...example,...hints].map(tokens).filter(phrase=>phrase.trim())){
   const matches=rows.filter(row=>row.tokens.includes(phrase)&&
    !usedPatterns.has(row.patternId)&&!usedText.has(row.tokens));
   matches.sort((a,b)=>
    Number(b.tokens===phrase)-Number(a.tokens===phrase)||
    Number(b.patternTokens.includes(phrase))-Number(a.patternTokens.includes(phrase))||
    a.en.length-b.en.length
   );
   const match=matches[0];
   if(!match)continue;
   const {tokens:used,patternTokens,...evidence}=match;
   usedText.add(used);
   if(evidence.patternId)usedPatterns.add(evidence.patternId);
   picked.push(evidence);
   if(++count===limit)break;
  }
 }
 return picked;
}

function build(){
 const ids=new Set();
 const entries=Object.fromEntries(Object.entries(categories).map(([category,{groups}])=>{
  const file=path.join(root,'content/advanced-reference',category+'.txt');
  const lines=fs.readFileSync(file,'utf8').trim().split(/\r?\n/);
  const rows=lines.flatMap((line,index)=>{
   if(!line.trim()||line.startsWith('#'))return [];
   const fields=line.split('|').map(value=>value.trim());
   const [level,group,label,ar,ruleAr,ruleEn,example,translation,hints]=fields;
   const source=`${category}.txt:${index+1}`;
   if(fields.length!==9||!fields.slice(0,8).every(Boolean)||!levels.includes(level)||!Object.hasOwn(groups,group))
    throw Error('Invalid reference entry at '+source);
   const forms=category==='verbs'||(category==='pronouns'&&group==='personal'&&label.includes(' / '))?label.split(' / '):null;
   if(forms&&forms.length!==5)throw Error('Expected five forms at '+source);
   const en=forms?.[0]||label;
   const id=en.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
   if(!id||ids.has(category+'/'+id))throw Error('Invalid or duplicate reference ID at '+source);
   ids.add(category+'/'+id);
   const examples=example.split('~');
   const translations=translation.split('~');
   if(!examples.every(Boolean)||!translations.every(Boolean)||
    (category==='regions'?(examples.length!==2||translations.length!==1):examples.length!==translations.length))
    throw Error('Invalid example count at '+source);
   const practiceId=practice[category]?.[id];
   if(practiceId&&!grammar.get('grammar',practiceId))throw Error('Invalid practice link at '+source);
   return [{
    id,category,level,group,en,ar,ruleAr,ruleEn,examples,translations,
    ...(forms?{forms}:{}),
    ...(practiceId?{practiceId}:{}),
    evidence:findEvidence(examples,hints.split('~'))
   }];
  });
  rows.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
  return [category,rows];
 }));
 for(const [category,links] of Object.entries(practice)){
  for(const id of Object.keys(links)){
   if(!ids.has(category+'/'+id))throw Error('Practice link has no reference entry: '+category+'/'+id);
  }
 }
 return {schema:1,entries};
}
function write(){
 const data=build();
 fs.writeFileSync(path.join(root,'public/advanced-reference.json'),JSON.stringify(data,null,1)+'\n');
 return Object.values(data.entries).flat().length;
}
if(require.main===module)console.log(write()+' advanced reference entries');
module.exports={build,write};
