let activeSharedPlan=null;
const incomingShare=EPShare.read(new URLSearchParams(location.search));
let sharedPracticeAuto={};
function shareView(target,action){
 const filters=Object.fromEntries(Object.entries(EPShare.viewFilters[target]||{}).map(([scope,fields])=>
  [scope,EPFilters.read(scope,Object.fromEntries(fields.map(field=>[field,''])))]));
 if(target==='scene-studio'){
  filters['studio-picture-practice']=EPFilters.read('studio-picture-practice',studioPracticeDefaults);
  filters['photo-vocabulary'].type=ideaWordFilter;
 }
 const view={filters,pictureAuto:EPPractice.autoAdvance(['words','lesson-words'].includes(action)?'words':'pictures')};
 if(target==='songs'){
  const song=renderSongLibrary.shareState();
  view.mode=song?.mode;view.transcript=song?.transcript;view.songEstimates=EP.prefs.songEstimates!==false;
  if(!view.mode)try{view.mode=localStorage.getItem('patterns-song-study-mode')}catch{}
 }
 if(target==='scene-studio')view.mode=studioMode;
 if(target==='purposes')view.purpose=selectedPurpose;
 if(target==='dialogues')view.priority=dialoguePriority;
 if(target==='advanced')view.section=advancedSection();
 if(target==='vocabulary')view.voice=vocabularyVoice;
 if(target==='comparisons'){
  view.options=Object.fromEntries(['voice','delay','transition'].map(id=>[id,$('#comparison-'+id)?.value]));
  view.imageMode=patternsImageMode;
 }
 if(target==='settings')view.preferences={...EP.prefs,imageMode:patternsImageMode};
 return view;
}
function serviceShare(target,action='view',item=''){
 if(target==='coach'||target==='references'&&action!=='sentence'){
  const kind=target==='coach'?'coach-plan':'reference-plan';
  const descriptor=currentShareDescriptor({dataset:{share:kind,shareAction:action,shareItem:item}});
  if(descriptor)return descriptor;
 }
 return EPShare.normalize('service',{target,action,item,view:shareView(target,action)});
}
function currentShareDescriptor(control){
 const kind=control.dataset.share;
 const target=control.dataset.shareId||page;
 const section=control.dataset.shareSection||(page==='advanced'?advancedSection():'');
 const action=control.dataset.shareAction;
 const item=control.dataset.shareItem;
 if(kind==='practice'){
  if(target==='library')return serviceShare(target,action==='words'?'lesson-words':'lesson-pictures',item);
  return serviceShare(target,action,target==='songs'?renderSongLibrary.shareState()?.id:item);
 }
 if(kind==='service')return serviceShare(target,action,item||(target==='songs'?renderSongLibrary.shareState()?.id:''));
 if(kind==='coach-plan'&&route){
  const form=$('#route-purpose');
  const selected=form?teacherRouteOptions():{...route.session,...route.session.filters};
  return EPShare.normalize(kind,{action,item,pictureAuto:EPPractice.autoAdvance(action==='words'?'words':'pictures'),
   plan:{...selected,version:1,showEnglish:!hideCoachText,imageMode:patternsImageMode}});
 }
 if(kind==='reference-plan'&&referencePlayer){
  const {voice,rate,auto}=referencePlayer.state;
  return EPShare.normalize(kind,{action,item,pictureAuto:EPPractice.autoAdvance(action==='words'?'words':'pictures'),plan:{...epReference,version:1,voice,rate,auto,guideVoice:referenceGuidedVoiceMode,
   purposeSteps:referencePurposePrefs,imageMode:patternsImageMode}});
 }
 if(kind==='pattern'&&!PILOT?.patterns.some(row=>row.id===Number(target))&&!patterns.some(row=>row.id===Number(target)))return null;
 return EPShare.normalize(kind,{target,section,stage:kind==='pattern'&&control.closest?.('#lesson')?stage:0});
}
const serviceLabels={
 view:['الصفحة بإعداداتها الحالية','Page with current settings'],
 lessons:['نتائج تصفية الدروس','Filtered lessons'], 'lesson-pictures':['مطابقة صور الدرس','Lesson picture matching'],
 'lesson-words':['ترتيب كلمات جمل النمط','Pattern sentence assembly'],
 route:['الاستماع إلى المسار المختار','Listen to the selected route'],
 pictures:['تمرين مطابقة الجمل بالصور','Sentence and photo matching'],
 words:['تمرين ترتيب كلمات الجمل','Sentence assembly'],
 simulation:['محاكاة المعلّم','Teacher simulation'],practice:['تمرين أغراض العبارات','Sentence purpose exercise'],
 'purpose-detail':['الغرض المحدد','Selected purpose'],playlist:['قائمة التشغيل المفلترة','Filtered playlist'],
 song:['الأغنية المختارة','Selected song'],lyrics:['الكلمات المتزامنة للأغنية','Synced song lyrics'],
 photos:['تصفّح الصور المفلترة','Browse filtered photos'],photo:['المشهد الحالي','Current scene'],
 journeys:['مشاهد المحادثات','Conversation scenes'],journey:['تسلسل المحادثة الحالية','Current conversation sequence'],
 dialogue:['المحادثة الحالية','Current conversation'],listen:['الاستماع إلى نتائج المقارنات','Listen to filtered comparisons'],
 read:['قراءة نتائج المقارنات','Read filtered comparisons'],results:['المسار المفلتر في المكتبة','Filtered library route'],
 sentence:['الجملة الحالية وشرحها','Current sentence and explanation'],
 atlas:['نتائج أطلس المفردات','Vocabulary atlas results'],term:['الكلمة الحالية','Current word'],
 phrases:['تراكيب العبارات','Phrase patterns'],comparisons:['مقارنات العبارات','Phrase comparisons'],
 grammar:['مكتبة القواعد','Grammar library'],idioms:['التعابير الاصطلاحية','Idioms'],
 review:['مراجعة أخطاء الاختبارات','Review test mistakes'],
 exam:['اختبار القواعد الشامل','Comprehensive grammar test'],
 summary:['ملخّص التقدّم','Progress summary'],levels:['المستويات وخططها','Levels and learning plans'],
 filters:['نتائج فهرس الأنماط','Filtered pattern index'],'route-list':['مسارات التعلّم','Learning routes'],
 scenes:['نتائج تصفية المشاهد','Filtered lesson scenes'],story:['القصة القصيرة','Short story'],
 cards:['بطاقات المراجعة','Review cards'],preferences:['إعدادات العرض والتعلّم','Display and learning settings'],
 offline:['تنزيل المحتوى','Offline downloads'],backups:['النسخ الاحتياطي','Backups'],status:['حالة المحتوى','Content status'],
 coverage:['تغطية المحتوى','Content coverage']
};
function shareServiceLabel(action){
 if(advancedReferenceService(action))return T(...advancedServiceTitle(action));
 return T(...(serviceLabels[action]||serviceLabels.view));
}
function pageShareServices(target){
 const songId=target==='songs'?renderSongLibrary.shareState()?.id:'';
 const items={song:songId,lyrics:songId,photo:target==='scene-studio'?studioActiveId:'',
  journey:target==='scene-studio'?studioJourneyId:'',dialogue:$('#dialogue-player')?.dataset.dialogue,
  term:vocabularyTerm,sentence:referencePlayer?.sentence?.id,'purpose-detail':selectedPurpose};
 if(target==='songs')items.pictures=songId;
 if(target==='scene-studio')items.pictures=studioActiveId;
 const actions=['view',...(EPShare.serviceActions[target]||[])];
 if(target==='library')actions.splice(actions.indexOf('lesson-pictures'),2);
 const services=actions.flatMap(action=>{
  if(target==='songs'&&['pictures','lyrics'].includes(action)&&!songId)return [];
  const descriptor=serviceShare(target,action,items[action]);
  return descriptor?[{label:shareServiceLabel(action),descriptor}]:[];
 });
 const related=target==='home'?epNavGroups.flatMap(([, ,links])=>links.map(([key])=>key)):
  [...$('#app').querySelectorAll('.ep-section-links a[href^="#"]')].map(link=>link.hash.slice(1));
 for(const key of new Set(related)){
  const descriptor=key===target?null:EPShare.normalize('page',{target:key});
  if(descriptor)services.push({label:T(...epLabel(key)),descriptor});
 }
 return services;
}
function shareTitle(descriptor){
 const {kind,target,section}=descriptor;
 if(kind==='coach-plan')return T('خطة استماع وتدريب','Listen & practise plan');
 if(kind==='reference-plan')return T('خطة الألف جملة (نمط)','1,000 sentences study plan');
 if(kind==='service')return T(...epLabel(target))+(descriptor.action==='view'?'':' · '+shareServiceLabel(descriptor.action));
 if(kind==='pattern'){
  const pattern=PILOT?.patterns.find(row=>row.id===target)||patterns.find(row=>row.id===target);
  return `${T('درس النمط','Pattern lesson')} · ${englishDisplay(pattern.form,pattern)}`;
 }
 if(kind==='advanced-item'){
  const row=EPAdvanced.get(section,target);
  return row?T(row.ar,advancedEnglish(row).title):T(...EPAdvancedReference.pathTitle);
 }
 if(target==='advanced'&&section){
  return T(...advancedServiceTitle(section));
 }
 return T(...epLabel(target));
}
function shareNetworks(url,title){
 const data=encodeURIComponent(url),text=encodeURIComponent(title);
 return [
  ['WhatsApp',`https://wa.me/?text=${text}%0A${data}`],
  ['Telegram',`https://t.me/share/url?url=${data}&text=${text}`],
  ['Facebook',`https://www.facebook.com/sharer/sharer.php?u=${data}`],
  ['X',`https://twitter.com/intent/tweet?url=${data}&text=${text}`]
 ];
}
function openAppShare(control){
 const services=control.hasAttribute('data-share-services')?pageShareServices(page):[];
 const descriptor=services[0]?.descriptor||currentShareDescriptor(control);
 if(!descriptor){toast(T('أكمل اختيار الخطة لتتمكّن من مشاركتها.','Choose your plan before sharing it.'));return}
 let url,title;
 const dialog=document.createElement('dialog');
 dialog.className='share-dialog';
 dialog.setAttribute('aria-labelledby','share-dialog-title');
 dialog.innerHTML=`<div class="advanced-dialog-head"><h2 id="share-dialog-title">${services.length?T('مشاركة خدمات الصفحة','Share page services'):T('مشاركة','Share')}</h2>
  <form method="dialog"><button class="secondary" autofocus aria-label="${T('إغلاق','Close')}">×</button></form></div>
  ${services.length?`<label>${T('اختر ما تريد مشاركته','Choose what to share')}
   <select id="share-service-selection">${services.map(({label},index)=>`<option value="${index}">${H(label)}</option>`).join('')}</select></label>`:''}
  <p class="share-title" dir="auto"></p>
  ${descriptor.plan||descriptor.view?`<p>${T('يفتح الرابط الخدمة بالإعدادات المرفقة.','The link opens the service with its included settings.')}</p>`:''}
  <label>${T('رابط المشاركة','Share link')}<input id="share-url" type="url" dir="ltr" readonly></label>
  <div class="buttonrow"><button type="button" class="primary" id="share-copy">${T('نسخ الرابط','Copy link')}</button>
  ${services.length?`<a class="secondary" id="share-open" target="_blank" rel="noopener">${T('افتح الرابط','Open the link')}</a>`:''}
  ${navigator.share?`<button type="button" class="secondary" id="share-native">${T('تطبيقات الجهاز','Share through device')}</button>`:''}
  <span class="share-networks"></span></div>
  <p id="share-feedback" role="status"></p>`;
 const input=dialog.querySelector('input'),status=dialog.querySelector('#share-feedback');
 const update=(descriptor)=>{
  url=EPShare.link(new URL('index.html',location.href),descriptor).href;
  title=shareTitle(descriptor);
  input.value=url;status.textContent='';
  dialog.querySelector('.share-title').textContent=title;
  const open=dialog.querySelector('#share-open');
  if(open)open.href=url;
  dialog.querySelector('.share-networks').innerHTML=shareNetworks(url,title).map(([name,href])=>
   `<a class="secondary" href="${H(href)}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('');
 };
 update(descriptor);
 const selection=dialog.querySelector('#share-service-selection');
 if(selection)selection.onchange=()=>update(services[Number(selection.value)].descriptor);
 dialog.querySelector('#share-copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(url);status.textContent=T('نُسخ الرابط.','Link copied.')}
  catch{input.focus();input.select();status.textContent=T('حُدّد الرابط لنسخه.','The link is selected for copying.')}
 };
 const native=dialog.querySelector('#share-native');
 if(native)native.onclick=async()=>{
  try{await navigator.share({title,url})}
  catch(error){if(error.name!=='AbortError')status.textContent=T('يمكنك نسخ الرابط أو اختيار موقع مشاركة.','Copy the link or choose a sharing service.')}
 };
 document.body.append(dialog);
 dialog.showModal();
 dialog.addEventListener('close',()=>{dialog.remove();if(control.isConnected)control.focus({preventScroll:true})},{once:true});
}
document.addEventListener('click',event=>{
 const control=event.target.closest?.('[data-share]');
 if(control)openAppShare(control);
});
function paintSharedPlanBanner(){
 if(!activeSharedPlan||EPShare.destination(activeSharedPlan.descriptor)!==page||$('#shared-plan-banner'))return;
 $('#app').insertAdjacentHTML('afterbegin',`<div id="shared-plan-banner" class="panel shared-plan-banner">
  <div><b>${activeSharedPlan.descriptor.kind==='service'?T('خدمة مشتركة','Shared service'):T('خطة مشتركة','Shared plan')}</b>
  <p>${T('الإعدادات مطبّقة على هذه الزيارة. يمكنك العودة إلى خطتك المحفوظة متى شئت.','These settings apply to this visit. You can return to your saved plan at any time.')}</p></div>
  <button type="button" class="secondary" onclick="restoreSharedPlan()">${T('العودة إلى إعداداتي','Restore my settings')}</button></div>`);
}
function useSharedCoachPlan(plan){
 const patternIds=plan.patternIds.filter(id=>PILOT?.pattern_order.includes(id));
 const purposeId=(plan.purposeId||'').split(',').filter(key=>EPPurposes.get(key)).join(',');
 const routeId=CURRICULUM?.routes.find(item=>item.id===plan.routeId)?.id||'';
 const options={...plan,patternIds,purposeId,routeId};
 if(!route?.queue(options).length)return null;
 stopSpeech();
 const previous={session:route.session,storage:route.storage,hideCoachText,patternsImageMode};
 route.storage=null;
 route.configure(options);
 hideCoachText=!plan.showEnglish;
 patternsImageMode=plan.imageMode;applyPatternsImageMode();
 return ()=>{
  route.pause();
  route.audio.removeAttribute('src');route.audio.load();
  route.session=previous.session;route.storage=previous.storage;
  hideCoachText=previous.hideCoachText;patternsImageMode=previous.patternsImageMode;applyPatternsImageMode();
 };
}
function useSharedReferencePlan(plan){
 if(!referencePlayer)return null;
 stopSpeech();
 const previous={view:epReference,storage:referencePlayer.storage,player:referencePlayer.state,
  guideVoice:referenceGuidedVoiceMode,purposeSteps:{...referencePurposePrefs},patternsImageMode};
 epReference=Object.fromEntries(Object.keys(referenceDefaults).map(key=>[key,plan[key]]));
 epReference.purpose=EPPurposes.get(epReference.purpose)?epReference.purpose:'';
 referencePage=0;
 referencePlayer.storage=null;
 referencePlayer.state={...referencePlayer.state,ids:[],cursor:0,complete:false,offset:0,voice:plan.voice,rate:plan.rate,auto:plan.auto,heard:[],practice:{}};
 referenceGuidedVoiceMode=plan.guideVoice;
 Object.assign(referencePurposePrefs,plan.purposeSteps);
 patternsImageMode=plan.imageMode;applyPatternsImageMode();
 return ()=>{
  stopSpeech();
  epReference=previous.view;referencePage=0;
  referencePlayer.loading=false;referencePlayer.resumeRequested=false;
  referencePlayer.audio.removeAttribute('src');referencePlayer.audio.load();
  referencePlayer.state=previous.player;referencePlayer.storage=previous.storage;
  referenceGuidedVoiceMode=previous.guideVoice;Object.assign(referencePurposePrefs,previous.purposeSteps);
  patternsImageMode=previous.patternsImageMode;applyPatternsImageMode();
 };
}
function restoreSharedPlan(){
 if(!activeSharedPlan)return;
 const afterRender=activeSharedPlan.restore();activeSharedPlan=null;
 sharedPracticeAuto={};
 delete document.body.dataset.sharedPlan;
 const url=new URL(location.href);
 for(const key of ['share','target','section','plan','view','action','item','auto','stage'])url.searchParams.delete(key);
 history.replaceState(history.state,'',url);
 coachPaintKey='';render();
 if(typeof afterRender==='function')afterRender();
}
function setSharedAdvancedSection(section){
 if(section==='phrases'||section==='comparisons'){advancedTab='phrases';advancedPhraseView=section}
 else if(section==='hub'||advancedReferenceService(section)||Object.hasOwn(advancedOriginalServices,section))advancedTab=section;
 advancedPage=0;
}
function applySharedLocals(target,view){
 if(target==='advanced')setSharedAdvancedSection(view.section);
 if(target==='purposes'){selectedPurpose=view.purpose;purposePracticeIndex=0}
 if(target==='dialogues'){dialoguePriority=view.priority;dialogueCatalogPage=0}
 if(target==='songs')EP.prefs.songEstimates=view.songEstimates;
 if(target==='comparisons'){patternsImageMode=view.imageMode;applyPatternsImageMode()}
 if(target==='vocabulary'){
  const {query,type,collection,pattern,level,regional}=EPFilters.read('vocabulary',
   {query:'',type:'',collection:'',pattern:'',level:'',regional:''});
  vocabularyQuery=query;vocabularyType=type;vocabularyCollection=collection;vocabularyPattern=pattern;
  vocabularyLevel=level;vocabularyRegional=regional;vocabularyVoice=view.voice;vocabularyPageNumber=0;vocabularyTerm=null;
 }
 if(target==='scene-studio'){
  studioMode=view.mode;studioActiveId=null;studioPage=0;studioPattern=null;studioPurpose='';
  const {query,level}=EPFilters.read('studio-journeys',{query:'',level:''});
  studioJourneyId='';studioJourneyQuery=query;studioJourneyLevel=level;studioJourneyPage=0;
  ideaWordFilter=EPFilters.read('photo-vocabulary',{type:''}).type;
 }
 if(target==='curriculum'){
  const {query,status,group,level}=EPFilters.read('curriculum',{query:'',status:'',group:'',level:''});
  epPatternQuery=query;epPatternStatus=status;epPatternGroup=group;epPatternLevel=level;
 }
 if(target==='settings'&&view.preferences){
  const {imageMode,...prefs}=view.preferences;
  Object.assign(EP.prefs,prefs);patternsImageMode=imageMode;EP.apply();applyPatternsImageMode();
 }
}
function focusSharedService(selector){
 const element=$(selector);
 if(!element)return false;
 if(element.tabIndex<0)element.tabIndex=-1;
 element.scrollIntoView({block:'start'});element.focus({preventScroll:true});
 return true;
}
function setSharedComparisonOptions(values){
 for(const [key,value] of Object.entries(values||{})){
  const select=$('#comparison-'+key);
  if(select&&[...select.options].some(option=>option.value===value))select.value=value;
 }
}
function openSharedReferenceExercise(kind,startId){
 return openReferenceResultsPractice(kind,$('#reference-play-results'),startId);
}
async function launchSharedService(target,action,item,view={}){
 if(target==='songs')return renderSongLibrary.openShared(view,action,item);
 if(target==='scene-studio'){
  const coursebook=item?item.startsWith('curriculum-'):view.mode==='curriculum';
  await Promise.allSettled(coursebook?[loadCurriculumPhotos()]:
   [pilotReady,archiveReady,loadIdeaLibrary(),referenceDataReady,dialogueArchiveReady]);
  if(page!==target)return true;
  if(action==='pattern-set'){
   if(!PILOT?.patterns.some(pattern=>pattern.id===Number(item)))return false;
   openLinkedLearning('pattern-photos',item,{
    photos:view.photoSet.join(','),goal:view.setGoal,audience:view.setAudience,present:view.present?'1':undefined
   });return true;
  }
  if(['pictures','words','photos','photo'].includes(action)){
   const curriculum=item?findIdeaScene(item)?.curriculum:view.mode==='curriculum';
   setStudioMode(curriculum?'curriculum':'photos');
  }
  if(action==='journeys'||action==='journey')setStudioMode('journeys');
  if(view.guide&&(action==='photo'||action==='journey')){
   const guideKey=action==='journey'?'journey:'+item:item;
   sceneAssistantVisibility.set(guideKey,true);
   sceneAssistantSteps.set(guideKey,view.guide.round);
   sceneAssistantModes.set(guideKey,view.guide.mode);
   if(view.guide.focus!=null)sceneAssistantFocusWords.set(guideKey,view.guide.focus);
   if(view.guide.words)sceneAssistantSharedWords.set(guideKey,view.guide.words);
   if(view.guide.goal)sceneAssistantGoals.set(guideKey,view.guide.goal);
  }
  if(action==='pictures')return openStudioPicturePractice($('[data-studio-picture-practice]'),item,{direct:true});
  if(action==='words')return openStudioPractice(action,$('[data-studio-picture-practice]'),item,{direct:true});
  if(action==='photo'){
   if(!dialogueScene(item)&&!findIdeaScene(item))return false;
   if(view.guide)studioPattern=Number(view.filters?.['photo-library']?.pattern)||null;
   await openSmartScene(item);return true;
  }
  if(action==='journey'){
   if(!studioJourneyRows().some(row=>row.dialogue.id===item))return false;
   selectStudioJourney(item);return true;
  }
  return true;
 }
 if(action==='view')return true;
 if(action==='lesson-pictures'||action==='lesson-words'){
  await pilotReady;
  if(page===target&&patterns.some(row=>row.id===Number(item))){
   await openPatternLesson(Number(item),document.activeElement,7);
   return openPatternCreativePractice(action==='lesson-words'?'words':'pictures',$('#lesson-creative-practice .creative-practice-trigger'));
  }
  return false;
 }
 if(target==='coach'){
  if(action==='simulation'){openTeacherSimulation();return true}
  if(action==='pictures'||action==='words')return openCoachReview(action,$('#coach-review-actions button'),{startId:item});
  return focusSharedService('#coach-body');
 }
 if(target==='references'){
  if(action==='pictures'||action==='words')return openSharedReferenceExercise(action,item);
  if(action==='sentence'){
   if(!referencePlayer?.rows.has(item))return false;
   openLinkedLearning('reference',item);return true;
  }
  return focusSharedService('#reference-play-results');
 }
 if(target==='comparisons'&&action==='read'){
  await Promise.allSettled([pilotReady,comparisonDataReady]);
  if(page===target&&visibleComparisons().length){setSharedComparisonOptions(view.options);startComparisonGuide('read');return true}
  return false;
 }
 if(target==='dialogues'&&action==='dialogue'){
  await Promise.all([pilotReady,learningReady,dialoguePlanReady,dialogueArchiveReady,learningLevelsReady]);
  const dialogue=dialoguePracticeRecord(item);
  if(page!==target||!dialogue)return false;
  if(speakingDialogues.includes(dialogue)){showSpeakingDialogue(dialogue);return true}
  openDialogue(item,false,'dialogue-player',true);
  if(view.turn!=null)cueDialoguePreview(dialogue,$('#dialogue-player'),view.turn);
  return focusSharedService('#dialogue-player');
 }
 if(target==='dialogues'&&action==='recall'){
  await pilotReady;
  return page===target&&openPatternDialogueRecall(item);
 }
 if(target==='dialogues'&&action==='practice'){
  await Promise.all([pilotReady,dialogueArchiveReady]);
  if(page!==target||!dialoguePracticeRecord(item))return false;
  openLinkedLearning('dialogue-practice',item,{
   turn:view.turn,pattern:view.pattern,goal:view.dialogueGoal,audience:view.dialogueAudience,scope:view.dialogueScope
  });return true;
 }
 if(target==='vocabulary'&&action==='term'){
  await loadVocabulary();
  if(page!==target||!vocabularyById.has(item))return false;
  openVocabularyTerm(item);return true;
 }
 if(target==='advanced'){
  setSharedAdvancedSection(action==='exam'?'grammar':action);
  render();
  if(action==='exam')openAdvancedExam('all');
  return true;
 }
 if(target==='purposes'&&action==='purpose-detail'){
  if(!EPPurposes.get(item))return false;
  selectPurpose(item);return true;
 }
 const anchors={
  library:'#pattern-results',purposes:'#purpose-practice',dialogues:'#dialogue-play-filtered',
  comparisons:action==='listen'?'#comparison-listen-all':'#comparison-read-all',vocabulary:'.vocabulary-filters',
  settings:action==='offline'?'#offline-settings':'#interface-language',curriculum:'#ep-pattern-query',
  catalog:'#scene-search',home:'#home-services'
 };
 return focusSharedService(anchors[target]||'#app .panel')||focusSharedService('#app');
}
async function openSharedService(descriptor){
 const {target,action,item,view}=descriptor;
 const previous=shareView(target);
 const restoreFilters=EPFilters.useVisit(view.filters);
 const practiceKind=['words','lesson-words'].includes(action)?'words':'pictures';
 sharedPracticeAuto={[practiceKind]:view.pictureAuto};
 activeSharedPlan={descriptor,restore(){
  restoreFilters();applySharedLocals(target,previous);
  if(target==='songs')return ()=>renderSongLibrary.openShared(previous,'view','');
  if(target==='comparisons')return ()=>setSharedComparisonOptions(previous.options);
 }};
 document.body.dataset.sharedPlan='service';
 applySharedLocals(target,view);
 render();
 if(target==='comparisons')setSharedComparisonOptions(view.options);
 if(['coach','references'].includes(target))await Promise.all([pilotReady,referenceDataReady,learningReady]);
 if(page===target&&await launchSharedService(target,action,item,view)===false)
  toast(T('الخدمة المشتركة غير متاحة بهذه الإعدادات.','The shared service is unavailable with these settings.'));
}
async function openIncomingShare(){
 const descriptor=incomingShare;
 if(!descriptor||window.frameElement)return;
 const target=EPShare.destination(descriptor);
 if(target==='advanced')setSharedAdvancedSection(descriptor.section);
 const url=new URL(location.href);url.hash=target;
 history.replaceState(history.state,'',url);page=target;
 if(descriptor.kind==='service')return openSharedService(descriptor);
 render();
 if(descriptor.kind==='advanced-item'){
  if(EPAdvanced.get(descriptor.section,descriptor.target))openAdvancedItem(descriptor.section,descriptor.target);
  else toast(T('تعذّر العثور على العنصر المشترك.','The shared item could not be found.'));
 }
 if(descriptor.kind==='pattern'){
  await pilotReady;
  if(page===target&&patterns.some(row=>row.id===descriptor.target))openPatternLesson(descriptor.target,document.activeElement,descriptor.stage);
  else if(page===target)toast(T('تعذّر العثور على النمط المشترك.','The shared pattern could not be found.'));
 }
 if(descriptor.plan){
  await Promise.all([pilotReady,referenceDataReady,learningReady]);
  if(page!==target)return;
  const restore=descriptor.kind==='coach-plan'?useSharedCoachPlan(descriptor.plan):useSharedReferencePlan(descriptor.plan);
  if(restore){
   activeSharedPlan={descriptor,restore};
   sharedPracticeAuto={[descriptor.action==='words'?'words':'pictures']:descriptor.pictureAuto};
   document.body.dataset.sharedPlan=descriptor.kind;coachPaintKey='';render();
   if(descriptor.action&&await launchSharedService(target,descriptor.action,descriptor.item)===false)
    toast(T('الخدمة المشتركة غير متاحة بهذه الإعدادات.','The shared service is unavailable with these settings.'));
  }
  else toast(T('لا توجد مادة توافق إعدادات الخطة المشتركة.','The shared plan has no matching material.'));
 }
}
document.addEventListener('DOMContentLoaded',()=>{
 const before=render;
 render=function(){
  before();
  const descriptor=activeSharedPlan?.descriptor;
  if(page==='comparisons'&&descriptor?.target===page&&descriptor.view)setSharedComparisonOptions(descriptor.view.options);
  paintSharedPlanBanner();
 };
 openIncomingShare().catch(()=>toast(T('تعذّر فتح الرابط المشترك.','The shared link could not be opened.')));
},{once:true});
