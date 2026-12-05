/* One timeline drives the active turn, its scene and word cues. */
const dialogueCategories={
 social:['التعارف والأسرة','Social and family'],food:['الطعام والطلبات','Food and ordering'],
 travel:['السفر والمواصلات','Travel and transport'],study:['التعلم والمكتبة','Study and library'],
 daily:['الحياة اليومية','Everyday situations'],shopping:['التسوق','Shopping'],
 health:['الصحة','Health'],work:['العمل','Work'],interview:['مقابلات العمل','Job interviews']
};
const dialoguePurposes={
 ask:['السؤال والتحقّق','Ask and confirm'],
 request:['الطلب والاستئذان','Request and ask permission'],
 describe:['التعارف والوصف','Introduce and describe'],
 choose:['المقارنة والاختيار','Compare and choose'],
 plan:['الاتفاق والتخطيط','Make a plan'],
 retell:['سرد ما حدث','Tell what happened'],
 explain:['التوضيح والتبرير','Explain and give reasons'],
 solve:['حلّ مشكلة','Solve a problem']
};
const dialoguePlanReady=fetch('dialogue-plan.json')
 .then(response=>response.ok?response.json():null).catch(()=>null);
let dialoguePlan=null;
let dialogueCatalogPage=0;
const dialoguesPerPage=12;
const dialogueAnchors={
 1:/\bwant to\b/i,2:/\b(?:have|has) to\b/i,3:/\b(?:i['’]d|i would) like to\b/i,
 4:/\bcan i\b/i,5:/\bthis is\b/i,6:/\blet['’]s\b/i,8:/\bused to\b/i,
 9:/\bmanaged to\b/i,10:/\bit takes\b/i,11:/\b(?:it['’]s|it is) worth\b/i,
 12:/\bdo you know (?:where|if)\b/i,13:/\bneed to\b/i,102:/\bthat(?: is|['’]s)\b/i,
 103:/\bi(?: am|['’]m)\b/i,105:/\b(?:i have|do you have)\b/i,
  109:/\b(?:i['’]d|i would) like\b(?! to)/i,113:/\bmy name is\b/i,114:/\bwhat(?: is|['’]s) your name\b/i,
  116:/\bthese are\b/i,117:/\bthere is\b/i,118:/\bthere are\b/i,9023:/\bi usually\b/i,
  9037:/\bcan you\b/i,9039:/\bis it okay if\b/i,9041:/\bi need\b(?! to)/i,
 9044:/\b(?:don't|don’t|do not) have to\b/i,9047:/\byou should\b/i,9049:/\blet me\b/i,
 9051:/\b(?:what )?would you like\b(?! to)/i,9052:/\bwould you like to\b/i,
  9050:/\bplease\b/i,9054:/\bwhere is\b/i,9056:/\bwhen is\b/i,9064:/\bdo you\b/i,
  9063:/\bhow do you\b/i,9066:/\bis there\b/i,9068:/\bhow many\b/i,9069:/\bhow much\b/i,
  9075:/\bi didn['’]t\b/i,9076:/\bdid you\b/i,9080:/\bi bought\b/i,9082:/\bi forgot to\b/i,
  9089:/\bi['’]ll\b/i,9092:/\bi['’]m going to\b/i,9094:/\bare you going to\b/i,
  9097:/\b(?:starts|leaves|opens|begins) at\b/i,9100:/\bi might\b/i,9104:/\bif\b|\bi['’]ll\b/gi,
  9107:/\bi feel\b/i,9117:/\bi think\b/i,9125:/\bexcuse me\b/i,
 9120:/\bi prefer\b|\bto\b/gi,9126:/\bcould you please\b/i,9139:/\blet me know if\b/i,
  9127:/\bwould you mind\b/i,9128:/\bdo you mind if\b/i,
  9136:/\bi['’]m sorry for\b/i,9137:/\bthat['’]s all right\b/i,9138:/\bcould you clarify\b/i,
  9140:/\bbecause\b(?! of)/i,9141:/\bbecause of\b/i,9148:/\bbut\b/i
};
let dialogueQueue=null;
let dialogueResume={};
try{dialogueResume=JSON.parse(localStorage.getItem('nasaq-dialogue-resume-v1'))||{}}catch{}
let dialoguePriority=['image','text'].includes(dialogueResume.priority)?dialogueResume.priority:'image';
let dialogueSceneArchive={},dialogueLifecycles={};
const dialogueSceneLocations=new Map();
const dialogueArchiveReady=epFetchJSON('conversation-scenes.json').then(data=>{
 dialogueSceneArchive=data.scenes||{};dialogueLifecycles=data.lifecycles||{};
 for(const [id,entry] of Object.entries(dialogueSceneArchive)){
  for(const [position,image] of Object.entries(entry.turns)){
   if(!dialogueSceneLocations.has(image.id))dialogueSceneLocations.set(image.id,{id,turn:Number(position)-1});
  }
  if(entry.cover&&!dialogueSceneLocations.has(entry.cover.id))dialogueSceneLocations.set(entry.cover.id,{id,turn:0});
 }
}).catch(()=>{});
function saveDialogueResume(){try{localStorage.setItem('nasaq-dialogue-resume-v1',JSON.stringify(dialogueResume))}catch{}}
function setDialoguePriority(value){
 dialoguePriority=value==='image'?'image':'text';
 if(document.body.dataset.sharedPlan!=='service'){dialogueResume.priority=dialoguePriority;saveDialogueResume()}
 document.querySelectorAll('.dialogue-panel').forEach(panel=>{
  panel.dataset.priority=dialoguePriority;
  panel.querySelector('[data-dialogue-priority]').value=panel.dataset.priority;
 });
}
function dialoguePriorityControl(dialogue){
 const priority=dialoguePriority;
 return `<label class="dialogue-priority">${T('أولوية المتابعة','Follow priority')} <select data-dialogue-priority onchange="setDialoguePriority(this.value)">
 <option value="text" ${priority==='text'?'selected':''}>${T('النص الكامل','Full transcript')}</option>
 <option value="image" ${priority==='image'?'selected':''}>${T('المشهد','Scene')}</option></select></label>`;
}
function dialogueResumeKey(hostId){
 if(hostId==='lesson-dialogue-player')return `lesson-${current?.id}`;
 if(hostId==='book-dialogue-player')return `book-${location.hash.split('/')[2]}`;
 return 'catalog';
}
function pauseDialogueAudio(except){
 document.querySelectorAll('[data-dialogue-player] audio').forEach(audio=>{
  if(audio!==except)audio.pause();
 });
}
function releaseDialoguePlayer(){
 pauseDialogueAudio();
 dialogueQueue=null;
}
const stopSpeechBeforeDialogues=stopSpeech;
stopSpeech=function(options){
 pauseDialogueAudio();
 stopSpeechBeforeDialogues(options);
};
function dialoguePatternWords(line,id){
  const pattern=PILOT?.patterns.find(p=>p.id===id);
  const anchors=dialogueAnchors[id]?EPTeaching.indices(line.en,dialogueAnchors[id]):[];
  return anchors.length?anchors:EPTeaching.describe(line,pattern).highlight;
}
function dialogueWords(line,targetId){
 const highlighted=new Set(line.focus??line.patterns.flatMap(id=>dialoguePatternWords(line,id)));
 const target=new Set(line.patterns.includes(targetId)?dialoguePatternWords(line,targetId):[]);
 return englishIndexedMarkup(line.en,line,text=>text.split(/\s+/).map((word,i)=>
  `<span data-dialogue-word="${i}" class="${target.has(i)?'dialogue-target-token':highlighted.has(i)?'pattern-token':''}">${H(word)}</span>`).join(' '),{timed:true});
}
function dialoguePatterns(ids){
 return [...new Set(ids)].map(id=>{
  const p=PILOT?.patterns.find(row=>row.id===id);
  return p?`<button class="textlink pattern-form" lang="en" dir="ltr" onclick="openDialogueLesson(${id})">${H(p.form)} ↗</button>`:'';
 }).join('');
}
function openDialogueLesson(id){
 return openLinkedLearning('lesson',id);
}
function dialogueScene(id){
 if(id?.startsWith('ref-'))return REFERENCE_CORPUS?.sentences.find(row=>row.id===id);
 return PILOT?.sentences.find(row=>row.id===id)||SUPPLEMENT?.sentences.find(row=>row.id===id);
}
function dialoguePhotoId(dialogue,index){
 const entry=dialogueSceneArchive[dialogue.id];
 const photo=entry?.turns?.[index+1]||entry?.cover;
 const scene=dialogue.lines[Math.max(index,0)]?.scene;
 return photo?.id||(dialogueScene(scene)?.image?scene:'');
}
function dialogueVisual(dialogue,index){
 const line=dialogue.lines[Math.max(index,0)];
 const entry=dialogueSceneArchive[dialogue.id];
 const image=entry?.turns?.[index+1]||entry?.cover;
 if(image)return `<img class="dialogue-dedicated-photo" src="${H(image.path)}" width="${image.width}" height="${image.height}" alt="${H(T(image.ar,image.en))}" loading="lazy">`;
 if(dialogue.illustration)return `<img class="dialogue-dedicated-photo" src="data:image/svg+xml,${H(encodeURIComponent(dialogue.illustration.svg))}" width="420" height="310" alt="${H(dialogue.illustration.label)}" loading="lazy">`;
 const example=dialogueScene(line.scene);
 if(!example?.image)return '';
 return `${pilotScene(example)}<small class="dialogue-illustrative">${['imported-unreviewed','pending-context-review'].includes(dialogue.sceneReview)?
  T('مشهد توضيحي · المراجعة البصرية معلقة','Illustrative scene · visual review pending'):T('مشهد توضيحي','Illustrative scene')}</small>`;
}
function dialogueImageButton(dialogue,index,thumb=false){
 const visual=dialogueVisual(dialogue,index);
 return visual?`<button type="button" class="dialogue-image-button ${thumb?'dialogue-thumb':''}" data-dialogue-image="${H(dialogue.id)}" data-dialogue-turn="${index}" onclick="enlargeDialogueScene(this)" aria-label="${T('تكبير المشهد مع الشرح','Enlarge scene with explanation')}">${visual}</button>`:'';
}
function enlargeDialogueScene(button){
 const dialogue=PILOT?.dialogues.find(item=>item.id===button.dataset.dialogueImage);
 const index=Number(button.dataset.dialogueTurn);
 const line=dialogue?.lines[index];
 const explanation=dialogue?dialogueSceneExplanation(dialogue,index):'';
 const photoId=dialogue&&dialoguePhotoId(dialogue,index);
 const libraryButton=photoId?`<button class="secondary" onclick="openDialoguePhotoInLibrary(this,'${H(photoId)}')">${T('افتح الصورة ومفرداتها','Open photo and vocabulary')} ↗</button>`:'';
 const dialog=document.createElement('dialog');
 dialog.className='dialogue-image-dialog';
 dialog.innerHTML=`<div class="dialogue-image-heading"><h2>${T('عرض المشهد','Scene view')}</h2><form method="dialog"><button class="secondary" autofocus aria-label="${T('إغلاق الصورة','Close image')}">×</button></form></div><figure>${button.innerHTML}<figcaption>${explanation}</figcaption></figure>${line?`<div class="dialogue-live-text"><p lang="en" dir="ltr">${dialogueWords(line)}</p>${EP.ar(line.ar)}</div>`:''}
  <div class="buttonrow">${libraryButton}${dialogue?dialoguePracticeButton(dialogue.id,index):''}</div>`;
 // Nest within the lesson so it stays available when that lesson is modal.
 (button.closest('#lesson')||document.body).append(dialog);
 dialog.addEventListener('close',()=>{dialog.remove();button.focus()},{once:true});
 dialog.showModal();
}
function dialogueSourceNote(line){
 if(!line.referenceId)return '';
 const number=Number(line.referenceId.slice(4));
 return `<small class="dialogue-source">${T(`من مكتبة الألف جملة · ${number}`,`From the 1,000-sentence library · ${number}`)}</small>`;
}
function openDialoguePhotoInLibrary(button,id){
 return openLinkedLearning('photo',id);
}
function dialoguePanel(dialogue, jump, targetId){
 const patterns=[...new Set(dialogue.lines.flatMap(line=>line.patterns))];
 const referenceTurns=dialogue.lines.filter(line=>line.referenceId);
 const life=dialogueLifecycles[dialogue.id];
 const priority=dialoguePriority;
 const turns=targetId?dialogue.lines.flatMap((line,i)=>line.patterns.includes(targetId)?[i]:[]):[];
 return `<section class="dialogue-panel" data-target-pattern="${targetId||''}" data-lifecycle="${Boolean(life)}" data-priority="${priority}"><div class="dialogue-panel-title"><h2>${H(T(dialogue.ar,dialogue.en))}</h2>${dialoguePriorityControl(dialogue)}</div>
  <p class="lesson-hint">${patternDialogueTierLabel(dialogue.tier||3)} ${dialogue.learningLevel?' · '+learningLevelLabel(dialogue.learningLevel):''}</p>
  ${dialogue.audio&&(dialogue.bookId||dialogue.audio.auditory_review==='pending')?`<p class="lesson-hint">${T('تسجيل مركّب آليًا · بانتظار المراجعة السمعية','Assembled audio · listening review pending')}</p>`:''}
  ${dialogue.bookId&&page!=='advanced'?`<p><a href="${courseBooksRoot}/${H(dialogue.lessonId)}/talk">${T('افتح درس الكتاب','Open the book lesson')} · <bdi>${H(dialogue.lessonId)}</bdi></a></p>`:''}
  ${dialogue.translationReview==='partial'&&EP.prefs.language==='ar'?'<p class="lesson-hint">ترجمة بعض الأدوار قيد المراجعة.</p>':''}
  ${turns.length?`<section class="dialogue-target-turns"><b>${T('استعمالات النمط الحالي','Uses of the current pattern')}</b>
   <div class="buttonrow">${turns.map(i=>`<button type="button" class="secondary" data-no-instant-lookup data-target-turn="${i}" onclick="jumpToLessonPatternTurn(${i},this)">▶ ${T(`استمع من الدور ${i+1}`,`Play from turn ${i+1}`)}</button>`).join('')}</div></section>`:''}
  ${dialoguePurposeMarkup(EPPurposes.forDialogue(dialogue))}
  ${dialogue.tier?patternDialogueRecallButton(dialogue.id):''}${dialoguePracticeButton(dialogue.id)}
   ${dialogue.tier?'':`<button type="button" class="secondary dialogue-overview-toggle" aria-expanded="false" onclick="toggleDialogueOverview(this)">${T('عرض كل المشاهد','Show all scenes')}</button>`}
  ${life?`<button type="button" class="secondary" onclick="openLinkedLearning('journey','${H(dialogue.id)}')">${T('تدرّب بتسلسل الصور','Practise with the photo sequence')} ↗</button>`:''}
  <div class="dialogue-overview" hidden>${life?dialogueJourney(dialogue,jump):dialogueSceneGallery(dialogue,jump)}</div>
  <details class="dialogue-patterns"><summary>${T('الأنماط في هذه المحادثة','Patterns in this conversation')}</summary>
  ${patterns.length?`<div class="buttonrow">${dialoguePatterns(patterns)}</div>`:''}
  ${referenceTurns.map(line=>`<div>${dialogueSourceNote(line)}<p lang="en" dir="ltr">${dialogueWords(line)}</p></div>`).join('')}
  </details>
  <div class="dialogue-active" aria-label="${T('المقطع الحالي','Current turn')}"></div>
  <details class="dialogue-transcript" open>
   <summary><span class="transcript-show">${T('عرض المحادثة كاملة','Show full conversation')}</span><span class="transcript-hide">${T('إخفاء نص المحادثة','Hide conversation transcript')}</span></summary>
   <ol>${dialogue.lines.map((line,i)=>`<li data-dialogue-line="${i}" ${turns.includes(i)?'data-lesson-pattern-turn':''}>
    ${dialogue.audio?`<button class="dialogue-turn-play" onclick="${jump}(${i},this)" aria-label="${T('استمع من الدور','Listen from turn')} ${i+1}">▶</button>`:''}
    <div><strong>${H(line.speaker || (line.voice==='male'?T('عمر','Omar'):T('سارة','Sara')))}</strong><p lang="en" dir="ltr">${dialogueWords(line,targetId)}</p>${EP.ar(line.ar)}${dialogueSourceNote(line)}</div>
    ${dialogue.tier?'':`<figure class="dialogue-turn-visual">${dialogueImageButton(dialogue,i,true)}<figcaption>${dialogueSceneExplanation(dialogue,i,true)}</figcaption></figure>`}
   </li>`).join('')}</ol>
  </details></section>`;
}
function paintDialogue(panel,dialogue,ms){
 if(!panel||!dialogue?.audio)return;
 const active=panel.querySelector('.dialogue-active');
 if(!active)return;
 const { turns, intro, title }=dialogue.audio;
 const isTitle=Boolean(intro&&ms<turns[0].start_ms);
 const index=isTitle?-1:turns.findIndex((turn,i)=>i===turns.length-1||ms<turns[i+1].start_ms);
 paintDialogueJourney(panel,dialogue,index);
 const line=isTitle?{voice:'female',en:title,ar:dialogue.ar,patterns:[],scene:dialogue.lines[0].scene}:dialogue.lines[index];
 const turn=isTitle?intro:turns[index];
 const turnKey=`${dialogue.id}:${index}`;
 if(active.dataset.turn!==turnKey){
  const visual=dialogueImageButton(dialogue,index);
  active.dataset.turn=turnKey;
  const speaker=H(line.speaker || (line.voice==='male'?T('عمر','Omar'):T('سارة','Sara')));
  const explanation=visual?dialogueSceneExplanation(dialogue,index):'';
  active.innerHTML=`<div class="dialogue-photo">${visual}${explanation&&panel.id==='coach-body'
   ?`<details><summary>${T('وصف الصورة','Photo description')}</summary>${explanation}</details>`:explanation}</div><div class="dialogue-live-text">
   <small>${isTitle?T('عنوان المحادثة','Conversation title'):`${T('تتبّع النطق','Follow the spoken line')} · ${speaker} · ${index+1} / ${turns.length}`}</small>
   <p lang="en" dir="ltr">${dialogueWords(line,Number(panel.querySelector('[data-target-pattern]')?.dataset.targetPattern))}</p>${EP.ar(line.ar)}${dialogueSourceNote(line)}
   <div class="dialogue-turn-patterns">${dialoguePatterns(line.patterns)}</div></div>`;
  const list=panel.querySelector('.dialogue-transcript[open] ol');
  panel.querySelectorAll('[data-target-turn]').forEach(control=>control.setAttribute('aria-current',String(+control.dataset.targetTurn===index)));
  panel.querySelectorAll('[data-dialogue-line]').forEach(row=>{
   const selected=+row.dataset.dialogueLine===index;
   row.classList.toggle('active',selected);
   if(selected&&list){
    const bounds=list.getBoundingClientRect(),lineBounds=row.getBoundingClientRect();
    if(lineBounds.bottom>bounds.bottom||lineBounds.top<bounds.top)list.scrollTop+=lineBounds.top-bounds.top-4;
   }
  });
 }
 const cue=turn.words.findIndex(word=>word.start_ms<=ms&&ms<word.end_ms);
 panel.querySelectorAll('[data-dialogue-word]').forEach(word=>{
  const row=word.closest('[data-dialogue-line]');
  word.classList.toggle('speaking',(active.contains(word)||row&&+row.dataset.dialogueLine===index)&&+word.dataset.dialogueWord===cue);
 });
}
function jumpCoachDialogue(index){
 const turn=route.activeDialogue?.audio?.turns[index];
 if(!turn)return;
 route.seek(turn.start_ms/1000);
 if(!route.running)route.play();
 revealCoachContent();
}
let dialogueCatalogTrigger=null;
function dialogueCatalogBackButton(){
 return `<button type="button" class="secondary dialogue-catalog-back" onclick="returnToDialogueCatalog()" data-no-instant-lookup>
  ↩ ${T('العودة إلى قائمة المحادثات','Back to all conversations')}</button>`;
}
function showDialogueCatalogDetail(host){
 const list=$('#dialogue-catalog-view');
 if(host.id!=='dialogue-player'||!list||document.body.dataset.linkedLearning)return;
 if(!list.hidden&&list.contains(document.activeElement))dialogueCatalogTrigger=document.activeElement;
 list.hidden=true;
 host.hidden=false;
 const title=host.querySelector('h2');
 title?.setAttribute('tabindex','-1');
 title?.focus({preventScroll:true});
 host.scrollIntoView({block:'start'});
}
function returnToDialogueCatalog(){
 if(window!==window.top){
  const dialogs=[];
  for(let frame=window;frame!==window.top;frame=frame.parent){
   const dialog=frame.frameElement?.closest('dialog.linked-learning');
   if(dialog?.open)dialogs.push(dialog);
  }
  const topWindow=window.top;
  dialogs.forEach(dialog=>dialog.close());
  return topWindow.returnToDialogueCatalog();
 }
 if($('#lesson')?.open)closeLesson();
 if(page!=='dialogues'){navigate('dialogues');return}
 const host=$('#dialogue-player'),list=$('#dialogue-catalog-view');
 if(!host||!list){navigate('dialogues');return}
 stopSpeech();
 releaseDialoguePlayer();
 host.replaceChildren();
 host.hidden=true;
 delete host.dataset.dialogue;
 list.hidden=false;
 const shared=activeSharedPlan?.descriptor;
 if(shared?.target==='dialogues'&&['dialogue','practice'].includes(shared.action))restoreSharedPlan();
 const focus=dialogueCatalogTrigger?.isConnected?dialogueCatalogTrigger:
  list.contains(document.activeElement)?document.activeElement:$('#dialogue-query');
 dialogueCatalogTrigger=null;
 focus?.focus({preventScroll:true});
 focus?.scrollIntoView({block:'nearest'});
}
function openDialogue(id,queued=false,hostId='dialogue-player',preview=false,resume=false){
 const dialogue=PILOT?.dialogues.find(d=>d.id===id);
 const host=document.getElementById(hostId);
 if(!dialogue||!host)return;
 if(!queued)dialogueQueue=null;
 if(!preview&&!queued){
  if(referencePlayerOpen)closeReferencePlayer();
  stopSpeech();
 }
 host.querySelector('audio')?.pause();
 const key=dialogueResumeKey(hostId), saved=dialogueResume[key];
 const compatible=resume&&saved?.id===id&&saved.sha256===dialogue.audio?.sha256;
 const index=queued?dialogueQueue.index:0,total=queued?dialogueQueue.ids.length:0;
 host.innerHTML=(hostId==='dialogue-player'?dialogueCatalogBackButton():'')+(dialogue.audio?
  `<div class="dialogue-play-status" role="status">${queued?`${index+1} / ${total} · ${dialogueQueue.label}`:''}</div>
  <div class="dialogue-transport"><button type="button" class="primary" data-dialogue-toggle onclick="toggleDialogueTransport(this)">▶ ${T('تشغيل','Play')}</button>
  <audio controls preload="metadata" src="${H(dialogue.audio.path)}" aria-label="${T('مشغّل المحادثة','Conversation player')}"></audio></div>${queued?`<div class="buttonrow" data-dialogue-queue-controls>
  <button class="secondary" onclick="advanceDialogueQueue(-1)" ${index===0?'disabled':''}>${T('الحوار السابق','Previous conversation')}</button>
  <button class="secondary" onclick="advanceDialogueQueue(1)" ${index+1>=total?'disabled':''}>${T('الحوار التالي','Next conversation')}</button>
  <button class="secondary" onclick="stopDialogueQueue()">${T('أوقف التتابع','Stop continuous play')}</button></div>`:''}`:
  `<p role="status">${T('يمكنك قراءة النص الآن. التسجيل قيد الإنتاج.','Read the transcript now. Audio is in production.')}</p>`)+dialoguePanel(dialogue,'jumpStandaloneDialogue',hostId==='lesson-dialogue-player'?current.id:undefined);
 const audio=host.querySelector('audio');
 host.dataset.dialogue=id;
 if(audio){
  const offset=compatible?Math.min(Number(saved.offset)||0,Math.max(0,dialogue.audio.duration_ms/1000-.05)):0;
  let coverage=compatible?saved.coverage:undefined,lastSave=0;
  const storePosition=()=>{
   if(host.querySelector('audio')!==audio||document.body.dataset.linkedLearning||document.body.dataset.sharedPlan==='service')return;
   const queue=dialogueQueue?.hostId===hostId?dialogueQueue:null;
   coverage=NasaqRoutePlayer.conversationCoverage(audio,coverage);
   dialogueResume[key]={id,sha256:dialogue.audio.sha256,offset:audio.ended?0:audio.currentTime,
    coverage:audio.ended?undefined:coverage,queue:queue?.ids,queueIndex:queue?.index};
   lastSave=Date.now();saveDialogueResume();
   const resumeButton=document.querySelector(`[data-dialogue-resume="${key}"]`);
   if(resumeButton)resumeButton.hidden=!dialogueResume[key].offset;
  };
  const paint=()=>paintDialogue(host,dialogue,audio.currentTime*1000);
  const button=host.querySelector('[data-dialogue-toggle]');
  const paintButton=()=>{button.textContent=audio.paused?T('▶ تشغيل / استكمال','▶ Play / resume'):T('Ⅱ إيقاف مؤقت','Ⅱ Pause')};
  audio.addEventListener('timeupdate',()=>{paint();if(!audio.paused&&Date.now()-lastSave>800)storePosition()});
  audio.addEventListener('seeked',paint);
  if(offset)audio.addEventListener('loadedmetadata',()=>{audio.currentTime=offset;paint()},{once:true});
  audio.addEventListener('play',()=>{
   pauseDialogueAudio(audio);
   studioAudio?.pause();
   stopSpeechBeforeDialogues();
   paintButton();
  });
  audio.addEventListener('pause',()=>{paintButton();storePosition()});
  audio.saveDialoguePosition=storePosition;
  audio.addEventListener('error',()=>{host.querySelector('.dialogue-play-status').textContent=T('تعذّر تحميل التسجيل. حاول مجددًا بعد الاتصال.','The recording could not load. Try again after connecting.')});
  audio.addEventListener('ended',()=>{
   if(audio!==host.querySelector('audio'))return;
   if(NasaqRoutePlayer.heardConversation(audio,dialogue.audio,coverage))recordDailyPractice('dialogue',dialogue.id);
   if(hostId==='lesson-dialogue-player')finishLessonConversation(dialogue,audio,coverage);
   storePosition();paintButton();
   if(queued&&dialogueQueue?.hostId===hostId)advanceDialogueQueue(1);
  });
  paintDialogue(host,dialogue,offset*1000);
  if(!preview)playDialogueMedia(audio);
 }
 showDialogueCatalogDetail(host);
}
function openDialogueCard(id){
 const speaking=speakingDialogues.find(row=>row.id===id);
 if(speaking){showSpeakingDialogue(speaking);return}
 openDialogue(id,false,'dialogue-player',true);
}
function cueDialoguePreview(dialogue,host,index){
 const audio=host?.querySelector('audio'),turn=dialogue?.audio?.turns[index];
 if(!audio||!turn)return;
 const offset=turn.start_ms/1000;
 audio.currentTime=offset;
 paintDialogue(host,dialogue,offset*1000);
}
function playDialogueMedia(audio){audio?.play().catch(()=>{toast(T('اضغط تشغيل لإعادة المحاولة.','Press Play to try again.'))})}
function toggleDialogueTransport(button){
 const audio=button.closest('[data-dialogue-player]').querySelector('audio');
 if(audio.paused)playDialogueMedia(audio);else audio.pause();
}
function playAllDialogues(filtered=false,graded=false){
 const rows=(filtered?filteredDialogueEntries():dialogueEntries()).map(entry=>entry.dialogue);
 const audio=rows.filter(dialogue=>dialogue?.audio);
 const allowed=new Set(audio.map(dialogue=>dialogue.id));
 const ordered=graded?PILOT.pattern_order.flatMap(id=>
  [1,2,3].map(tier=>route.dialoguesForPattern(id).find(row=>(row.tier||3)===tier&&allowed.has(row.id))).filter(Boolean)):audio;
 const ids=ordered.map(dialogue=>dialogue.id);
 if(!ids.length)return;
 const label=graded?T('التدرّج من المستوى الأول لكل نمط','Graded playback by pattern'):
  filtered?T('تشغيل نتائج البحث','Playing filtered results'):T('تشغيل كل المحادثات','Playing all conversations');
 dialogueQueue={ids,index:0,label,hostId:'dialogue-player'};
 openDialogue(ids[0],true);
}
function resumeCatalogDialogue(){
 const saved=dialogueResume.catalog;
 if(!PILOT?.dialogues.some(d=>d.id===saved?.id&&d.audio))return;
 const ids=saved.queue?.filter(id=>PILOT.dialogues.some(d=>d.id===id&&d.audio));
 if(ids?.includes(saved.id)){
  const index=ids[saved.queueIndex]===saved.id?saved.queueIndex:ids.indexOf(saved.id);
  dialogueQueue={ids,index,label:T('استكمال القائمة','Resumed queue'),hostId:'dialogue-player'};
  openDialogue(saved.id,true,'dialogue-player',false,true);
 }else openDialogue(saved.id,false,'dialogue-player',false,true);
}
function advanceDialogueQueue(delta){
 if(!dialogueQueue)return;
 dialogueQueue.index=Math.max(0,dialogueQueue.index+delta);
 const hostId=dialogueQueue.hostId;
 if(dialogueQueue.index>=dialogueQueue.ids.length){
  dialogueQueue=null;
  const host=document.getElementById(hostId);
  host.querySelector('[data-dialogue-queue-controls]')?.remove();
  host.querySelector('.dialogue-play-status').textContent=T('اكتمل تشغيل القائمة.','Playback complete.');
  return;
 }
 if(hostId==='lesson-dialogue-player')$('#lesson-dialogue-select').value=dialogueQueue.ids[dialogueQueue.index];
 openDialogue(dialogueQueue.ids[dialogueQueue.index],true,hostId);
}
function stopDialogueQueue(){
 const host=document.getElementById(dialogueQueue?.hostId);
 if(!host)return;
 host.querySelector('audio')?.pause();
 dialogueQueue=null;
 host.querySelector('[data-dialogue-queue-controls]')?.remove();
 host.querySelector('.dialogue-play-status').textContent=T('توقف التتابع.','Continuous play stopped.');
}
function jumpStandaloneDialogue(index,button){
 const host=button.closest('[data-dialogue-player]'),audio=host?.querySelector('audio');
 const turn=PILOT?.dialogues.find(d=>d.id===host?.dataset.dialogue)?.audio?.turns[index];
 if(!audio||!turn)return;
 audio.currentTime=turn.start_ms/1000;
 audio.play().catch(()=>{});
}
function jumpToLessonPatternTurn(index,button){
 const host=button.closest('[data-dialogue-player]');
 const transcript=host?.querySelector('.dialogue-transcript');
 if(transcript)transcript.open=true;
 jumpStandaloneDialogue(index,button);
}
function lessonConversationComplete(patternId){return Boolean(state.lessonConversations?.[patternId])}
function finishLessonConversation(dialogue,audio,coverage){
 const status=$('#lesson-conversation-status');
 if(!status||stage!==6)return;
 if(!NasaqRoutePlayer.heardConversation(audio,dialogue.audio,coverage)){
  status.textContent=T('بقي جزء من التسجيل لم تستمع إليه. شغّل المحادثة من البداية.','Part of the recording was skipped. Play the conversation from the beginning.');
  return;
 }
 state.lessonConversations={...state.lessonConversations,[current.id]:dialogue.id};
 persist();
 status.textContent=T('✓ استمعت إلى محادثة كاملة. يمكنك إنهاء الدرس أو سماع محادثة أخرى.','✓ You listened to a full conversation. Finish the lesson or try another conversation.');
 $('#lesson-step-feedback').textContent='';
}
function playLessonDialogueQueue(resume=false){
 const select=$('#lesson-dialogue-select');
 const recorded=route.dialoguesForPattern(current.id).filter(d=>d.audio);
 if(!recorded.length)return;
 const saved=dialogueResume[dialogueResumeKey('lesson-dialogue-player')];
 const ids=recorded.map(d=>d.id), index=resume?Math.max(0,ids.indexOf(saved?.id)):0;
 dialogueQueue={ids,index,label:T('محادثات النمط بالتتابع','Pattern conversations in order'),hostId:'lesson-dialogue-player'};
 select.value=ids[index];
 openDialogue(ids[index],true,'lesson-dialogue-player',false,resume);
}
function lessonConversationPanel(patternId){
 const choices=route?.dialoguesForPattern(patternId)||[];
 const ordered=choices;
 return `<section id="lesson-conversation">
 <h2>${T('طبّق النمط في محادثة','Apply the pattern in conversation')}</h2>
 <p>${T('اختر موقفًا واستمع إلى محادثة كاملة واحدة على الأقل. يمكنك متابعة النص أو إخفاؤه لتتدرّب بأذنك.','Choose a situation and listen to at least one full conversation. Follow the transcript or hide it to train your ear.')}</p>
 <p id="lesson-conversation-status" role="status">${lessonConversationComplete(patternId)?T('✓ أكملت الاستماع المطلوب.','✓ Required listening complete.'):''}</p>
 ${ordered.length?`<label class="field">${T('اختر محادثة','Choose a conversation')}<select id="lesson-dialogue-select" onchange="selectLessonConversation()">
 ${patternDialogueOptions(ordered)}
 </select></label><div class="buttonrow"><button class="primary" id="lesson-dialogue-play" onclick="playLessonDialogueQueue()">▶ ${T('شغّل كل محادثات النمط','Play all pattern conversations')}</button>
 <button class="secondary" data-dialogue-resume="lesson-${patternId}" onclick="playLessonDialogueQueue(true)" ${dialogueResume[`lesson-${patternId}`]?.offset?'':'hidden'}>▶ ${T('استكمل من آخر موضع','Resume where you left off')}</button>
 <button class="secondary" onclick="replayLessonStageCue()">♪ ${T('اسمع تقديم المرحلة','Hear the stage introduction')}</button></div>`:`<p>${T('لم تُحمّل المحادثات بعد. أعد فتح الدرس بعد الاتصال.','Conversations have not loaded yet. Reopen the lesson after connecting.')}</p>`}
 <div id="lesson-dialogue-player" data-dialogue-player></div></section>`;
}
function selectLessonConversation(){
 const id=$('#lesson-dialogue-select')?.value;
 if(!id)return;
 openDialogue(id,false,'lesson-dialogue-player',true);
 $('#lesson-dialogue-play').disabled=!route.dialoguesForPattern(current.id).some(d=>d.audio);
}
const renderLessonBeforeDialogues=renderLesson;
renderLesson=function(){
 $('#lesson-dialogue-player audio')?.pause();
 renderLessonBeforeDialogues();
 if(stage===6)selectLessonConversation();
};
const toggleCoachBeforeDialogues=toggleCoach;
toggleCoach=function(){
 pauseDialogueAudio();
 toggleCoachBeforeDialogues();
};
const coachNextBeforeDialogues=coachNext;
coachNext=function(){
 pauseDialogueAudio();
 coachNextBeforeDialogues();
};
const coachPreviousBeforeDialogues=coachPrevious;
coachPrevious=function(){
 pauseDialogueAudio();
 coachPreviousBeforeDialogues();
};
const playCatalogBeforeDialogues=playCatalogSentence;
playCatalogSentence=function(id){
 pauseDialogueAudio();
 playCatalogBeforeDialogues(id);
};
let dialogueLearningLevel='';
function dialoguesPage(){
 const groups=new Map();
 const bookLevels=new Set();
 for(const entry of dialogueEntries()){
  if(entry.status==='audio')groups.set(entry.level,(groups.get(entry.level)||0)+1);
  if(['Pre-A1','C1','C2'].includes(entry.level)&&entry.status!=='planned')bookLevels.add(entry.level);
 }
 return '<section id="dialogue-catalog-view">'+head(T('المحادثات','Conversations'),T('استمع إلى عنوان كل محادثة ثم إلى شخصين يستخدمان الأنماط في موقف واحد. يتغيّر المشهد مع الأدوار، ويمكنك فتح النص الكامل في أي وقت.','Hear each title, then listen to two people use patterns in context. The scene follows the turns, and the full transcript is always available.'))+
  `<div class="buttonrow dialogue-series">
   ${speakingLevels.filter(level=>groups.has(level)).map(level=>
   `<button type="button" class="secondary" data-dialogue-level="${level}" aria-pressed="${dialogueLearningLevel===level}" onclick="selectDialogueLevel('${level}')">${learningLevelLabel(level)} · ${groups.get(level)||0}</button>`
  ).join('')}</div>
  <form class="panel dialogue-filters" onsubmit="event.preventDefault()" onreset="requestAnimationFrame(resetDialogueCatalog)">
   <label class="dialogue-search">${T('البحث','Search')}<input type="search" id="dialogue-query" oninput="resetDialogueFilters()" placeholder="${T('عنوان، موقف، أو نمط…','Title, situation, or pattern…')}"></label>
   ${dialogueSelect('category',T('الموقف','Situation'),T('كل المواقف','All situations'),dialogueCategories)}
   ${dialogueSelect('tier',T('نوع المحادثة','Conversation group'),T('كل المحادثات','All conversations'),{
    core:['محادثات أساسية','Core conversations'],advanced:['محادثات متقدمة','Advanced conversations']})}
   <label>${T('غرض المحادثة','Conversation purpose')}<select id="dialogue-purpose" onchange="resetDialogueFilters()">${purposeOptions('','purpose:')}
   <optgroup label="${T('تصنيفات المحادثات','Conversation collections')}">${Object.entries(dialoguePurposes).map(([id,names])=>`<option value="${id}">${T(...names)}</option>`).join('')}</optgroup></select></label>
   ${dialogueSelect('visual',T('طريقة الممارسة','Practice format'),T('كل المحادثات','All conversations'),{journey:[`دورة مصوّرة · ${Object.keys(dialogueLifecycles).length} محادثة`,`Illustrated journey · ${Object.keys(dialogueLifecycles).length} conversations`],speaking:['تبادل الأدوار من A1 إلى C2','Role practice from A1 to C2']})}
   <label>${T('مستوى التعلّم','Learning level')}<select id="dialogue-level" onchange="selectDialogueLevel(this.value)">${learningLevelOptions(dialogueLearningLevel)}
    ${bookLevels.size?`<optgroup label="${T('مستويات إضافية','Additional levels')}">${['Pre-A1','C1','C2'].filter(level=>bookLevels.has(level)).map(level=>
     `<option value="${level}" ${dialogueLearningLevel===level?'selected':''}>${level}</option>`).join('')}</optgroup>`:''}</select></label>
   <label>${T('النمط','Pattern')}<select id="dialogue-pattern" onchange="resetDialogueFilters()" dir="ltr"></select></label>
  </form>
  <p id="dialogue-level-guide" class="lesson-hint"></p>
  <div class="buttonrow">
   <button class="secondary" data-dialogue-resume="catalog" onclick="resumeCatalogDialogue()" ${dialogueResume.catalog?.offset?'':'hidden'}>▶ ${T('استكمل من آخر موضع','Resume where you left off')}</button>
   <button class="primary" id="dialogue-play-all" onclick="playAllDialogues()">▷ ${T('شغّل كل المحادثات','Play all conversations')}</button>
   <button class="secondary" id="dialogue-play-filtered" onclick="playAllDialogues(true)">▷ ${T('شغّل نتائج البحث','Play filtered results')}</button>
   <button class="secondary" id="dialogue-play-graded" onclick="playAllDialogues(true,true)">▷ ${T('استمع بالتدرّج لكل نمط مختار','Play tiers in order for selected patterns')}</button>
  </div>
  <p id="dialogue-count" role="status"></p>
  <div class="dialogue-catalog" id="dialogue-catalog"></div>
  <div class="buttonrow" id="dialogue-pagination" hidden>
   <button class="secondary" id="dialogue-prev-page" onclick="moveDialoguePage(-1)">${T('السابق','Previous')}</button>
   <button class="secondary" id="dialogue-next-page" onclick="moveDialoguePage(1)">${T('التالي','Next')}</button>
  </div></section><div id="dialogue-player" data-dialogue-player ${document.body.dataset.linkedLearning?'':'hidden'}></div>`;
}
function dialogueSelect(key,label,all,choices,onchange='resetDialogueFilters()'){
 return `<label>${label}<select id="dialogue-${key}" onchange="${onchange}">
  <option value="">${all}</option>${Object.entries(choices).map(([id,names])=>`<option value="${id}">${T(...names)}</option>`).join('')}
 </select></label>`;
}
function dialogueEntries(){
 const dialogues=new Map([...(PILOT?.dialogues||[]),...speakingDialogues].map(dialogue=>[dialogue.id,dialogue]));
 const plan=new Map((dialoguePlan?.entries||[]).map(entry=>[entry.id,entry]));
 for(const dialogue of dialogues.values()){
  if(!plan.has(dialogue.id))plan.set(dialogue.id,dialogue);
 }
 const order=new Map(learningLevels.dialogueOrder.map((id,index)=>[id,index]));
 return [...plan.values()].sort((a,b)=>Number(Boolean(b.bookId))-Number(Boolean(a.bookId))||
  Number(patternDialogueGroup(a)==='advanced')-Number(patternDialogueGroup(b)==='advanced')||
  (order.get(a.id)??Infinity)-(order.get(b.id)??Infinity)).map(entry=>{
  const dialogue=dialogues.get(entry.id);
  const patternIds=dialogue?dialogue.lines.flatMap(line=>line.patterns):entry.targets;
  const status=dialogue?(dialogue.audio?'audio':'text'):'planned';
  const sharedPurpose=EPPurposes.forDialogue({...dialogue,...entry,after:dialogue?.after||patternIds?.[0]});
  return {...entry,sharedPurpose,tier:dialogue?.tier||3,group:patternDialogueGroup(dialogue||entry),level:learningLevels.dialogues[entry.id]||entry.level,dialogue,status,patternIds:[...new Set(patternIds||[])]};
 });
}
function selectDialogueLevel(level){
 dialogueLearningLevel=level;
 $('#dialogue-level').value=level;
 resetDialogueCatalog();
}
function paintDialoguePatternOptions(){

 const select=$('#dialogue-pattern'),previous=select.value,level=$('#dialogue-level').value;
 const patternIds=new Set(dialogueEntries().filter(entry=>entry.status!=='planned'&&(!level||entry.level===level)).flatMap(entry=>entry.patternIds));
 const options=(PILOT?.patterns||[]).filter(pattern=>patternIds.has(pattern.id))
  .sort((left,right)=>left.form.localeCompare(right.form,'en'));
 select.innerHTML=`<option value="">${T('كل الأنماط','All patterns')}</option>`+
  options.map(pattern=>`<option value="${pattern.id}">${H(pattern.form)}</option>`).join('');
 if(patternIds.has(Number(previous)))select.value=previous;
}
function resetDialogueFilters(){
 dialogueCatalogPage=0;
 paintDialogueCatalog();
}
function syncDialogueFilters(){
 return EPFilters.controls('conversations',$('.dialogue-filters'),Object.fromEntries(
  ['query','category','purpose','visual','level','pattern','tier'].map(key=>[key,$('#dialogue-'+key)])
 ),resetDialogueCatalog);
}
function resetDialogueCatalog(){
 syncDialogueFilters();
 paintDialoguePatternOptions();
 resetDialogueFilters();
}
function moveDialoguePage(delta){
 dialogueCatalogPage+=delta;
 paintDialogueCatalog();
 $('#dialogue-count').scrollIntoView({block:'start'});
}
function normalizeDialogueSearch(value){
 return value.toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/’/g,"'");
}
function matchesDialoguePurpose(selection,entry){
 return !selection||(selection.startsWith('purpose:')?EPPurposes.matches(selection.slice(8),entry.sharedPurpose):entry.purpose===selection);
}
function filteredDialogueEntries(query=$('#dialogue-query').value){

 const purpose=$('#dialogue-purpose').value;
 const facets=[...['category','level'].map(key=>[key,$('#dialogue-'+key)?.value]),['group',$('#dialogue-tier')?.value]];
 const patternId=Number($('#dialogue-pattern').value);
 const tokens=normalizeDialogueSearch(query).trim().split(/\s+/).filter(Boolean);
 const patterns=new Map((PILOT?.patterns||[]).map(pattern=>[pattern.id,pattern]));
 return dialogueEntries().filter(entry=>{
  if(entry.status==='planned')return false;
  if($('#dialogue-visual')?.value==='speaking'&&!entry.id.startsWith('speaking-'))return false;
  if($('#dialogue-visual')?.value==='journey'&&!dialogueLifecycles[entry.id])return false;
  if(!matchesDialoguePurpose(purpose,entry))return false;
  if(facets.some(([key,value])=>value&&String(entry[key])!==value))return false;
  if(patternId&&!entry.patternIds.includes(patternId))return false;
  if(!tokens.length)return true;
  const forms=entry.patternIds.flatMap(id=>{
   const pattern=patterns.get(id);
   return pattern?[pattern.form,pattern.title]:[];
  });
  const text=normalizeDialogueSearch([
   entry.ar,entry.en,entry.dialogue?.englishUsage?.us,entry.dialogue?.englishUsage?.uk,entry.taskAr,entry.taskEn,
   ...(dialogueCategories[entry.category]||[]),...(dialoguePurposes[entry.purpose]||[]),...forms,
   ...(entry.dialogue?.lines||[]).flatMap(line=>[line.en,line.ar,line.englishUsage?.us,line.englishUsage?.uk])
  ].join(' '));
  return tokens.every(token=>text.includes(token));
 });
}
function paintDialogueCatalog(){
 const host=$('#dialogue-catalog');
 if(!host)return;
 syncDialogueFilters();
 const entries=filteredDialogueEntries();
 dialogueLearningLevel=$('#dialogue-level').value;
 $('#dialogue-level-guide').textContent=learningLevelGuide(dialogueLearningLevel);
 document.querySelectorAll('[data-dialogue-level]').forEach(button=>
  button.setAttribute('aria-pressed',String(button.dataset.dialogueLevel===dialogueLearningLevel)));
 const totalPages=Math.max(1,Math.ceil(entries.length/dialoguesPerPage));
 dialogueCatalogPage=Math.max(0,Math.min(dialogueCatalogPage,totalPages-1));
 const offset=dialogueCatalogPage*dialoguesPerPage;
 const pageLabel=totalPages>1?` · ${T('الصفحة','Page')} ${dialogueCatalogPage+1}/${totalPages}`:'';
 const planned=dialoguePlan?.entries.filter(entry=>entry.targets&&!PILOT?.dialogues.some(d=>d.id===entry.id)).length||0;
 const plannedLabel=planned?` · ${T(`${planned} موقفًا في خطة التوسّع`,`${planned} situations on the roadmap`)}`:'';
 $('#dialogue-count').textContent=T(`${entries.length} نتيجة`,`${entries.length} results`)+pageLabel+plannedLabel;
 $('#dialogue-pagination').hidden=totalPages===1;
 $('#dialogue-prev-page').disabled=dialogueCatalogPage===0;
 $('#dialogue-next-page').disabled=dialogueCatalogPage+1===totalPages;
 $('#dialogue-play-all').disabled=!PILOT?.dialogues.some(dialogue=>dialogue.audio);
 $('#dialogue-play-filtered').disabled=!entries.some(entry=>entry.dialogue?.audio);
 $('#dialogue-play-graded').disabled=!entries.some(entry=>entry.dialogue?.audio);
 if(!entries.length){
  host.innerHTML=`<p class="panel">${PILOT?T('لا توجد نتائج لهذه الفلاتر. جرّب مسحها أو تغيير البحث.','No matches. Reset the filters or try a different search.'):T('جارٍ تحميل المحادثات…','Loading conversations…')}</p>`;
  return;
 }
 host.innerHTML=entries.slice(offset,offset+dialoguesPerPage).map(entry=>{
  const {dialogue,category,level,purpose}=entry;
  const cover=dialogue&&dialogueVisual(dialogue,-1);
  const visual=cover?`<button type="button" class="dialogue-image-button" data-no-instant-lookup data-open-dialogue="${H(dialogue.id)}" onclick="openDialogueCard(this.dataset.openDialogue)" aria-label="${H(T('افتح المحادثة','Open conversation')+' · '+T(dialogue.ar,dialogue.en))}">${cover}</button>`:'';
  const meta=[patternDialogueTierLabel(entry.tier),learningLevelLabel(level),T(...(dialogueCategories[category]||dialogueCategories.daily)),dialoguePurposes[purpose]&&T(...dialoguePurposes[purpose])].filter(Boolean).join(' · ');
  const action=dialogue?`<button class="secondary" onclick="openDialogueCard('${H(dialogue.id)}')">
    ${dialogue.audio?T('استمع','Listen'):dialogue.id.startsWith('speaking-')?T('تدرّب على الدورين','Practise the roles'):T('اقرأ النص','Read transcript')} ↗</button>`:
   `<details><summary>${T('الأنماط المستهدفة','Target patterns')}</summary><div class="buttonrow">${dialoguePatterns(entry.patternIds)}</div></details>`;
  return `<article class="panel dialogue-cover">${visual}
  <div><small>${H(meta)}</small>
   <h3>${EP.prefs.language==='en'?englishTextMarkup(entry.en,entry):H(entry.ar)+' '+englishUsageButton(EPEnglish.analyze(entry.en,entry))}</h3>
   ${entry.taskEn&&T(entry.taskAr,entry.taskEn)!==T(entry.ar,entry.en)?`<p>${H(T(entry.taskAr,englishDisplay(entry.taskEn)))}</p>`:''}
   ${dialoguePurposeMarkup(entry.sharedPurpose)}<div class="buttonrow dialogue-catalog-actions">${action}
    ${dialogue?dialoguePracticeButton(dialogue.id):''}</div></div></article>`;
 }).join('');
}
labels.dialogues='المحادثات';
labels.comparisons='المقارنات';
if(['dialogues','comparisons'].includes(location.hash.slice(1)))page=location.hash.slice(1);
const renderBeforeDialogues=render;
render=function(){
 releaseDialoguePlayer();
 releaseComparisonGuide();
 if(!['dialogues','comparisons'].includes(page)){renderBeforeDialogues();return}
 if(route?.running)route.pause();
 nav();
 $('#app').innerHTML=page==='dialogues'?dialoguesPage():comparisonsPage();
 if(page==='comparisons'){
  paintComparisonSelection();
  applyPatternsImageMode();
 }
 if(page==='dialogues')resetDialogueCatalog();
 EP.decorate();
};
Promise.all([pilotReady,dialoguePlanReady,dialogueArchiveReady,learningLevelsReady]).then(([,plan])=>{
 dialoguePlan=plan;
 if(['dialogues','comparisons'].includes(page))render();
});
window.addEventListener('pagehide',()=>{
 document.querySelectorAll('[data-dialogue-player] audio').forEach(audio=>{if(!audio.paused)audio.saveDialoguePosition?.()});
});
