// Read-only repo audit. Writes new reports to an explicit output directory.
// Text matches and candidate IDs are NOT semantic coverage or CEFR validation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [repoArg,outArg]=process.argv.slice(2);
if(!repoArg||!outArg) throw Error('Usage: node audit-cefr-coverage.cjs REPO_DIR OUTPUT_DIR');
const repo=path.resolve(repoArg),out=path.resolve(outArg);
const read=p=>JSON.parse(fs.readFileSync(path.join(repo,p),'utf8'));
const normalize=s=>String(s).normalize('NFC').toLowerCase().trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ');
const key=s=>normalize(s).replace(/[.!?]+$/,'');
const series=read('content/curriculum/series.json'),source=read('public/source.json');
const lessons=series.order.flatMap(book=>read(`content/curriculum/${book}.json`).lessons.map(l=>({...l,book})));
const ids=new Set(lessons.map(l=>l.id)),sourceIds=new Set(source.map(s=>s.id));
if(ids.size!==lessons.length||sourceIds.size!==source.length) throw Error('Duplicate IDs');
const exact=new Map(),candidates=new Map();
const push=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
const positions=[],lessonRows=[];
for(const l of lessons){
 const references=[...new Set(Array.from(l.candidateRefs.matchAll(/\bCorpus\s+(\d+(?:\s*[,،]\s*\d+)*)/gi),([,batch])=>(batch.match(/\d+/g)||[]).map(Number)).flat())];
 for(const id of references){if(!sourceIds.has(id))throw Error('Unknown source ID '+id);push(candidates,id,l.id);}
 l.patterns.forEach(([form,gloss,example],index)=>{
  push(exact,key(example),{lessonId:l.id,role:'model',index});
  positions.push({book:l.book,lessonId:l.id,index,form,gloss,example,explicitBridge:series.patternBridges[l.id]?.[index]??null,semanticDecision:'pending',stablePatternId:null,verifiedEvidence:[]});
 });
 for(const [index,[,text]] of l.dialogue.entries())push(exact,key(text),{lessonId:l.id,role:'dialogue',index});
 push(exact,key(l.listening.script),{lessonId:l.id,role:'listening',index:0});
 for(const [index,text] of (l.reading.match(/[^.!?]+(?:[.!?]+|$)/g)||[]).entries())push(exact,key(text),{lessonId:l.id,role:'reading',index});
 lessonRows.push({book:l.book,lessonId:l.id,unit:l.unit,title:l.title,outcomeAr:l.outcomeAr,candidateSourceIds:references,explicitGrammarLinks:series.grammar[l.id]||[],scaleCandidates:Object.keys(series.scales),verifiedDescriptors:[],semanticPrerequisites:[],reviewStatus:'pending'});
}
const inventory=source.map(s=>({sourceId:s.id,text:s.text,originalRule:s.rule,exactTextEvidence:exact.get(key(s.text))||[],candidateLessonIds:candidates.get(s.id)||[],semanticDecision:'pending',canonicalPatternIds:[],teachingEvidence:[],assessmentEvidence:[],reviewNote:''}));
const summary={sourceRows:source.length,distinctSourceSentences:new Set(source.map(s=>key(s.text))).size,lessons:lessons.length,targetPositions:positions.length,distinctForms:new Set(positions.map(p=>normalize(p.form))).size,distinctFormGlossPairs:new Set(positions.map(p=>normalize(p.form)+'\n'+normalize(p.gloss))).size,distinctExamples:new Set(positions.map(p=>key(p.example))).size,candidateIds:candidates.size,withoutCandidate:inventory.filter(x=>!x.candidateLessonIds.length).length,modelExactIds:inventory.filter(x=>x.exactTextEvidence.some(e=>e.role==='model')).map(x=>x.sourceId),otherExactIds:inventory.filter(x=>x.exactTextEvidence.length&&!x.exactTextEvidence.some(e=>e.role==='model')).map(x=>x.sourceId),explicitBridgePositions:positions.filter(x=>x.explicitBridge).length,explicitGrammarLinkLessons:lessonRows.filter(x=>x.explicitGrammarLinks.length).length,disclaimer:'No semantic or CEFR validation performed; all decisions pending.'};
// Prevent accidentally overwriting an existing audit. Choose an empty/new output directory.
fs.mkdirSync(out,{recursive:true});
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
write('archive-mapping-draft.json',inventory);write('pattern-positions-draft.json',positions);write('lesson-descriptor-draft.json',lessonRows);write('audit-summary.json',summary);
console.log(JSON.stringify(summary,null,2));
