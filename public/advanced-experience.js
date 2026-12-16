let advancedTab='hub',advancedPhraseView='phrases',advancedPage=0,advancedExam=null,advancedExamOpening=false;
const advancedProgress={correct:{},missed:{}};
try{
 const saved=JSON.parse(localStorage.getItem('patterns-advanced-progress')||'{}');
 for(const key of ['correct','missed'])if(saved[key]&&typeof saved[key]==='object')advancedProgress[key]=saved[key];
}catch{}
function saveAdvancedProgress(){
 try{localStorage.setItem('patterns-advanced-progress',JSON.stringify(advancedProgress))}catch{}
}
const advancedReadKey='patterns-advanced-opened-v1';
function readAdvancedOpened(){
 try{
  const value=JSON.parse(localStorage.getItem(advancedReadKey)||'[]');
  if(Array.isArray(value))return new Set(value.filter(key=>typeof key==='string'));
 }catch{}
 return new Set();
}
let advancedOpened=readAdvancedOpened(),advancedVisibleKeys=[];
function advancedReadBadge(key){
 const opened=advancedOpened.has(key);
 return `<span class="advanced-read-state" data-advanced-read-state="${opened?'opened':'new'}">${advancedReadLabel(opened)}</span>`;
}
function advancedReadLabel(opened){
 return opened?T('سبق فتحها','Opened'):T('لم تُفتح','Unopened');
}
function advancedGrammarProgress(level){
 const rows=level?EPAdvanced.exam(level):EPAdvanced.grammar;
 return advancedReadCount(rows.map(row=>'grammar/'+row.id));
}
function advancedReadCount(keys){
 const count=keys.filter(key=>advancedOpened.has(key)).length;
 return T(`سبق فتح ${count} من ${keys.length}`,`${count} of ${keys.length} opened`);
}
function paintAdvancedReadProgress(){
 const count=$('#advanced-opened-count');
 if(count)count.textContent=advancedReadCount(advancedVisibleKeys);
 document.querySelectorAll('[data-advanced-grammar-progress]').forEach(element=>{
  element.textContent=advancedGrammarProgress(element.dataset.advancedGrammarProgress);
 });
 document.querySelectorAll('details[data-advanced-open-key]').forEach(card=>{
  const badge=card.querySelector('[data-advanced-read-state]');
  const opened=advancedOpened.has(card.dataset.advancedOpenKey);
  badge.dataset.advancedReadState=opened?'opened':'new';
  badge.textContent=advancedReadLabel(opened);
 });
}
function markAdvancedOpened(key){
 if(advancedOpened.has(key))return;
 for(const saved of readAdvancedOpened())advancedOpened.add(saved);
 advancedOpened.add(key);
 try{localStorage.setItem(advancedReadKey,JSON.stringify([...advancedOpened]))}catch{}
 paintAdvancedReadProgress();
}
const advancedRegionLabels={both:['مشترك','Shared'],us:['شائع في الأمريكية','Common in US English'],uk:['شائع في البريطانية','Common in UK English'],variants:['صيغتان أمريكية وبريطانية','US and UK forms']};
const advancedSection=()=>advancedTab==='phrases'?advancedPhraseView:advancedTab;
function advancedTitle(section,row){
 if(['grammar','comparisons'].includes(section))return T(row.ar,row.en);
 return englishDisplay(advancedEnglish(row).title,row);
}
function advancedEnglish(row){
 if(EP.prefs.englishUsage==='uk'&&row.uk)return {title:row.uk,example:row.ukExample};
 return {title:row.en,example:row.example};
}
function advancedRegion(row){return row.uk?'variants':row.region||'both'}
function advancedFilterText(row){
 return normalizeSearchTerm([row.en,row.ar,row.uk,row.ruleEn,row.ruleAr,row.example,row.ukExample,row.translation,
  ...(EPAdvanced.groups[advancedSection()]?.[row.group]||[])].join(' '));
}
function advancedSelect(id,label,items){
 return `<label data-no-instant-lookup>${label}<select id="advanced-${id}" data-native-select onchange="resetAdvancedResults()">
  <option value="">${T('الكل','All')}</option>
  ${items.map(([value,name])=>`<option value="${H(value)}">${H(name)}</option>`).join('')}</select></label>`;
}
function advancedMissedRules(){
 const ids=new Set(Object.keys(advancedProgress.missed).map(id=>id.split('/')[0]));
 return EPAdvanced.grammar.filter(row=>ids.has(row.id));
}
function advancedExamLaunch(){
 const missed=Object.keys(advancedProgress.missed);
 return `<section class="advanced-assessment panel" id="advanced-assessment" tabindex="-1"><div><h2>${T('اختبر فهمك','Test your understanding')}</h2>
  <p>${T('لكل قاعدة سؤالان يشملان اختيار الصيغة أو تصحيح الخطأ أو إعادة الصياغة. يعرض كل جواب تفسيره، وتُحفظ الأسئلة التي أخطأت فيها لإعادتها.','Each rule has two questions covering form choice, error correction or rewriting. Each answer has feedback, and missed questions are saved for another attempt.')}</p></div>
  <div class="advanced-exam-levels">${EPAdvanced.levels.map(level=>{
   const lessons=EPAdvanced.exam(level);
   const correct=lessons.reduce((total,row)=>total+Number(Boolean(advancedProgress.correct[row.id]))+
    Number(Boolean(advancedProgress.correct[`${row.id}/practice`])),0);
   return `<button class="secondary" onclick="openAdvancedExam('${level}')"><b>${level}</b> <small>${correct} / ${lessons.length*2} ${T('إجابات صحيحة','correct')}</small></button>`;
  }).join('')}</div>
  <div class="buttonrow"><button class="primary" onclick="openAdvancedExam('diagnostic')">${T('اختبار تشخيصي قصير','Short diagnostic test')} · ${EPAdvanced.practice('diagnostic').length}</button>
  <button class="secondary" onclick="openAdvancedExam('all')">${T('الاختبار الشامل','Comprehensive test')} · ${EPAdvanced.grammar.length*2}</button>
  <button class="secondary" onclick="openAdvancedExam('review')" ${missed.length?'':'disabled'}>${T('أعد حلّ أخطائك','Retry missed questions')} · ${missed.length}</button>
  <button class="secondary" type="button" data-no-instant-lookup onclick="openGrammarApplications(this)">${T('تطبيقات العمل والكتابة والتحدّث','Work, writing and speaking practice')}</button></div></section>`;
}
function advancedReviewPage(){
 const rows=advancedMissedRules();
 return `${advancedExamLaunch()}<section class="panel"><h2>${T('مراجعة أخطائي','Review mistakes')}</h2>
  ${rows.length?`<ul class="advanced-review-list">${rows.map(row=>`<li><button class="textlink" onclick="openAdvancedItem('grammar','${row.id}')">
   ${row.level} · ${H(T(row.ar,row.en))} ↗</button></li>`).join('')}</ul>`:
   `<p>${T('ستظهر هنا القواعد التي تحتاج إلى مراجعتها بعد حلّ الاختبارات.','Topics you miss on a test will appear here for review.')}</p>`}</section>`;
}
function advancedPageHTML(){
 const section=advancedSection();
 if(section==='hub')return coursePathHero()+advancedHubHTML();
 const header=courseBookNav(false)+advancedServiceHeader(section);
 if(advancedReferenceService(section))return header+'<div id="advanced-reference-host"></div>';
 return `${header}<div id="advanced-panel">
   ${advancedTab==='review'?advancedReviewPage():`
    ${advancedTab==='phrases'?`<div class="buttonrow advanced-subtabs" aria-label="${T('عرض التراكيب','Phrase views')}">
     <button class="secondary" data-phrase-view="phrases" aria-pressed="${section==='phrases'}" onclick="setAdvancedPhraseView('phrases')">${T('التراكيب','Phrase patterns')}</button>
     <button class="secondary" data-phrase-view="comparisons" aria-pressed="${section==='comparisons'}" onclick="setAdvancedPhraseView('comparisons')">${T('مقارنات العبارات','Phrase comparisons')}</button></div>`:''}
    <div class="toolbar advanced-filters"><label>${T('البحث','Search')}<input id="advanced-query" type="search" oninput="resetAdvancedResults()"
     placeholder="${T('كلمة، تركيب أو معنى…','Word, structure or meaning…')}"></label>
     ${EPAdvanced.groups[section]?advancedSelect('group',T('التصنيف','Category'),Object.entries(EPAdvanced.groups[section]).map(([id,labels])=>[id,T(...labels)])):''}
     ${['grammar','phrases'].includes(section)?advancedSelect('level',T('المستوى','Level'),EPAdvanced.levels.map(level=>[level,level])):''}
     ${section==='idioms'?advancedSelect('region',T('الاستعمال الإقليمي','Regional usage'),Object.entries(advancedRegionLabels).map(([id,labels])=>[id,T(...labels)])):''}
     ${advancedReadFilter()}
    </div>${section==='grammar'?`<button class="secondary grammar-test-shortcut" type="button" data-no-instant-lookup
      onclick="document.getElementById('advanced-assessment').focus()">${T('انتقل إلى الاختبارات','Go to tests')}</button>`:''}${advancedResultsHTML()}
    ${section==='grammar'?'<div id="advanced-grammar-next" hidden></div>'+advancedExamLaunch():''}`}
  </div>`;
}
function paintAdvancedGrammarNext(level){
 const host=$('#advanced-grammar-next');
 if(!host)return;
 const position=EPAdvancedReference.levels.indexOf(level);
 const next=position<0?null:EPAdvancedReference.levels[position+1];
 host.hidden=position<0;
 host.innerHTML=position<0?'':`<section class="panel advanced-grammar-next">
  <h2>${T(`بعد دراسة قواعد ${level}`,`After studying ${level} grammar`)}</h2>
  <div class="buttonrow" data-no-instant-lookup>
   <button class="primary" type="button" onclick="openAdvancedExam('${level}')">${T(`اختبر نفسك في ${level}`,`Take the ${level} test`)}</button>
   ${next?`<button class="secondary" type="button" data-course-next="${next}" onclick="openAdvancedLevel('${next}')">${T(`تابع إلى ${next}`,`Continue to ${next}`)}</button>`:
    `<button class="secondary" type="button" onclick="selectAdvancedService('review')">${T('راجع أخطاءك','Review your mistakes')}</button>`}
  </div>
 </section>`;
}
function advancedReadFilter(){
 return advancedSelect('opened',T('الاطلاع','Reading status'),[['unopened',T('لم تُفتح بعد','Unopened')]]);
}
function advancedResultsHTML(){
 return `<div class="advanced-result-counts"><p id="advanced-count" role="status" tabindex="-1"></p>
  <p id="advanced-opened-count" role="status"></p></div><div id="advanced-results" class="advanced-grid"></div>
  <div id="advanced-pages" class="pagination" hidden><button class="secondary" onclick="stepAdvancedPage(-1)">${T('السابق','Previous')}</button>
   <span></span><button class="secondary" onclick="stepAdvancedPage(1)">${T('التالي','Next')}</button></div>`;
}
function setAdvancedPhraseView(view){
 advancedPhraseView=view;advancedPage=0;render();
 $(`[data-phrase-view="${view}"]`)?.focus();
}
function resetAdvancedResults(){advancedPage=0;paintAdvancedResults()}
function stepAdvancedPage(delta){
 advancedPage+=delta;paintAdvancedResults();
 const count=$('#advanced-count');
 count?.focus({preventScroll:true});
 count?.scrollIntoView({block:'start'});
}
function advancedRows(search){
 const section=advancedSection();
 const group=$('#advanced-group')?.value,level=$('#advanced-level')?.value,region=$('#advanced-region')?.value;
 const query=normalizeSearchTerm(search??$('#advanced-query')?.value).split(' ').filter(Boolean);
 return (EPAdvanced[section]||[]).filter(row=>{
  if(group&&row.group!==group||level&&row.level!==level||region&&advancedRegion(row)!==region)return false;
  if(!query.length)return true;
  const text=advancedFilterText(row);
  return query.every(word=>text.includes(word));
 });
}
function paintAdvancedResults(){
 const host=$('#advanced-results');
 if(!host)return;
 const section=advancedSection(),reference=advancedReferenceService(section);
 const fields=reference?['query','group','level','relation','opened']:['query','group','level','region','opened'];
 EPFilters.controls('advanced-'+section,$('.advanced-filters'),Object.fromEntries(fields.map(id=>[id,$('#advanced-'+id)])),resetAdvancedResults);
 const matches=reference?advancedReferenceRows(section):advancedRows();
 const openKey=row=>(reference?row.category:section)+'/'+row.id;
 advancedVisibleKeys=matches.map(openKey);
 const rows=$('#advanced-opened')?.value==='unopened'?matches.filter(row=>!advancedOpened.has(openKey(row))):matches;
 const level=$('#advanced-level')?.value;
 const size=section==='grammar'&&level?EPAdvanced.exam(level).length||18:18;
 const max=Math.max(1,Math.ceil(rows.length/size));
 advancedPage=Math.min(Math.max(advancedPage,0),max-1);
 $('#advanced-count').textContent=T(`${rows.length} نتيجة`,`${rows.length} results`);
 $('#advanced-opened-count').textContent=advancedReadCount(advancedVisibleKeys);
 mapResults(host,rows);host.epMapPage=()=>rows.slice(advancedPage*size,(advancedPage+1)*size);host.innerHTML=rows.length?rows.slice(advancedPage*size,(advancedPage+1)*size).map(row=>
  reference?advancedReferenceCard(section,row):advancedCard(section,row)).join(''):
  `<p class="empty">${T('لا توجد نتائج لهذا البحث.','No results for this search.')}</p>`;
 const paging=$('#advanced-pages');
 paging.hidden=max===1;
 paging.children[0].disabled=advancedPage===0;
 paging.children[1].textContent=`${advancedPage+1} / ${max}`;
 paging.children[2].disabled=advancedPage===max-1;
 if(section==='grammar')paintAdvancedGrammarNext(level);
 EP.apply();
}
function advancedCard(section,row){
 const name=section==='idioms'?T(...advancedRegionLabels[advancedRegion(row)]):
  row.level||T('مقارنة','Comparison');
 const title=advancedTitle(section,row),english=title===englishDisplay(advancedEnglish(row).title,row);
 const key=section+'/'+row.id;
 return `<details class="advanced-card panel" data-advanced-id="${row.id}" data-advanced-open-key="${H(key)}"><summary data-no-instant-lookup>
  <span class="advanced-card-title"><b ${english?'lang="en" dir="ltr"':''}>${H(title)}</b>
  <small>${H(english?row.ar:row.en)}</small>${advancedReadBadge(key)}</span><span class="chip">${H(name)}</span>
 </summary><div class="advanced-card-body">${advancedDetails(section,row)}</div></details>`;
}
function advancedExample(row,region=EP.prefs.englishUsage){
 const text=region==='uk'&&row.ukExample?row.ukExample:row.example;
 const display=row.ukExample?text:englishDisplay(text,row);
 return `<div class="advanced-model"><p lang="en" dir="ltr">${row.ukExample?H(display):englishTextMarkup(text,row)}</p>
  ${EP.ar(row.translation)}<button class="textlink" type="button" data-advanced-speak="${H(display)}">▷ ${T('استمع','Listen')}</button></div>`;
}
function advancedDetails(section,row){
 const share=`<button class="secondary" type="button" data-share="advanced-item" data-share-section="${section}" data-share-id="${row.id}">
  ${T('مشاركة','Share')}</button>`;
 if(section==='comparisons')return `${EP.pair(row.ruleAr,row.ruleEn)}<div class="advanced-comparison-examples">
  ${row.examples.map(id=>{
   const example=EPAdvanced.get('phrases',id);
   return `<article><h3 lang="en" dir="ltr">${H(englishDisplay(advancedEnglish(example).title,example))}</h3>
    ${advancedExample(example)}<button class="textlink" onclick="openAdvancedItem('phrases','${id}')">${T('شرح التركيب','Open phrase pattern')} ↗</button></article>`;
  }).join('')}</div>${share}`;
 const labels=EPAdvanced.groups[section]?.[row.group];
 const usage=section==='idioms'?`<p class="advanced-usage"><span class="chip">${T(...advancedRegionLabels[advancedRegion(row)])}</span>
  <span class="chip">${row.register==='informal'?T('غير رسمي','Informal'):T('محايد','Neutral')}</span></p>`:'';
 return `${labels?`<small>${T(...labels)}</small>`:''}${usage}
  ${EP.pair(section==='idioms'?row.ar:row.ruleAr,row.ruleEn)}
  ${section==='grammar'?grammarStudyMarkup(row):advancedExample(row)}
  ${row.uk?`<details class="advanced-regional"><summary>${T('قارن الأمريكي والبريطاني','Compare American and British forms')}</summary>
   <div class="advanced-comparison-examples">${[['us',row.en,'US'],['uk',row.uk,'UK']].map(([region,title,label])=>
   `<section><bdi class="chip">${label}</bdi><h3 lang="en" dir="ltr">${H(title)}</h3>${advancedExample(row,region)}</section>`).join('')}</div></details>`:''}
  <div class="buttonrow">${section==='grammar'?`<button class="primary" onclick="openAdvancedExam('single','${row.id}')">${T('تدرّب على القاعدة','Practise this rule')}</button>`:''}${share}</div>`;
}
function openAdvancedItem(section,id){
 const row=EPAdvanced.get(section,id);
 if(!row)return;
 stopSpeech();
 const trigger=document.activeElement,dialog=document.createElement('dialog');
 dialog.className='advanced-dialog';
 const title=section==='grammar'||section==='comparisons'?T(row.ar,row.en):englishDisplay(advancedEnglish(row).title,row);
 dialog.setAttribute('aria-label',title);
 dialog.innerHTML=`<div class="advanced-dialog-head"><h2>${H(title)}</h2>
  <form method="dialog"><button class="secondary" aria-label="${T('إغلاق','Close')}" autofocus>×</button></form>
  </div>${advancedDetails(section,row)}`;
 document.body.append(dialog);
 dialog.showModal();
 markAdvancedOpened(section+'/'+id);
 if(section==='grammar')prepareGrammarExamples(dialog);
 dialog.addEventListener('close',()=>{stopSpeech();dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
}
async function openAdvancedExam(mode,id){
 if(advancedExam||advancedExamOpening)return;
 const trigger=document.activeElement,startPage=page;
 advancedExamOpening=true;
 const units=await loadGrammarStudy();
 advancedExamOpening=false;
 if(page!==startPage||!trigger?.isConnected)return;
 const rows=EPAdvanced.practice(mode,units,{id,missed:Object.keys(advancedProgress.missed)});
 if(!rows.length){
  if(!units)toast(T('تعذّر تحميل بنك الأسئلة. حاول مرة أخرى.','Could not load the question bank. Try again.'));
  return;
 }
 stopSpeech();
 const dialog=document.createElement('dialog');
 dialog.className='advanced-dialog advanced-exam';
 dialog.setAttribute('aria-labelledby','advanced-exam-title');
 advancedExam={dialog,mode,rows,originalRows:rows,index:0,answers:[],offsets:rows.map(()=>Math.floor(Math.random()*3))};
 document.body.append(dialog);
 paintAdvancedExam();
 dialog.showModal();
 dialog.addEventListener('close',()=>{
  advancedExam=null;dialog.remove();
  if(page==='advanced'&&advancedTab==='review')render();
  else if(page==='advanced'&&advancedTab==='grammar'){
   const tests=$('.advanced-assessment');
   if(tests&&!tests.closest('dialog'))tests.outerHTML=advancedExamLaunch();
  }
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
 },{once:true});
}
function paintAdvancedExam(){
 const {dialog,mode,rows,index,answers,offsets}=advancedExam;
 const row=rows[index],finished=!row,selected=answers[index];
 const name=mode==='all'?T('الاختبار الشامل للقواعد','Comprehensive grammar test'):
  mode==='diagnostic'?T('اختبار تشخيصي للقواعد','Grammar diagnostic'):
  mode==='review'?T('إعادة حلّ الأخطاء','Retry missed questions'):mode==='single'?T('تدريب القاعدة','Grammar practice'):
  T(`اختبار ${mode}`,`${mode} test`);
 let content;
 if(finished){
  const correct=answers.filter((answer,i)=>answer===rows[i].answer).length;
  const groups=EPAdvanced.levels.map(level=>{
   let good=0,total=0;
   rows.forEach((item,i)=>{if(item.level===level){total++;good+=Number(answers[i]===item.answer)}});
   return total?`<li><b>${level}</b><span>${good} / ${total}</span></li>`:'';
  }).join('');
  content=`<p class="advanced-score" role="status">${correct} / ${rows.length} · ${T('إجابات صحيحة','correct answers')}</p>
   <ul class="advanced-score-levels">${groups}</ul><div class="buttonrow">
    <button class="secondary" onclick="repeatAdvancedExam(false)">${T('أعد الاختبار','Retake test')}</button>
    <button class="primary" onclick="repeatAdvancedExam(true)" ${correct===rows.length?'disabled':''}>${T('أعد الأسئلة التي أخطأت فيها','Retry missed questions')}</button></div>`;
 }else{
  const choices=[row.answer,...row.distractors],start=offsets[index];
  const ordered=[...choices.slice(start),...choices.slice(0,start)];
  const displayed=englishChoiceOptions(ordered,row);
  const question=englishDisplay(row.question,row);
  const example=question.includes('___')?question.replace('___',englishDisplay(row.answer,row)):englishDisplay(row.answer,row);
  content=`<div class="advanced-exam-progress"><progress aria-label="${T('تقدم الاختبار','Test progress')}" max="${rows.length}" value="${answers.length}"></progress>
   <bdi>${index+1} / ${rows.length} · ${row.level}</bdi></div>
   <h3 lang="en" dir="ltr" id="advanced-question" tabindex="-1">${H(question)}</h3>
   <div class="advanced-options" aria-labelledby="advanced-question">${displayed.map((choice,i)=>{
    const answer=ordered[i],state=selected===undefined?'':answer===row.answer?'correct':answer===selected?'wrong':'';
    return `<button type="button" class="secondary" data-answer="${H(answer)}" data-result="${state}" ${selected===undefined?'':'disabled'} lang="en" dir="ltr">${H(choice)}</button>`;
   }).join('')}</div>
   ${selected===undefined?'':`<section class="advanced-feedback" role="status"><b>${selected===row.answer?T('إجابة صحيحة','Correct'):T('راجع هذا الفرق','Review this distinction')}</b>
    <p lang="en" dir="ltr">${H(example)}</p>${EP.pair(row.ruleAr,row.ruleEn)}
    <button class="secondary" type="button" onclick="openAdvancedItem('grammar','${row.ruleId||row.id}')">${T('افتح شرح القاعدة','Open the rule explanation')}</button></section>
   <button class="primary" id="advanced-next" onclick="advancedExam.index++;paintAdvancedExam();($('#advanced-question')||$('#advanced-exam-title'))?.focus()">
    ${index+1===rows.length?T('النتيجة','Results'):T('السؤال التالي','Next question')}</button>`}`;
 }
 dialog.innerHTML=`<div class="advanced-dialog-head"><h2 id="advanced-exam-title" tabindex="-1">${name}</h2>
  <form method="dialog"><button class="secondary" aria-label="${T('إغلاق','Close')}">×</button></form></div>${content}`;
}
function answerAdvancedQuestion(answer){
 const {rows,index,answers}=advancedExam;
 if(answers[index]!==undefined)return;
 const row=rows[index];
 if(![row.answer,...row.distractors].includes(answer))return;
 answers[index]=answer;
 if(answer===row.answer){advancedProgress.correct[row.id]=true;delete advancedProgress.missed[row.id]}
 else{delete advancedProgress.correct[row.id];advancedProgress.missed[row.id]=true}
 saveAdvancedProgress();paintAdvancedExam();$('#advanced-next')?.focus();
}
function repeatAdvancedExam(missed){
 const exam=advancedExam;
 exam.rows=missed?exam.rows.filter((row,i)=>row.answer!==exam.answers[i]):exam.originalRows;
 exam.offsets=exam.rows.map(()=>Math.floor(Math.random()*3));
 exam.index=0;exam.answers=[];exam.offsets=exam.rows.map(()=>Math.floor(Math.random()*3));
 paintAdvancedExam();$('#advanced-question')?.focus();
}
document.addEventListener('click',event=>{
 const answer=event.target.closest?.('.advanced-exam button[data-answer]');
 if(answer&&advancedExam)answerAdvancedQuestion(answer.dataset.answer);
 const listen=event.target.closest?.('[data-advanced-speak]');
 if(listen)speak(listen.dataset.advancedSpeak);
});
document.addEventListener('toggle',event=>{
 const card=event.target;
 const key=card.dataset?.advancedOpenKey;
 if(!key||!card.isConnected)return;
 if(card.open)markAdvancedOpened(key);
 else if(advancedOpened.has(key)&&$('#advanced-opened')?.value==='unopened'){
  const focused=card.contains(document.activeElement);
  paintAdvancedResults();
  if(focused)$('#advanced-count')?.focus({preventScroll:true});
 }
},true);
window.addEventListener('storage',event=>{
 if(event.key!==advancedReadKey&&event.key!==null)return;
 advancedOpened=readAdvancedOpened();
 paintAdvancedReadProgress();
});
document.addEventListener('DOMContentLoaded',()=>{
 $('#nav').addEventListener('click',event=>{
  if(location.hash!=='#advanced'||advancedSection()==='hub'||!unmodifiedLinkClick(event)||!event.target.closest('a[href="#advanced"]'))return;
  selectAdvancedService('hub');
 });
 const before=render;
 render=function(){
  if(page!=='advanced'){before();return}
  releaseDialoguePlayer();releaseComparisonGuide();
  nav();
  const bookRoute=courseBooksRoute();
  const overview=advancedSection()==='hub' && ['#advanced',courseBooksRoot].includes(location.hash);
  if(overview || bookRoute?.id || bookRoute?.invalid){
   $('#app').innerHTML=(overview?coursePathHero():courseBookNav(true))+'<div id="course-books-host" class="stack" tabindex="-1"><p role="status">'+
    T('جارٍ تحميل الكتب…','Loading books…')+'</p></div>'+(overview?`<div id="course-grammar-overview">${advancedHubHTML()}</div>`:'');
   paintCourseBooks($('#course-books-host'),bookRoute || {});
   EP.decorate();
   return;
  }
  $('#app').innerHTML=advancedPageHTML();
  if(advancedReferenceService(advancedSection()))paintAdvancedReference();
  else paintAdvancedResults();
  EP.decorate();
 };
 if(pageFromHash()==='advanced'){page='advanced';render()}
},{once:true});
