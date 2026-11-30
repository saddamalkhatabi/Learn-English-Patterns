const creativeSettings={source:'',level:'',purpose:'',mode:'say',mask:'some',wait:'7'};
let creativePool=null,creativeRows=[],creativeIndex=0,creativeHints=0,creativeRevealed=false;
let creativeGeneration=0,creativeClip=null,creativeTimer=null,creativePlaying=false;
const creativeModes=[
 ['say','اسمع الغرض وقل الجملة','Hear the purpose and say the line'],
 ['explain','اسمع الجملة وعبّر عن غرضها','Hear the line and explain its purpose'],
 ['match','اختر جملة الصورة','Choose the sentence for the photo'],
 ['words','أعد بناء الجملة','Rebuild the sentence']
];
function creativeSelect(key,ar,en,choices){
 return `<label>${T(ar,en)}<select data-native-select data-creative-setting="${key}">
 ${choices.map(([value,a,b])=>`<option value="${H(value)}" ${creativeSettings[key]===value?'selected':''}>${T(a,b)}</option>`).join('')}</select></label>`;
}
function creativePage(){
 return head(T('الممارسات الإبداعية','Creative practice'),T('اختر صورًا من دروس الأنماط أو مكتبة الألف جملة وتدرّب عليها بصوتك.','Choose photos from the pattern lessons or sentence library and practise aloud.'))+
 `<div id="creative-practice"><div class="panel dialogue-filters">
 ${creativeSelect('mode','نوع الممارسة','Practice',creativeModes)}
 ${creativeSelect('source','مصدر الصور','Photo source',[['','كل المصادر','All sources'],['course','الجملة الرئيسية لكل نمط','Main pattern examples'],['reference','مكتبة الألف جملة','Sentence library']])}
 <label>${T('المستوى','Level')}<select data-native-select data-creative-setting="level">${learningLevelOptions(creativeSettings.level)}</select></label>
 <label>${T('غرض التعبير','Communicative purpose')}<select data-native-select data-creative-setting="purpose">${purposeOptions(creativeSettings.purpose)}</select></label>
 </div><div id="creative-stage" aria-busy="true"><p role="status">${T('جارٍ تحميل الصور…','Loading photos…')}</p></div>
 <p><a class="secondary" href="#dialogues">${T('مارس تبادل الأدوار في المحادثات','Practise taking roles in conversations')} ↗</a></p></div>`;
}
function creativePoolRows(){
 const first=new Map();
 for(const row of PILOT?.sentences||[])if(row.pattern_id&&!first.has(row.pattern_id))first.set(row.pattern_id,row);
 const rows=[...first.values(),...(REFERENCE_CORPUS?.sentences||[])];
 return rows.filter(row=>EPPractice.pictureKey(row)).map(row=>({...row,practiceLevel:sentenceLearningLevel(row),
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
function creativeAnswer(row){
 return creativeSettings.mode==='explain'?picturePracticePurpose(row):{en:englishDisplay(row.en,row),ar:row.ar};
}
function creativeHintText(text,mask,hints){
 const words=text.trim().split(/\s+/);
 let hiddenSeen=0;
 return words.map((word,i)=>{
  const hide=mask==='all'||mask==='some'&&i%2===0;
  return hide&&hiddenSeen++>=hints?'____':word;
 }).join(' ');
}
function creativeButton(action,label,disabled=false,primary=false){
 return `<button type="button" data-no-instant-lookup class="${primary?'primary':'secondary'}" data-creative-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
}
function paintCreativeStage(message=''){
 const host=$('#creative-stage');if(!host)return;
 host.setAttribute('aria-busy','false');
 const row=creativeRows[creativeIndex],mode=creativeSettings.mode;
 if(!row){host.innerHTML=`<p class="panel" role="status">${T('لا توجد صور لهذه الفلاتر. غيّر المستوى أو الغرض.','No photos match. Change the level or purpose.')}</p>`;return}
 if(mode==='match'||mode==='words'){
  host.innerHTML=`<section class="panel"><p>${creativeRows.length} · ${T('صورة ضمن الفلاتر','photos in this selection')}</p>
  ${creativeButton('exercise',mode==='match'?T('ابدأ مطابقة الصور','Start photo matching'):T('ابدأ ترتيب الكلمات','Start word building'),false,true)}</section>`;return;
 }
 const purpose=picturePracticePurpose(row),reverse=mode==='explain',answer=creativeAnswer(row);
 const prompt=reverse?{en:englishDisplay(row.en,row),ar:row.ar}:purpose;
 const hint=creativeHintText(answer.en,creativeSettings.mask,creativeHints);
 host.innerHTML=`<section class="panel creative-round"><div class="creative-cue"><small>${T('الصورة','Photo')} <bdi>${creativeIndex+1} / ${creativeRows.length}</bdi> · ${row.practiceLevel}</small>
 <h2>${reverse?T('ما الغرض من هذه العبارة؟','What is the speaker trying to do?'):T('غرض الصورة','Purpose of the scene')}</h2>
 <p lang="en" dir="ltr">${H(prompt.en)}</p>${EP.ar(prompt.ar)}</div>
 <div class="creative-columns"><div role="img" aria-label="${T('صورة الموقف','Scene photo')}"><div aria-hidden="true">${pilotScene({image:row.image,en:'',ar:''})}</div></div>
 <div><p>${reverse?T('اشرح الغرض بكلماتك ثم قارن بالمثال.','Explain the purpose in your own words, then compare with the model.'):T('قل الجملة بصوتك ثم قارنها بالنموذج.','Say the sentence aloud, then compare it with the model.')}</p>
 <p class="creative-answer" lang="en" dir="ltr">${H(creativeRevealed?answer.en:hint)}</p>
 ${creativeRevealed?EP.ar(answer.ar):''}<div class="buttonrow">
 ${creativeButton('listen',T('اسمع المحفّز','Hear the cue'))}
 ${creativeButton('hint',T('اكشف كلمة','Reveal one word'),creativeRevealed||!hint.includes('____'))}
 ${creativeButton('reveal',T('اكشف النموذج واسمعه','Reveal and hear the model'))}</div></div></div>
 <div class="creative-controls">
 ${creativeSelect('mask','مقدار النص الظاهر','Text shown',[['all','أخفِ النص كله','Hide all words'],['some','أخفِ بعض الكلمات','Hide some words'],['none','أظهر الكلمات','Show the words']])}
 ${creativeSelect('wait','مهلة الإجابة في التتابع','Time to respond',[['4','٤ ثوانٍ','4 seconds'],['7','٧ ثوانٍ','7 seconds'],['12','١٢ ثانية','12 seconds']])}
 </div><div class="buttonrow">
 ${creativeButton('prev',T('السابق','Previous'),!creativeIndex)}
 ${creativeButton('auto',creativePlaying?T('أوقف التتابع','Stop autoplay'):T('شغّل النتائج بالتتابع','Autoplay selection'),false,true)}
 ${creativeButton('next',T('التالي','Next'),creativeIndex+1>=creativeRows.length)}</div>
 <p role="status" class="creative-status">${H(message)}</p></section>`;
}
function creativeTrack(row,purpose){
 if(purpose){
  const prompt=picturePracticePurpose(row);
  const recording=referenceStudyRecording('purpose',prompt.en,'female')||PILOT?.trainingAudio?.['purpose-category-'+row.creativePurpose+'-female'];
  return playPurposeTrack({text:prompt.en,recording:recording?.text===prompt.en?recording:null},state.rate||1);
 }
 const track=referenceStudySentenceTrack(row,'female');
 return playPurposeTrack(track,state.rate||1);
}
async function creativeHear(reveal,token){
 const row=creativeRows[creativeIndex],reverse=creativeSettings.mode==='explain';
 if(reveal)creativeRevealed=true;
 paintCreativeStage(reveal?T('قارن بما قلته.','Compare with your answer.'):T('استمع ثم قل إجابتك.','Listen, then respond aloud.'));
 const clip=creativeClip=creativeTrack(row,reveal?reverse:!reverse);
 const ok=await clip.done;
 if(token!==creativeGeneration)return false;
 creativeClip=null;
 if(!ok){stopCreativePlayback();paintCreativeStage(T('تعذّر تشغيل الصوت. يمكنك متابعة التدريب بالنص أو إعادة المحاولة.','Audio could not play. Continue with the text or try again.'));return false}
 return true;
}
async function creativeAutoRound(token){
 if(!await creativeHear(false,token))return;
 creativeTimer=setTimeout(async()=>{
  if(token!==creativeGeneration||!await creativeHear(true,token))return;
  creativeTimer=setTimeout(()=>{
   if(token!==creativeGeneration)return;
   if(creativeIndex+1===creativeRows.length){
    stopCreativePlayback();paintCreativeStage(T('اكتمل تشغيل النتائج المحددة.','Finished the selected photos.'));return;
   }
   creativeIndex++;creativeHints=0;creativeRevealed=false;creativeAutoRound(token);
  },1800);
 },Number(creativeSettings.wait)*1000);
}
function creativeAction(action,button){
 const wasPlaying=creativePlaying;stopCreativePlayback();
 if(action==='exercise'){
  const kind=creativeSettings.mode==='match'?'pictures':'words';
  EPPractice.open(kind,creativeRows,{trigger:button,alternatives:creativePool,gallery:kind==='pictures'?{}:undefined,
   onStart:stopSpeech,exitLabel:T('عودة إلى الممارسات','Back to creative practice')});return;
 }
 if(action==='prev'||action==='next'){
  creativeIndex=Math.max(0,Math.min(creativeRows.length-1,creativeIndex+(action==='next'?1:-1)));
  creativeHints=0;creativeRevealed=false;
 }else if(action==='hint')creativeHints++;
 else if(action==='auto'&&!wasPlaying){
  creativeIndex=0;
  creativePlaying=true;creativeHints=0;creativeRevealed=false;creativeAutoRound(creativeGeneration);return;
 }else if(action==='listen'||action==='reveal'){creativeHear(action==='reveal',creativeGeneration);return}
 paintCreativeStage();
}
labels.creative='الممارسات الإبداعية';
document.addEventListener('DOMContentLoaded',()=>{
 const before=render;
 render=function(){
  stopCreativePlayback();
  if(page!=='creative'){before();return}
  stopSpeech();if(route?.running)route.pause();
  nav();$('#app').innerHTML=creativePage();
  const host=$('#creative-practice');
  host.onclick=event=>{const button=event.target.closest('[data-creative-action]');if(button)creativeAction(button.dataset.creativeAction,button)};
  host.onchange=event=>{
   const key=event.target.dataset.creativeSetting;if(!Object.hasOwn(creativeSettings,key))return;
   creativeSettings[key]=event.target.value;
   if(key==='mask'||key==='wait'){stopCreativePlayback();creativeHints=0;creativeRevealed=false;paintCreativeStage()}
   else if(creativePool)creativeFilter();
  };
  Promise.allSettled([pilotReady,referenceDataReady,learningLevelsReady]).then(()=>{
   if(!host.isConnected)return;
   creativePool=creativePoolRows();creativeFilter();
  });
 };
 if(location.hash==='#creative'){page='creative';render()}
},{once:true});
window.addEventListener('pagehide',stopCreativePlayback);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='creative'){stopCreativePlayback();if(creativePool)paintCreativeStage()}});
