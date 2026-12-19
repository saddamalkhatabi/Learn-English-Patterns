const creativeSettings={source:'',level:'',purpose:'',mode:'say',recall:'off',mask:'some',wait:'7'};
let creativePool=null,creativeRows=[],creativeIndex=0,creativeHints=0,creativeRevealed=false;
let creativeGeneration=0,creativeClip=null,creativeTimer=null,creativePlaying=false;
const creativeModes=[
 ['say','اسمع الغرض وقل الجملة','Hear the purpose and say the line'],
 ['explain','اسمع الجملة وعبّر عن غرضها','Hear the line and explain its purpose'],
 ['match','اختر جملة الصورة','Choose the sentence for the photo'],
 ['chunks','ركّب من المقاطع','Build with phrases'],
 ['words','أعد بناء الجملة','Rebuild the sentence']
];
const creativeModeDetails={
 match:['اختر الجملة التي تصف المشهد.','Choose the sentence that describes the scene.'],
 chunks:['اختر بداية ثم أكملها من المقاطع المتاحة.','Choose an opening and complete it.'],
 words:['رتّب الكلمات لتكوين الجملة.','Put the words in order to build the sentence.'],
 say:['استمع إلى الغرض وحاول قول الجملة قبل كشفها.','Hear the purpose and try saying the sentence before revealing it.'],
 explain:['استمع إلى الجملة وعبّر عن غرضها بكلماتك.','Hear the sentence and explain its purpose in your own words.']
};
const creativeModesByKey=new Map(creativeModes.map(([key,ar,en])=>[key,[ar,en]]));
let creativeModalStage;

function openCreativePracticeMenu(trigger,choose,{extra=[],onCancel}={}){
 if($('dialog.creative-practice-menu[open]'))return false;
 const dialog=document.createElement('dialog');
 dialog.className='learning-practice-dialog creative-practice-menu';
 dialog.setAttribute('aria-labelledby','creative-menu-title');
 const scope=trigger?.dataset.creativeScope;
 const modes=['match','words','chunks','say','explain'].map(key=>[key,creativeModesByKey.get(key),creativeModeDetails[key]]);
 dialog.innerHTML=`<div class="learning-practice-header">
  <div><h2 id="creative-menu-title">${T('الممارسات الإبداعية','Creative practice')}</h2>${scope?`<p>${H(scope)}</p>`:''}</div>
  <form method="dialog"><button class="secondary" autofocus>${T('رجوع','Back')}</button></form></div>
  <div class="creative-menu-options">${[...modes,...extra].map(([key,title,description])=>`<button type="button" class="secondary" data-creative-kind="${key}">
   <strong>${T(...title)}</strong><span>${T(...description)}</span></button>`).join('')}</div>`;
 (trigger?.closest('dialog[open]')||document.body).append(dialog);
 let picked;
 dialog.querySelector('.creative-menu-options').onclick=event=>{
  const button=event.target.closest('[data-creative-kind]');
  if(!button)return;
  picked=button.dataset.creativeKind;
  dialog.close();
 };
 dialog.addEventListener('close',()=>{
  dialog.remove();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  if(!picked){onCancel?.();return}
  const kind=picked==='match'?'pictures':picked;
  Promise.resolve().then(()=>choose(kind,trigger)).then(opened=>{if(opened===false)onCancel?.()}).catch(()=>{
   onCancel?.();
   toast(T('تعذّر فتح هذا التمرين.','This exercise could not open.'));
  });
 },{once:true});
 dialog.showModal();
 return true;
}

function openCreativeActivity(kind,rows,options={}){
 if(kind==='chunks')return openChunks(rows,options);
 if(kind==='pictures'){
  const target=EPPractice.distinctRows(rows,'pictures')[0];
  const alternatives=options.alternatives||[];
  if(target&&EPPractice.distinctRows([...rows,...alternatives],'pictures').length<2){
   const course=referencePictureAlternatives(target);
   const fallback=course.length?course:(PILOT?.sentences||[]).filter(row=>EPPractice.pictureKey(row)&&row.en!==target.en).slice(0,3);
   options={...options,alternatives:[...alternatives,...fallback]};
  }
 }
 if(kind==='pictures'||kind==='words')return EPPractice.open(kind,rows,options);
 const {trigger=document.activeElement,onStart,onExit,exitLabel=T('رجوع','Back')}=options;
 if(creativeModalStage||!creativeModesByKey.has(kind))return false;
 const eligible=[...new Map(rows.filter(row=>row?.id&&row.en?.trim()).map(row=>[row.id,row])).values()];
 if(!eligible.length){toast(T('لا توجد جمل ضمن الاختيار الحالي.','There are no sentences in the current selection.'));return false}
 const previous={rows:creativeRows,index:creativeIndex,hints:creativeHints,revealed:creativeRevealed,mode:creativeSettings.mode};
 const previousTiming={recall:creativeSettings.recall,wait:creativeSettings.wait};
 if(options.goalSettings)Object.assign(creativeSettings,options.goalSettings);
 const dialog=document.createElement('dialog');
 dialog.className='learning-practice-dialog creative-speaking-dialog';
 dialog.setAttribute('aria-labelledby','creative-speaking-title');
 dialog.innerHTML=`<div class="learning-practice-header"><h2 id="creative-speaking-title">${T(...creativeModesByKey.get(kind))}</h2>
  <form method="dialog"><button class="secondary">${H(exitLabel)}</button></form></div>
  ${creativePlaybackBar(true)}
  <div class="learning-practice-content" data-creative-speaking-stage></div>`;
 (trigger?.closest('dialog[open]')||document.body).append(dialog);
 creativeModalStage=dialog.querySelector('[data-creative-speaking-stage]');
 bindCreativeStage(dialog);
 creativeRows=eligible;
 creativeIndex=0;creativeHints=0;creativeRevealed=false;creativeSettings.mode=kind;
 dialog.addEventListener('close',()=>{
  stopCreativePlayback();
  creativeModalStage=null;
  creativeRows=previous.rows;creativeIndex=previous.index;creativeHints=previous.hints;
  creativeRevealed=previous.revealed;creativeSettings.mode=previous.mode;
  if(options.goalSettings){
   const {recall,wait}=creativeSettings;
   Object.assign(creativeSettings,previousTiming);
   options.onGoalSettings?.({recall,wait});
  }
  dialog.remove();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  onExit?.();
 },{once:true});
 onStart?.();
 paintCreativeStage();
 dialog.showModal();
 focusCreativePlayback(dialog);
 return true;
}
function creativeSelect(key,ar,en,choices){
 return `<label>${T(ar,en)}<select data-native-select data-creative-setting="${key}">
 ${choices.map(([value,a,b])=>`<option value="${H(value)}" ${creativeSettings[key]===value?'selected':''}>${T(a,b)}</option>`).join('')}</select></label>`;
}
function creativePlaybackBar(modal=false){
 const helpId=modal?'creative-speaking-playback-help':'creative-page-playback-help';
 return `<div class="creative-playback" data-creative-playback data-attention hidden>
  <div class="creative-playback-controls">
   <button type="button" class="primary" data-no-instant-lookup data-creative-action="auto" aria-describedby="${helpId}" ${modal?'autofocus':''}>
    <span aria-hidden="true">▶</span><span>${T('ابدأ التدريب المتتابع','Start continuous practice')}</span>
   </button>
   ${creativeSelect('wait','مهلة الإجابة','Time to respond',[['4','٤ ثوانٍ','4 seconds'],['7','٧ ثوانٍ','7 seconds'],['12','١٢ ثانية','12 seconds']])}
  </div>
  <p id="${helpId}">${T('استمع، أجب بصوتك، ثم اسمع النموذج قبل الانتقال إلى المثال التالي.','Listen, answer aloud, then hear the model before moving to the next example.')}</p>
 </div>`;
}
function focusCreativePlayback(host){
 host.querySelector('[data-creative-playback]:not([hidden]) [data-creative-action="auto"]')?.focus({preventScroll:true});
}
function creativePage(){
 return head(T('الممارسات الإبداعية','Creative practice'),T('اختر صورًا من دروس الأنماط أو مكتبة الألف جملة وتدرّب عليها بصوتك.','Choose photos from the pattern lessons or sentence library and practise aloud.'))+
 `<div id="creative-practice"><div class="panel dialogue-filters">
 ${creativeSelect('mode','نوع الممارسة','Practice',creativeModes)}
 ${creativeSelect('source','مصدر الصور','Photo source',[['','كل المصادر','All sources'],['course','الجملة الرئيسية لكل نمط','Main pattern examples'],['reference','مكتبة الألف جملة','Sentence library']])}
 <label>${T('المستوى','Level')}<select data-native-select data-creative-setting="level">${learningLevelOptions(creativeSettings.level)}</select></label>
 <label>${T('غرض التعبير','Communicative purpose')}<select data-native-select data-creative-setting="purpose">${purposeOptions(creativeSettings.purpose)}</select></label>
 </div>${creativePlaybackBar()}<div id="creative-stage" aria-busy="true"><p role="status">${epToolLoading()}</p></div>
 <p><a class="secondary" href="#dialogues">${T('مارس تبادل الأدوار في المحادثات','Practise taking roles in conversations')} ↗</a></p></div>`;
}
function creativePoolRows(){
 const first=new Map();
 for(const row of PILOT?.sentences||[])if(row.pattern_id&&!first.has(row.pattern_id))first.set(row.pattern_id,row);
 const chunks=creativeSettings.mode==='chunks';
 const rows=[...(chunks?PILOT.sentences:first.values()),...(REFERENCE_CORPUS?.sentences||[])];
 return rows.filter(row=>chunks||EPPractice.pictureKey(row)).map(row=>({...row,practiceLevel:sentenceLearningLevel(row),
  practicePatterns:row.pattern_ids||[row.pattern_id],practiceTopics:row.domains||[],
  creativeSource:row.pattern_id?'course':'reference',creativePurpose:sentencePurpose(row)}));
}
function stopCreativePlayback(){
 ++creativeGeneration;creativePlaying=false;clearTimeout(creativeTimer);creativeClip?.stop();creativeClip=null;
}
function creativeFilter(){
 stopCreativePlayback();creativeIndex=0;creativeHints=0;creativeRevealed=false;
 const {level,source,purpose}=creativeSettings;
 creativeRows=creativePool.filter(row=>(!level||row.practiceLevel===level)&&(!source||row.creativeSource===source)&&EPPurposes.matches(purpose,row.creativePurpose));
 paintCreativeStage();
}
function creativeHintText(text,mask,hints){
 const words=text.trim().split(/\s+/);
 let hiddenSeen=0;
 return words.map((word,i)=>{
  const hide=mask==='all'||mask==='some'&&i%2===0;
  return hide&&hiddenSeen++>=hints?'____':word;
 }).join(' ');
}
function creativeButton(action,label,primary=false){
 return `<button type="button" data-no-instant-lookup class="${primary?'primary':'secondary'}" data-creative-action="${action}">${label}</button>`;
}
function creativeRoundMarkup(){
 return `<section class="panel creative-round">
  <div class="creative-cue"></div>
  <div data-creative-layout>
   <div data-creative-picture role="img" aria-label="${T('صورة الموقف','Scene photo')}" class="learning-practice-picture" hidden></div>
   <div class="creative-response" tabindex="-1" role="region" aria-label="${T('منطقة الإجابة والمساعدة','Answer and help area')}">
    <p role="status" class="creative-status"></p>
    <div data-creative-response-copy></div>
    <div class="buttonrow">
     ${creativeButton('listen',T('اسمع المحفّز','Hear the cue'))}
     ${creativeButton('hint',T('اكشف كلمة','Reveal one word'))}
     ${creativeButton('reveal',T('اكشف النموذج واسمعه','Reveal and hear the model'))}
     <span data-creative-stop hidden>${creativeButton('stop',T('أوقف التدريب المتتابع','Stop continuous practice'))}</span>
    </div>
   </div>
  </div>
  <div class="creative-controls">
   ${creativeSelect('recall','سؤال التثبيت','Recall question',[['off','بدون سؤال','Off'],['on','اسألني قبل الإجابة','Ask before the answer']])}
   ${creativeSelect('mask','مقدار النص الظاهر','Text shown',[['all','أخفِ النص كله','Hide all words'],['some','أخفِ بعض الكلمات','Hide some words'],['none','أظهر الكلمات','Show the words']])}
  </div><div class="buttonrow">
   ${creativeButton('prev',T('السابق','Previous'))}
   ${creativeButton('next',T('التالي','Next'))}
  </div>
 </section>`;
}
function creativeRecall(row,reverse){
 if(creativeSettings.recall!=='on')return null;
 if(reverse)return PILOT?.referenceRecall?.explain||{ar:'ما الغرض من هذه العبارة؟',en:'What is the speaker trying to do?'};
 if(row.goalRecall)return row.goalRecall;
 const q=recallFor(row);
 // In this exercise the learner has only heard the purpose so far.
 return /\b(hear|heard|mention|mentioned|speaker|did|was|were)\b/i.test(q.en)?(PILOT?.referenceRecall?.say||recallFromContext(row)):q;
}
function paintCreativeStage(message=''){
 const host=creativeModalStage||$('#creative-stage');if(!host)return;
 host.setAttribute('aria-busy','false');
 const row=creativeRows[creativeIndex],mode=creativeSettings.mode;
 const playback=host.previousElementSibling;
 playback.hidden=mode==='chunks'||!row||mode==='match'||mode==='words';
 if(!playback.hidden){
  playback.querySelector('[data-creative-action="auto"]').hidden=creativePlaying;
  const wait=playback.querySelector('[data-creative-setting="wait"]');
  if(wait.value!==creativeSettings.wait)wait.value=creativeSettings.wait;
 }
 if(!row){host.innerHTML=`<p class="panel" role="status">${T('لا توجد صور لهذه الفلاتر. غيّر المستوى أو الغرض.','No photos match. Change the level or purpose.')}</p>`;return}
 if(mode==='chunks'){host.innerHTML='<section class="panel">'+creativeRows.length+' · '+T(...creativeModeDetails.chunks)+creativeButton('exercise',T('ابدأ التركيب','Build a sentence'),true)+'</section>';return}
 if(mode==='match'||mode==='words'){
  host.innerHTML=`<section class="panel"><p>${creativeRows.length} · ${T('صورة ضمن الفلاتر','photos in this selection')}</p>
  ${creativeButton('exercise',mode==='match'?T('ابدأ مطابقة الصور','Start photo matching'):T('ابدأ ترتيب الكلمات','Start word building'),true)}</section>`;return;
 }
 const purpose=creativePurposeTrack(row).prompt,sentence={en:englishDisplay(row.en,row),ar:row.ar};
 const reverse=mode==='explain',picture=EPPractice.pictureKey(row);
 const prompt=reverse?sentence:purpose,answer=reverse?purpose:sentence;
 const hint=creativeHintText(answer.en,creativeSettings.mask,creativeHints);
 if(!host.querySelector('.creative-round'))host.innerHTML=creativeRoundMarkup();
 host.querySelector('.creative-cue').innerHTML=`<small>${T('الجملة','Sentence')} <bdi>${creativeIndex+1} / ${creativeRows.length}</bdi>${row.practiceLevel?' · '+H(row.practiceLevel):''}</small>
  <h2>${reverse?T('ما الغرض من هذه العبارة؟','What is the speaker trying to do?'):T('غرض العبارة','Purpose of the sentence')}</h2>
  <p lang="en" dir="ltr">${H(prompt.en)}</p>${EP.ar(prompt.ar)}${creativeSettings.recall==="on"&&!reverse?recallPreview(row,true,creativeRecall(row,false)):""}`;
 host.querySelector('[data-creative-layout]').classList.toggle('creative-columns',Boolean(picture));
 const photo=host.querySelector('[data-creative-picture]');
 photo.hidden=!picture;
 if(photo.dataset.picture!==picture){
  photo.dataset.picture=picture;
  photo.innerHTML=picture?EPPractice.rowPicture(row):'';
 }
 host.querySelector('[data-creative-response-copy]').innerHTML=`<p>${reverse?T('اشرح الغرض بكلماتك ثم قارن بالمثال.','Explain the purpose in your own words, then compare with the model.'):T('قل الجملة بصوتك ثم قارنها بالنموذج.','Say the sentence aloud, then compare with the model.')}</p>
  <p class="creative-answer" lang="en" dir="ltr">${H(creativeRevealed?answer.en:hint)}</p>${creativeRevealed?EP.ar(answer.ar):''}`;
 const status=host.querySelector('.creative-status');
 if(status.textContent!==message)status.textContent=message;
 host.querySelector('[data-creative-stop]').hidden=!creativePlaying;
 host.querySelector('[data-creative-action="hint"]').disabled=creativeRevealed||!hint.includes('____');
 host.querySelector('[data-creative-action="prev"]').disabled=!creativeIndex;
 host.querySelector('[data-creative-action="next"]').disabled=creativeIndex+1>=creativeRows.length;
 host.querySelector('[data-creative-setting="recall"]').value=creativeSettings.recall;
 const mask=host.querySelector('[data-creative-setting="mask"]');
 if(mask.value!==creativeSettings.mask)mask.value=creativeSettings.mask;
}
function creativePurposeTrack(row){
 if(row.fresh&&row.practicePurpose)return {prompt:row.practicePurpose,text:row.practicePurpose.en,recording:row.goalPurposeAudio?.[row.goalVoice||'female']};
 const prompt=picturePracticePurpose(row);
 const recording=prompt.path?prompt:referenceStudyRecording('purpose',prompt.en,'female');
 if(recording?.path)return {prompt,text:prompt.en,recording};
 return makePurposeTrack(row.creativePurpose||sentencePurpose(row),prompt);
}
function creativeSentenceTrack(row){
 if(row.goalVoice)return {text:row.en,recording:row.recordings?.[row.goalVoice]};
 const text=row.englishUsage?row.en:englishAmerican(row.en,row);
 if(row.practiceSentenceRecording?.path)return {text,recording:row.practiceSentenceRecording};
 for(const voice of ['female','male']){
  const sceneCue=row.practiceSceneId&&PILOT?.trainingAudio?.[ideaSceneCueId(row.practiceSceneId,'model',voice)];
  if(sceneCue?.path&&EPEnglish.sameSpeech(sceneCue.text,text))return {text,recording:sceneCue};
  const track=referenceStudySentenceTrack(row,voice);
  if(track.recording?.path)return track;
 }
 return {text};
}
async function creativeHear(reveal,token){
 await trainingAudioReady;
 if(token!==creativeGeneration)return false;
 const row=creativeRows[creativeIndex],reverse=creativeSettings.mode==='explain';
 creativeRevealed=reveal;
 const track=(reveal?reverse:!reverse)?creativePurposeTrack(row):creativeSentenceTrack(row);
 const message=reveal?T('قارن بما قلته.','Compare with your answer.'):T('استمع ثم قل إجابتك.','Listen, then respond aloud.');
 paintCreativeStage(track.recording?.path?message:message+' '+T('يستخدم هذا المثال صوت الجهاز.','This item uses your device voice.'));
 const speak=(item,selector)=>row.goalVoice&&typeof goalPanel!=='undefined'?
  goalPanel.trainingClip(item,state.rate||1,creativeModalStage?.querySelector(selector)):playPurposeTrack(item,state.rate||1);
 const silentCue=!reveal&&!reverse&&creativePlaying&&row.goalSpeakPurpose===false;
 let ok=true;
 if(!silentCue){
  const clip=creativeClip=speak(track,reveal?'.creative-answer':'.creative-cue > p[lang=en]');
  ok=await clip.done;
 }
 if(token!==creativeGeneration)return false;
 if(ok&&reveal&&!reverse&&row.goalBoth&&row.recordings?.female?.path){
  const second=creativeClip=speak({text:row.en,recording:row.recordings.female},'.creative-answer');
  ok=await second.done;
  if(token!==creativeGeneration)return false;
 }
 creativeClip=null;
 const question=!reveal&&creativeRecall(row,reverse);
 if(ok&&question){
  const cue=creativeClip=speak({text:question.en,recording:question.recordings?.[row.goalVoice||'female']},'.recall-preview [lang=en],.recall-preview [dir=ltr]');
  ok=await cue.done;
  if(token!==creativeGeneration)return false;
  creativeClip=null;
 }
 if(!ok){stopCreativePlayback();paintCreativeStage(T('تعذّر تشغيل الصوت. يمكنك متابعة التدريب بالنص أو إعادة المحاولة.','Audio could not play. Continue with the text or try again.'));return false}
 return true;
}
async function creativeTimedRound(token,advance){
 if(!await creativeHear(false,token))return;
 const seconds=Number(creativeSettings.wait);
 paintCreativeStage(T(`أجب الآن. سيُشغّل النموذج بعد ${seconds} ثوانٍ.`,`Answer now. The model will play in ${seconds} seconds.`));
 creativeTimer=setTimeout(async()=>{
  if(token!==creativeGeneration||!await creativeHear(true,token)||!advance)return;
  creativeTimer=setTimeout(()=>{
   if(token!==creativeGeneration)return;
   if(creativeIndex+1===creativeRows.length){
    stopCreativePlayback();paintCreativeStage(T('اكتمل تشغيل الجمل المحددة.','Finished the selected sentences.'));return;
   }
   creativeIndex++;creativeHints=0;creativeRevealed=false;creativeTimedRound(token,true);
  },1800);
 },seconds*1000);
}
function creativeAction(action,button){
 const host=creativeModalStage||$('#creative-stage');
 if(action==='hint'){
  creativeHints++;
  paintCreativeStage(host?.querySelector('.creative-status')?.textContent);
  return;
 }
 stopCreativePlayback();
 if(action==='exercise'){
  if(creativeSettings.mode==='chunks')return openChunks(creativeRows,{trigger:button,onStart:stopSpeech});
  const kind=creativeSettings.mode==='match'?'pictures':'words';
  EPPractice.open(kind,creativeRows,{trigger:button,alternatives:creativePool,gallery:kind==='pictures'?{}:undefined,
   onStart:stopSpeech,exitLabel:T('عودة إلى الممارسات','Back to creative practice')});return;
 }
 if(action==='prev'||action==='next'){
  creativeIndex=Math.max(0,Math.min(creativeRows.length-1,creativeIndex+(action==='next'?1:-1)));
  creativeHints=0;creativeRevealed=false;
 }else if(action==='auto'){
  button.closest('[data-creative-playback]').removeAttribute('data-attention');
  creativeIndex=0;
  creativePlaying=true;creativeHints=0;creativeRevealed=false;
  paintCreativeStage(T('يبدأ التدريب…','Starting practice…'));
  const response=host?.querySelector('.creative-response');
  response?.focus({preventScroll:true});
  response?.scrollIntoView({block:'center',behavior:'instant'});
  creativeTimedRound(creativeGeneration,true);return;
 }else if(action==='stop'){
  paintCreativeStage(T('توقّف التدريب المتتابع.','Continuous practice stopped.'));
  host?.querySelector('.creative-response')?.focus({preventScroll:true});
  return;
 }else if(action==='listen'){creativeTimedRound(creativeGeneration,false);return}
 else if(action==='reveal'){creativeHear(true,creativeGeneration);return}
 paintCreativeStage();
}
labels.creative='الممارسات الإبداعية';
function bindCreativeStage(host){
 host.onclick=event=>{const button=event.target.closest('[data-creative-action]');if(button)creativeAction(button.dataset.creativeAction,button)};
 host.onchange=event=>{
  const key=event.target.dataset.creativeSetting;if(!Object.hasOwn(creativeSettings,key))return;
  creativeSettings[key]=event.target.value;
  if(key==='mask'||key==='wait'||key==='recall'){stopCreativePlayback();creativeHints=0;creativeRevealed=false;paintCreativeStage()}
  else if(creativePool){
   if(key==='mode')creativePool=creativePoolRows();
   creativeFilter();
   if(key==='mode')focusCreativePlayback(host);
  }
 };
}
document.addEventListener('DOMContentLoaded',()=>{
 const before=render;
 render=function(){
  stopCreativePlayback();
  if(page!=='creative'){before();return}
  stopSpeech();if(route?.running)route.pause();
  nav();$('#app').innerHTML=creativePage();
  const host=$('#creative-practice');
  bindCreativeStage(host);
  Promise.allSettled([pilotReady,referenceDataReady,learningLevelsReady]).then(()=>{
   if(!host.isConnected)return;
   creativePool=creativePoolRows();creativeFilter();
   if(document.activeElement===document.body)focusCreativePlayback(host);
  });
 };
 if(location.hash==='#creative'){page='creative';render()}
},{once:true});
window.addEventListener('pagehide',stopCreativePlayback);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(page==='creative'||creativeModalStage)){stopCreativePlayback();paintCreativeStage()}});
