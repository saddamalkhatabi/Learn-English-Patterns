let vocabularyReview=null;

function savedVocabulary(){
 try{return EPVocabularyReview.read(localStorage)}catch{return []}
}
function paintVocabularyReviewButton(){
 const button=$('#vocabulary-review-open');
 if(!button)return;
 const count=savedVocabulary().length;
 button.querySelector('bdi').textContent=count;
}

function bindVocabularySave(button,rows){
 if(!button||!rows.length)return;
 const paint=()=>{
  const saved=new Set(savedVocabulary().map(row=>row.id));
  const complete=rows.every(row=>saved.has(row.id));
  button.setAttribute('aria-disabled',String(complete));
  button.textContent=complete?T('محفوظة للمراجعة','Saved for review'):
   rows.length>1?T('احفظ الكلمات والتراكيب للمراجعة','Save words and phrases for review'):T('احفظ للمراجعة','Save for review');
 };
 paint();
 button.addEventListener('click',()=>{
  if(button.getAttribute('aria-disabled')==='true')return;
  try{
   EPVocabularyReview.save(localStorage,rows);
   paint();
   paintVocabularyReviewButton();
   if(vocabularyReview)syncVocabularyReview();
   toast(T('أُضيفت إلى كلمات المراجعة في الأطلس.','Added to your review words in the atlas.'));
  }catch{
   toast(T('تعذّر الحفظ على هذا الجهاز.','Could not save on this device.'));
  }
 });
}

function openVocabularyReview(trigger){
 if(vocabularyReview)return;
 stopSpeech();
 const dialog=document.createElement('dialog');
 dialog.className='advanced-dialog vocabulary-review';
 dialog.setAttribute('aria-labelledby','vocabulary-review-title');
 dialog.innerHTML=`<div class="advanced-dialog-head" data-no-instant-lookup>
  <h2 id="vocabulary-review-title">${T('مراجعة الكلمات المحفوظة','Review saved words')}</h2>
  <form method="dialog"><button class="secondary" type="submit" aria-label="${T('إغلاق المراجعة','Close review')}">×</button></form>
 </div>
 <p class="vocabulary-review-position" data-review-status role="status" aria-live="polite"></p>
 <div data-review-card></div>
 <div class="vocabulary-review-controls" data-review-controls data-no-instant-lookup>
  <label>${T('انتقل إلى كلمة','Jump to a word')}<select data-review-jump data-native-select></select></label>
  <div class="buttonrow">
   <button class="secondary" type="button" data-review-action="previous">${T('السابق','Previous')}</button>
   <button class="primary" type="button" data-review-action="next">${T('التالي','Next')}</button>
   <button class="secondary" type="button" data-review-action="auto" aria-pressed="false"></button>
  </div>
  <label>${T('زمن القراءة بعد النطق','Reading time after audio')}
   <select data-review-delay data-native-select>${[3,5,8,12].map(seconds=>
   `<option value="${seconds}" ${seconds===5?'selected':''}>${T(`${seconds} ثوانٍ`,`${seconds} seconds`)}</option>`).join('')}</select></label>
 </div>`;
 const session={dialog,rows:[],index:0,auto:false,complete:false,delay:5,generation:0,timer:null,audio:null};
 vocabularyReview=session;
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('[data-review-action]');
  if(!button)return;
  switch(button.dataset.reviewAction){
   case 'previous':moveVocabularyReview(session,session.index-1);break;
   case 'next':moveVocabularyReview(session,session.complete?0:session.index+1);break;
   case 'auto':toggleVocabularyReviewAuto(session);break;
   case 'listen':if(session.auto)scheduleVocabularyReview(session);else pronounceVocabularyReview(session);break;
   case 'remove':removeVocabularyReviewWord(session);break;
  }
 });
 dialog.addEventListener('change',event=>{
  if(event.target.matches('[data-review-jump]'))moveVocabularyReview(session,Number(event.target.value));
  if(event.target.matches('[data-review-delay]')){
   session.delay=Number(event.target.value);
   if(session.auto)scheduleVocabularyReview(session);
  }
 });
 dialog.addEventListener('close',()=>{
  stopVocabularyReviewTurn(session);
  vocabularyReview=null;
  dialog.remove();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  else $('#vocabulary-review-open')?.focus({preventScroll:true});
 },{once:true});
 document.body.append(dialog);
 syncVocabularyReview();
 dialog.showModal();
}

function syncVocabularyReview(){
 const session=vocabularyReview;
 if(!session)return;
 const id=session.rows[session.index]?.id;
 const rows=savedVocabulary();
 if(rows.map(row=>row.id).join('\n')===session.rows.map(row=>row.id).join('\n')&&session.painted)return;
 const index=rows.findIndex(row=>row.id===id);
 session.rows=rows;
 session.index=index<0?Math.min(session.index,Math.max(0,rows.length-1)):index;
 session.complete=false;
 if(!rows.length)session.auto=false;
 session.dialog.querySelector('[data-review-jump]').innerHTML=rows.map((row,i)=>
  `<option value="${i}">${i+1}. ${H(row.en)}${row.ar?' · '+H(row.ar):''}</option>`).join('');
 paintVocabularyReviewCard(session);
 if(session.auto)scheduleVocabularyReview(session);
}

function paintVocabularyReviewStatus(session){
 const {dialog,rows,index,auto,complete}=session;
 const control=name=>dialog.querySelector(`[data-review-action="${name}"]`);
 dialog.querySelector('[data-review-status]').textContent=rows.length?
  complete?T(`اكتملت مراجعة ${rows.length} مدخلًا`,`Review complete · ${rows.length} saved items`):
   T(`المدخل ${index+1} من ${rows.length}`,`Item ${index+1} of ${rows.length}`):'';
 dialog.querySelector('[data-review-controls]').hidden=!rows.length;
 dialog.querySelector('[data-review-jump]').value=String(index);
 control('previous').disabled=index===0;
 control('next').textContent=complete?T('ابدأ من جديد','Start again'):
  index===rows.length-1?T('أنه الجولة','Finish review'):T('التالي','Next');
 control('auto').setAttribute('aria-pressed',String(auto));
 control('auto').textContent=auto?T('أوقف الانتقال التلقائي','Pause auto advance'):T('فعّل الانتقال التلقائي','Start auto advance');
}

function paintVocabularyReviewCard(session){
 stopVocabularyReviewTurn(session);
 session.painted=true;
 const host=session.dialog.querySelector('[data-review-card]');
 const row=session.rows[session.index];
 host.innerHTML=row?`<article class="panel vocabulary-review-card">
  <div class="buttonrow"><h3 lang="en" dir="ltr">${H(row.en)}</h3>${row.pos==='X'?'':wordTypeBadge(row)}</div>
  ${row.ar?EP.ar(row.ar):`<p>${T('لا توجد ترجمة محفوظة لهذا المدخل.','No translation was saved for this item.')}</p>`}
  <div class="buttonrow" data-no-instant-lookup>
   <button class="secondary" type="button" data-review-action="listen">▶ ${T('استمع','Listen')}</button>
   <button class="textlink" type="button" data-review-action="remove">${T('أزل من المحفوظات','Remove from saved words')}</button>
  </div>
  <details class="vocabulary-review-usage"><summary data-no-instant-lookup>${T('وسّع التعلّم','Explore usage and forms')}</summary><div></div></details>
 </article>`:`<p class="empty">${T('احفظ كلمة من القاموس الفوري أو الأطلس، وستجدها هنا للمراجعة.','Save a word from instant vocabulary or the atlas, and it will appear here.')}</p>`;
 const details=host.querySelector('details');
 details?.addEventListener('toggle',()=>{
  if(!details.open||!details.isConnected)return;
  session.auto=false;
  stopVocabularyReviewTurn(session);
  paintVocabularyReviewStatus(session);
  if(!details.dataset.loaded)fillVocabularyReviewUsage(details,row).catch(()=>{
   if(!details.isConnected)return;
   delete details.dataset.loaded;
   details.lastElementChild.innerHTML=`<p role="status">${T('تعذّر تحميل التفاصيل. أغلق التوسّع وافتحه للمحاولة من جديد.','Could not load the details. Close and reopen this section to try again.')}</p>`;
  });
 });
 paintVocabularyReviewStatus(session);
}

function stopVocabularyReviewTurn(session){
 session.generation++;
 clearTimeout(session.timer);
 session.audio?.stop();
 session.audio=null;
}

function moveVocabularyReview(session,index){
 const length=session.rows.length;
 if(!length||index<0)return;
 if(index>=length){
  session.auto=false;
  session.complete=true;
  stopVocabularyReviewTurn(session);
  paintVocabularyReviewStatus(session);
  return;
 }
 session.index=index;
 session.complete=false;
 paintVocabularyReviewCard(session);
 if(session.auto)scheduleVocabularyReview(session);
}

function toggleVocabularyReviewAuto(session){
 if(session.auto){
  session.auto=false;
  stopVocabularyReviewTurn(session);
  paintVocabularyReviewStatus(session);
  return;
 }
 if(!session.rows.length)return;
 session.auto=true;
 if(session.complete){moveVocabularyReview(session,0);return}
 session.dialog.querySelector('details.vocabulary-review-usage').open=false;
 paintVocabularyReviewStatus(session);
 scheduleVocabularyReview(session);
}

async function pronounceVocabularyReview(session){
 const row=session.rows[session.index];
 if(!row)return;
 session.audio?.stop();
 stopSpeech();
 const text=row.en,voice=vocabularyVoice;
 const clip=vocabularyById.get(row.entryId)?.audio?.[voice]||vocabularyAudioFor(text,voice);
 if(clip&&EPEnglish.sameSpeech(clip.text,text)){
  const recorded=session.audio=playVocabularyClip(clip);
  const played=await recorded.done;
  if(played||session.audio!==recorded)return;
 }
 const player=session.audio=synthesizeTrainingCue(text,state.rate||1,voice);
 await player.done;
}

function scheduleVocabularyReview(session){
 stopVocabularyReviewTurn(session);
 const generation=session.generation;
 pronounceVocabularyReview(session).then(()=>{
  if(vocabularyReview!==session||!session.auto||session.generation!==generation)return;
  session.timer=setTimeout(()=>moveVocabularyReview(session,session.index+1),session.delay*1000);
 });
}

function removeVocabularyReviewWord(session){
 const row=session.rows[session.index];
 if(!row)return;
 try{
  EPVocabularyReview.remove(localStorage,row.id);
  syncVocabularyReview();
  paintVocabularyReviewButton();
  session.dialog.querySelector('[data-review-action="remove"]')?.focus({preventScroll:true});
 }catch{
  toast(T('تعذّرت إزالة المدخل.','Could not remove the item.'));
 }
}

async function fillVocabularyReviewUsage(details,row){
 details.dataset.loaded='pending';
 const host=details.lastElementChild;
 host.innerHTML=`<p role="status">${T('جارٍ تحميل الاستعمالات…','Loading usage…')}</p>`;
 const [indexed,course]=await Promise.all([loadInstantIndex(),loadAdvancedReference(),pilotReady,loadIdeaLibrary(),referenceDataReady]);
 if(!details.isConnected)return;
 const entry=vocabularyById.get(row.entryId)||vocabularyEntriesByKey.get(vocabularyKey(row.en,row.pos))||
  vocabularyAllEntries.find(item=>EPVocabulary.normalize(item.en)===EPVocabulary.normalize(row.en)&&
   (row.pos==='X'||item.pos===row.pos)&&item.ar&&normalizeSearchTerm(item.ar)===normalizeSearchTerm(row.ar));
 const {roles,surfaces}=EPVocabularyReview.relatedEntries(vocabularyAllEntries,entry);
 const phrases=entry?EPInstantVocabulary.related(indexed,entry):[];
 const constructions=vocabularyExpressionPatterns(entry);
 const verb=entry&&['VERB','AUX'].includes(entry.pos)?entry:roles.find(item=>item.pos==='VERB');
 const forms=EPVocabularyReview.verbForms(verb,course?.verbs);
 const courseVerb=course?.verbs.find(item=>item.en===forms?.[0]);
 const courseExamples=new Set(courseVerb?.evidence.map(item=>item.en)||[]);
 const ids=[...new Set([entry,...surfaces].flatMap(item=>item?.sourceIds||[]))];
 const uses=ids.map(index=>({index,source:vocabularyData?.sources[index]})).filter(item=>item.source);
 const distinct=new Map();
 for(const use of uses){
  const {source}=use;
  if(source.type!=='idea-word'&&!distinct.has(source.en))distinct.set(source.en,use);
 }
 const examples=[...distinct.values()].sort((a,b)=>Number(courseExamples.has(b.source.en))-Number(courseExamples.has(a.source.en))).slice(0,6);
 const sample=row.sample&&!examples.some(({source})=>source.en===row.sample.en)?row.sample:null;
 const patterns=[...new Set(uses.flatMap(({source})=>source.patternIds||[]))]
  .filter(id=>!constructions.some(pattern=>pattern.id===id)).slice(0,4)
  .map(id=>PILOT?.patterns.find(pattern=>pattern.id===id)).filter(Boolean);
 host.innerHTML=`
  ${forms?reviewVerbForms(forms):surfaces.length?`<section><h4>${T('صيغ ظهرت في الموقع','Forms found on the site')}</h4>
   <div class="buttonrow" data-no-instant-lookup>${surfaces.slice(0,8).map(reviewAtlasLink).join('')}</div></section>`:''}
  ${roles.length?`<section><h4>${T('أدوار أخرى في الأطلس','Other roles in the atlas')}</h4><ul>${roles.slice(0,8).map(item=>
   `<li>${wordTypeBadge(item)} ${reviewAtlasLink(item)} ${EP.ar(item.ar)}</li>`).join('')}</ul></section>`:''}
  ${phrases.length||constructions.length?`<section><h4>${T('تراكيب وعبارات شائعة','Common expressions and constructions')}</h4>
   ${constructions.length?`<div class="buttonrow" data-no-instant-lookup>${constructions.map(reviewPatternLink).join('')}</div>`:''}
   ${phrases.length?`<ul>${phrases.map(item=>`<li>${reviewAtlasLink(item)} ${EP.ar(item.ar)}</li>`).join('')}</ul>`:''}</section>`:''}
  ${sample||examples.length?`<section><h4>${T('الجمل ومواضع الاستخدام','Sentences and usage on the site')}</h4>
   ${sample?`<div class="vocabulary-use"><small>${T('المثال وقت الحفظ','Example when saved')}</small>
    <p lang="en" dir="ltr">${H(sample.en)}</p>${EP.ar(sample.ar)}</div>`:''}
   ${examples.map(({source,index})=>`<div class="vocabulary-use">${referenceExampleEnglish(source,text=>vocabularyMarked(text,row.en))}
    ${EP.ar(source.ar)}<button type="button" class="textlink" data-no-instant-lookup onclick="openVocabularyUse(${index})">${vocabularyUseLabel(source)}</button></div>`).join('')}
   </section>`:''}
  ${patterns.length?`<section><h4>${T('أنماط مرتبطة','Related patterns')}</h4><div class="buttonrow" data-no-instant-lookup>
   ${patterns.map(reviewPatternLink).join('')}
  </div></section>`:''}
  ${vocabularySceneLinks(uses,6)}
  ${entry?`<div class="buttonrow" data-no-instant-lookup>${reviewAtlasLink(entry,T('عرض كل الاستخدامات في الأطلس','See all uses in the atlas'))}</div>`:''}
  ${!entry&&!sample?`<p class="lesson-hint">${T('لا توجد شواهد مرتبطة بهذا المدخل في الأطلس.','This item has no linked examples in the atlas.')}</p>`:''}`;
 details.dataset.loaded='true';
}

function reviewAtlasLink(entry,label){
 return `<button type="button" class="textlink" data-no-instant-lookup data-review-atlas="${H(entry.id)}"
  onclick="openVocabularyFromScene(this.dataset.reviewAtlas)" ${label?'':'lang="en" dir="ltr"'}>${H(label||vocabularyEntryName(entry))}</button>`;
}
function reviewPatternLink(pattern){
 return `<button type="button" class="secondary" lang="en" dir="ltr" onclick="openPatternLesson(${pattern.id})">${H(pattern.form)}</button>`;
}

function reviewVerbForms(forms){
 const fields=[
  [T('الفعل الأساسي','Base form'),forms[0]],
  [forms[0]==='be'?T('المضارع','Present'):T('المضارع مع he / she / it','Present with he / she / it'),forms[1]],
  [T('الماضي البسيط','Simple past'),forms[2]],
  [T('التصريف الثالث','Past participle'),forms[3]],
  [T('المضارع التام','Present perfect'),'have / has + '+forms[3]],
  [T('صيغة ing','-ing form'),forms[4]]
 ];
 return `<section><h4>${T('تصاريف الفعل','Verb forms')}</h4><dl class="advanced-reference-forms">${fields.map(([label,value])=>
  `<div><dt>${label}</dt><dd lang="en" dir="ltr">${H(value)}</dd></div>`).join('')}</dl></section>`;
}

window.addEventListener('storage',event=>{
 if(event.key!==null&&event.key!==EPVocabularyReview.storageKey)return;
 paintVocabularyReviewButton();
 if(vocabularyReview)syncVocabularyReview();
});
const stopSpeechBeforeVocabularyReview=stopSpeech;
stopSpeech=function(options){
 const session=vocabularyReview;
 session?.audio?.stop();
 if(session)session.audio=null;
 stopSpeechBeforeVocabularyReview(options);
};
