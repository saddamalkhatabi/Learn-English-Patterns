const patternSetGoals={
 reuse:['استخدم النمط في كل مشهد','Use the pattern in each scene','Move through the numbered scenes in order. Give me a reason to use the lesson pattern in each one, with a different idea or detail.'],
 compare:['قارن بين المشاهد','Compare the scenes','Ask me to describe one difference between two scenes. Then help me use the lesson pattern to ask or answer a follow-up question.'],
 dialogue:['ابتكر حوارًا بين المشاهد','Improvise a dialogue across scenes','Ask me to pick two roles. Let me open with a question or a line using the target pattern, then respond in the other role and move the exchange to another scene.'],
 story:['اربط الصور بقصة','Connect the photos into a story','Help me connect the scenes in the given order. Ask me what happens next, and give me a natural reason to reuse the lesson pattern.']
};
const patternPracticeModes=[
 ['single','صورة في كل مرة','One photo at a time','تصفّح صور النمط وتدرّب على كلماتها وأسئلتها.','Browse the pattern photos and practise their words and questions.'],
 ['set','مجموعة مشاهد','A set of scenes','اختر من المكتبة وشارك الصور معًا للمقارنة أو بناء حوار.','Pick from the library and share photos together to compare them or build a conversation.'],
 ['dialogues','محادثات ومشاهدها','Conversations and their scenes','افتح استخدامًا حقيقيًا للنمط، ثم اسأل عن العبارة أو جرّب دورًا جديدًا.','Open a real use of the pattern, then ask about the line or try a new role.']
];

function patternPracticeScene(entry,patternId,dialogues){
 const {item,row,scene,level}=entry;
 const en=scene?.en||item.description||row.en;
 const ar=scene?.ar||item.descriptionAr||row.ar;
 const location=dialogueSceneLocations.get(item.id);
 const archive=dialogueSceneArchive[location?.id];
 const photo=archive?.cover?.id===item.id?archive.cover:archive?.turns?.[location?.turn+1];
 const caption=photo?.en;
 const description=caption&&!en.includes(caption)?en+' — '+caption:item.description||en;
 const sourceLine=scene?.sentenceEn||row.en;
 const line=englishDisplay(sourceLine,scene?{...row,en:sourceLine,ar:scene.sentenceAr}:row);
 const dialogue=dialogues.get(location?.id);
 const turn=dialogue?.lines[location?.turn];
 const turnMatches=turn&&EPEnglish.sameSpeech(turn.en,sourceLine);
 const model=scene?.patterns.find(example=>example.id===patternId&&example.en&&EPEnglish.sameSpeech(example.en,sourceLine));
 const direct=row.pattern_id===patternId||Boolean(model)||Boolean(turnMatches&&turn.patterns.includes(patternId));
 const topics=(scene?[scene.topic]:item.topics||[]).filter(Boolean);
 const purposes=scene?new Set(smartSentencePatterns(row).map(id=>EPPurposes.forPattern(id))):new Set([sentencePurpose(row)]);
 if(dialogue)purposes.add(EPPurposes.forDialogue(dialogue));
 return {id:item.id,en,ar,description,line,topics,level,direct,dialogue:dialogue?.id,purposes:[...purposes],
  searchable:normalizeSceneQuery([en,ar,line,description,row.ar,scene?.sentenceAr,...(item.keywords||[])].join(' ')),
  image:()=>scene?ideaPicture(scene):studioPicture(row,ar,en)};
}
function patternSetPrompt(pattern,entries,goal,audience,link){
 const level=learningLevels.patterns[pattern.id];
 const examples=sentenceRows(pattern.id).slice(0,2).map(row=>englishDisplay(row.en,row));
 const purpose=EPPurposes.forPattern(pattern.id);
 const group=audience==='group';
 return [
  group?'Facilitate a group English brainstorm using the numbered photos.':'Practise English with me using this board of numbered photos.',
  ...(group?[
   'Give everyone a moment to look at the photos and draft one idea. Then go around the group: one learner proposes a line, the next asks a follow-up, and a third tries the pattern in another scene.',
   'Invite different interpretations. End by collecting two natural examples of the target pattern from the group.'
  ]:practiceCoachInstructions(level)),
  `Lesson pattern: ${pattern.form}`,
  `Communication purpose: ${EPPurposes.get(purpose).en}`,
  examples.length&&'Course examples for the pattern: '+examples.join(' / '),
  `Round goal: ${patternSetGoals[goal][1]}\n${group?'':patternSetGoals[goal][2]}`,
  'Open with: '+patternSceneGoals(goal)[1]+'\nFollow up with: '+patternPracticeStarters[purpose][1],
  'A question to start the discussion: '+patternRoundOpeners[goal],
  `Practice view with my selected photos: ${link}`,
  'Numbered scenes in presentation order:\n'+entries.map(({description,line,direct},i)=>
   `Scene ${i+1} [${direct?'Original use of the lesson pattern':'New situation for applying the pattern'}]\n   What the photo shows: ${description}\n   ${direct?'Original pattern line':'Source line for context'}: ${line}`).join('\n'),
  'Refer to each photo by its scene number. Ask for ideas grounded in a visible detail first, then explore imagined situations. Label newly invented lines as practice. Begin with a single, short task.'
 ].filter(Boolean).join('\n\n');
}
async function startPatternPractice(id,{next,example,photos=[],goal,audience,present}={}){
 const pattern=PILOT?.patterns.find(row=>row.id===id);
 if(!pattern)return false;
 const catalog=studioMatches({all:true,curriculum:false});
 const exact=catalog.filter(({row})=>smartSentencePatterns(row).includes(id));
 const courseDialogues=new Map(PILOT.dialogues.map(dialogue=>[dialogue.id,dialogue]));
 const dialogues=PILOT.dialogues.flatMap(dialogue=>{
  const turn=dialogue.lines.findIndex(line=>line.patterns.includes(id));
  return turn<0?[]:[{dialogue,turn}];
 });
 const available=new Set(catalog.map(({item})=>item.id));
 const board={photos:[...new Set(photos)].filter(photo=>available.has(photo)).slice(0,6),
  goal:Object.hasOwn(patternSetGoals,goal)?goal:'reuse',audience:audience==='group'?'group':'ai',present:present===true};
 let mode='';
 const host=$('#app');
 studioMode='photos';
 studioPattern=id;
 studioNextLesson=next;
 host.innerHTML=`<section class="coaching-workspace pattern-practice" aria-labelledby="pattern-practice-title">
  <header class="pattern-practice-intro">${mapAction('pattern',id)}<h1 id="pattern-practice-title" lang="en" dir="ltr">${H(pattern.form)}</h1>
   <p>${T('طبّق النمط في مواقف جديدة. اعصف بالأفكار مع زملائك، أو شارك الشاشة مع مساعد ذكي لتتدرّب على طرح الأسئلة وبناء الحوارات بنفسك.',
    'Apply the pattern in new situations. Brainstorm with classmates, or share your screen with an AI assistant to practise asking questions and building dialogues on your own.')}</p></header>
  <nav class="coaching-choices" aria-label="${T('طرق تطبيق النمط','Ways to practise the pattern')}" data-no-instant-lookup>
   ${patternPracticeModes.map(([key,ar,en,detailAr,detailEn])=>`<button type="button" class="secondary" data-pattern-practice="${key}" aria-controls="pattern-practice-detail" aria-pressed="false">
    <b>${T(ar,en)}</b><small>${T(detailAr,detailEn)}</small></button>`).join('')}
  </nav>
  <div class="pattern-practice-detail" id="pattern-practice-detail"></div>
 </section>`;
 const choices=[...host.querySelectorAll('[data-pattern-practice]')];
 const detail=$('#pattern-practice-detail');
 const mountDialogues=()=>{
  const size=8;
  let offset=0;
  detail.innerHTML=`<section class="coaching-card">
   <h2>${T('المحادثات التي تستخدم هذا النمط','Conversations that use this pattern')}</h2>
   <p>${T('افتح محادثة لتشارك نصّها ومشاهدها مع مساعد ذكي، أو لتبدأ جولة عصف ذهني مع زملائك.',
    'Open a conversation to share its transcript and scenes with an AI assistant or start a group brainstorm.')}</p>
   ${dialogues.length?`<p data-practice-dialogue-count role="status"></p><div class="coaching-photo-grid" data-practice-dialogue-results></div>
    <div class="buttonrow"><button class="secondary" type="button" data-practice-dialogue-page="-1">${T('السابق','Previous')}</button>
    <button class="secondary" type="button" data-practice-dialogue-page="1">${T('التالي','Next')}</button></div>`:
    `<p>${T('لا توجد محادثة في المنهج تستخدم هذا النمط مباشرة. اختر مجموعة صور وابتكر حوارًا تستخدمه فيه.','The course has no conversation using this pattern directly. Pick a set of photos and create a conversation that uses it.')}</p>
     <button type="button" class="primary" data-use-set>${T('اختر مجموعة مشاهد','Choose a set of scenes')}</button>`}
  </section>`;
  if(!dialogues.length){detail.querySelector('[data-use-set]').onclick=()=>{setMode('set');choices[1].focus()};return}
  const results=detail.querySelector('[data-practice-dialogue-results]');
  const pages=[...detail.querySelectorAll('[data-practice-dialogue-page]')];
  const paint=()=>{
   detail.querySelector('[data-practice-dialogue-count]').textContent=T(`${dialogues.length} محادثة`,`${dialogues.length} conversations`);
   pages[0].disabled=offset===0;
   pages[1].disabled=(offset+1)*size>=dialogues.length;
   mapResults(results,dialogues);results.epMapPage=()=>dialogues.slice(offset*size,(offset+1)*size);results.innerHTML=dialogues.slice(offset*size,(offset+1)*size).map(({dialogue,turn})=>
    `<button type="button" class="secondary" data-practice-dialogue="${H(dialogue.id)}" data-practice-turn="${turn}">
     <span class="coaching-thumbnail">${dialogueVisual(dialogue,turn)}</span><b>${H(T(dialogue.ar,dialogue.en))}</b>
     <small lang="en" dir="ltr">${H(englishDisplay(dialogue.lines[turn].en,dialogue.lines[turn]))}</small></button>`).join('');
  };
  results.onclick=event=>{
   const button=event.target.closest('[data-practice-dialogue]');
   if(button)openLinkedLearning('dialogue-practice',button.dataset.practiceDialogue,{turn:button.dataset.practiceTurn,pattern:id,scope:'turn'});
  };
  pages.forEach(button=>{button.onclick=()=>{offset+=Number(button.dataset.practiceDialoguePage);paint()}});
  paint();
 };
 const setMode=nextMode=>{
  if(mode===nextMode)return;
  stopSpeech();
  clearIdeaFlash();
  ideaFrameObserver?.disconnect();
  studioOpenEpoch++;
  studioActiveId=null;
  studioWordScene=null;
  mode=nextMode;
  choices.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.patternPractice===mode)));
  if(mode==='single'){
   studioPattern=id;
   studioPurpose=studioLearningLevel=studioCollection='';
   studioPage=0;
   detail.innerHTML=sceneStudioPage();
   $('#studio-pattern').closest('label').hidden=true;
   paintSceneStudio();
  }else if(mode==='set')mountPatternSceneBoard(pattern,catalog,courseDialogues,board,detail);
  else mountDialogues();
 };
 choices.forEach(button=>{button.onclick=()=>setMode(button.dataset.patternPractice)});
 if(board.photos.length>=2)setMode('set');
 else if(example){
  setMode('single');
  if(exact.some(({item})=>item.id===example))await openSmartScene(example,false);
 }
 return true;
}
