const fs=require('node:fs');
const path=require('node:path');
const {levels,exam}=require('../public/advanced-curriculum.js');

const root=path.resolve(__dirname,'..');
const inputs=path.join(root,'content','advanced-grammar');
const normalize=text=>` ${text.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']+/g,' ').trim()} `;
const patternFiles=['pilot','expansion-media'].map(file=>require(`../public/${file}.json`));
const patterns=new Map(patternFiles.flatMap(file=>file.patterns).map(row=>[row.id,row.form]));
const lesson=patternFiles.flatMap(file=>file.sentences).map(row=>({
 kind:'lesson',id:row.id,en:row.en,ar:row.ar,patternId:row.pattern_id,pattern:patterns.get(row.pattern_id)
}));
const dialogue=require('../public/dialogues.json').dialogues.flatMap(row=>row.lines.map((line,turn)=>({
 kind:'dialogue',id:row.id,turn,en:line.en,ar:line.ar
})));
const archive=require('../public/source-corpus.json').sentences.map(row=>({kind:'archive',id:row.id,en:row.en,ar:row.ar}));
const sources=[lesson,dialogue,archive].map(rows=>rows.filter(row=>row.en&&row.ar).map(row=>({row,text:normalize(row.en)})));

function findEvidence(base,example,hints){
 const exact=[base.example,example].map(normalize);
 const phrases=hints.split('~').map(item=>item.trim()).filter(Boolean).map(normalize);
 const seen=new Set();
 const selected=[];
 for(const rows of sources){
  const candidates=rows.flatMap(({row,text})=>{
   if(seen.has(text))return [];
   const hint=phrases.findIndex(item=>text.includes(item));
   if(!exact.includes(text)&&hint<0)return [];
   const score=exact.includes(text)?0:1+hint;
   return [{row,text,score}];
  });
  candidates.sort((a,b)=>a.score-b.score||a.text.length-b.text.length);
  const match=candidates[0];
  if(!match)continue;
  selected.push(match.row);
  seen.add(match.text);
  if(selected.length===2)break;
 }
 return selected;
}

function build(){
 const units={};
 for(const level of levels){
  const published=new Map(exam(level).map(row=>[row.id,row]));
  const lines=fs.readFileSync(path.join(inputs,`${level}.txt`),'utf8').split(/\r?\n/);
  lines.forEach((line,index)=>{
   if(!line.trim()||line.startsWith('#'))return;
   const columns=line.split('|').map(item=>item.trim());
   const [id,form,noteAr,noteEn,en,ar,question,answer,wrong1,wrong2,hints]=columns;
   const base=published.get(id);
   if(columns.length!==11||!columns.slice(0,10).every(Boolean)||!base||units[id]||
     new Set([answer,wrong1,wrong2].map(item=>item.toLowerCase())).size!==3||normalize(base.question)===normalize(question)){
    throw Error(`Invalid grammar unit or exercise at ${level}.txt:${index+1} (${id})`);
   }
   units[id]={form,noteAr,noteEn,en,ar,question,answer,distractors:[wrong1,wrong2],evidence:findEvidence(base,en,hints)};
   published.delete(id);
  });
  if(published.size)throw Error(`Missing ${level} units: ${[...published.keys()].join(', ')}`);
 }
 return {schema:1,units};
}

function write(){
 const data=build();
 fs.writeFileSync(path.join(root,'public','grammar-study.json'),JSON.stringify(data,null,1)+'\n');
 return data;
}
if(require.main===module){
 const {units}=write();
 console.log(`${Object.keys(units).length} grammar units with study notes and practice`);
}
module.exports={build,write};
