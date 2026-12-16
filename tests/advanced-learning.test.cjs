const test=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {readFileSync}=require('node:fs');
const {createContext,runInContext}=require('node:vm');
const content=require('../public/advanced-curriculum.js');
const share=require('../public/share-model.js');
const reference=require('../public/advanced-reference-core.js');
const referenceData=require('../public/advanced-reference.json');
const {createServer}=require('../server.js');

test('each grammar level has original, distinct questions and feeds the comprehensive review',()=>{
 const ids=new Set();
 for(const level of content.levels){
  const questions=content.exam(level);
  assert.equal(questions.length,20,level);
  for(const question of questions){
   assert(!ids.has(question.id),question.id);
   ids.add(question.id);
   assert(content.groups.grammar[question.group],question.id);
   assert.match(question.ruleAr,/[\u0600-\u06ff]/);
   assert(question.example&&question.translation&&question.question&&question.ruleEn);
   const answers=[question.answer,...question.distractors];
   assert.equal(answers.filter(Boolean).length,3);
   assert.equal(new Set(answers).size,3,question.id);
   assert.equal(content.get('grammar',question.id),question);
  }
 }
 assert.equal(content.exam('all').length,ids.size);
 assert.deepEqual(content.exam('review',['be','perfect-participle','nonexistent']).map(row=>row.id),['be','perfect-participle']);
});
test('all grammar units have a bilingual expansion, a second question and resolvable published examples',()=>{
 const data=require('../public/grammar-study.json');
 assert.deepEqual(data,require('../scripts/build-grammar-study.cjs').build());
 assert.equal(Object.keys(data.units).length,content.grammar.length);
 const lessons=new Map(['pilot','expansion-media'].flatMap(file=>require(`../public/${file}.json`).sentences).map(row=>[row.id,row]));
 const dialogues=new Map(require('../public/dialogues.json').dialogues.map(row=>[row.id,row.lines]));
 const archive=new Map(require('../public/source-corpus.json').sentences.map(row=>[row.id,row]));
 const kinds=new Set();
 for(const level of content.levels){
  const questions=content.practice(level,data.units);
  assert.equal(questions.length,40,level);
  for(const row of content.exam(level)){
   const unit=data.units[row.id];
   assert.match(unit.noteAr,/\p{Script=Arabic}/u,row.id);
   assert(unit.noteEn&&unit.form&&unit.en&&unit.ar,row.id);
   const [base,practice]=content.practice('single',data.units,{id:row.id});
   assert.equal(base.id,row.id);
   assert.equal(practice.ruleId,row.id);
   assert.equal(new Set([practice.answer,...practice.distractors]).size,3,row.id);
   assert.notEqual(base.question,practice.question,row.id);
   for(const item of unit.evidence){
    kinds.add(item.kind);
    const source=item.kind==='lesson'?lessons.get(item.id):item.kind==='dialogue'?dialogues.get(item.id)?.[item.turn]:archive.get(item.id);
    assert.equal(source?.en,item.en,item.id);
    assert.equal(source?.ar,item.ar,item.id);
    if(item.kind==='lesson')assert.equal(item.patternId,source.pattern_id);
   }
  }
 }
 assert.deepEqual([...kinds].sort(),['archive','dialogue','lesson']);
 assert.deepEqual(content.practice('review',data.units,{missed:['be','passive/practice']}).map(row=>row.id),['be','passive/practice']);
 assert.deepEqual(content.practice('single',null,{id:'be'}).map(row=>row.id),['be']);
 const diagnostic=content.practice('diagnostic',data.units);
 assert.equal(new Set(diagnostic.map(row=>row.id)).size,24);
 assert.deepEqual(content.levels.map(level=>diagnostic.filter(row=>row.level===level).length),[4,4,4,4,4,4]);
});
test('the structured course offers all six levels in order beside the pattern lessons',()=>{
 const saved=[];
 const context=createContext({
  EPAdvancedReference:reference,T:ar=>ar,
  EPFilters:{save:(scope,value)=>saved.push([scope,value.level])},
  stopSpeech(){},render(){},$(){return null},window:{scrollTo(){}},
  advancedSection:()=>context.advancedTab,advancedTab:'hub',advancedGrammarProgress:()=>''
 });
 runInContext(readFileSync(require.resolve('../public/advanced-reference-ui.js'),'utf8'),context);
 const page=context.advancedHubHTML();
 assert.match(page,/مستويات القواعد/);
 assert.match(page,/href="#library"/);
 assert.deepEqual([...page.matchAll(/data-course-level="([^"]+)"/g)].map(match=>match[1]),content.levels);
 assert.equal(new Set([...page.matchAll(/data-advanced-service="([^"]+)"/g)].map(match=>match[1])).size,15);
 context.openAdvancedLevel('B1');
 assert.equal(context.advancedTab,'grammar');
 assert.deepEqual(saved,[['advanced-grammar','B1']]);
});
test('opening a course card counts once and restores the opened status from browser storage',()=>{
 const values=new Map(),listeners={};
 const context=createContext({
  EPAdvanced:content,T:(ar,en)=>en,$:()=>null,
  localStorage:{getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)},
  document:{addEventListener:(name,handler)=>{listeners[name]=handler},querySelectorAll:()=>[]},
  window:{addEventListener(){}}
 });
 runInContext(readFileSync(require.resolve('../public/advanced-experience.js'),'utf8'),context);
 const card={isConnected:true,dataset:{advancedOpenKey:'grammar/be'},open:false};
 listeners.toggle({target:card});
 assert.equal(context.advancedGrammarProgress('A1'),'0 of 20 opened');
 card.open=true;
 listeners.toggle({target:card});
 listeners.toggle({target:card});
 assert.equal(context.advancedGrammarProgress('A1'),'1 of 20 opened');
 assert.match(context.advancedReadBadge('grammar/be'),/data-advanced-read-state="opened"/);
 assert.match(context.advancedReadBadge('verbs/be'),/data-advanced-read-state="new"/);
 assert.deepEqual([...context.readAdvancedOpened()],['grammar/be']);
});
test('refreshing a searchable select updates its label without invoking the page onchange',()=>{
 const animationFrames=[],handlers={},updates=[],events=[];
 const select={
  value:'a',options:['a','b'],isConnected:true,getClientRects:()=>[{}],getAttribute:()=>null,closest:()=>null,
  get selectedOptions(){return [{value:this.value,textContent:this.value.toUpperCase()}]},
  dispatchEvent(event){events.push(event.type)}
 };
 const widget={
  dataAdapter:{current:callback=>callback([{id:select.value}])},
  trigger:(name,{data})=>updates.push([name,data[0].id])
 };
 let adapter,nativeClick,selectorUsed;
 const jquery=()=>({
  select2:options=>{adapter=options.dataAdapter},data:()=>widget,
  next:()=>({find:()=>({trigger(){}})}),on(name,fn){if(name==='click.epSearch')nativeClick=fn},trigger(){events.push('inline onchange')}
 });
 jquery.fn={select2:{amd:{require:name=>name.endsWith('/select')?function(){}:{
  Extend(child,parent){child.prototype=Object.create(parent.prototype)}
 }}}};
 const context=createContext({
  normalizeSearchTerm:String,T:ar=>ar,Event,window:{jQuery:jquery,addEventListener(){}},
  document:{body:{},documentElement:{dir:'rtl'},querySelectorAll:selector=>{
   if(!selector.startsWith('select'))return [];
   selectorUsed=selector;return [select];
  },
   addEventListener:(name,handler)=>{handlers[name]=handler}},
  epOnViewportChange(){},MutationObserver:class{observe(){}},
  requestAnimationFrame:callback=>animationFrames.push(callback)
 });
 runInContext(readFileSync(require.resolve('../public/search-experience.js'),'utf8'),context);
 animationFrames.shift()();
 assert.doesNotMatch(selectorUsed,/data-native-select/);
 const click=new Event('click',{cancelable:true});
 nativeClick(click);
 assert.ok(click.defaultPrevented);
 select.value='b';
 handlers.change();
 animationFrames.shift()();
 assert.deepEqual(updates,[['selection:update','a'],['selection:update','b']]);
 assert.deepEqual(events,[]);
 adapter.prototype.select.call({$element:[select]},{id:'c'});
 assert.equal(select.value,'c');
 assert.deepEqual(events,['input','change']);
});
test('comparisons point to taught phrases and regional idioms contain contextual examples',()=>{
 assert(content.phrases.length>=80&&content.idioms.length>=80);
 for(const row of content.phrases)assert(content.groups.phrases[row.group]&&row.example&&row.ruleEn,row.id);
 for(const row of content.comparisons){
  assert(row.examples.length&&row.ruleAr&&row.ruleEn,row.id);
  for(const id of row.examples)assert(content.get('phrases',id),id);
 }
 for(const row of content.idioms){
  assert(content.groups.idioms[row.group]&&row.example&&row.translation&&row.ruleEn,row.id);
  assert(['both','us','uk'].includes(row.region),row.id);
  if(row.uk)assert(row.ukExample&&row.en!==row.uk,row.id);
 }
 assert.equal(content.get('idioms','knock-wood').uk,'touch wood');
});
test('reference lists reproduce the original examples and point to published lessons or archive entries',()=>{
 const {build}=require('../scripts/build-advanced-reference.cjs');
 assert.deepEqual(referenceData,build());
 const lessons=['pilot','expansion-media'].flatMap(name=>require(`../public/${name}.json`).sentences);
 const sources={
  lesson:new Map(lessons.map(row=>[row.id,row])),
  archive:new Map(require('../public/source-corpus.json').sentences.map(row=>[row.id,row]))
 };
 for(const [category,rows] of Object.entries(referenceData.entries)){
  const meta=reference.categories[category];
  assert(rows.length&&meta);
  for(const row of rows){
   assert(meta.groups[row.group]&&reference.levels.includes(row.level)&&row.examples.length);
   assert.equal(row.translations.length,category==='regions'?1:row.examples.length);
   if(category==='verbs')assert.equal(row.forms.length,5);
   if(row.practiceId)assert(content.get('grammar',row.practiceId));
   for(const item of row.evidence){
    const original=sources[item.kind].get(item.id);
    assert(original,item.id);
    assert.equal(original.en,item.en,item.id);
    assert.equal(original.ar,item.ar,item.id);
    if(item.kind==='lesson')assert.equal(item.patternId,original.pattern_id,item.id);
   }
  }
 }
 const go=referenceData.entries.verbs.find(row=>row.id==='go');
 assert.deepEqual(go.forms,['go','goes','went','gone','going']);
 assert(go.evidence.some(item=>item.en==='I went home after lunch.'&&item.kind==='lesson'));
});
test('the gap filter includes archive-only examples and can be shared with a level',()=>{
 const rows=Object.values(referenceData.entries).flat();
 const archiveOnly=rows.find(row=>reference.matchesEvidence(row,'no-lesson')&&reference.matchesEvidence(row,'archive'));
 const fresh=rows.find(row=>reference.matchesEvidence(row,'fresh'));
 assert(archiveOnly&&fresh);
 assert(!reference.matchesEvidence(archiveOnly,'fresh'));
 assert(reference.matchesEvidence(fresh,'no-lesson'));
 assert(!reference.matchesEvidence(fresh,'lesson'));
 const descriptor=share.normalize('service',{target:'advanced',action:'all-lists',view:{section:'all-lists',filters:{
  'advanced-all-lists':{group:'prepositions',level:'A2',relation:'no-lesson'}
 }}});
 const url=share.link('https://english.example/',descriptor);
 assert.equal(url.hash,'#advanced');
 assert.equal(descriptor.view.filters['advanced-all-lists'].relation,'no-lesson');
 assert.deepEqual(share.read(url.searchParams),descriptor);
});
test('opening a reference example starts the existing lesson at that sentence',async()=>{
 const {patternId,id}=referenceData.entries.verbs.find(row=>row.id==='go').evidence[0];
 const pilot=require('../public/expansion-media.json');
 assert.notEqual(pilot.sentences.find(row=>row.pattern_id===patternId).id,id);
 const dialog={open:false,showModal(){this.open=true}};
 const pending=new Promise(()=>{});
 const context=createContext({
  window:{addEventListener(){}},document:{activeElement:{}},PILOT:pilot,page:'advanced',
  patterns:pilot.patterns,epFetchJSON:()=>pending,pilotReady:pending,
  $:()=>dialog,stopSpeech(){},persist(){},playLessonStageCue(){},state:{seen:[]},rendered:null
 });
 runInContext(readFileSync(require.resolve('../public/learning.js'),'utf8'),context);
 runInContext(`CURRICULUM={patterns}; renderLesson=()=>{rendered=lessonScene().id}; revealLessonTarget=()=>{};`,context);
 await context.openPatternLesson(patternId,context.document.activeElement,0,id);
 assert.equal(context.rendered,id);
 assert.equal(dialog.open,true);
 context.openLesson(patternId);
 assert.equal(context.rendered,pilot.sentences.find(row=>row.pattern_id===patternId).id);
});
test('shared plans round-trip typed settings without copying learner progress',()=>{
 const coach=share.normalize('coach-plan',{plan:{version:1,patternIds:[9097,12,9097,-4],purposeId:'schedule',
  voiceMode:'female',mode:'interactive',stage:2,readingSeconds:10,ruleIntro:'none',showSentencePurposes:true,expandVocabulary:true,showEnglish:false,rate:.85,
  completed:[9097],answers:['private'],imageMode:'normal',dialoguesPerPattern:2,dialogueOrder:'random',dialogueHistory:['private']}});
 assert.deepEqual(coach.plan.patternIds,[9097,12]);
 assert.equal(coach.plan.showEnglish,false);
 assert.equal(coach.plan.imageMode,'normal');
 assert.equal(coach.plan.dialogueOrder,'random');
 assert.equal(coach.plan.dialoguesPerPattern,2);
 assert.equal(coach.plan.ruleIntro,'none');
 assert.equal(coach.plan.showSentencePurposes,true);
 assert(!Object.hasOwn(coach.plan,'answers')&&!Object.hasOwn(coach.plan,'completed')&&!Object.hasOwn(coach.plan,'dialogueHistory'));
 const url=share.link('https://english.example/index.html?other=secret',coach);
 assert.equal(url.hash,'#coach');assert(!url.searchParams.has('other'));
 assert.deepEqual(share.read(url.searchParams),coach);
 const oldPlan=new URLSearchParams({share:'coach-plan',plan:JSON.stringify({version:1,patternIds:[9097],speakPurpose:false})});
 assert.equal(share.read(oldPlan).plan.ruleIntro,'rule');
 assert.equal(share.read(oldPlan).plan.showSentencePurposes,false);
 const library=share.normalize('reference-plan',{plan:{version:1,section:'patterns',patternStrategy:'purpose',
  query:'  موعد الحصة  ',patternLevel:'A2',purposeSteps:{'pattern-form':false},purposeMode:'context',size:48,voice:'female',rate:1.15}});
 assert.equal(library.plan.query,'موعد الحصة');
 assert.deepEqual(library.plan.purposeSteps,{'pattern-purpose':false,'pattern-form':false,'example-purpose':true,recall:false});
 assert.equal(Object.hasOwn(library.plan,'purposeMode'),false);
 assert.deepEqual(share.read(share.link('https://english.example/',library).searchParams),library);
 assert.equal(share.read(new URLSearchParams('share=page&target=__proto__')),null);
 assert.equal(share.normalize('coach-plan',{plan:{version:1,patternIds:['no']}}),null);
});
test('direct service links keep activity, item and safe visit settings',()=>{
 const photo=share.normalize('service',{target:'scene-studio',action:'pictures',item:'idea-home-01',view:{
  mode:'photos',pictureAuto:false,filters:{'photo-library':{query:'  إفطار  ',topic:'home',answers:'private'},
   'studio-picture-practice':{scope:'filtered',difficulty:'challenge',order:'shuffle'},other:{token:'private'}},
  progress:'private'
 }});
 const url=share.link('https://english.example/?session=private',photo);
 assert.equal(url.hash,'#scene-studio');
 assert.equal(photo.view.filters['photo-library'].query,'إفطار');
 assert.equal(photo.view.filters['studio-picture-practice'].difficulty,'challenge');
 assert.equal(photo.view.pictureAuto,false);
 assert(!url.href.includes('private'));
 assert.deepEqual(share.read(url.searchParams),photo);
 const song=share.normalize('service',{target:'songs',action:'lyrics',item:'EP-REF-SONG-078',view:{
  mode:'purposes',songEstimates:false,transcript:true,filters:{'song-library':{collection:'reference'}}
 }});
 assert.deepEqual(share.read(share.link('https://english.example/',song).searchParams),song);
 const coach=share.normalize('coach-plan',{action:'pictures',item:'this-01',pictureAuto:false,plan:{version:1,patternIds:[5]}});
 assert.deepEqual(share.read(share.link('https://english.example/',coach).searchParams),coach);
 for(const target of Object.keys(share.sections))assert(share.normalize('service',{target,action:'view'}),target);
 assert.equal(share.normalize('service',{target:'songs',action:'dialogue',item:'x'}),null);
 assert.equal(share.normalize('service',{target:'scene-studio',action:'photo',item:'javascript:alert(1)'}),null);
 assert.equal(share.normalize('service',{target:'archive',action:'import'}),null);
});
test('a crawler gets a distinct title, description and fetchable image for a shared route',async t=>{
 const server=createServer({publicOrigin:'https://english.example'});
 server.listen(0,'127.0.0.1');
 await once(server,'listening');t.after(()=>server.close());
 const base=`http://127.0.0.1:${server.address().port}/index.html`;
 const cases=[
  [share.normalize('pattern',{target:9097}),/scheduled event/],
  [share.normalize('page',{target:'advanced'}),/المسار المنهجي للإنجليزية/],
  [share.normalize('page',{target:'advanced',section:'grammar'}),/مكتبة القواعد/],
  [share.normalize('page',{target:'advanced',section:'verbs'}),/الأفعال وتصاريفها/],
  [share.normalize('advanced-item',{target:'knock-wood',section:'idioms'}),/knock on wood/],
  [share.normalize('coach-plan',{plan:{version:1,patternIds:[9097],ruleIntro:'none',showSentencePurposes:true,expandVocabulary:true}}),
   /بدء مباشر بالأمثلة · عرض ونطق غرض كل جملة · توسيع المفردات/],
  [share.normalize('reference-plan',{plan:{version:1,patternStrategy:'purpose',section:'patterns',query:'"><script>PRIVATE<\/script>'}}),/الغرض ثم الجملة/]
 ];
 for(const [descriptor,title] of cases){
  const url=share.link(base,descriptor);
  const response=await fetch(url),html=await response.text();
  assert.equal(response.status,200);
  assert.match(html,title);
  assert.match(html,/<meta property="og:title" content="[^"]+">/);
  assert.match(html,/<meta property="og:description" content="[^"]+">/);
  assert(!html.includes('<script>PRIVATE'));
  const image=/<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
  assert(image?.startsWith('https://english.example/'));
  const publicImage=await fetch(new URL(new URL(image).pathname,base),{method:'HEAD'});
  assert.equal(publicImage.status,200);
  assert.equal((await fetch(url,{method:'HEAD'})).headers.get('content-length'),response.headers.get('content-length'));
 }
});
