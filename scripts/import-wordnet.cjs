/* Rebuild from the dict/ files in Princeton WNdb-3.0.tar.gz. */
const fs=require('node:fs'),path=require('node:path');
const atlas=require('../public/vocabulary-index.json');
const wanted=new Set([...Object.keys(require('../public/instant-dictionary.json')),
 ...[...atlas.entries,...atlas.regional].flatMap(e=>[e.en,e.lemma].filter(Boolean).map(s=>s.toLowerCase()))]);
const output=Object.create(null);
const lines=name=>fs.readFileSync(path.join(process.argv[2],name),'utf8').split(/\r?\n/);
for(const [type,pos] of Object.entries({noun:'NOUN',verb:'VERB',adj:'ADJ',adv:'ADV'})){
 const glosses=new Map();
 for(const line of lines('data.'+type)){
  if(!/^\d/.test(line))continue;
  const gloss=line.split('| ')[1]?.split(/;\s*"/)[0].trim();
  if(gloss)glosses.set(line.slice(0,8),gloss);
 }
 for(const line of lines('index.'+type)){
  if(!line||line.startsWith(' '))continue;
  const fields=line.trim().split(/ +/),word=fields[0].replaceAll('_',' ');
  if(!wanted.has(word))continue;
  const gloss=glosses.get(fields[6+Number(fields[3])]);
  if(gloss)(output[word]??={})[pos]=gloss;
 }
}
if(!output.book?.VERB||!output.book?.NOUN)throw Error('Incomplete WordNet input');
fs.writeFileSync('public/english-definitions.json',JSON.stringify(output)+'\n');
console.log(Object.keys(output).length,output.book);
