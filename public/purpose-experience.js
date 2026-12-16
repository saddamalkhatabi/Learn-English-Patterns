function purposeOptions(selected='',prefix='',answer=false){
 const placeholder=answer?'اختر… / Choose…':'كل الأغراض / All purposes';
 return `<option value="" data-no-translate>${placeholder}</option>${EPPurposes.groups.map(group=>
  `${answer?'':`<option data-no-translate value="${prefix+group.id}" ${selected===prefix+group.id?'selected':''}>${H(purposeBilingual(group.id))}</option>`}
   <optgroup label="${H(purposeBilingual(group.id))}">${group.items.map(([id])=>
    `<option data-no-translate value="${prefix+id}" ${selected===prefix+id?'selected':''}>${H(purposeBilingual(id))}</option>`).join('')}</optgroup>`
 ).join('')}`;
}
function purposeBilingual(id){
 const purpose=EPPurposes.get(id);
 return purpose?`${purpose.ar} / ${purpose.en}`:'';
}
function purposeLabel(id){
 const purpose=EPPurposes.get(id);
 return purpose?T(purpose.ar,purpose.en):'';
}
function sentencePurpose(row){
 if(row.pattern_id||!row.grammar)return EPPurposes.forCourseSentence(row);
 return EPPurposes.forReference(referenceGuide(row),row.en);
}
function purposeTag(id){
 return `<a class="purpose-chip" href="#purposes" onclick="selectPurpose('${id}')">${H(purposeLabel(id))}</a>`;
}
function matchesLearningPurpose(selection,ids,actual){
 if(selection==='question-practice')return ids.some(id=>questionSkills.some(skill=>skill.patterns.includes(Number(id))));
 if(selection?.startsWith('purpose:')){
  const purpose=selection.slice('purpose:'.length);
  return actual?EPPurposes.matches(purpose,actual):ids.some(id=>EPPurposes.matches(purpose,EPPurposes.forPattern(id)));
 }
 const preset=CURRICULUM?.routes.find(item=>item.id===selection);
 return !preset||ids.some(id=>preset.pattern_ids.includes(id));
}
function makePurposeTrack(id,specific){
 const cue=(PILOT?.trainingAudio||referenceStudyRecordings)?.[`purpose-category-${id}-female`];
 const recorded=specific&&referenceStudyRecording('purpose',specific.en,'female');
 const prompt=recorded||specific&&!cue?specific:{ar:EPPurposes.get(id).ar,en:EPPurposes.spoken(id)};
 return {prompt,text:prompt.en,recording:recorded||cue};
}
function purposeTrack(row){
 const id=sentencePurpose(row);
 if(PILOT?.sentencePurposes?.[row.id])return courseSentencePurposeTrack(row);
 if(row.pattern_id||!row.grammar)return makePurposeTrack(id);
 const guide=referenceGuide(row);
 const specific=referenceStudyAudio.purposePrompt(row,guide);
 const generic=EPEnglish.sameSpeech(specific.en,guide.purpose_en);
 return makePurposeTrack(id,generic&&['schedule','clarify','hypothetical'].includes(id)?null:specific);
}
function picturePracticePurpose(row){
 const reference=EPReferencePurposeContext[row.id];
 const course=row.pattern_id&&firstScene(row.pattern_id)?.id===row.id&&EPCoursePurposePrompts[row.pattern_id];
 const authored=row.practicePurpose||PILOT?.sentencePurposes?.[row.id]||(reference?{ar:reference[0],en:reference[1]}:
  course?{ar:course[0],en:course[1]}:null);
 if(authored?.en&&authored.ar&&!EPEnglish.sameSpeech(authored.en,row.en))return authored;
 if(row.pattern_id&&!row.grammar){
  const id=sentencePurpose(row),purpose=EPPurposes.get(id);
  if(purpose)return {en:EPPurposes.spoken(id),ar:purpose.ar};
 }
 return referenceStudyAudio.purposePrompt(row,referenceGuide(row));
}
function courseSentencePurposeTrack(row){
 const prompt=PILOT?.sentencePurposes?.[row.id];
 if(!prompt)return makePurposeTrack(sentencePurpose(row));
 return {prompt,text:prompt.en,recordedOnly:Boolean(prompt.path),recording:prompt.path?prompt:null};
}
function playRecordedSentencePurpose(recording,rate){
 const audio=new Audio(),options={audio,rate};
 const controller=typeof AbortController==='function'?new AbortController():null;
 let sound=playVocabularyClip(recording,options),timeout,stopped=false;
 const stop=()=>{
  stopped=true;
  controller?.abort();
  sound.stop();
 };
 const done=(async()=>{
  let url;
  try{
   // Keep native playback on the click. Retry with the same bytes if the media request stalls.
   const played=await Promise.race([sound.done,new Promise(resolve=>{
    timeout=setTimeout(()=>resolve(audio.readyState===0?false:sound.done),3000);
   })]);
   if(played||stopped)return played;
   sound.stop();
   const response=await fetch(recording.path,{signal:controller?.signal});
   if(!response.ok)return false;
   const bytes=await response.blob();
   if(stopped)return false;
   url=URL.createObjectURL(bytes);
   sound=playVocabularyClip({...recording,path:url},options);
   return await sound.done;
  }catch{return false}
  finally{
   clearTimeout(timeout);
   if(url)URL.revokeObjectURL(url);
  }
 })();
 return {done,stop};
}
function playPurposeTrack({recording,text,recordedOnly},rate){
 if(recording?.path)return recordedOnly?playRecordedSentencePurpose(recording,rate):playVocabularyClip(recording,{rate});
 if(recordedOnly)return {done:Promise.resolve(false),stop(){}};
 return synthesizeTrainingCue(text,rate);
}
function narrateSentencePurpose(row,rate){return playPurposeTrack(purposeTrack(row),rate)}
let purposeSpeech;
function hearPurpose(id){
 if(!EPPurposes.get(id)?.group)return;
 stopSpeech({keepReferencePlayer:true});
 purposeSpeech=playPurposeTrack(makePurposeTrack(id),state.rate||1);
}
function lookupPurposeSentence(id){
 return referencePlayer?.rows.get(id)||PILOT?.sentences.find(row=>row.id===id);
}
function hearSentencePurpose(id,contextual=false){
 const row=lookupPurposeSentence(id);
 if(!row)return;
 stopSpeech({keepReferencePlayer:true});
 purposeSpeech=contextual?playPurposeTrack(courseSentencePurposeTrack(row),state.rate||1):narrateSentencePurpose(row,state.rate||1);
}
function sentencePurposeMarkup(row){
 if(!row)return '';
 return `<div class="purpose-line"><span>${T('غرض العبارة','Purpose')}</span>${purposeTag(sentencePurpose(row))}
  <button class="textlink" type="button" onclick="hearSentencePurpose('${H(row.id)}')">▷ ${T('اسمع الغرض','Hear the purpose')}</button></div>`;
}
function dialoguePurposeMarkup(id){
 return `<div class="purpose-line"><span>${T('غرض التعبير','Purpose')}</span>${purposeTag(id)}
  <button class="textlink" type="button" onclick="hearPurpose('${id}')">▷ ${T('اسمع الغرض','Hear the purpose')}</button></div>`;
}
function mainLessonPurpose(){
 const row=lessonScene();
 if(row&&PILOT?.sentencePurposes?.[row.id]){
  const track=courseSentencePurposeTrack(row);
  return {...track,ar:track.prompt.ar};
 }
 const prompt=EPCoursePurposePrompts[current?.id];
 if(!prompt)return null;
 const [ar,en]=prompt;
 const cue=PILOT?.trainingAudio?.[referenceStudyAudio.cueId('purpose',en,'female')];
 return {ar,text:en,recording:cue?.text===en?cue:null};
}
function hearMainLessonPurpose(){
 const track=mainLessonPurpose();
 if(!track)return;
 stopSpeech();
 purposeSpeech=playPurposeTrack(track,state.rate||1);
}
function hearLessonSentencePurpose(index){
 const row=sentenceRows()[index];
 if(!row)return;
 stopSpeech();
 purposeSpeech=playPurposeTrack(courseSentencePurposeTrack(row),state.rate||1);
}
function playPurposeBeforeLessonExample(done){
 const row=lessonScene();
 const play=()=>speak(current.examples[example][0],state.voice,()=>{
  const cue=lessonRecallQuestions&&PILOT.sentencePurposes[row?.id]?.question;
  const host=$('#lesson-recall');
  if(!cue||!host){done?.();return}
  const sound=purposeSpeech=playCourseRecall(row,state.rate||1,state.voice===1?'female':'male',(step,question)=>{
   host.innerHTML=courseRecallMarkup(row,step,question,true);
   host.closest('.lesson-body')?.classList.toggle('recall-answer-hidden',step!=='answer');
   EP.apply();
  });
  sound.done.then(()=>{
   if(purposeSpeech!==sound)return;
   purposeSpeech=null;
   done?.();
  });
 });
 const all=lessonSentencePurposes&&row;
 const track=all?courseSentencePurposeTrack(row):example===0&&mainLessonPurpose();
 if(!track||!all&&(route?.session.ruleIntro??'rule-and-purpose')!=='rule-and-purpose'){play();return}
 stopSpeech();
 const sound=purposeSpeech=playPurposeTrack(track,state.rate||1);
 sound.done.then(()=>{
  if(purposeSpeech!==sound)return;
  purposeSpeech=null;
  play();
 });
}
let recallIndex;
function recallFor(row){
 if(!row?.en)return null;
 const direct=PILOT?.sentencePurposes?.[row.id]?.question;
 if(direct)return direct;
 if(PILOT?.sentencePurposes&&!recallIndex){
  recallIndex=new Map();
  for(const line of PILOT.sentences){
   const question=PILOT.sentencePurposes[line.id]?.question;
   if(question)recallIndex.set(line.en.trim().toLowerCase(),PILOT.sentencePurposes[line.id]);
  }
 }
 return recallIndex?.get(row.en.trim().toLowerCase())?.question||PILOT?.referenceRecall?.[row.id]||recallFromContext(row);
}
function recallFromContext(row){
 const text=row.en.trim().replace(/[.!?]+$/,'');
 const words=text.split(/\s+/);
 const opening=words.slice(0,Math.max(1,Math.min(5,Math.floor(words.length/2)))).join(' ');
 const parts=text.split(/,\s+/);
 if(parts.length===2&&/^(If|When|After|Before|As soon as|While|Although) /i.test(text))
  return {en:`What follows “${parts[0]}”?`,ar:`كيف تكمل الجملة بعد «${parts[0]}»؟`};
 if(row.en.trim().endsWith('?'))return {en:`How would you finish the question beginning with “${opening}”?`,ar:`كيف تكمل السؤال الذي يبدأ بـ «${opening}»؟`};
 const reason=text.match(/^(.+?) because /i);
 if(reason)return {en:`What reason did the speaker give for saying “${reason[1]}”?`,ar:`ما السبب الذي ذكره المتحدث لقوله «${reason[1]}»؟`};
 if(words.length<=2)return {en:'What was the exact phrase?',ar:'ما العبارة التي سمعتها حرفيًا؟'};
 return {en:`How would you finish “${opening}…”?`,ar:`كيف تكمل العبارة «${opening}…»؟`};
}
function recallPreview(row,enabled,q=enabled&&recallFor(row)){
 return q?`<div class="recall-preview"><b>${T('سؤال التثبيت','Recall question')}</b>${EP.pair(q.ar,q.en)}</div>`:'';
}
function courseRecallMarkup(row,step,question,inline=false){
 const answered=step==='answer';
 return `<section class="comparison-view course-recall">
  <h3>${T('سؤال التثبيت','Recall question')}</h3>
  ${EP.pair(question.ar,question.en)}
  <p role="status">${answered?T('استمع إلى الإجابة','Listen to the answer'):T('أجب بصوتك بجملة كاملة','Answer aloud in a full sentence')}</p>
  ${answered&&!inline?EP.pair(row.ar,englishDisplay(row.en,row)):''}</section>`;
}
function runCourseSpeakingSequence(run){
 let active,stopped=false;
 const play=async start=>{
  if(stopped)return false;
  active=start();
  return active.done;
 };
 const wait=ms=>play(()=>{
  let finish;
  const done=new Promise(resolve=>{finish=resolve});
  const timer=setTimeout(()=>finish(true),ms);
  return {done,stop(){clearTimeout(timer);finish(false)}};
 });
 const done=run({play,wait,stopped:()=>stopped}).catch(()=>false);
 return {done,stop(){stopped=true;active?.stop()}};
}
function playCourseRecall(row,rate,voice,onstep){
 const question=PILOT?.sentencePurposes?.[row.id]?.question;
 return runCourseSpeakingSequence(async({play,wait,stopped})=>{
  if(!question)return;
  onstep('question',question);
  const clip=question.recordings?.[voice];
  let heard=clip&&await play(()=>playRecordedSentencePurpose(clip,rate));
  if(!heard&&!stopped())heard=await play(()=>synthesizeTrainingCue(question.en,rate,voice));
  if(!await wait(heard?4000:6500)||stopped())return;
  onstep('answer',question);
  const track=referenceStudySentenceTrack(row,voice);
  await play(()=>track.recording?.path?playVocabularyClip(track.recording,{rate}):synthesizeTrainingCue(track.text,rate,voice));
 });
}
function lessonStoryMarkup(id){
 const story=PILOT?.recallStories?.[id];
 if(!story)return '';
 return `<details class="lesson-examples" ontoggle="if(!this.open)stopLessonStory(this)">
  <summary>${T('قصة قصيرة · استمع وأجب','Mini-story · listen and answer')}</summary>
  <p>${T('استمع إلى كل مقطع، ثم أجب قبل سماع الإجابة.','Listen to each part, then answer before you hear the reply.')}</p>
  <button type="button" class="secondary" onclick="toggleLessonStory(${id},this)">▷ ${T('ابدأ القصة','Start story')}</button>
  <div class="lesson-story-cue"></div></details>`;
}
let activeLessonStory;
function stopLessonStory(host){
 if(activeLessonStory?.host!==host)return;
 stopSpeech();
}
function toggleLessonStory(id,button){
 const host=button.closest('details'),status=host.querySelector('.lesson-story-cue');
 if(activeLessonStory?.host===host){stopSpeech();return}
 stopSpeech();auto=false;
 const playlistButton=$('#auto-btn');
 if(playlistButton)playlistButton.textContent='▷ '+T('تشغيل كل أمثلة النمط من البداية','Play all examples from the start');
 const rate=state.rate||1;
 const say=(line,voice)=>synthesizeTrainingCue(line,rate,voice);
 const paint=(kind,ar,en)=>{
  status.innerHTML=`<p role="status">${kind}</p>${EP.pair(ar,en)}`;
  EP.apply();
 };
 button.textContent='■ '+T('أوقف القصة','Stop story');
 const sound=purposeSpeech=runCourseSpeakingSequence(async({play,wait,stopped})=>{
  for(const turn of PILOT.recallStories[id]){
   if(stopped())return;
   paint(T('استمع','Listen'),turn.ar,turn.en);
   const narration=await play(()=>say(turn.en,'female'));
   if((!narration&&!await wait(3800))||stopped())return;
   if(!turn.question)continue;
   paint(T('أجب بصوتك','Answer aloud'),turn.questionAr,turn.question);
   const asked=await play(()=>say(turn.question,'male'));
   if(!await wait(asked?4000:6500)||stopped())return;
   paint(T('الإجابة','Answer'),turn.ar,turn.en);
   const answered=await play(()=>say(turn.en,'female'));
   if(!answered&&!await wait(2800))return;
  }
 });
 activeLessonStory={host,button};
 sound.done.then(()=>{
  if(purposeSpeech!==sound)return;
  purposeSpeech=null;
  activeLessonStory=null;
  button.textContent='▷ '+T('أعد القصة','Replay story');
 });
}
let selectedPurpose=EPFilters.read('purpose-tree',{purpose:''}).purpose,purposePracticeIndex=0;
if(!EPPurposes.get(selectedPurpose))selectedPurpose='';
function selectPurpose(id){
 selectedPurpose=id;
 EPFilters.save('purpose-tree',{purpose:id});
 purposePracticeIndex=0;
 if(page==='purposes'){
  paintPurposeTree();
  $('#purpose-tree').querySelector(id?`[data-purpose-id="${id}"]`:'[data-purpose-id]')?.focus({preventScroll:true});
 }
}
function purposePage(){
 return `${head(T('أغراض التعبير','Communicative purposes'),T('استكشف لماذا نقول العبارة، ثم جرّب تحديد الغرض من مثال تسمعه أو تقرؤه.','Explore why we say a sentence, then identify the purpose in an example you read or hear.'))}
  <div class="toolbar purpose-tree-filter"><label>${T('ابحث عن غرض','Search for a purpose')}
   <input type="search" id="purpose-tree-query" oninput="filterPurposeTree()"></label></div>
  <div id="purpose-tree"></div>`;
}
function filterPurposeTree(){
 const input=$('#purpose-tree-query');
 if(!input)return;
 EPFilters.controls('purpose-tree-search',input.closest('.toolbar'),{query:input},filterPurposeTree);
 const query=normalizeSearchTerm(input.value).split(' ').filter(Boolean);
 const matches=text=>query.every(word=>normalizeSearchTerm(text).includes(word));
 for(const branch of document.querySelectorAll('.purpose-branch')){
  const group=branch.querySelector('h2 button').dataset.purposeId;
  const groupMatches=matches(purposeBilingual(group));
  const leaves=[...branch.querySelectorAll('li')];
  for(const leaf of leaves)leaf.hidden=!groupMatches&&!matches(purposeBilingual(leaf.querySelector('button').dataset.purposeId));
  branch.hidden=!groupMatches&&leaves.every(leaf=>leaf.hidden);
 }
}
function teacherPurposeOptions(purposeId){
 return {...route.session,...route.session.filters,patternIds:PILOT.pattern_order,routeId:'',learningLevel:'',stage:0,cefr:'',sample:0,purposeId};
}
function trainPurpose(){
 if(!route)return;
 const options=teacherPurposeOptions(selectedPurpose);
 if(!route.queue(options).length)return;
 stopSpeech();
 route.configure(options);
 navigate('coach');
}
function explorePurposeSentences(){
 for(const [key,value] of Object.entries(referenceDefaults))if(!key.endsWith('Strategy'))epReferenceSet(key,value,false);
 epReferenceSet('purpose',selectedPurpose,false);
 navigate('references');
}
function paintPurposeTree(){
 const host=$('#purpose-tree');
 if(!host)return;
 const patternCounts=new Map(),sentenceCounts=new Map();
 function count(map,id){
  const group=EPPurposes.get(id).group;
  for(const key of [id,group])map.set(key,(map.get(key)||0)+1);
 }
 for(const pattern of PILOT?.patterns||[])count(patternCounts,EPPurposes.forPattern(pattern.id));
 for(const row of REFERENCE_CORPUS?.sentences||[])count(sentenceCounts,sentencePurpose(row));
 const title=id=>{
  const references=sentenceCounts.get(id)||0,patterns=patternCounts.get(id)||0;
  const count=references?T(`${references} جملة`,`${references} sentences`):patterns?T(`${patterns} نمط`,`${patterns} patterns`):'';
  return `<button type="button" class="purpose-choice ${selectedPurpose===id?'active':''}" aria-pressed="${selectedPurpose===id}" data-purpose-id="${id}" onclick="selectPurpose('${id}')">
   <span class="purpose-choice-label" data-no-translate><bdi lang="ar">${H(EPPurposes.get(id).ar)}</bdi>
    <bdi lang="en">${H(EPPurposes.get(id).en)}</bdi></span><span>${count}</span></button>`;
 };
 const controls=Boolean(PILOT||REFERENCE_CORPUS);
 host.innerHTML=`<div class="purpose-branches">${EPPurposes.groups.map(group=>`<section class="panel purpose-branch">
  <h2>${title(group.id)}</h2><ul>${group.items.map(([id])=>`<li>${title(id)}${sentenceCounts.get(id)||patternCounts.get(id)?`<button type="button" class="purpose-listen" aria-label="${T('اسمع','Hear')} ${H(purposeLabel(id))}" onclick="hearPurpose('${id}')">▷</button>`:''}</li>`).join('')}</ul></section>`).join('')}</div>
  <div class="buttonrow purpose-actions">${mapAction('purpose',selectedPurpose,T('خريطة الجمل','Sentence map'))}
   ${selectedPurpose?`<b role="status">${T('الغرض المحدد','Selected purpose')} · ${H(purposeLabel(selectedPurpose))}</b>`:''}
   <button type="button" class="secondary" onclick="selectPurpose('')" ${selectedPurpose?'':'hidden'}>${T('إلغاء تحديد الغرض','Clear purpose selection')}</button>
   <button type="button" class="secondary" onclick="explorePurposeSentences()" ${REFERENCE_CORPUS&&(!selectedPurpose||sentenceCounts.has(selectedPurpose))?'':'disabled'}>${T('الجمل المرجعية','Reference sentences')} · ${selectedPurpose?sentenceCounts.get(selectedPurpose)||0:REFERENCE_CORPUS?.sentences.length||0}</button>
   <button type="button" class="primary" onclick="trainPurpose()" ${PILOT&&(!selectedPurpose||patternCounts.has(selectedPurpose))?'':'disabled'}>${T('تدرّب على الأنماط','Practise patterns')} · ${selectedPurpose?patternCounts.get(selectedPurpose)||0:PILOT?.patterns.length||0}</button>
  </div><section class="panel purpose-practice" id="purpose-practice">${controls?'':T('جارٍ تحميل الأمثلة…','Loading examples…')}</section>`;
 paintPurposePractice();
 filterPurposeTree();
}
function purposePracticeRow(){
 const fits=row=>EPPurposes.matches(selectedPurpose,sentencePurpose(row));
 const rows=(REFERENCE_CORPUS?.sentences||[]).filter(row=>row.recordings?.male?.sha256&&fits(row));
 const examples=rows.length?rows:(PILOT?.sentences||[]).filter(fits);
 return examples[purposePracticeIndex%examples.length];
}
function playPurposePractice(id){
 const row=lookupPurposeSentence(id);
 if(!row)return;
 stopSpeech({keepReferencePlayer:true});
 const track=referenceStudySentenceTrack(row,'male');
 purposeSpeech=track.recording?.path?playVocabularyClip(track.recording):synthesizeTrainingCue(track.text,state.rate||1,'male');
}
function paintPurposePractice(){
 const host=$('#purpose-practice'),row=purposePracticeRow();
 if(!host)return;
 const id=row&&sentencePurpose(row);
 host.innerHTML=`<h2>${T('ما غرض العبارة؟','What is the purpose?')}</h2>${!row?`<p>${T('اختر فرعًا آخر للتدرّب على أحد الأمثلة المتاحة.','Choose another branch to practise with an available example.')}</p>`:`
  <p class="sentence" lang="en" dir="ltr">${H(englishDisplay(row.en,row))}</p>${EP.ar(row.ar)}
  <div class="buttonrow">
   <button type="button" class="secondary" onclick="playPurposePractice('${H(row.id)}')">▷ ${T('اسمع العبارة','Hear the sentence')}</button>
   <label>${T('اختر الغرض','Choose the purpose')}<select id="purpose-answer" onchange="checkPurposeAnswer('${id}',this.value)">
    ${purposeOptions('','',true)}
   </select></label>
   <button type="button" class="secondary" onclick="nextPurposePractice()">${T('مثال آخر','Another example')}</button>
  </div><p id="purpose-feedback" role="status"></p>
  <button id="purpose-practice-hear" type="button" class="textlink" hidden onclick="hearSentencePurpose('${H(row.id)}')">▷ ${T('اسمع الغرض','Hear the purpose')}</button>`}`;
 EP.apply();
}
function checkPurposeAnswer(id,answer){
 const right=id===answer;
 $('#purpose-feedback').textContent=!answer?'':right?T('صحيح. '+purposeLabel(id),'Correct. '+purposeLabel(id)):
  T('حاول مرة أخرى. فكّر فيما يريد المتحدث أن يحققه.','Try again. Think about what the speaker wants to achieve.');
 $('#purpose-practice-hear').hidden=!right;
}
function nextPurposePractice(){
 purposeSpeech?.stop();
 purposePracticeIndex++;
 paintPurposePractice();
 $('#purpose-answer')?.focus();
}
document.addEventListener('DOMContentLoaded',()=>{
 const stopBeforePurposeSpeech=stopSpeech;
 stopSpeech=function(options){
  purposeSpeech?.stop();
  purposeSpeech=null;
  $('.lesson-body.recall-answer-hidden')?.classList.remove('recall-answer-hidden');
  if(activeLessonStory){
   activeLessonStory.button.textContent='▷ '+T('ابدأ القصة','Start story');
   activeLessonStory=null;
  }
  if(teacherSimulation?.player.running)teacherSimulation.player.pause();
  stopBeforePurposeSpeech(options);
 };
 const renderBeforePurpose=render;
 render=function(){
  if(page!=='purposes'){renderBeforePurpose();return}
  releaseDialoguePlayer();
  releaseComparisonGuide();
  nav();
  $('#app').innerHTML=purposePage();
  paintPurposeTree();
  EP.decorate();
 };
 if(location.hash==='#purposes'){page='purposes';render()}
 Promise.all([pilotReady,referenceDataReady]).then(()=>{if(page==='purposes')paintPurposeTree()});
},{once:true});
