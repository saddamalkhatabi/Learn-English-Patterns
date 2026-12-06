const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {patterns: levels} = require('../public/learning-levels.json');
const {conversationText,conversationPatterns}=require('./conversation-pattern-links.cjs');

const course = ['pilot', 'expansion-media'].map(name => require('../public/'+name+'.json'));
const patterns = new Map(course.flatMap(book => book.patterns).map(pattern => [pattern.id,pattern]));
const examples = new Map(course.flatMap(book => book.sentences).map(sentence => [sentence.id,sentence]));
const archive = require('../public/source-corpus.json').sentences;
const sourceFile = 'content/pattern-conversations/exchanges.tsv';
const anchors = require('../content/pattern-conversations/anchors.json');
const teaching = require('../public/teaching-index.json').sentences;
const sceneTopics = new Map(require('../public/scene-archive.json').scenes.map(row=>[row.id,row.topics]));
const catalogTopics = ['travel','health','food','shopping','work','study','social'];
const sceneRanks = {'visually_reviewed':0,'assistant-reviewed':1,'imported-unreviewed':2};
const hashes = new Map();
const normalize = text => text.toLowerCase().replace(/[’‘]/g,"'").trim();
const sameSentence = new Map();
const patternBySentence = new Map();
for(const row of [...examples.values(),...archive]){
 const key=normalize(row.en);
 if(!sameSentence.has(key))sameSentence.set(key,[]);
 sameSentence.get(key).push(row);
 if(patterns.has(row.pattern_id)){
  const text=conversationText(row.en);
  patternBySentence.set(text,[...new Set([...(patternBySentence.get(text)||[]),row.pattern_id])]);
 }
}
function usableScene(row){
 const image=row.image;
 if(!image || !Object.hasOwn(sceneRanks,image.status) || !image.sha256 || !image.crop) return false;
 if(!hashes.has(image.atlas)) hashes.set(image.atlas,fs.existsSync('public/'+image.atlas)?
  createHash('sha256').update(fs.readFileSync('public/'+image.atlas)).digest('hex'):null);
 return hashes.get(image.atlas)===image.sha256;
}
function sceneFor(model){
 const candidates=(sameSentence.get(normalize(model.en))||[]).filter(usableScene);
 return candidates.sort((a,b)=>sceneRanks[a.image.status]-sceneRanks[b.image.status])[0];
}
const rows=fs.readFileSync(sourceFile,'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>line.trim()&&!line.startsWith('#'));
const seen=new Set();
const dialogues=rows.flatMap(row=>{
 const [number,roleOne,enOne,arOne,roleTwo,enTwo,arTwo,finalEn,finalAr]=row.split('|');
 const id=+number, pattern=patterns.get(id);
 assert(pattern && !seen.has(id) && row.split('|').length===9,row);
 seen.add(id);
 const make=(tier,role,otherEn,otherAr,extra)=>{
  assert(['A','B'].includes(role) && otherEn && otherAr && (!extra||extra.en&&extra.ar),row);
  const example=examples.get(anchors[id]?.[tier-1]);
  assert.equal(example?.pattern_id,id,row);
  const focus=teaching[example.id]?.highlight;
  const target={en:example.en,ar:example.ar,sourceSentenceId:example.id,patterns:[id],
   focus:focus?.length?focus:example.en.split(/\s+/).map((_,i)=>i)};
  const other={en:otherEn,ar:otherAr,patterns:[]};
  const sequence=role==='A'?[target,other]:[other,target];
  if(extra)sequence.push(extra);
  assert.equal(new Set(sequence.map(line=>line.en)).size,sequence.length,row);
  const photo=sceneFor(example);
  return {id:`pattern-${id}-conversation-${tier}`,tier,after:id,sourceSentenceId:example.id,targetTurn:role==='A'?0:1,
   en:example.en,ar:example.ar,contextAr:example.context,
   level:levels[id]||'A1',category:catalogTopics.find(topic=>sceneTopics.get(example.id)?.includes(topic))||'daily',
   ...(photo?{sceneId:photo.id,sceneReview:photo.image.status}:{}),
   lines:sequence.map((line,i)=>({voice:i%2===0?'male':'female',...line,scene:photo?.id,
    patterns:[...new Set([...line.patterns,...patternBySentence.get(conversationText(line.en))||[],...conversationPatterns(line.en)])]}))};
 };
 return [make(1,roleOne,enOne,arOne),make(2,roleTwo,enTwo,arTwo,{en:finalEn,ar:finalAr,patterns:[]})];
});
assert.equal(seen.size,patterns.size,'All course patterns need two conversations');
fs.writeFileSync('public/pattern-conversations.json',JSON.stringify({schema:1,dialogues})+'\n');
console.log(JSON.stringify({patterns:seen.size,dialogues:dialogues.length,images:dialogues.filter(x=>x.sceneId).length,
 reviewedImages:dialogues.filter(x=>x.sceneId&&x.sceneReview!=='imported-unreviewed').length}));
