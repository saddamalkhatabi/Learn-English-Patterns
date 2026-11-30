const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const vocabulary=require('../public/vocabulary-index.json');
const {includesTerm,normalize,posFor,tokens}=require('../public/vocabulary-core.js');
const {scenes,lifecycles}=require('../public/conversation-scenes.json');
const dialogues=new Map([...require('../public/dialogues.json').dialogues,...require('../public/english-practice.json').dialogues].map(d=>[d.id,d]));
const audio={...require('../public/dialogue-audio.json'),...require('../public/english-usage-audio.json').dialogues};
const trainingAudio=require('../public/training-audio.json');
const {ideaWordCueId}=require('../public/training-narration.js');
const offline=new Set(require('../public/offline-manifest.json').media.map(entry=>entry.path));
test('the shipped app and offline worker parse as classic ES2018 scripts',()=>{
 const {parse}=require('acorn'),{build}=require('../scripts/build-browser-app.cjs');
 const html=fs.readFileSync('public/index.html','utf8');
 assert.match(html,/<script defer src="app-client\.js"><\/script>/);
 const bundle=fs.readFileSync('public/app-client.js','utf8');
 assert.equal(bundle,build(),'Run the browser build after changing a source script');
 for(const code of [bundle,...['sw.js','offline-core.js'].map(file=>fs.readFileSync('public/'+file,'utf8'))]){
  assert.doesNotThrow(()=>parse(code,{ecmaVersion:2018}));
 }
});
test('reviewed conversation stages cover every turn and use their measured audio offsets',()=>{
 const {lifecycles:authored,words:reviewedAtlasWords}=require('../scripts/conversation-scene-sources.cjs');
 assert.deepEqual(Object.keys(lifecycles),Object.keys(authored));
 const annotations=new Map(require('../public/idea-scenes.json').scenes.map(scene=>[scene.id,scene]));
 const entryByKey=new Map(vocabulary.entries.map(entry=>[normalize(entry.en)+'|'+entry.pos,entry]));
 const images=new Set();
 assert.equal(Object.keys(lifecycles).length,dialogues.size);
 for(const [id,life] of Object.entries(lifecycles)){
  const dialogue=dialogues.get(id);let next=1;
  assert.equal(life.stages.length,4,id);
  if(life.turnPurposes){
   assert.equal(life.turnPurposes.length,dialogue.lines.length,id);
   assert(life.turnPurposes.every(pair=>pair.length===2&&pair.every(text=>typeof text==='string'&&text.trim())),id);
  }
  for(const stage of life.stages){
   assert.equal(stage.from,next,id);
   assert(stage.from<=stage.to&&stage.to<=dialogue.lines.length,id);
   const image=scenes[id].turns[stage.from];
   assert(image&&image.width>image.height,id);
   assert(image.path.startsWith('assets/scenes/conversations/life-'),id);
   assert(!images.has(image.path),id);images.add(image.path);
   if(reviewedAtlasWords.has(image.id)){
    assert(fs.statSync('public/'+image.path).size<=36*1024,image.path);
   }
   const annotation=annotations.get(image.id);
   assert.equal(annotation.sha256,image.sha256,id);
   assert(annotation.words.length>=2&&annotation.words.every(word=>Number.isFinite(word.x)&&Number.isFinite(word.y)),id);
   for(const word of annotation.words){
    const pos=posFor(word),entry=entryByKey.get(normalize(word.en)+'|'+pos);
    assert(entry?.ar&&entry.sceneIds.includes(image.id),word.en);
    const use=entry.sourceIds.map(index=>vocabulary.sources[index]).find(source=>
     source.type==='idea-word'&&source.id===image.id&&source.en===word.en&&source.ar===word.ar&&source.pos===pos);
    assert(use,word.en);
    assert.deepEqual(use.patternIds,annotation.patterns.map(pattern=>pattern.id),image.id);
    for(const voice of ['male','female']){
     const clip=trainingAudio[ideaWordCueId(word.en,voice)];
     if(clip){
      assert.equal(clip.text,word.en);
      assert(offline.has(clip.path),clip.path);
     }else assert.notEqual(process.env.DIALOGUE_AUDIO_REQUIRED,'1',word.en+' · '+voice);
    }
   }
   for(let turn=stage.from;turn<=stage.to;turn++){
    assert.equal(scenes[id].turns[turn].id,image.id,id);
    const recording=audio[id];
    if(recording){
     const cue=recording.turns[turn-1];
     assert(cue.start_ms<cue.end_ms,id);
    }else assert.notEqual(process.env.DIALOGUE_AUDIO_REQUIRED,'1',id);
   }
   next=stage.to+1;
  }
  assert.equal(next,dialogue.lines.length+1,id);
 }
 assert.equal(images.size,Object.keys(authored).length*4);
});
test('essential verbs, contractions and phrase units have Arabic meanings and real conversation uses',()=>{
 for(const [en,pos] of [['understand','VERB'],["I'll",'CONTR'],["I'd",'CONTR'],['could you tell me whether','PHRASE'],
  ['back in stock','PHRASE'],['sold out','PHRASE'],['on the way','PHRASE'],['pick up','PHRASE'],['as long as','PHRASE']]){
  const entry=vocabulary.entries.find(entry=>normalize(entry.en)===normalize(en)&&entry.pos===pos);
  assert(entry?.ar,en);
  assert(entry.sourceIds.some(index=>{
   const source=vocabulary.sources[index];
   return source.type==='dialogue'&&includesTerm(source.en,en)&&source.sceneIds.length>0;
  }),en);
 }
 const phrase=vocabulary.entries.find(entry=>normalize(entry.en)==='back in stock'&&entry.pos==='PHRASE');
 const recording=audio['l3-200'];
 if(recording){
  const turn=recording.turns[1];
  const first=tokens(dialogues.get('l3-200').lines[1].en).map(normalize).indexOf('back');
  assert.deepEqual(phrase.audio.female,{path:recording.path,start_ms:turn.words[first].start_ms,end_ms:turn.words[first+2].end_ms,text:'back in stock'});
 }
});
test('screen-sharing practice uses image annotations and authored patterns and indexes its reusable expressions',()=>{
 const guide=require('../public/scene-guide.js');
 const byId=new Map(require('../public/idea-scenes.json').scenes.map(scene=>[scene.id,scene]));
 const levels=require('../public/learning-levels.json');
 const forms=new Map(['pilot','expansion-media'].flatMap(name=>require('../public/'+name+'.json').patterns.map(pattern=>[pattern.id,pattern.form])));
 const make=scene=>guide.make(scene,id=>forms.get(id),levels.scenes[scene.id]);
 const scene=byId.get('conv-life-l3-200-1'),practice=make(scene);
 assert.equal(practice.pattern.id,9163);
 assert(practice.questions.some(question=>question.en.includes('empty shelf')&&question.en.includes('blue shirt')));
 assert(practice.questions.every(question=>question.en&&question.ar));
 const withoutAnchors=make({...scene,words:[{en:'object',ar:'شيء',kind:'object'}],patterns:[]});
 assert.doesNotMatch(withoutAnchors.questions[0].en,/“object”/);
 assert.match(withoutAnchors.pattern.form,/Could you/);
 const beginner=make(byId.get(levels.starterScenes[0]));
 const other=make(byId.get(levels.starterScenes[1]));
 assert.equal(beginner.questions.length,5);
 assert(beginner.questions.every(question=>question.answer.every(Boolean)));
 assert.notEqual(beginner.questions.find(question=>question.kind==='role').answer[0],other.questions.find(question=>question.kind==='role').answer[0]);
 assert(vocabulary.sources.some(source=>source.type==='idea-guide-reply'&&source.level==='A1'));
 for(const expression of Object.keys(guide.phrases)){
  const term=vocabulary.entries.find(entry=>normalize(entry.en)===expression&&entry.pos==='PHRASE');
  assert(term?.ar,expression);
  assert(term.sourceIds.some(id=>{
   const source=vocabulary.sources[id],linked=byId.get(source.id);
   return source.type==='idea-guide'&&linked&&source.sceneIds.includes(linked.id)&&
    make(linked).questions[source.step].en===source.en&&includesTerm(source.en,expression);
  }),expression);
 }
});
test('instant vocabulary resolves contextual phrases, senses and translations in either direction',()=>{
 const glossary=require('../public/instant-vocabulary-core.js');
 const indexed=glossary.index(vocabulary);
 const phrase='Could you tell me whether it will be back in stock next week?';
 assert.equal(glossary.select(indexed,phrase,phrase.indexOf('stock')+1).text,'back in stock');
 assert.equal(glossary.select(indexed,'This is an unusually peaceful afternoon.',8),null);
 const sentence='I’ll book a table for us.';
 const match=glossary.select(indexed,sentence,sentence.indexOf('book')+1);
 assert.match(match.text,/book(?: a table)?/);
 assert.notEqual(glossary.best(indexed,match,sentence).entry.pos,'NOUN');
 const ar='رف فارغ';
 assert.equal(normalize(glossary.best(indexed,glossary.select(indexed,ar,1),ar).entry.en),'empty shelf');
 const dictionary=require('../public/instant-dictionary.json');
 assert(Object.keys(dictionary).length>80000);
 assert.match(glossary.dictionaryResult(dictionary,{lang:'en',text:'Reliable'}).ar,/موثوق/);
 const name=glossary.best(indexed,glossary.select(indexed,'name',1),'name').entry;
 assert(glossary.related(indexed,name).some(entry=>/my name is/i.test(entry.en)));
});
test('the atlas and instant text selection share the full fed up expression and its reference',()=>{
 const glossary=require('../public/instant-vocabulary-core.js');
 const indexed=glossary.index(vocabulary),dictionary=require('../public/instant-dictionary.json');
 const reference=vocabulary.sources.find(row=>row.id==='ref-0132');
 const at=reference.en.indexOf('fed');
 const clicked=glossary.select(indexed,reference.en,at+1);
 assert.equal(clicked.text,'fed up with');
 const contextual=glossary.best(indexed,clicked,reference.en);
 assert.match(contextual.ar,/ضاق ذرعًا/);
 assert(contextual.entry.sourceIds.some(id=>vocabulary.sources[id]===reference));
 for(const voice of ['male','female'])assert(contextual.entry.audio[voice]?.end_ms>contextual.entry.audio[voice]?.start_ms);
 const selected=glossary.selectRange(indexed,reference.en,at,at+'fed up'.length);
 assert.equal(glossary.best(indexed,selected,reference.en).entry.en,'fed up');
 assert.equal(glossary.selectRange(indexed,reference.en,0,reference.en.length).source.ar,reference.ar);
 assert.equal(glossary.selectRange(indexed,reference.ar,0,reference.ar.length).source.en,reference.en);
 const literal="I've fed my dog before.";
 assert.equal(glossary.best(indexed,glossary.select(indexed,literal,literal.indexOf('fed')),literal).entry.lemma,'feed');
 const partial='fed up with your complaining';
 const parts=glossary.selectionParts(indexed,glossary.selectRange(indexed,partial,0,partial.length),partial,dictionary);
 assert.equal(parts[0].text,'fed up with');
 for(const expression of ['to be honest','all of a sudden','take advantage of','wide awake']){
  const entry=vocabulary.entries.find(item=>item.en===expression&&item.pos==='PHRASE');
  assert(entry?.ar&&entry.sourceIds.some(id=>vocabulary.sources[id].id.startsWith('ref-')),expression);
 }
});
test('saved words preserve the selected spelling, role and context across sessions',()=>{
 const glossary=require('../public/instant-vocabulary-core.js');
 const review=require('../public/vocabulary-review-core.js');
 const indexed=glossary.index(vocabulary);
 const source=vocabulary.sources.find(row=>row.en==='I went home after lunch.');
 assert(source);
 const at=source.en.indexOf('went');
 const match=glossary.selectRange(indexed,source.en,at,at+4);
 const result=glossary.best(indexed,match,source.en);
 const [went]=review.fromLookup(match,result,source);
 assert.equal(went.en,'went');
 assert.equal(went.pos,'VERB');
 assert.deepEqual(went.sample,{en:source.en,ar:source.ar});
 const books=vocabulary.entries.filter(entry=>entry.en==='book'&&['NOUN','VERB'].includes(entry.pos));
 const rows=books.map(entry=>review.record({...entry,entryId:entry.id}));
 const memory=new Map();
 const storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)};
 review.save(storage,[went,...rows,went]);
 assert.deepEqual(review.read(storage),[went,...rows]);
 review.remove(storage,rows[0].id);
 assert.deepEqual(review.read(storage),[went,rows[1]]);
 const course=require('../public/advanced-reference.json').entries.verbs;
 assert.deepEqual(review.verbForms(result.entry,course),['go','goes','went','gone','going']);
 assert(!review.relatedEntries(vocabulary.entries,result.entry).roles.some(entry=>entry.en==='go'&&entry.ar===result.entry.ar));
 assert.deepEqual(review.verbForms(books.find(entry=>entry.pos==='VERB'),course),['book','books','booked','booked','booking']);
 assert(review.relatedEntries(vocabulary.entries,books.find(entry=>entry.pos==='NOUN')).roles.some(entry=>entry.pos==='VERB'));
});
test('dictionary-only results and translated parts of a selection can be saved',()=>{
 const review=require('../public/vocabulary-review-core.js');
 const english={lang:'en',text:'reliable'};
 const [word]=review.fromLookup(english,{ar:'موثوق'});
 assert.equal(word.en,'reliable');
 assert.equal(word.ar,'موثوق');
 const [arabic]=review.fromLookup({lang:'ar',text:'موثوق'},{en:'reliable, trustworthy',speech:'reliable'});
 assert.equal(arabic.id,word.id);
 const parts=review.fromLookup({lang:'en',text:'fed up with your complaining'},{parts:[
  {text:'fed up with',value:'ضاق ذرعًا بـ'},{text:'complaining',value:'الشكوى'}
 ]});
 assert.deepEqual(parts.map(row=>row.en),['fed up with','complaining']);
});
test('vocabulary keeps contextual roles, full words with accents, and valid content links',()=>{
 assert(vocabulary.entries.length>3000);
 assert.equal(new Set(vocabulary.entries.map(e=>e.id)).size,vocabulary.entries.length);
 assert.deepEqual(tokens('café résumé'),['café','résumé']);
 assert.deepEqual(new Set(vocabulary.entries.filter(e=>e.en.toLowerCase()==='book').map(e=>e.pos)),new Set(['NOUN','VERB']));
 const knownScenes=new Set([
  ...require('../public/scene-archive.json').scenes.map(scene=>'scene-'+scene.id),
  ...require('../public/idea-scenes.json').scenes.map(scene=>scene.id),
  ...Object.values(scenes).flatMap(entry=>[entry.cover,...Object.values(entry.turns)].filter(Boolean).map(scene=>scene.id))
 ]);
 for(const entry of vocabulary.entries){
  assert(entry.en&&entry.pos&&entry.sourceIds.length,entry.id);
  assert.equal(new Set(entry.sourceIds).size,entry.sourceIds.length,entry.id);
  for(const index of entry.sourceIds){
   const source=vocabulary.sources[index];assert(source?.en&&source.ar,entry.id);
   // Explicit picture labels can name additional visible objects beyond the sentence.
   if(!source.sceneIds.length)assert(includesTerm(source.en,entry.en),entry.id);
  }
  for(const scene of entry.sceneIds)assert(knownScenes.has(scene),scene);
  for(const clip of Object.values(entry.audio)){
   assert(fs.existsSync('public/'+clip.path),clip.path);
   if(clip.start_ms!=null)assert(clip.start_ms<clip.end_ms,entry.en);
  }
 }
 const sentenceIds=new Set(vocabulary.sources.filter(source=>source.type==='sentence').map(source=>source.id));
 for(const name of ['pilot','expansion-media','source-corpus','supplement']){
  for(const sentence of require('../public/'+name+'.json').sentences)assert(sentenceIds.has(sentence.id),sentence.id);
 }
});
