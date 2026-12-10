const assert=require('node:assert/strict');
const test=require('node:test');
const {readFileSync}=require('node:fs');
const {createContext,runInContext}=require('node:vm');
const {make,makeJourney,pickTerms,wordKey}=require('../public/scene-guide.js');
const scenes=require('../public/idea-scenes.json').scenes;
const levels=require('../public/learning-levels.json');
const archive=require('../public/conversation-scenes.json');
const byId=new Map(scenes.map(scene=>[scene.id,scene]));
const dialogues=new Map([...require('../public/dialogues.json').dialogues,...require('../public/english-practice.json').dialogues]
 .map(dialogue=>[dialogue.id,dialogue]));
const forms=new Map(['pilot','expansion-media'].flatMap(name=>require('../public/'+name+'.json').patterns)
 .map(pattern=>[pattern.id,pattern.form]));
const patternForm=id=>forms.get(id);

test('the screen-sharing coach keeps its native controls and open models when a word changes',()=>{
 const scene={...byId.get('idea-home-01'),learningLevel:'A1'};
 const choice=scene.words.findIndex(word=>word.en==='teapot');
 const model={open:true};
 let focused=false;
 const host={innerHTML:'',querySelector:selector=>selector==='[data-scene-guide-models]'?model:null};
 const controls={'#scene-assistant-step':host,'#scene-assistant-focus':{focus(){focused=true}}};
 const context=createContext({
  T:ar=>ar,H:value=>value,EP:{ar:value=>value},EPSceneGuide:{make,makeJourney},
  EPTeaching:{indices:()=>[]},PILOT:{patterns:[...forms].map(([id,form])=>({id,form}))},
  currentIdeaScene:()=>scene,$:selector=>controls[selector],stopSpeech(){},
  englishIndexedMarkup:(text,row,markup)=>markup(text),englishTextMarkup:text=>text,
  englishDisplay:text=>text,englishSessionInstruction:()=>'',comparisonModel:text=>text,vocabularyEntryFor:()=>null,hasIdeaPoint:()=>false
 });
 runInContext(readFileSync(require.resolve('../public/question-workshop.js'),'utf8'),context);
 runInContext(readFileSync(require.resolve('../public/scene-assistant.js'),'utf8'),context);
 assert.match(context.sceneAssistantPanel(scene),/<summary data-no-instant-lookup>كيف أتدرّب/);
 context.setSceneAssistantFocus(String(choice));
 assert.match(host.innerHTML,/How could I use “teapot” in a question about this photo/);
 assert.match(host.innerHTML,/<select id="scene-assistant-focus" data-native-select/);
 assert.match(host.innerHTML,new RegExp(`<option value="${choice}" selected>teapot`));
 assert.match(host.innerHTML,/<details[^>]*data-scene-guide-models open><summary data-no-instant-lookup>الترجمة والنماذج/);
 assert.match(host.innerHTML,/<p class="scene-assistant-question"[^>]*>[^<]*teapot/);
 assert.equal(focused,true);
 model.open=false;
 context.setSceneAssistantFocus('');
 assert.doesNotMatch(host.innerHTML,/<details[^>]*data-scene-guide-models open>/);
 assert.doesNotMatch(host.innerHTML,new RegExp(`<option value="${choice}" selected>`));
 const guide=make(scene,patternForm,'A1');
 const prompt=context.sceneAssistantPrompt({guide,question:guide.questions[0],scene,link:'https://example.com/#scene-studio',level:'A1',mode:'listen'});
 assert.match(prompt,/^Practice link: https:\/\/example\.com/);
 assert.match(prompt,/at most 6 words per turn/);
 assert.match(prompt,/Ask one question only when I ask you to/);
 assert.match(prompt,/“Next photo” or “Next question”/);
 const free=context.sceneAssistantPrompt({guide,question:guide.questions[0],scene,link:'https://example.com/#scene-studio',level:'A1',mode:'listen',goal:'free'});
 assert.match(free,/Let me choose my own words/);
 assert.match(free,/Start with one easy yes\/no or two-choice question/);
 assert.doesNotMatch(free,/Target pattern:/);
 const role=context.sceneAssistantPrompt({guide,question:guide.questions[0],scene,link:'https://example.com/#scene-studio',
  level:'A1',mode:'listen',goal:'roles',related:['Conversation “At the café”, turn 2: https://example.com/dialogue']});
 assert.match(role,/Take the other role and give me one line/);
 assert.match(role,/at most 6 words per turn/);
 assert.match(role,/Conversation “At the café”, turn 2/);
 assert.match(prompt,/“Let’s do a mini-story”/);
 assert.match(context.sceneAssistantPanel(scene),/data-scene-story-idea/);
 const storyIdea='تطير الطائرة بين جبلين ثم تعود.';
 const story=context.sceneAssistantPrompt({guide,question:guide.questions[0],scene,link:'https://example.com/#scene-studio',
  level:'A1',mode:'listen',goal:'story',storyIdea});
 assert(story.includes(storyIdea));
 assert.match(story,/Tell the story and ask your questions in English|in Arabic or English/);
 assert.match(story,/Do not present those inventions as things you see/);
 assert.match(story,/Ask one question at a time and wait for my answer/);
 assert.match(story,/Move to the next part only when I say I am ready/);
 assert.doesNotMatch(story,/Ask one question only when I ask you to|Page cue for reference:/);
});

test('changing to an action word updates every photo cue and its active model',()=>{
 const scene=byId.get('idea-home-01');
 const focus=scene.words.find(word=>word.kind==='action');
 const noun=scene.words.find(word=>word.en==='teapot');
 for(const level of ['A1','A2','B1','B2']){
  const original=make(scene,patternForm,level,{focus:noun});
  const updated=make(scene,patternForm,level,{focus});
  for(const [index,round] of updated.questions.entries()){
   assert(round.en.includes(focus.en),round.en);
   assert.notEqual(round.en,original.questions[index].en);
   assert.equal(round.terms[0],focus);
   assert((round.kind==='recall'?round.turn:round.answer)[0].includes(focus.en));
  }
  assert.equal(updated.pattern.id,original.pattern.id);
 }
});

test('photo vocabulary prefers unfamiliar scene terms and share links keep the chosen round',()=>{
 const words=byId.get('idea-home-01').words;
 const first=pickTerms(words,[],'first'),recent=first.map(index=>wordKey(words[index]));
 const next=pickTerms(words,recent,'second');
 assert.equal(first.length,3);
 assert.equal(next.length,3);
 assert(next.every(index=>!recent.includes(wordKey(words[index]))));
 const share=require('../public/share-model.js');
 const view={mode:'photos',filters:{'photo-library':{pattern:'3'}},guide:{round:2,mode:'listen',focus:next[0],words:next,goal:'story'}};
 const descriptor=share.normalize('service',{target:'scene-studio',action:'photo',item:'idea-home-01',view});
 const url=share.link(new URL('https://example.com/index.html'),descriptor);
 const loaded=share.read(url.searchParams);
 assert.equal(loaded.item,'idea-home-01');
 assert.equal(loaded.view.filters['photo-library'].pattern,'3');
 assert.deepEqual(loaded.view.guide,view.guide);
});

test('photo guides have distinct bilingual rounds with playable lines and real anchors',()=>{
 const all=scenes.map(scene=>{
  const guide=make(scene,patternForm,levels.scenes[scene.id]);
  if(!scene.curriculum){
   assert(guide.questions.some(question=>question.model?.form),scene.id);
   assert(guide.questions.some(question=>question.kind==='role'&&question.turn?.[0]),scene.id);
   assert(guide.questions.some(question=>question.kind==='followup'),scene.id);
  }
  for(const question of guide.questions){
   assert(question.en&&question.ar&&question.label.every(Boolean)&&question.answer.every(Boolean),scene.id);
   assert(question.en.toLowerCase().includes(question.phrase),scene.id);
   for(const word of question.terms)assert(scene.words.includes(word),scene.id);
  }
  return guide.questions.map(question=>question.en).join('|');
 });
 assert.equal(new Set(all).size,scenes.length);
 const scene=byId.get('idea-home-01'),focus=scene.words.find(word=>word.en==='teapot');
 const original=make(scene,patternForm,'A1'),chosen=make(scene,patternForm,'A1',{focus});
 assert.equal(original.pattern.id,3);
 assert(chosen.questions[0].en.includes('teapot'));
 assert.notEqual(original.questions[0].en,chosen.questions[0].en);
 const echo=chosen.questions.find(question=>question.kind==='repeat');
 assert.equal(echo.answer[0],'teapot.');
 assert.equal(chosen.questions.find(question=>question.kind==='change'),undefined);
 const fallback=make({id:'ref-test',words:[{en:'a word',ar:'كلمة',pos:'NOUN'}],
  en:'Archive example',ar:'مثال مرجعي',sentenceEn:'I need to make a call.',sentenceAr:'أحتاج إلى إجراء مكالمة.'},patternForm,'A1');
 assert.match(fallback.questions[0].en,/Archive example/);
 assert.equal(fallback.questions[0].answer[0],'I need to make a call.');
});

test('automatic photo rounds skip a generic person label unless the lesson uses it',()=>{
 const words=[
  {en:'person',ar:'شخص',pos:'NOUN',kind:'object',x:20,y:20},
  {en:'ticket',ar:'تذكرة',pos:'NOUN',kind:'object',x:42,y:28}
 ];
 const scene={id:'test-ticket',words,en:'At the station',ar:'في المحطة',
  sentenceEn:'I need a ticket.',sentenceAr:'أحتاج إلى تذكرة.'};
 assert.deepEqual(pickTerms(words,['ticket'],scene.id,scene.sentenceEn),[1]);
 assert(pickTerms(words,['ticket'],scene.id,'A person is waiting.').includes(0));
 assert(make(scene,patternForm,'A1',{preferred:words}).questions.every(round=>!round.terms.includes(words[0])));
 assert(make(scene,patternForm,'A1',{focus:words[0]}).questions[0].terms.includes(words[0]));
});

test('visual vocabulary keeps specific clothes and descriptions and avoids repeating recent labels',()=>{
 const {enrich}=require('../public/scene-visual-terms.js');
 const mapped={en:'person',ar:'شخص',pos:'NOUN',x:27,y:20};
 const words=enrich([mapped],{en:'A woman in a striped coat sits on a park bench.',ar:'يرتدي بنطالًا وحزامًا'});
 assert.equal(words[0],mapped);
 assert(words.some(word=>word.en==='trousers'&&word.pos==='NOUN'));
 assert(words.some(word=>word.en==='belt'));
 assert(words.some(word=>word.en==='striped'&&word.pos==='ADJ'));
 assert.equal(words.find(word=>word.en==='outdoor').visualKind,'possible');
 assert.equal(words.find(word=>word.en==='coat').x,undefined);
 const selected=pickTerms(words,['coat','seated','bench'],'demo').map(index=>words[index]);
 assert(selected.some(word=>word.pos==='ADJ'));
 assert(selected.every(word=>!['person','coat','seated','bench'].includes(word.en)));
 const reviewed=enrich([{en:'trousers',ar:'بنطال',pos:'NOUN'}],{id:'want-10'});
 assert.equal(reviewed[0].visualKind,'reviewed');
 assert(Number.isFinite(reviewed[0].x));
 const shop=enrich([{en:'cell phone',ar:'هاتف',pos:'NOUN',x:20,y:25}],{id:'want-03',en:'A shop with a bright window.'});
 const options=pickTerms(shop,[],'shop').map(index=>shop[index].en);
 assert.equal(options.filter(word=>word==='cell phone'||word==='handset').length,1);
 const notebooks=['blue notebook','shelf','notebook','drawer'].map(en=>({en,ar:'معنى',pos:'NOUN'}));
 assert.equal(pickTerms(notebooks,[],'study').filter(index=>notebooks[index].en.endsWith('notebook')).length,1);
});

test('each catalogued sentence photo has at least one specific word available for its overlay',()=>{
 const {enrich}=require('../public/scene-visual-terms.js');
 const vocabulary=require('../public/scene-vocabulary.json').sentences;
 const entries=require('../public/scene-archive.json').scenes;
 const original=new Map(['pilot','expansion-media','source-corpus','supplement']
  .flatMap(name=>require('../public/'+name+'.json').sentences).map(row=>[row.id,row.en]));
 for(const entry of entries){
  const words=enrich(vocabulary[entry.id]?.words||[],{id:entry.id,en:entry.description,ar:entry.descriptionAr});
  const chosen=pickTerms(words,[],entry.id,original.get(entry.id));
  assert(chosen.some(index=>!/^person$/i.test(words[index].en)),entry.id);
 }
});

test('workspace share links keep photo order, conversation turn and practice goal',()=>{
 const share=require('../public/share-model.js');
 const roundTrip=descriptor=>{
  const base=new URL('https://example.com/index.html');
  return share.read(share.link(base,share.normalize('service',descriptor)).searchParams);
 };
 const set={target:'scene-studio',action:'pattern-set',item:'3',
  view:{photoSet:['idea-travel-09','idea-home-01','idea-travel-09','broken id'],setGoal:'story'}};
 const selected=roundTrip(set);
 assert.equal(selected.item,'3');
 assert.deepEqual(selected.view.photoSet,['idea-travel-09','idea-home-01']);
 assert.equal(selected.view.setGoal,'story');
 const presentation=roundTrip({...set,view:{...set.view,setGoal:'dialogue',setAudience:'group',present:true}});
 assert.equal(presentation.view.setGoal,'dialogue');
 assert.equal(presentation.view.setAudience,'group');
 assert.equal(presentation.view.present,true);
 assert.equal(share.normalize('service',{...set,view:{photoSet:['idea-home-01']}}),null);
 const dialogue=roundTrip({target:'dialogues',action:'practice',item:'speaking-ask-again',
  view:{turn:2,pattern:3,dialogueGoal:'roles',question:'not part of a public link'}});
 assert.equal(dialogue.view.turn,2);
 assert.equal(dialogue.view.pattern,3);
 assert.equal(dialogue.view.dialogueGoal,'roles');
 assert.equal(dialogue.view.question,undefined);
 const brainstorm=roundTrip({target:'dialogues',action:'practice',item:'speaking-ask-again',
  view:{turn:2,dialogueGoal:'create',dialogueAudience:'group',dialogueScope:'conversation'}});
 assert.equal(brainstorm.view.dialogueGoal,'create');
 assert.equal(brainstorm.view.dialogueAudience,'group');
 assert.equal(brainstorm.view.dialogueScope,'conversation');
});

test('a group conversation prompt includes numbered visuals, the transcript and both course links',()=>{
 const recorded=dialogues.get('life-new-neighbor')||[...dialogues.values()].find(row=>archive.scenes[row.id]?.turns[2]);
 const context=createContext({
  dialogueSceneArchive:archive.scenes,dialogueLifecycles:archive.lifecycles,
  dialoguePhotoId:(dialogue,index)=>archive.scenes[dialogue.id]?.turns[index+1]?.id||archive.scenes[dialogue.id]?.cover.id,
  dialogueScene:()=>null,englishDisplay:text=>text,sentenceRows:()=>[],
  T:arabic=>arabic,H:text=>text,EP:{ar:text=>`<p lang="ar">${text}</p>`},
  dialogueVisual:(_,index)=>`<img alt="Scene at turn ${index+1}">`
 });
 runInContext(readFileSync(require.resolve('../public/dialogue-practice.js'),'utf8'),context);
 const scenes=context.dialoguePracticeScenes(recorded);
 assert(scenes.length>=2);
 const prompt=context.dialoguePracticePrompt(recorded,1,'A1',{goal:'create',audience:'group',scope:'conversation'},
  null,'Try a second ending.','https://example.com/practice','https://example.com/dialogue',scenes);
 assert(prompt.includes('group brainstorm'));
 assert(prompt.includes(recorded.lines.at(-1).en));
 assert(prompt.includes('Scene 2 (turns '));
 assert(prompt.includes('https://example.com/practice'));
 assert(prompt.includes('https://example.com/dialogue'));
 assert(prompt.includes('Try a second ending.'));
 const overview=context.dialoguePracticeOverview(recorded,scenes);
 assert.match(overview,/data-four-scenes="true"/);
 assert(overview.includes(archive.lifecycles[recorded.id].goalAr));
 for(const line of recorded.lines)assert(overview.includes(`<p lang="ar">${line.ar}</p>`));
});

test('scene suggestions prioritize relevant contexts and diversify across the board',()=>{
 const EPPurposes=require('../public/purpose-tree.js');
 const context=createContext({EPPurposes});
 runInContext(readFileSync(require.resolve('../public/pattern-scene-ideas.js'),'utf8'),context);
 const scene=(id,topic,purpose,direct=false,dialogue='')=>({id,topics:[topic],purposes:[purpose],direct,dialogue,level:'A1'});
 const original=scene('original','work','request',true,'work-talk');
 const extension=scene('extension','work','request',false,'work-talk');
 const travel=scene('travel','travel','request',false,'travel-talk');
 const home=scene('home','home','permission');
 const sport=scene('sport','outdoors','narration');
 const records=[sport,home,extension,travel,original];
 const ranked=context.rankPatternScenes(records,{purpose:'request',level:'A1',topics:new Set(['work']),favorites:new Set(),goal:'dialogue'});
 assert.deepEqual(Array.from(ranked,row=>row.id),['extension','original','travel','home','sport']);
 assert.deepEqual(Array.from(context.suggestPatternSceneSet(ranked),row=>row.id),['original','travel','home']);
 assert.deepEqual(Array.from(context.suggestPatternSceneSet(ranked,[original,travel]),row=>row.id),['home','sport','extension']);
 const favoriteFirst=context.rankPatternScenes(records,{purpose:'request',level:'A1',topics:new Set(['work']),favorites:new Set(['sport']),goal:'reuse'});
 assert.equal(favoriteFirst[0].id,'sport');
});

test('an associated pattern only counts as an original example when it appears in the source line',()=>{
 const context=createContext({
  EPPurposes:require('../public/purpose-tree.js'),EPEnglish:require('../public/english-usage.js'),
  dialogueSceneLocations:new Map(),dialogueSceneArchive:{},englishDisplay:text=>text,normalizeSceneQuery:text=>text.toLowerCase(),
  smartSentencePatterns:row=>row.pattern_ids
 });
 runInContext(readFileSync(require.resolve('../public/pattern-practice.js'),'utf8'),context);
 const pattern={id:113,en:'My name is Sara.',ar:'اسمي سارة.'};
 const seed={item:{id:'practice-test'},row:{pattern_ids:[113]},level:'A1'};
 const borrowed={...seed,scene:{topic:'travel',en:'Travel',ar:'سفر',sentenceEn:'I have a ticket.',patterns:[pattern]}};
 assert.equal(context.patternPracticeScene(borrowed,113,new Map()).direct,false);
 const original={...borrowed,scene:{...borrowed.scene,sentenceEn:'My name is Sara.'}};
 assert.equal(context.patternPracticeScene(original,113,new Map()).direct,true);
});

test('journeys connect actual photos and roles and keep recorded turns inside the selected stage',()=>{
 for(const [id,life] of Object.entries(archive.lifecycles)){
  const dialogue=dialogues.get(id);
  const stages=life.stages.map(stage=>({...stage,scene:byId.get(archive.scenes[id].turns[stage.from].id)}));
  const row={dialogue,life,stages,level:levels.dialogues[id]};
  for(const role of ['male','female']){
   const guide=makeJourney(row,new Set(['0:1']),role,patternForm);
   assert.equal(guide.frames[0].detail,stages[0].scene.words[1]||stages[0].scene.words[0],id);
   assert.equal(guide.questions.length,stages.length+1,id);
   for(const [index,stage] of stages.entries()){
    const question=guide.questions[index],{answer,turn}=question.recordings;
    assert(question.frames.includes(index)&&question.goal.every(Boolean),id);
    if(index>0)assert(question.frames.includes(index-1),id);
    for(const [clip,voice] of [[answer,role==='male'?'female':'male'],[turn,role]]){
     if(clip===undefined)continue;
     assert(clip>=stage.from-1&&clip<=stage.to-1,id);
     assert.equal(dialogue.lines[clip].voice,voice,id);
    }
    if(answer!==undefined&&turn!==undefined)assert.equal(question.learnerStarts,turn<answer,id);
   }
   const ending=guide.questions.at(-1);
   assert(ending.hypothetical&&ending.frames.includes(0)&&ending.frames.includes(stages.length-1),id);
  }
 }
});
