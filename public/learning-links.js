const linkedLearningTypes={
 photo:['scene-studio','الصورة ومفرداتها','Photo and vocabulary'],
 scene:['scene-studio','تحدّث من المشهد','Speak from the scene'],
 journey:['scene-studio','تسلسل صور المحادثة','Conversation photo sequence'],
 dialogue:['dialogues','المحادثة','Conversation'],
 'dialogue-practice':['dialogues','ممارسة المحادثة مع المساعد','Practise the conversation with AI'],
 atlas:['vocabulary','أطلس المفردات','Vocabulary atlas'],
 reference:['references','بناء الجملة وأمثلتها','Sentence structure and examples'],
 'pattern-photos':['scene-studio','تطبيق النمط بالصور','Practise the pattern with photos'],
 lesson:['','درس النمط','Pattern lesson'],
 listen:['coach','الاستماع والتدريب','Listen and practise'],
 story:['stories','قصة قصيرة','Short story']
};

function openLinkedLearning(type,id='',options={}){
 const target=linkedLearningTypes[type];
 if(!target)return;
 const trigger=document.activeElement;
 if(type==='lesson')return openPatternLesson(Number(id),trigger,options.stage??0);
 stopSpeech({keepReferencePlayer:true});
 clearIdeaFlash();
 stopExpansionAudio();
 const dialog=document.createElement('dialog');
 dialog.className='linked-learning';
 dialog.dataset.linkedView=type;
 dialog.setAttribute('aria-label',T(target[1],target[2]));
 const shell=document.createElement('div');
 shell.className='linked-learning-shell';
 shell.innerHTML=`<div class="linked-learning-header"><h2>${T(target[1],target[2])}</h2>
  <div class="linked-learning-actions" data-no-instant-lookup>
   ${['pattern-photos','dialogue-practice'].includes(type)?`<button type="button" class="secondary" data-linked-fullscreen aria-pressed="false">⛶ ${T('ملء الشاشة','Full screen')}</button>`:''}
   <form method="dialog"><button type="submit" class="secondary" autofocus>${T('العودة إلى موضعي','Back to where I was')}</button></form>
  </div></div>`;
 const url=new URL('index.html',location.href);
 url.searchParams.set('linked',type);
 url.searchParams.set('id',id);
 for(const [key,value] of Object.entries(options))if(value!==undefined)url.searchParams.set(key,value);
 if(target[0])url.hash=target[0];
 const frame=document.createElement('iframe');
 frame.title=T(target[1],target[2]);
 frame.allow='autoplay; microphone; clipboard-write';
 frame.allowFullscreen=true;
 frame.src=url.href;
 shell.append(frame);
 dialog.append(shell);
 document.body.append(dialog);
 const fullscreen=shell.querySelector('[data-linked-fullscreen]');
 const sync=()=>{
  if(!fullscreen)return;
  const active=document.fullscreenElement===shell||dialog.hasAttribute('data-expanded');
  fullscreen.setAttribute('aria-pressed',String(active));
  fullscreen.textContent=active?T('تصغير العرض','Exit full screen'):T('⛶ ملء الشاشة','⛶ Full screen');
 };
 if(fullscreen){
  document.addEventListener('fullscreenchange',sync);
  fullscreen.onclick=async()=>{
   if(dialog.hasAttribute('data-expanded'))dialog.removeAttribute('data-expanded');
   else if(document.fullscreenElement===shell)await document.exitFullscreen();
   else{
    try{
     if(!document.fullscreenEnabled||!shell.requestFullscreen)throw Error('Full screen unavailable');
     await shell.requestFullscreen();
    }catch{dialog.setAttribute('data-expanded','')}
   }
   sync();
  };
 }
 dialog.addEventListener('close',()=>{
  if(fullscreen)document.removeEventListener('fullscreenchange',sync);
  dialog.remove();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
 },{once:true});
 dialog.showModal();
}

function returnFromLinkedLearning(){
 const dialog=window.frameElement?.closest('.linked-learning');
 if(dialog?.open)dialog.close();
}

const linkedParams=new URLSearchParams(location.search);
const linkedType=Object.hasOwn(linkedLearningTypes,linkedParams.get('linked'))?linkedParams.get('linked'):'';
if(linkedType&&window.frameElement){
 const id=linkedParams.get('id');
 const targetPage=linkedLearningTypes[linkedType][0];
 document.body.dataset.linkedLearning=linkedType;
 const renderLinkedContent=render;
 // Background requests from other tabs must leave the current photo, draft or player in place.
 render=function(){};
 $('#app').textContent=T('جارٍ تحميل التدريب…','Loading practice…');
 const showError=()=>{$('#app').textContent=T('تعذّر فتح المحتوى المرتبط.','The linked material could not be opened.')};
 const closeLinkedLesson=closeLesson;
 closeLesson=function(){
  closeLinkedLesson();
  if(linkedType==='lesson')returnFromLinkedLearning();
 };
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&!$('dialog[open]')&&!$('.instant-vocabulary')){
   event.preventDefault();
   returnFromLinkedLearning();
  }
 });
 const coursebook=['photo','scene'].includes(linkedType)&&id?.startsWith('curriculum-');
 const contentReady=coursebook?[loadCurriculumPhotos()]:linkedType==='listen'?[pilotReady,learningReady]:
  [pilotReady,learningReady,learningLevelsReady,archiveReady,loadIdeaLibrary(),referenceDataReady,dialogueArchiveReady,
   linkedType==='story'?supplementReady:null];
 Promise.all(contentReady).then(async()=>{
  const archive=linkedParams.get('archive');
  const revealArchive=()=>{
   if(!archive)return;
   ideaArchiveView=archive;
   paintIdeaArchive();
   const details=$('.idea-archive');
   if(details)details.open=true;
  };
  if(linkedParams.has('step')){
   sceneAssistantVisibility.set(id,true);
   sceneAssistantSteps.set(id,Number(linkedParams.get('step'))||0);
  }
  if(targetPage){
   page=targetPage;
   if(linkedType==='photo'||linkedType==='scene'){
    studioMode=findIdeaScene(id)?.curriculum?'curriculum':'photos';
   }
   if(!['pattern-photos','dialogue-practice'].includes(linkedType))renderLinkedContent();
  }
  if(linkedType==='photo'||linkedType==='scene'){
   if(dialogueScene(id)||findIdeaScene(id)){
    await openSmartScene(id);
    if(archive)setIdeaAction('roleplay');
    return revealArchive();
   }
  }else if(linkedType==='journey'){
   studioMode='journeys';
   renderLinkedContent();
   if(studioJourneyRows().some(row=>row.dialogue.id===id)){
    selectStudioJourney(id);
    return revealArchive();
   }
  }else if(linkedType==='dialogue'){
   const dialogue=PILOT?.dialogues.find(item=>item.id===id);
   if(dialogue){
    openDialogue(id,false,'dialogue-player',true);
    if(linkedParams.has('turn'))cueDialoguePreview(dialogue,$('#dialogue-player'),Number(linkedParams.get('turn')));
    return;
   }
  }else if(linkedType==='atlas'){
   const atlas=await loadVocabulary();
   if(atlas&&vocabularyById.has(id))return openVocabularyTerm(id,linkedParams.get('scene')||'');
  }else if(linkedType==='reference'){
   if(await renderLinkedReference(id,linkedParams.get('example')))return;
  }else if(linkedType==='dialogue-practice'){
   const dialogue=dialoguePracticeRecord(id);
   if(dialogue)return showDialoguePractice(dialogue,{
    turn:Number(linkedParams.get('turn')),pattern:Number(linkedParams.get('pattern')),goal:linkedParams.get('goal'),
    audience:linkedParams.get('audience'),scope:linkedParams.get('scope')
   });
  }else if(linkedType==='pattern-photos'){
   if(await startPatternPractice(Number(id),{
    next:Number(linkedParams.get('next'))||null,example:linkedParams.get('example'),
    photos:(linkedParams.get('photos')||'').split(',').slice(0,6),goal:linkedParams.get('goal'),
    audience:linkedParams.get('audience'),present:linkedParams.get('present')==='1'
   }))return;
  }else if(linkedType==='lesson'){
   if(PILOT?.patterns.some(pattern=>pattern.id===Number(id))){
    $('#app').replaceChildren();
    return openLesson(Number(id));
   }
  }else if(linkedType==='listen'){
   const purpose=linkedParams.has('purpose')?CURRICULUM?.routes.find(row=>row.id===id):null;
   const patternIds=purpose?.pattern_ids||(PILOT?.patterns.some(pattern=>pattern.id===Number(id))?[Number(id)]:[]);
   if(PILOT&&patternIds.length){
    route.configure({patternIds:orderLearningPatterns(patternIds),routeId:purpose?.id,mode:'listen',rate:state.rate});
    renderLinkedContent();
    return;
   }
  }else if(linkedType==='story'&&SUPPLEMENT)return;
  showError();
 }).catch(showError);
}
