let studioWordScene=null,studioActiveId=null,studioPattern=null,studioPurpose='',studioNextLesson=null,studioOpenEpoch=0;
let studioVocabulary=null,studioVocabularyLoad=null;
const studioTermChoices=new Map(),studioTermsKey='patterns-recent-photo-terms';
function diversifyStudioWords(scene){
 const key=scene.id+':'+scene.practicePatternId;
 const shared=sceneAssistantSharedWords.get(sceneAssistantKey(scene));
 if(shared)return shared.filter(index=>scene.words[index]);
 if(scene.curriculum)return scene.curriculum.focusWords.map(name=>scene.words.findIndex(word=>word.en===name)).filter(index=>index>=0);
 if(studioTermChoices.has(key))return studioTermChoices.get(key);
 let recent=[];
 try{recent=JSON.parse(sessionStorage.getItem(studioTermsKey)||'[]')}catch{}
 if(!Array.isArray(recent))recent=[];
 const chosen=EPSceneGuide.pickTerms(scene.words,recent,key,scene.sentenceEn);
 studioTermChoices.set(key,chosen);
 const used=chosen.map(index=>EPSceneGuide.wordKey(scene.words[index]));
 try{sessionStorage.setItem(studioTermsKey,JSON.stringify([...new Set([...recent.filter(word=>!used.includes(word)),...used])].slice(-42)))}catch{}
 return chosen;
}
function loadStudioVocabulary(){
 if(!studioVocabularyLoad)studioVocabularyLoad=fetch('scene-vocabulary.json').then(response=>response.ok?response.json():null).then(data=>{studioVocabulary=data?.sentences||{};return data}).catch(()=>null);
 return studioVocabularyLoad;
}
function smartLibraryFilters(){
 return `<label>${T('النمط','Pattern')}<select id="studio-pattern" onchange="selectStudioPattern(this.value)">
  <option value="">${T('كل الأنماط','All patterns')}</option>${(PILOT?.patterns||[]).map(p=>
   `<option value="${p.id}" ${studioPattern===p.id?'selected':''}>${H(p.form)}</option>`
  ).join('')}</select></label>
  <label>${T('الغرض','Purpose')}<select id="studio-purpose" onchange="studioPurpose=this.value;studioPage=0;paintSceneStudio()">
   ${purposeOptions(studioPurpose,'purpose:')}<optgroup label="${T('مسارات المنهج','Course routes')}">${(CURRICULUM?.routes||[]).filter(route=>route.id!=='full-course').map(route=>
    `<option value="${route.id}" ${studioPurpose===route.id?'selected':''}>${H(T(route.title,EP.dictionary.get(route.title)||route.title))}</option>`
   ).join('')}</optgroup></select></label>`;
}
function smartSentencePatterns(row){
 if(row.pattern_id)return [row.pattern_id];
 return (row.pattern_ids||[]).map(id=>COURSE_CATALOG?.patterns.find(pattern=>pattern.id===id)?.planned_pattern_id||id);
}
function matchesStudioContext(row){
 const ids=smartSentencePatterns(row);
 if(studioPattern&&!ids.includes(studioPattern))return false;
 const location=dialogueSceneLocations.get(row.id);
 const dialogue=location&&PILOT?.dialogues.find(item=>item.id===location.id);
 return matchesLearningPurpose(studioPurpose,ids,dialogue?EPPurposes.forDialogue(dialogue):sentencePurpose(row));
}
function selectStudioPattern(value){
 const pattern=Number(value)||null;
 if(pattern===studioPattern)return;
 studioPattern=pattern;studioPage=0;
 $('#scene-studio-query').value='';$('#scene-studio-topic').value='';
 paintSceneStudio();
}
function prepareSmartSelection(){
 const context=$('#studio-pattern-context');
 if(!context)return;
 const pattern=PILOT?.patterns.find(p=>p.id===studioPattern);
 context.innerHTML=pattern?`<div class="panel studio-pattern-context"><b>${T('ممارسة النمط في صوره الأصلية','Practise the pattern in its original scenes')}</b>
  <strong class="pattern-form" lang="en" dir="ltr">${H(pattern.form)}</strong></div>`:'';
 if(studioActiveId&&!$('#scene-studio-active').children.length)openSmartScene(studioActiveId,false);
}
function openAdvancedIdea(id,next=null){
 const pattern=PILOT?.patterns.find(p=>p.id===id);if(!pattern)return;
 return openLinkedLearning('pattern-photos',id,{next:next??undefined});
}
function backToStudioGallery(){
 const id=studioActiveId;
 studioActiveId=null;
 studioOpenEpoch++;
 returnToSceneGallery($('#scene-studio-gallery'),$('#scene-studio-active'),id,'#scene-studio-suggest');
 studioWordScene=null;
}
async function openSmartScene(id,focus=true){
 const practice=findIdeaScene(id);
 const item=sceneArchive?.scenes.find(scene=>scene.id===id),row=dialogueScene(id);
 if(page!=='scene-studio'||(!row&&!practice))return;
 const mode=practice?.curriculum?'curriculum':'photos';
 if(studioMode!==mode)setStudioMode(mode);
 const host=$('#scene-studio-active');
 if(!host)return;
 const epoch=++studioOpenEpoch;
 stopSpeech();clearIdeaFlash();
 if(studioActiveId!==id){
  ideaAction='observe';ideaWordMode='visible';ideaArchiveView=null;
 }
 studioActiveId=id;
 studioWordScene=null;
 $('#scene-studio-gallery').hidden=true;
 host.hidden=false;
 $('#idea-zoom .idea-zoom-content')?.replaceChildren();
 const back=sceneGalleryReturnButton('backToStudioGallery');
 if(practice?.curriculum?.type==='assessment'){
  studioWordScene=practice;
  const {bookId,book,assessment}=practice.curriculum;
  const source={id:bookId,title:book.en,titleAr:book.ar,pdf:assessment.pdf};
  host.innerHTML=`<div class="studio-detail-toolbar"><h2 tabindex="-1">${H(T(practice.ar,practice.en))}</h2>${back}</div>
   <article class="panel"><div class="studio-assessment-cover">${ideaPicture(practice)}</div>
   <p>${H(T(practice.taskAr,practice.taskEn))}</p>
   <div class="buttonrow">${courseBookPDFLink(source,assessment.page,T('افتح صفحة التقييم','Open the assessment page'))}
   <button type="button" class="secondary" onclick="showSceneStoryPractice()">${T('قصة من صورة الغلاف','Mini-story from the cover')}</button></div></article>
   ${sceneAssistantPanel(practice)}`;
  if(focus)host.querySelector('h2').focus();
  return;
 }
 host.innerHTML=back+`<p role="status">${T('جارٍ تجهيز مفردات الصورة…','Preparing scene vocabulary…')}</p>`;
 if(!practice?.curriculum)await Promise.all([loadStudioVocabulary(),loadVocabulary()]);
 if(!host.isConnected||page!=='scene-studio'||studioMode!==mode||epoch!==studioOpenEpoch)return;
 const data=studioVocabulary?.[id]||{words:[]},crop=row?.image?.crop;
 studioWordScene=practice?{...practice}:{id:'studio:'+id,sentenceId:id,en:item?.description||row.en,ar:item?.descriptionAr||row.ar,
  topic:item?.topics[0],
  sentenceEn:row.en,sentenceAr:row.ar,words:data.words,reviewed:data.reviewed,
  taskEn:'Imagine two people in this scene. Write an opening, a reply, and a follow-up question.',
  taskAr:'تخيّل شخصين في هذا المشهد واكتب افتتاحية وردًّا وسؤال متابعة.',
  width:crop?.width||500,height:crop?.height||300,
  patterns:smartSentencePatterns(row).map(id=>({id,en:row.en,ar:row.ar}))};
 const location=dialogueSceneLocations.get(id);
 const dialogue=location?PILOT?.dialogues.find(item=>item.id===location.id):null;
 const line=dialogue?.lines[location?.turn];
 const archive=dialogueSceneArchive[location?.id];
 const photo=archive?.cover?.id===id?archive.cover:archive?.turns?.[location?.turn+1];
 const description=photo||{en:item?.description,ar:item?.descriptionAr};
 studioWordScene.words=EPSceneVisualTerms.enrich(studioWordScene.words,{
  id,
  en:[description.en,practice?.en].filter(Boolean).join(' · '),
  ar:[description.ar,practice?.ar].filter(Boolean).join(' · ')
 });
 studioWordScene.practicePatternId=studioPattern;
 studioWordScene.practiceWords=diversifyStudioWords(studioWordScene);
 studioWordScene.showAllPhotoWords=false;
 const same=studioPattern?PILOT.sentences.filter(sentence=>sentence.pattern_id===studioPattern):[];
 const related=practice?.curriculum?.relatedPhotoIds?.map(findIdeaScene).filter(Boolean)||[];
 host.innerHTML=`<div class="studio-detail-toolbar"><h2 tabindex="-1">${practice?H(T(practice.ar,practice.en)):T('ممارسة بالصورة','Practise with the photo')}</h2>
  ${practice?.curriculum?`<p class="lesson-hint">${H(curriculumPhotoLabel(practice.curriculum))}</p>`:''}
  <div class="buttonrow" data-no-instant-lookup>${back}${EPPractice.actions('openStudioCreativePractice',{attributes:`data-studio-practice-scene="${H(id)}"`,scope:T('ابدأ من المشهد المفتوح ثم تابع صور الاختيار','Start with the open scene, then practise the selected photos')})}
  <button type="button" class="secondary studio-picture-practice-current" data-share="service" data-share-id="scene-studio" data-share-action="photo" data-share-item="${H(id)}">${T('شارك المشهد','Share scene')}</button></div></div><article class="panel studio-exercise studio-practice-layout">
  <div id="idea-viewer-home">${crop||practice?ideaViewer(studioWordScene):`<p>${T('لم تُضف صورة لهذه الجملة بعد.','This sentence has no scene yet.')}</p>`}</div>
  <div class="studio-study-panels"><details class="idea-disclosure"><summary data-no-instant-lookup>${T('جملة الصورة وقاعدتها','Photo sentence and structure')}</summary><section class="studio-original">
   ${practice?`<p lang="en" dir="ltr">${line?dialogueWords(line):H(practice.sentenceEn)}</p>${EP.ar(line?.ar||practice.sentenceAr)}
   ${dialogue?.audio?`<button class="primary" onclick="playStudioDialogueTurn('${H(id)}')">▶ ${T('استمع إلى دور المحادثة','Hear this conversation turn')}</button>`:''}
   ${!dialogue?`<button class="primary" onclick="hearIdeaExample('model')">▶ ${T('استمع إلى جملة المشهد','Hear the scene sentence')}</button>`:''}
   ${dialogueLifecycles[dialogue?.id]?`<button class="secondary" onclick="openLinkedLearning('journey','${H(dialogue.id)}')">${T('شاهد تسلسل المحادثة','View the conversation sequence')} ↗</button>`:''}
   <p>${H(T(practice.taskAr,practice.taskEn))}</p>`:
   `<p lang="en" dir="ltr">${EP.words(row,'data-studio-word')}</p>${EP.ar(row.ar)}
   <div class="buttonrow"><button class="primary" onclick="playStudioSentence('${H(id)}','male')">▶ Adam</button><button class="secondary" onclick="playStudioSentence('${H(id)}','female')">▶ Bella</button></div>`}
  ${dialogue?dialoguePurposeMarkup(EPPurposes.forDialogue(dialogue)):row?sentencePurposeMarkup(row):''}
  <p class="lesson-hint">${learningLevelLabel(sceneLearningLevel(studioWordScene))}</p>${practice?'':EP.rule(row,{compact:true})}</section></details>
  ${related.length?`<details class="idea-disclosure"><summary>${T('ممارسة إضافية بصورة مرتبطة','Extra practice with a related photo')}</summary>
   ${related.map(scene=>`<button type="button" class="secondary" data-related-photo="${H(scene.id)}" onclick="openStudioScene(this.dataset.relatedPhoto)">${H(T(scene.ar,scene.en))}</button>`).join('')}</details>`:''}
  <details class="idea-disclosure"><summary data-no-instant-lookup>${T('المفردات والتطبيق الحر','Vocabulary and free practice')}</summary>
   ${ideaPracticeControls()}<div id="idea-lab-task"></div></details>
  ${same.length?`<details class="idea-disclosure"><summary>${T('جمل وصور النمط نفسه','More scenes using this pattern')} · ${same.length}</summary>
   ${same.map(sentence=>`<button class="textlink studio-related-line" onclick="openStudioScene('${sentence.id}')">${EP.words(sentence)}</button>`).join('')}</details>`:''}
  ${studioPattern?`<div class="buttonrow"><button class="secondary" onclick="recordDailyPractice('pattern-scene','${studioPattern}:${id}');this.textContent=T('✓ سُجّلت الممارسة','✓ Practice logged');this.disabled=true">${T('مارست النمط بصوتي','I practised the pattern aloud')}</button>
   ${studioNextLesson?`<button class="primary" onclick="openLinkedLearning('lesson',${studioNextLesson})">${T('الدرس التالي','Next lesson')} ↗</button>`:''}</div>`:''}</div></article>`;
 paintIdeaTask(studioWordScene,true);
 if(crop||practice)mountIdeaViewer(studioWordScene);
 if(sceneAssistantIsOpen(studioWordScene))refreshSceneAssistant(studioWordScene,true);
 if(row)window.EPOffline?.rememberSentences([row]);
 if(focus&&!$('#idea-zoom')?.open){
  host.querySelector('h2').focus({preventScroll:true});
  host.scrollIntoView({block:'start'});
 }
 if(practice?.curriculum){
  const refreshVocabulary=()=>loadVocabulary().then(()=>{
   if(host.isConnected&&epoch===studioOpenEpoch&&ideaAction==='observe')paintIdeaTask(studioWordScene);
  });
  const image=host.querySelector('.idea-picture-frame img');
  if(image?.complete)refreshVocabulary();
  else image?.addEventListener('load',refreshVocabulary,{once:true});
 }
}
function stepStudioScene(delta){
 const list=studioMatches(),index=list.findIndex(entry=>entry.row.id===studioActiveId);
 if(!list.length)return;
 const next=index<0?(delta>0?0:list.length-1):(index+delta+list.length)%list.length;
 openStudioScene(list[next].row.id);
}
