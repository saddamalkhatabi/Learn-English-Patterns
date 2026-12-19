/* Rich lessons and common exam formats. Closed questions are checked automatically.
   Personal production is explicitly heuristic/self-assessed, never fake AI grading. */
let CURRICULUM=null,examCursor=0,examTimer=null,lessonDrafts={},examResults={},lessonOpener;
const lessonStageOrder=[0,1,2,3,4,5,6,7];
let lessonSentencePurposes=false,lessonRecallQuestions=false;
try{lessonSentencePurposes=localStorage.getItem('patterns-lesson-sentence-purposes')==='on'}catch{}
try{lessonRecallQuestions=localStorage.getItem('patterns-lesson-recall-questions')==='on'}catch{}
try{examResults=JSON.parse(localStorage.getItem('nasaq-exams-v1')||'{}');lessonDrafts=JSON.parse(localStorage.getItem('nasaq-drafts-v1')||'{}')}catch{}
window.addEventListener('storage',event=>{
 if(!event.newValue)return;
 try{
  if(event.key==='nasaq-drafts-v1')lessonDrafts=JSON.parse(event.newValue);
  if(event.key==='nasaq-exams-v1')examResults=JSON.parse(event.newValue);
 }catch{}
});
const learningReady=epFetchJSON('curriculum.json').then(d=>{CURRICULUM=d;applyLearningMetadata();render();return d}).catch(()=>null);
pilotReady.then(()=>{applyLearningMetadata();if(!['coach','catalog'].includes(page))render()});
function learningMeta(id){return CURRICULUM?.patterns.find(p=>p.id===id)||PILOT?.patterns.find(p=>p.id===id)?.lesson}
function applyLearningMetadata(){if(!CURRICULUM)return;patterns.forEach(p=>{const m=learningMeta(p.id);if(m){p.keywords=m.keywords;p.meaning=m.explanation_ar;p.compare=m.comparison_ar}});if(PILOT)patterns.sort((a,b)=>PILOT.pattern_order.indexOf(a.id)-PILOT.pattern_order.indexOf(b.id))}
function sentenceRows(pid=current?.id){return PILOT?.sentences.filter(s=>s.pattern_id===pid)||[]}
function lessonScene(pid=current?.id,n=example){return sentenceRows(pid)[n]||sentenceRows(pid)[0]}
function spokenText(text,id='',context={}){return `<div ${id?`id="${id}"`:''} class="spoken-text" data-spoken-text="${esc(text)}" lang="en" dir="ltr">${englishIndexedMarkup(text,context,line=>line.split(' ').map((w,i)=>`<span data-word="${i}">${esc(w)}</span>`).join(' '),{timed:true})}</div>`}
function lessonThumb(s,cls=''){return s?`<div class="lesson-thumb ${cls}">${pilotScene(s)}</div>`:''}
function bilingual(ar,en){return `<div class="bilingual"><p lang="ar" dir="rtl">${esc(ar)}</p><p lang="en" dir="ltr">${esc(en)}</p></div>`}
function advancedContent(pid){const meta=learningMeta(pid);if(!meta)return '';return `<details class="advanced"><summary>متقدم اختياري · فروق واستعمالات مهمة في الاختبارات</summary><p class="sub">افتح هذا الجزء إذا أردت التوسع. لا يلزم لإكمال التدريب الأساسي.</p>${meta.advanced.map((a,i)=>`<section class="advanced-item"><h3 dir="ltr">${esc(a.title)}</h3>${bilingual(a.ar,a.en)}<div class="prompt">${esc(a.example)}</div><div class="advanced-q" data-advanced="${a.id}"><p class="english">${esc(a.question.prompt)}</p>${englishChoiceOptions(a.question.options,a).map((o,j)=>`<button class="choice" onclick="checkAdvanced(${pid},${i},${j},this)">${esc(o)}</button>`).join('')}<div class="feedback" id="feedback-${a.id}" role="status"></div></div></section>`).join('')}</details>`}
function checkAdvanced(pid,i,j,el){const a=learningMeta(pid).advanced[i],ok=a.question.options[j]===a.question.answer;el.className='choice '+(ok?'correct':'incorrect');$('#feedback-'+a.id).innerHTML=(ok?'✓ إجابة صحيحة':'راجع الإجابة ثم حاول مجددًا')+bilingual(a.ar,a.en)}
function lessonStageTarget(){return ({2:'.lesson-question',3:'.answerbank',4:'#production',5:'.exam-prompt',6:'#lesson-conversation',7:'#lesson-creative-practice .creative-practice-trigger'})[stage]||'.stage-label'}
function patternLessonCardLabel(id){
 return (state.done[id]?T('راجع النمط','Review pattern'):T('تعلّم النمط','Study pattern'))+' ←';
}
function patternCreativeButton(id){
 return EPPractice.actions('openPatternCreativePractice',{attributes:`data-creative-pattern="${Number(id)}"`,
  scope:T('أمثلة متنوعة من هذا النمط','Varied examples from this pattern')});
}
function openPatternCreativePractice(kind,trigger){
 const id=Number(trigger?.dataset.creativePattern)||current?.id;
 let rows=EPPractice.distinctRows(sentenceRows(id),'words');
 if(kind==='say'||kind==='explain'){
  const prompts=new Set();
  rows=rows.filter(row=>{
   const prompt=EPVocabulary.normalize(creativePurposeTrack(row).text);
   if(prompts.has(prompt))return false;
   prompts.add(prompt);
   return true;
  });
 }
 return openCreativeActivity(kind,rows,{trigger,shareTarget:'library',shareItem:id,onStart:()=>{auto=false;stopSpeech()},
  exitLabel:T('العودة إلى النمط','Back to the pattern')});
}
function lessonPurposeControls(){
 return `<div class="lesson-sentence-purposes">
  <label class="setting-toggle"><input id="lesson-sentence-purposes" type="checkbox" ${lessonSentencePurposes?'checked':''}
   onchange="changeLessonSentencePurposes(this.checked)"> ${T('عرض ونطق غرض كل جملة','Show and play every sentence purpose')}</label>
  <label class="setting-toggle"><input id="lesson-recall-questions" type="checkbox" ${lessonRecallQuestions?'checked':''}
   onchange="changeLessonRecallQuestions(this.checked)"> ${T('سؤال التثبيت بعد كل جملة','Recall question after every sentence')}</label>
  </div>`;
}
function lessonTypePicker(rows){
 const labels=new Map(rows.map(row=>[sentencePurpose(row),purposeLabel(sentencePurpose(row))]));
 return `<label>${T('نوع الجملة','Sentence type')} <select class="search" onchange="filterLessonTypes(this)">
  <option value="">${T('كل الأنواع','All types')}</option>
  ${[...labels].map(([id,label])=>`<option value="${H(id)}">${H(label)}</option>`).join('')}
 </select></label>`;
}
function filterLessonTypes(input){
 for(const button of input.closest('details').querySelectorAll('[data-lesson-type]')){
  button.hidden=!!input.value&&input.value!==button.dataset.lessonType;
 }
}
function lessonPurposeList(rows){
 return `${lessonSentencePurposes?`<details class="lesson-examples" open><summary>${T('أغراض جمل النمط','Purposes of the pattern sentences')} · ${rows.length}</summary>
   <ol>${rows.map((row,index)=>{
    const {prompt}=courseSentencePurposeTrack(row);
    return `<li><bdi lang="en">${H(englishDisplay(row.en,row))}</bdi>${EP.pair(prompt.ar,prompt.en)}${lessonRecallQuestions&&index!==example?recallPreview(row,true):""}
     <button class="secondary" type="button" onclick="hearLessonSentencePurpose(${index})">▷ ${T('اسمع الغرض','Hear purpose')}</button></li>`;
   }).join('')}</ol></details>`:''}`;
}
function changeLessonRecallQuestions(checked){
 lessonRecallQuestions=checked;
 try{localStorage.setItem('patterns-lesson-recall-questions',checked?'on':'off')}catch{}
 stopSpeech();auto=false;renderLesson();
 $('#lesson-recall-questions')?.focus({preventScroll:true});
}
function changeLessonSentencePurposes(checked){
 lessonSentencePurposes=checked;
 try{localStorage.setItem('patterns-lesson-sentence-purposes',checked?'on':'off')}catch{}
 stopSpeech();auto=false;renderLesson();
 $('#lesson-sentence-purposes')?.focus({preventScroll:true});
}
function openPatternLesson(id,opener=document.activeElement,initialStage=0,exampleId=''){
 const show=()=>{
  if(!patterns.some(pattern=>pattern.id===id)){
   toast(T('تعذّر تحميل الدرس.','Could not load the lesson.'));
   return;
  }
  openLesson(id,initialStage,opener,exampleId);
 };
 if(PILOT&&learningMeta(id))return show();
 return Promise.all([pilotReady,learningReady]).then(show);
}
function openLesson(id,s=0,opener=document.activeElement,exampleId=''){
 const dialog=$('#lesson');
 if(!dialog.open)lessonOpener=opener;
 stopSpeech({keepReferencePlayer:page==='references'});
 current=patterns.find(p=>p.id===id)||patterns[0];
 // Preserve bookmarks from the former standalone expansion stage.
 if(Number(s)===8)s=1;
 stage=lessonStageOrder.includes(Number(s))?Number(s):0;
 example=exampleId?Math.max(0,sentenceRows(id).findIndex(row=>row.id===exampleId)):0;
 built=[];passed=false;auto=false;examCursor=0;
 if(!state.seen.includes(current.id))state.seen.push(current.id);
 state.last=current.id;state.stage=stage;persist();
 renderLesson();
 if(!dialog.open)dialog.showModal();
 revealLessonTarget(lessonStageTarget());
}
function renderLesson(){const p=current,rows=sentenceRows(),s=lessonScene(),meta=learningMeta(p.id),names=[T('اكتشف المعنى','Discover the meaning'),T('القاعدة والعبارات','Rule and phrases'),T('قارن الاستعمال','Compare usage'),T('استرجع الجملة','Recall the sentence'),T('عبّر بفكرة جديدة','Express a new idea'),T('تدرّب للاختبارات','Practise for tests'),T('طبّق بالمحادثة','Use it in conversation'),T('الممارسات الإبداعية','Creative practice')];state.stage=stage;persist();let content='';
 const position=lessonStageOrder.indexOf(stage);
 if(stage===0){content=`<div class="lesson-play-all"><button class="primary" id="auto-btn" onclick="toggleLessonAuto()">${auto?'■ إيقاف التتابع':'▶ تشغيل كل جمل النمط'}</button>${lessonPurposeControls()}<p class="lesson-hint">${lessonLevelPractice(p.id)}</p><p id="lesson-listening-feedback" role="status"></p></div>${s?`<div class="lesson-scene">${patternsSentenceScene(s)}<span>${esc(s.context)}</span></div>`:''}<div class="sentence">${spokenText(s?.en||p.examples[example][0],'sentence',s||{})}</div><div class="translation">${esc(p.examples[example][1])}</div><div class="audio-controls"><button onclick="playLessonExample()">▷ استمع</button><button onclick="state.voice=1-state.voice;playLessonExample()">⇄ الصوت الآخر</button><button onclick="$('#sentence').classList.toggle('masked-text')">إخفاء / إظهار النص</button></div><div class="audio-controls"><button onclick="selectLessonExample((example-1+current.examples.length)%current.examples.length)">→ السابق</button><span class="chip">${example+1} / ${p.examples.length}</span><button onclick="selectLessonExample((example+1)%current.examples.length)">التالي ←</button></div><p id="audio-status" class="lesson-hint">Adam وBella · تسجيلان وتوقيتان مستقلان لكل جملة.</p><details class="lesson-examples"><summary data-no-instant-lookup>${T("اختر مثالًا","Choose an example")} · ${rows.length}</summary>${lessonTypePicker(rows)}<div class="lesson-mini-grid">${rows.map((x,i)=>`<button data-lesson-type="${H(sentencePurpose(x))}" class="${i===example?'active':''}" onclick="selectLessonExample(${i})">${lessonThumb(x)}<span>${i+1}</span><small>${esc(x.context)}</small></button>`).join('')}</div></details>`}
 else if(stage===1){
  content=`<div class="prompt pattern-form">${esc(p.form)}</div>
   ${bilingual(meta?.explanation_ar||p.meaning,meta?.explanation_en||'Notice the structure and use it in different contexts.')}
   ${EPLab.mistake(p.id)}
   <div class="ep-lab" data-lesson-lab data-no-instant-lookup data-pid="${Number(p.id)}" data-ref="${H(s?.id||'')}">
    <h3>${T('جدول الأفعال والعبارات','Verbs and phrases')}</h3>
   </div>
   <h3>${T('جمل الممارسة','Practice sentences')} · ${rows.length}</h3>
   <div class="example-list">${rows.map((x,i)=>lessonExampleRow(x,i)).join('')}</div>
   <p class="lesson-hint">الجزء المشترك يساعدك على بناء أفكار جديدة؛ المفردات والسياق يغيران المعنى.</p>`;
 }
 else if(stage===2){const quiz=p.comparisonQuiz||{options:[p.wrong,p.examples[0][0]],answer:p.examples[0][0]};content=`<h2 class="lesson-question">اختر الصيغة الصحيحة.</h2>${quiz.prompt?spokenText(quiz.prompt):''}${englishChoiceOptions(quiz.options,quiz).map((option,i)=>`<button class="choice" onclick="checkChoice(this,${quiz.options[i]===quiz.answer})">${esc(option)}</button>`).join('')}<div id="exercise-feedback" class="feedback" role="status"></div>${advancedContent(p.id)}`}
 else if(stage===3){content=lessonWordExercise(p,s)}
 else if(stage===4){const transfer=PILOT?.exercises?.find(e=>e.id===s?.exercise_ids[0]);content=`<h2>استخدم النمط في موقف جديد.</h2><p>اكتب جملة جديدة بالإنجليزية أولًا. يمكنك بعد ذلك تسجيل قراءتك والاستماع إليها. التسجيل اختياري، والجملة المكتوبة مطلوبة للمتابعة.</p><p>${esc(transfer?.prompt||PILOT?.patterns.find(x=>x.id===p.id)?.transfer?.prompt||'كوّن جملة عن حياتك بفعل أو موقف مختلف عن الأمثلة.')}</p><div class="prompt pattern-form">${esc(p.form)}</div><textarea id="production" lang="en" dir="ltr" aria-label="جملتك الجديدة" placeholder="Your own new idea…" oninput="saveLessonDraft(this.value)">${esc(lessonDrafts[p.id]||'')}</textarea><div id="exercise-feedback" class="feedback" role="status"></div><div class="buttonrow"><button class="secondary" id="record-btn" onclick="toggleRecord()">● سجّل صوتك</button><button class="secondary" onclick="const t=$('#production').value.trim();if(t)speak(t);else toast('اكتب جملتك أولًا.')">▷ اسمع جملتك</button></div><div id="record-playback"></div>${bilingual('يُفحص تركيب البداية مبدئيًا أثناء الكتابة. الجمل المفتوحة تحتاج مراجعة معنى؛ لا نمنح درجة طلاقة أو نطق من النص.','The opening structure is checked while you type. Open-ended meaning is self-assessed; no fluency or pronunciation score is inferred from text.')}`}
 else if(stage===5){content=examPanel(p.id)}
 else if(stage===7){content=`<div id="lesson-creative-practice">
  <p>${T('اختر تمرينًا على أمثلة هذا النمط. يمكنك التدريب بالصورة أو إعادة بناء الجملة أو التدرب بصوتك.','Choose an exercise for this pattern. Match a picture, rebuild the sentence, or practise aloud.')}</p>
  <div class="pattern-practice-actions">${patternConversationShortcut(p.id)}${patternCreativeButton(p.id)}${ideaPracticeButton(p.id)}</div></div>`}
 else{content=lessonConversationPanel(p.id)}
 if(stage===0)content+=`<div id="lesson-recall" aria-live="polite">${recallPreview(s,lessonRecallQuestions)}</div>`+lessonPurposeList(rows)+goalPanel.lesson(p.id);
 if(stage!==6&&stage!==7)content+=`<div class="buttonrow">${patternConversationShortcut(p.id)}</div>`;
 if(stage===4)content+=questionWorkshop({patternId:p.id,context:s?.en||p.examples[example][0],level:learningLevels.patterns[p.id]||p.level});
 if(stage===0)content+=lessonStoryMarkup(p.id);
 const tabs=stage<=1?`<nav class="lesson-tabs" data-no-instant-lookup aria-label="${T('بداية الدرس','Lesson introduction')}">
  ${[0,1].map(i=>`<button type="button" aria-current="${stage===i?'step':'false'}" ${stage===i?'disabled':''} onclick="openLesson(current.id,${i},this,lessonScene()?.id)">${i+1} · ${i?T('القاعدة والجدول','Rule and table'):T('المعنى والاستماع','Meaning and listening')}</button>`).join('')}
 </nav>`:'';
 $('#lesson-content').innerHTML=`<div class="lesson-top"><b>${esc(p.ar)} · ${learningLevelLabel(learningLevels.patterns[p.id]||p.level)} · ${p.examples.length} جملة</b>${mapAction('pattern',p.id)}<button class="secondary lesson-share" type="button" data-share="pattern" data-share-id="${Number(p.id)}">${T('شارك النمط','Share pattern')}</button><button onclick="closeLesson()" aria-label="إغلاق الدرس">×</button></div><div class="lesson-body" data-lesson-stage="${stage}">${tabs}<div class="lesson-stage-heading"><div><small>${T("المرحلة","Stage")} <bdi>${position+1} / ${lessonStageOrder.length}</bdi></small><h2 class="stage-label" tabindex="-1">${names[stage]}</h2></div><progress max="${lessonStageOrder.length}" value="${position+1}" aria-label="${T("تقدّم مراحل الدرس","Lesson stage progress")}"></progress></div><button type="button" class="secondary lesson-build-direct" data-creative-pattern="${Number(p.id)}" onclick="openPatternCreativePractice('chunks',this)">${T('ركّب جمل النمط','Build pattern sentences')}</button>${content}</div><p id="lesson-step-feedback" class="lesson-step-feedback" role="status"></p><div class="lesson-bottom"><button class="secondary" onclick="previousStage()">${stage?'→ السابق':'إغلاق'}</button><button class="primary" id="next-stage" data-no-instant-lookup onclick="nextStage()">${[T('القاعدة والجدول ←','Rule and table →'),T('انتقل إلى المقارنة ←','Continue to usage comparison →'),'انتقل إلى ترتيب الكلمات ←','انتقل إلى تطبيق النمط ←','انتقل إلى الاختبار ←','انتقل إلى المحادثة ←',T('الممارسات الإبداعية ←','Creative practice →'),T('أنهِ الدرس','Finish the lesson')][stage]}</button></div>`;
 if(stage===0&&s?.teaching_note)$('#lesson .translation').insertAdjacentHTML('afterend',bilingual(s.teaching_note.ar,s.teaching_note.en));if(stage===1){markPatternStructure();EPLab.show($('#lesson [data-lesson-lab]'))}if(stage===3)updateWords();if(stage===4&&lessonDrafts[p.id])checkProduction();if(stage===5)showSavedExam();
}
function selectLessonExample(n){stopSpeech();auto=false;example=n;built=[];passed=false;renderLesson();revealLessonTarget(stage===0?'.lesson-active-example':'.wordbank')}
function playLessonExample(done){playPurposeBeforeLessonExample(done)}
function toggleLessonAuto(){
 if(auto){stopSpeech();auto=false;renderLesson();revealLessonTarget('#auto-btn');return}
 stopSpeech();
 if(referencePlayerOpen)closeReferencePlayer();
 example=0;
 auto=true;
 function playNext(){
  if(!auto)return;
  state.voice=example%2;
  renderLesson();
  playLessonExample(()=>{
   if(!auto)return;
   if(example+1<current.examples.length){example++;playNext();return}
   auto=false;
   renderLesson();
   $('#lesson-listening-feedback').textContent='اكتمل الاستماع. يمكنك إعادة الأمثلة من البداية أو فتح تبويب القاعدة والجدول.';
  });
 }
 playNext();
 revealLessonTarget('.lesson-active-example');
}
function revealLessonTarget(selector){
 const target=$('#lesson').querySelector(selector);
 if(!target)return;
 if(!target.matches('input,textarea,button'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'center',behavior:'instant'});
}
function explainLessonStep(message,selector){
 const notice=$('#lesson-step-feedback');
 notice.textContent=message;
 const target=selector&&$('#lesson').querySelector(selector);
 if(target){
  target.before(notice);
  target.setAttribute('aria-describedby','lesson-step-feedback');
  revealLessonTarget(selector);
 }else notice.scrollIntoView({block:'nearest'});
}
function checkChoice(el,ok){el.className='choice '+(ok?'correct':'incorrect');const m=learningMeta(current.id);$('#exercise-feedback').innerHTML=(ok?'✓ صحيح':'جرّب مرة أخرى')+bilingual(m?.explanation_ar||current.meaning,m?.explanation_en||'Use the correct structure.');if(ok)passed=true}
function lessonWordExercise(pattern,scene){
 const [en,ar]=pattern.examples[example],row=scene||{en,ar,form:pattern.form};
 const text=englishDisplay(en,row);
 pattern.words=text.trim().split(/\s+/);
 const fixed=EPPractice.patternIndexes(row,text);
 const bank=pattern.words.map((word,index)=>({word,index})).sort((a,b)=>a.word.localeCompare(b.word));
 return `<h2>أعد بناء الجملة. التصحيح تلقائي.</h2><p>${esc(ar)}</p>
  ${EPPractice.wordHint()}<div data-no-instant-lookup class="answerbank" id="answerbank" lang="en" dir="ltr"></div>
  <div data-no-instant-lookup class="wordbank" lang="en" dir="ltr">${bank.map(({word,index})=>`<button data-word="${index}" ${fixed.has(index)?'class="practice-pattern-tile"':''} onclick="addWord(${index})">${esc(word)}</button>`).join('')}</div>
  <div class="audio-controls"><button onclick="built=[];passed=false;updateWords()">ابدأ من جديد</button><button onclick="built=[];selectLessonExample((example+1)%current.examples.length)">جرّب جملة أخرى ←</button></div><div id="exercise-feedback" class="feedback" role="status"></div>`;
}
function addWord(i){EPPractice.toggleTile(built,i);updateWords()}
function updateWords(){
 const answer=$('#answerbank');
 if(!answer)return;
 const tiles=[...document.querySelectorAll('#lesson .wordbank [data-word]')];
 const fixed=new Set(tiles.filter(tile=>tile.classList.contains('practice-pattern-tile')).map(tile=>Number(tile.dataset.word)));
 answer.innerHTML=EPPractice.answerTiles(current.words,built,fixed);
 answer.onclick=event=>{
  const b=event.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-swap'))EPPractice.swapTile(built,+b.dataset.swap);
  else EPPractice.toggleTile(built,built[+b.dataset.orderRemove]);
  updateWords();
 };
 for(const tile of tiles)tile.setAttribute('aria-pressed',String(built.includes(+tile.dataset.word)));
 if(!built.includes(null)&&built.length===current.words.length)checkWords();
 else{passed=false;$('#exercise-feedback').textContent='رتّب الكلمات؛ تُفحص الإجابة تلقائيًا عند اكتمالها.'}
}
function checkWords(){passed=EPPractice.wordOrderMatches(current.words,built);const m=learningMeta(current.id);$('#exercise-feedback').innerHTML=passed?'✓ جملة صحيحة. جرّب قولها دون النظر.':bilingual('الترتيب يحتاج تعديلًا. اضغط كلمة لإعادتها إلى الاختيارات. '+(m?.explanation_ar||''),'The order needs adjustment. Tap a selected word to return it. '+(m?.explanation_en||''))}
function saveLessonDraft(v){lessonDrafts[current.id]=v;try{localStorage.setItem('nasaq-drafts-v1',JSON.stringify(lessonDrafts))}catch{}clearTimeout(examTimer);examTimer=setTimeout(()=>{if(stage===4)checkProduction()},600)}
function previousStage(){
 if(recorder?.state==='recording'){explainLessonStep('أوقف تسجيلك أولًا حتى تتمكن من الاستماع إليه.','#record-btn');return}
 stopSpeech();auto=false;
 if(!stage){closeLesson();return}
 stage=lessonStageOrder[lessonStageOrder.indexOf(stage)-1];passed=false;built=[];renderLesson();revealLessonTarget(lessonStageTarget());
}
function nextStage(){
 if(stage===2&&!passed){explainLessonStep('اختر الإجابة الصحيحة حتى تنتقل إلى ترتيب الكلمات.','.lesson-body .choice');return}
 if(stage===3&&!passed){explainLessonStep('رتّب الكلمات حتى يظهر التصحيح، ثم اضغط متابعة.','.wordbank');return}
 if(stage===4){
  if(recorder?.state==='recording'){explainLessonStep('اضغط «إيقاف التسجيل» أولًا.','#record-btn');return}
  const text=$('#production').value.trim();
  if(EPWriting.expand(text).split(/\s+/).length<4){explainLessonStep('اكتب جملة بالإنجليزية من أربع كلمات على الأقل. التسجيل وحده لا يحل محل الجملة المكتوبة.','#production');return}
  if(!isNewPilotIdea(text)){explainLessonStep('هذه جملة من أمثلة المنهج. غيّر تفاصيلها واكتب فكرة من عندك.','#production');return}
  lessonDrafts[current.id]=text;
 }
 if(stage===5){
  if(currentExam()?.type==='input'&&$('#exam-answer')?.value.trim())checkExamInput($('#exam-answer').value);
  const exams=learningMeta(current.id)?.exams||[];
  const unanswered=exams.findIndex(q=>!examResults[q.id]?.correct);
  if(unanswered>=0){
   if(unanswered!==examCursor)selectExam(unanswered);
   const done=exams.filter(q=>examResults[q.id]?.correct).length;
   explainLessonStep(`أجبت إجابة صحيحة عن ${done} من ${exams.length}. أكمل السؤال الظاهر ثم بقية الأسئلة لإنهاء الدرس.`,currentExam()?.type==='input'?'#exam-answer':'[data-exam-option]');
   return;
  }
 }
 if(stage===6&&!lessonConversationComplete(current.id)){
  explainLessonStep(T('استمع إلى محادثة واحدة كاملة للمتابعة إلى الممارسات الإبداعية.','Listen to one full conversation to continue to creative practice.'),'#lesson-conversation [data-conversation-play-all]');return;
 }
 if(stage===7){
  state.done[current.id]=state.done[current.id]||{due:Date.now()+864e5,interval:1,reviews:0};
  recordDailyPractice('lesson',current.id);
  const order=PILOT?.pattern_order||patterns.map(p=>p.id),next=order[order.indexOf(current.id)+1];
  state.stage=0;
  state.last=next??current.id;
  persist();
  closeLesson();
  toast(T('أكملت درس النمط.','Pattern lesson complete.'));
  return;
 }
 stopSpeech();auto=false;stage=lessonStageOrder[lessonStageOrder.indexOf(stage)+1];passed=false;renderLesson();revealLessonTarget(lessonStageTarget());
}
function examPanel(pid){const m=learningMeta(pid);if(!m)return '<p>جارٍ تحميل تدريبات الاختبارات…</p>';examCursor=Math.min(examCursor,m.exams.length-1);const q=m.exams[examCursor];return `<h2>ممارسة أسئلة الاختبارات الشائعة</h2><p class="lesson-hint">${esc(CURRICULUM?.notice||'أسئلة تدريبية أصلية')}</p><div class="exam-tabs">${m.exams.map((x,i)=>`<button class="${i===examCursor?'active':''} ${examResults[x.id]?.correct?'solved':''}" onclick="selectExam(${i})">${i+1}${examResults[x.id]?.correct?' ✓':''}</button>`).join('')}</div><span class="chip">${examCursor+1} / ${m.exams.length} · ${esc(q.kind)}</span><p>${esc(q.ar)}</p><div class="exam-prompt" dir="${/[\u0600-\u06ff]/.test(q.prompt)?'rtl':'ltr'}">${esc(q.prompt)}</div>${q.type==='input'?`<input class="exam-answer" id="exam-answer" aria-label="إجابة الاختبار" dir="ltr" value="${esc(examResults[q.id]?.value||'')}" oninput="autoCheckExam(this.value)" placeholder="Type the missing word(s)…">`:englishChoiceOptions(q.options,q).map((o,i)=>`<button class="choice" data-exam-option="${i}" onclick="checkExamChoice(${i})">${esc(o)}</button>`).join('')}<div id="exam-feedback" class="exam-feedback" role="status"></div><details class="solved-example"><summary>مثال محلول مع الشرح بالعربية والإنجليزية</summary><div class="prompt">${esc(q.answer||q.answers[0])}</div>${bilingual(q.explain_ar,q.explain_en)}</details><div class="audio-controls"><button onclick="selectExam(Math.max(0,examCursor-1))">→ السؤال السابق</button><button onclick="selectExam(Math.min(${m.exams.length-1},examCursor+1))">السؤال التالي ←</button></div>${advancedContent(pid)}`}
function selectExam(n){if(currentExam()?.type==='input'&&$('#exam-answer')?.value.trim())checkExamInput($('#exam-answer').value);clearTimeout(examTimer);examCursor=n;renderLesson();revealLessonTarget('.exam-prompt')}
function currentExam(){return learningMeta(current.id)?.exams[examCursor]}
function autoCheckExam(v){clearTimeout(examTimer);const qid=currentExam().id;examTimer=setTimeout(()=>{if(stage===5&&currentExam()?.id===qid)checkExamInput(v)},600)}
function checkExamInput(v){const q=currentExam();if(!q||!v.trim())return;gradeExam(q,(q.answers||[q.answer]).some(a=>EPWriting.equivalent(englishAmerican(a,{ar:q.ar}),englishAmerican(v,{ar:q.ar}))),v)}
function checkExamChoice(i){const q=currentExam();document.querySelectorAll('#lesson [data-exam-option]').forEach(el=>{el.className='choice';if(+el.dataset.examOption===i)el.classList.add(q.options[i]===q.answer?'correct':'incorrect')});gradeExam(q,q.options[i]===q.answer,q.options[i])}
function gradeExam(q,ok,v){examResults[q.id]={correct:ok,value:v,at:Date.now()};try{localStorage.setItem('nasaq-exams-v1',JSON.stringify(examResults))}catch{}$('#exam-feedback').innerHTML=`<b>${ok?'✓ إجابة صحيحة':'لم تطابق الإجابة الصيغة المطلوبة. راجع النموذج وجرّب مجددًا.'}</b>`+bilingual(q.explain_ar,q.explain_en);const tabs=document.querySelectorAll('#lesson .exam-tabs button');if(tabs[examCursor]){tabs[examCursor].classList.toggle('solved',ok);tabs[examCursor].textContent=(examCursor+1)+(ok?' ✓':'')}}
function showSavedExam(){const q=currentExam(),r=examResults[q?.id];if(!r)return;$('#exam-feedback').innerHTML=`<b>${r.correct?'✓ سبق أن أجبت بصورة صحيحة':'يمكنك إعادة المحاولة'}</b>`+bilingual(q.explain_ar,q.explain_en)}

function markPatternStructure(){const rule=NasaqStructureRules.expression(current.id);if(!rule)return;document.querySelectorAll('#lesson .example-list [data-spoken-text]').forEach(node=>{const t=node.dataset.spokenText,m=t.match(rule);if(!m)return;let pos=0;node.querySelectorAll('[data-word]').forEach(el=>{el.classList.toggle('pattern-fixed',pos>=m.index&&pos<m.index+m[0].length);pos+=el.textContent.length+1})})}

function lessonExampleRow(x,i){const row=`<article class="example-row">${lessonThumb(x)}<div>${spokenText(x.en)}<p>${esc(x.ar)}</p><small>${esc(x.context)}</small></div><button class="iconbtn" aria-label="استمع إلى الجملة ${i+1}" onclick="speak(${esc(JSON.stringify(x.en))},${i%2})">▷</button></article>`;return x.optional_advanced?`<details class="advanced"><summary>مقارنة متقدمة اختيارية · تركيب آخر للاعتياد</summary>${row}${bilingual(x.teaching_note.ar,x.teaching_note.en)}</details>`:row}
