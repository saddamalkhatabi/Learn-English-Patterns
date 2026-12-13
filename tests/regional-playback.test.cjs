const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../public/english-usage.js'),audio=require('../public/english-usage-audio.json');
const load=name=>structuredClone(require('../public/'+name+'.json'));
test('US and UK course and reference playback stay paired after switching back',()=>{
 const source=fs.readFileSync('public/english-usage-ui.js','utf8');
 const ctx={EP:{prefs:{englishUsage:'us'}},EPEnglish:E,englishAudio:audio,
  EPReferencePurposeContext:structuredClone(require('../public/reference-purpose-context.js'))};
 vm.createContext(ctx);
 vm.runInContext(source.slice(source.indexOf('const regionalUpdates='))+';this.update=r=>regionalUpdates.forEach(fn=>fn(r))',ctx);
 const course={sentences:['pilot','expansion-media'].flatMap(f=>load(f).sentences),sentencePurposes:load('course-sentence-purposes')};
 const refs=load('source-corpus'),questions=load('reference-recall');
 const original=structuredClone(course.sentencePurposes),refOriginal=structuredClone(questions);
 ctx.bindCourseRegions(course);
 ctx.bindReferenceRegions(refs,questions);
 const rows=[...course.sentences,...refs.sentences],projected=rows.map(ctx.projectEnglishSentence);

 assert.equal(rows.length,3160);
 for(const region of ['us','uk','us']){
  ctx.EP.prefs.englishUsage=region;
  ctx.update(region);
  for(const [i,s] of rows.entries()){
   const row=projected[i],expected=E.analyze(s.en,s)[region];
   assert.equal(row.en,expected,s.id);
   for(const voice of ['male','female']){
    const clip=row.recordings[voice];
    assert(clip?.path&&clip.words.length,s.id);
    if(!E.sameSpeech(s.en,expected))assert.equal(clip.text,expected,s.id);
   }
   const p=course.sentencePurposes[s.id],base=original[s.id];
   for(const [v,o,q] of [[p,base,false],[p?.question||questions[s.id],base?.question||refOriginal[s.id],true]]){
    if(!o)continue;
    assert.equal(v.en,E.analyze(o.en,{ar:o.ar+' '+s.ar})[region],s.id);
    if(!E.sameSpeech(v.en,o.en))for(const voice of q?['male','female']:['female']){
     const clip=audio.regional[v.en]?.[voice];
     assert(clip?.path&&fs.existsSync('public/'+clip.path),s.id+' '+v.en);
     assert.equal(q?v.recordings[voice].path:v.path,clip.path);
    }
   }
  }
  const p=course.sentencePurposes['pattern-9066-05'];
  assert.match(p.en,region==='us'?/^Elevator/:/^Lift/);
  assert.match(p.question.en,region==='us'?/an elevator/:/a lift/);
  assert.equal(projected.find(r=>r.id==='pattern-9034-02').en,region==='us'?'I play soccer on weekends.':'I play football at weekends.');
 }
 assert.equal(E.analyze('I cannot lift this box.').us,'I cannot lift this box.');
 assert.equal(E.analyze('I like American football.').us,'I like American football.');
});
