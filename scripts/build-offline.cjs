const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const root=path.resolve(__dirname,'../public'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
require('./build-browser-app.cjs').write();
require('./build-advanced-reference.cjs').write();
require('./build-grammar-study.cjs').write();
require('./build-reference-song-extras.cjs');
require('./build-song-study.cjs');
const curriculumConversations=require('./curriculum/conversations.cjs')();
fs.writeFileSync(path.join(root,'curriculum-conversations.json'),JSON.stringify(curriculumConversations)+'\n');
const courseSentencePurposes=require('./build-course-sentence-purposes.cjs')();
fs.writeFileSync(path.join(root,'course-sentence-purposes.json'),JSON.stringify(courseSentencePurposes)+'\n');
const course=['pilot','expansion-media'].flatMap(name=>require('../public/'+name+'.json').sentences);
const referenceRecall=require('./recorded-recall.cjs').library(courseSentencePurposes);
fs.writeFileSync(path.join(root,'reference-recall.json'),JSON.stringify(referenceRecall)+'\n');
const recallStories=require('./course-recall.cjs').buildRecallStories(course);
fs.writeFileSync(path.join(root,'course-recall-stories.json'),JSON.stringify(recallStories)+'\n');
const cues=require('../public/training-audio.json');
const coachCues=Object.fromEntries(Object.entries(cues).filter(([id])=>/^(pattern-intro-|explanation-intro-|purpose-category-|dialogue-intro$|comparison-)/.test(id)));
const {cueId}=require('../public/reference-study-audio.js');
const lessonPurposeCues=Object.values(require('../public/course-purpose-prompts.js')).map(([,text])=>{
 const id=cueId('purpose',text,'female'),cue=cues[id];
 if(cue?.text!==text||!cue.sha256)throw Error('Missing main-lesson purpose recording: '+text);
 coachCues[id]=cue;
 return cue;
});
fs.writeFileSync(path.join(root,'coach-cues.json'),JSON.stringify(coachCues)+'\n');
const bundled=new Set([...require('./browser-sources.cjs'),'browser-compat.js']);
const shell=fs.readdirSync(root).filter(p=>/\.(?:html|css|js|json|svg)$/.test(p)&&!bundled.has(p)&&!['sw.js','app-version.js','app-version.json','offline-manifest.json','course-purpose-audio.json','generation-index.json','release-volumes.json','qa-report.json','qa-report-v4.json'].includes(p));
shell.push('dictionaries/WordNet-LICENSE.txt','assets/reading/reading.json','assets/reading/reading-words.json');
shell.push(...fs.readdirSync(path.join(root,'vendor')).filter(name=>/\.css$/.test(name)).map(name=>'vendor/'+name));
const pdfViewerDir=fs.readdirSync(path.join(root,'vendor')).find(name=>/^pdfjs-\d+\.\d+\.\d+$/.test(name));
if(!pdfViewerDir)throw Error('Missing PDF.js viewer');
const pdfViewer='vendor/'+pdfViewerDir;
const pdfViewerAssets=['build/pdf.js','build/pdf.worker.js','build/pdf.renderer.js',
 'web/viewer.html','web/viewer.js','web/viewer.css','web/locale/locale.json','web/locale/ar/viewer.ftl','web/locale/en-US/viewer.ftl'];
for(const dir of ['web/images','web/standard_fonts','web/iccs','web/wasm']){
 for(const item of fs.readdirSync(path.join(root,pdfViewer,dir),{withFileTypes:true})){
  if(item.isFile() && !/^LICENSE|^quickjs-/.test(item.name))pdfViewerAssets.push(`${dir}/${item.name}`);
 }
}
shell.push(...pdfViewerAssets.map(asset=>`${pdfViewer}/${asset}`));
const sets={course:new Set(),library:new Set(),all:new Set()},add=(rows,set)=>{for(const s of rows){for(const r of Object.values(s.recordings||{}))if(r.sha256)set.add(r.path);if(s.image&&['assistant-reviewed','visually_reviewed','imported-unreviewed'].includes(s.image.status))set.add(s.image.atlas)}};
for(const p of ['pilot','supplement'])add(require('../public/'+p+'.json').sentences,sets.course);add(require('../public/source-corpus.json').sentences,sets.library);
add(require('../public/expansion-media.json').sentences,sets.course);
for(const dialogue of [...curriculumConversations.dialogues,...require('../public/dialogues.json').dialogues]){
 const audio=require('../public/dialogue-audio.json')[dialogue.id];
 if(audio&&JSON.stringify(audio.signature)===JSON.stringify(dialogue.lines.map(line=>[line.en,line.voice])))sets.course.add(audio.path);
}
const shortConversations=require('../public/pattern-conversations.json').dialogues;
const shortAudio=require('../public/pattern-conversation-audio.json');
for(const dialogue of shortConversations){
 const audio=shortAudio[dialogue.id];
 if(!audio||JSON.stringify(audio.signature)!==JSON.stringify(dialogue.lines.map(line=>[line.en,line.voice])))throw Error('Missing short conversation recording: '+dialogue.id);
 sets.course.add(audio.path);
}
const englishAudio=require('../public/english-usage-audio.json');
for(const recordings of [...Object.values(englishAudio.sentences),...Object.values(englishAudio.regional||{})])
 for(const recording of Object.values(recordings))sets.course.add(recording.path);
for(const recording of Object.values(englishAudio.dialogues))sets.course.add(recording.path);
for(const [id,spoken] of Object.entries(require('./training-cues.cjs'))){
 const audio=cues[id];
 if(audio?.text!==spoken)continue;
 if(id.startsWith('reference-study-'))sets.library.add(audio.path);
 else sets.course.add(audio.path);
 if(id.startsWith('explanation-intro-'))sets.library.add(audio.path);
 if(id.startsWith('purpose-category-'))sets.library.add(audio.path);
}
for(const group of Object.values(require('../public/goal-audio.json'))){
 for(const role of Object.values(group))for(const clip of Object.values(role))sets.course.add(clip.path);
}
for(const cue of lessonPurposeCues)sets.course.add(cue.path);
for(const prompt of Object.values(courseSentencePurposes)){
 if(prompt.path)sets.course.add(prompt.path);
 for(const clip of Object.values(prompt.question.recordings))sets.course.add(clip.path);
}
for(const [id,question] of Object.entries(referenceRecall)){
 for(const clip of Object.values(question.recordings)){
  sets.library.add(clip.path);
  if(id==='say'||id==='explain')sets.course.add(clip.path);
 }
}
for(const scene of require('../public/idea-scenes.json').scenes)sets.course.add(scene.path);
for(const scene of require('../public/curriculum-photo-scenes.json').scenes)sets.course.add(scene.thumbnail.path);
for(let i=1;i<=30;i++)sets.course.add('assets/reading/'+i+'.webp');
for(const image of fs.readdirSync(path.join(root,'assets/home')).filter(name=>name.endsWith('.webp'))){
 sets.course.add('assets/home/'+image);
}
for(const entry of Object.values(require('../public/conversation-scenes.json').scenes)){
 for(const scene of [entry.cover,...Object.values(entry.turns)].filter(Boolean))sets.course.add(scene.path);
}
for(const set of [sets.course,sets.library])for(const p of set)sets.all.add(p);
for(const song of require('../public/song-library.json'))sets.all.add(song.path);
for(const song of require('../public/speaking-songs.json')){
 sets.all.add(song.path);
 if(song.cover)sets.all.add(song.cover);
}
for(const track of Object.values(require('../public/song-lyrics.json'))){
 for(const scene of track.scenes||[])sets.all.add(scene.photo||scene.image.atlas);
}
for(const song of require('../public/reference-song-library.json'))sets.all.add(song.path);
for(const track of Object.values(require('../public/reference-song-sync.json').lyrics)){
 for(const scene of track.scenes)sets.all.add(scene.image.atlas);
}
for(const entries of Object.values(require('../public/song-study.json'))){
 for(const entry of entries){
  sets.all.add(entry.sentence);
  if(entry.purpose.path)sets.all.add(entry.purpose.path);
 }
}
const plan=require('../production/plans/expansion-all-153.json');for(const file of plan.manifest_paths)add(JSON.parse(fs.readFileSync(file)).sentences,sets.all);
const media=[...sets.all].sort().map(p=>({path:p,sha256:sha(p),bytes:fs.statSync(path.join(root,p)).size,groups:['course','library','all'].filter(g=>sets[g].has(p))}));
for(const book of require('../public/course-books.json').books){
 for(const p of [book.pdf,book.data,book.cover]){
  const entry={path:p,sha256:sha(p),bytes:fs.statSync(path.join(root,p)).size,groups:[],book:book.id};
  if(p===book.pdf&&(entry.sha256!==book.sha256||entry.bytes!==book.bytes))throw Error('Course book differs from manifest: '+p);
  media.push(entry);
 }
}
for(const p of ['icon-192.png','icon-512.png'])if(fs.existsSync(path.join(root,p)))shell.push(p);
const workerPath=path.join(root,'sw.js');
const workerSource=fs.readFileSync(workerPath,'utf8');
const workerBuildLine=/^const BUILD = '[0-9a-f]{16}';$/m;
if(!workerBuildLine.test(workerSource))throw Error('Missing service worker build identifier');
// Hash the worker with a placeholder so generating the identifier never changes the next build hash.
const worker=crypto.createHash('sha256').update(workerSource.replace(workerBuildLine,"const BUILD = '0000000000000000';")).digest('hex');
const version=crypto.createHash('sha256').update(JSON.stringify({shell:shell.sort().map(p=>[p,sha(p)]),media,worker})).digest('hex').slice(0,16),build={version,label:'2026.11 · Learn, notice, create'};
fs.writeFileSync(workerPath,workerSource.replace(workerBuildLine,`const BUILD = '${version}';`));
fs.writeFileSync(path.join(root,'app-version.js'),'self.EP_BUILD='+JSON.stringify(build)+';\n');
shell.push('app-version.js','app-version.json');
fs.writeFileSync(path.join(root,'app-version.json'),JSON.stringify({...build,shell},null,2)+'\n');
fs.writeFileSync(path.join(root,'offline-manifest.json'),JSON.stringify({schema:1,version,shell,media},null,2)+'\n');console.log(JSON.stringify({version,shell:shell.length,media:media.length,bytes:media.reduce((n,x)=>n+x.bytes,0)}));
