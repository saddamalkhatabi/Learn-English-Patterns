const advancedOriginalServices={
 phrases:{title:['تراكيب العبارات','Phrase patterns'],description:['تعلّم كيف تُبنى العبارات ومتى تُستخدم.','Learn how phrases are built and when to use them.'],image:'assets/home/coach.webp'},
 comparisons:{title:['مقارنات العبارات','Phrase comparisons'],description:['ميّز بين تراكيب متقاربة في المعنى.','Tell similar expressions apart in context.'],image:'assets/home/comparisons.webp'},
 grammar:{title:['مكتبة القواعد والاختبارات','Grammar library and tests'],description:['ادرس القاعدة وحلّ اختبارات المستويات من A1 إلى C2.','Study rules and take level tests from A1 to C2.'],image:'assets/home/library.webp'},
 idioms:{title:['التعابير الاصطلاحية','Idioms'],description:['افهم التعابير في سياقها واستكشف اختلافها إقليميًا.','Understand idioms in context and explore regional variants.'],image:'assets/home/dialogues.webp'},
 review:{title:['مراجعة أخطائي','Review mistakes'],description:['ارجع إلى القواعد والأسئلة التي تحتاج إلى محاولة أخرى.','Revisit the rules and questions you need to practise again.'],image:'assets/home/references.webp'}
};
const advancedAllLists='all-lists';
const advancedReferenceCategories=EPAdvancedReference.categories;
const advancedReferenceService=id=>Object.hasOwn(advancedReferenceCategories,id)||id===advancedAllLists;
const advancedServiceGroups=[
 ['word-classes',['الكلمات ووظائفها','Word classes'],['nouns','pronouns','verbs','adjectives','adverbs','prepositions']],
 ['sentence-building',['بناء الجمل والعبارات','Sentences and phrases'],['structures','auxiliaries','connectors','phrases','comparisons']],
 ['usage-and-review',['الاستعمال والمراجعة','Usage and review'],['regions','idioms','grammar','review']]
];
let advancedReferenceData=null,advancedReferenceRequest=null,advancedReferenceFailed=false;

function advancedServiceTitle(id){
 if(id===advancedAllLists)return EPAdvancedReference.allTitle;
 return (advancedReferenceCategories[id]||advancedOriginalServices[id])?.title||EPAdvancedReference.pathTitle;
}
function advancedServiceTile(id,{title,description,image,photo}){
 const cover=image||`assets/scenes/conversations/${photo}.webp`;
 return `<button class="advanced-service-tile" type="button" data-advanced-service="${id}" data-no-instant-lookup onclick="selectAdvancedService('${id}')">
  <img src="${cover}" width="360" height="180" alt="" loading="lazy" decoding="async">
  <span><strong>${T(...title)}</strong><small>${T(...description)}</small></span>
 </button>`;
}
function advancedHubHTML(overview=false){
 const heading=overview?'h2':'h1';
 return `<section class="advanced-library-hero">
  <div><${heading} tabindex="-1" data-advanced-heading>${overview?T('مستويات القواعد','Grammar levels'):T(...EPAdvancedReference.pathTitle)}</${heading}>
   <p>${T('ادرس القواعد والأزمنة وتراكيب الجمل بترتيب متدرّج من A1 إلى C2. اقرأ الشرح والأمثلة، ثم اختبر فهمك وطبّق ما تعلّمته في دروس الأنماط.','Study grammar, tenses and sentence structure in order from A1 to C2. Read the rules and examples, test your understanding, then apply it in the pattern lessons.')}</p>
   <div class="buttonrow" data-no-instant-lookup>
    <button class="primary" type="button" onclick="openAdvancedLevel('A1')">${T('ابدأ من A1','Start at A1')}</button>
    <a class="secondary" href="#library">${T('تعلّم من خلال الأنماط','Learn through patterns')}</a>
   </div>
  </div>
  <img src="assets/home/vocabulary.webp" width="480" height="260" alt="" decoding="async">
 </section>
 <section class="advanced-service-section" aria-labelledby="advanced-course-title">
  <h2 id="advanced-course-title">${T('ادرس القواعد حسب المستوى','Study grammar by level')}</h2>
  <p class="advanced-course-progress" data-advanced-grammar-progress="">${advancedGrammarProgress()}</p>
  <ol class="advanced-course-levels">${EPAdvancedReference.levels.map(level=>{
   const [title,description]=EPAdvancedReference.levelTopics[level];
   return `<li><button type="button" data-course-level="${level}" data-no-instant-lookup onclick="openAdvancedLevel('${level}')">
    <bdi>${level}</bdi><strong>${T(...title)}</strong><small>${T(...description)}</small>
    <small class="advanced-course-progress" data-advanced-grammar-progress="${level}">${advancedGrammarProgress(level)}</small></button></li>`;
  }).join('')}</ol>
 </section>
 <div class="sectionhead advanced-reference-heading"><h2>${T('المراجع حسب الموضوع','References by topic')}</h2>
  <button class="secondary" type="button" data-no-instant-lookup onclick="selectAdvancedService('${advancedAllLists}')">${T('ابحث في جميع القوائم','Search all lists')}</button>
 </div>
 ${advancedServiceGroups.map(([key,title,ids])=>`<section class="advanced-service-section" aria-labelledby="advanced-group-${key}">
  <h3 id="advanced-group-${key}">${T(...title)}</h3>
  <div class="advanced-service-grid">${ids.map(id=>advancedServiceTile(id,advancedReferenceCategories[id]||advancedOriginalServices[id])).join('')}</div>
 </section>`).join('')}`;
}
function advancedServiceHeader(section){
 const meta=advancedReferenceCategories[section]||advancedOriginalServices[section];
 const option=id=>`<option value="${id}" ${id===section?'selected':''}>${T(...advancedServiceTitle(id))}</option>`;
 return `<div class="advanced-service-navigation" data-no-instant-lookup>
  <button class="secondary" type="button" onclick="selectAdvancedService('hub')">${T('العودة إلى خريطة المسار','Back to the course map')}</button>
  <label>${T('انتقل إلى قسم','Go to a section')}
   <select id="advanced-service-picker" data-native-select onchange="selectAdvancedService(this.value)">
    ${option(advancedAllLists)}
    ${advancedServiceGroups.map(([,title,ids])=>`<optgroup label="${H(T(...title))}">${ids.map(option).join('')}</optgroup>`).join('')}
   </select>
  </label>
 </div>
 <div class="advanced-service-heading">
  <h1 tabindex="-1" data-advanced-heading>${T(...advancedServiceTitle(section))}</h1>
  <p>${meta?T(...meta.description):T('ابحث بكلمة أو مستوى أو نوع الشاهد عبر كل القوائم.','Search every list by word, level or evidence source.')}</p>
 </div>`;
}
function selectAdvancedService(id){
 if(id===advancedSection()||id!=='hub'&&!advancedReferenceService(id)&&!Object.hasOwn(advancedOriginalServices,id))return;
 stopSpeech();
 if(id==='phrases'||id==='comparisons'){
  advancedTab='phrases';advancedPhraseView=id;
 }else advancedTab=id;
 advancedPage=0;
 render();
 ($('#course-books-host')||$('[data-advanced-heading]'))?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function openAdvancedLevel(level){
 if(!EPAdvancedReference.levels.includes(level))return;
 EPFilters.save('advanced-grammar',{level});
 if(advancedSection()!=='grammar'){
  selectAdvancedService('grammar');
  return;
 }
 for(const id of ['query','group','level'])$('#advanced-'+id).value=id==='level'?level:'';
 resetAdvancedResults();
 $('[data-advanced-heading]')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function loadAdvancedReference(){
 if(advancedReferenceData)return Promise.resolve(advancedReferenceData);
 if(advancedReferenceRequest)return advancedReferenceRequest;
 advancedReferenceFailed=false;
 advancedReferenceRequest=epFetchJSON('advanced-reference.json').then(data=>{
  if(data?.schema!==1||!Object.keys(advancedReferenceCategories).every(id=>Array.isArray(data.entries?.[id])))throw Error('Unsupported reference data');
  advancedReferenceData=data.entries;
 }).catch(()=>{advancedReferenceFailed=true}).then(()=>{
  advancedReferenceRequest=null;
  if(page==='advanced'&&advancedReferenceService(advancedSection()))paintAdvancedReference();
  return advancedReferenceData;
 });
 return advancedReferenceRequest;
}
function retryAdvancedReference(){
 loadAdvancedReference();
 paintAdvancedReference();
}
const advancedRelationLabels={
 lesson:['له شاهد في دروس الأنماط','Has a pattern lesson example'],
 'no-lesson':['دون شاهد في دروس الأنماط','No pattern lesson example'],
 archive:['له شاهد في الألف جملة','Has a 1,000-sentence archive example'],
 fresh:['دون شاهد مرتبط','No linked example']
};
function advancedReferenceControls(section){
 const groups=advancedReferenceCategories[section]?.groups;
 const grouping=groups?
  advancedSelect('group',T('التصنيف','Category'),Object.entries(groups).map(([id,label])=>[id,T(...label)])):
  advancedSelect('group',T('القائمة','List'),Object.entries(advancedReferenceCategories).map(([id,meta])=>[id,T(...meta.title)]));
 return `<div class="toolbar advanced-filters advanced-reference-filters">
  <label>${T('البحث','Search')}<input id="advanced-query" type="search" oninput="resetAdvancedResults()"
   placeholder="${T('ابحث بالعربية أو الإنجليزية…','Search in Arabic or English…')}"></label>
  ${grouping}
  ${advancedSelect('level',T('مستوى الاستخدام','Usage level'),EPAdvancedReference.levels.map(level=>[level,level]))}
  ${advancedSelect('relation',T('الارتباط بالدروس السابقة','Previous lesson links'),Object.entries(advancedRelationLabels).map(([id,label])=>[id,T(...label)]))}
  ${advancedReadFilter()}
 </div>
 <div class="advanced-reference-levels" aria-label="${T('اختيار سريع للمستوى','Quick level selection')}">
  ${['',...EPAdvancedReference.levels].map(level=>`<button class="secondary" type="button" aria-pressed="false" data-reference-level="${level}" onclick="selectAdvancedReferenceLevel('${level}')">${level||T('كل المستويات','All levels')}</button>`).join('')}
 </div>
 <p class="advanced-reference-note">${T('الارتباط يعني وجود شاهد مطابق مرتبط هنا. قد يظهر شاهد من الأرشيف عند تصفية الاستخدامات التي لا شاهد لها في الدروس.',
  'Links indicate matching examples shown here. Archive examples can still appear when you filter out items with pattern lesson examples.')}</p>
 ${section==='regions'?advancedRegionalSources():''}
 ${advancedResultsHTML()}`;
}
function selectAdvancedReferenceLevel(level){
 const select=$('#advanced-level');
 if(!select)return;
 select.value=level;
 resetAdvancedResults();
}
function paintAdvancedReference(){
 const host=$('#advanced-reference-host');
 if(!host)return;
 if(advancedReferenceData){
  if(!$('#advanced-results'))host.innerHTML=advancedReferenceControls(advancedSection());
  paintAdvancedResults();
  return;
 }
 if(advancedReferenceFailed){
  host.innerHTML=`<div class="panel" role="status"><p>${T('تعذّر تحميل القوائم.','The reference lists could not be loaded.')}</p>
   <button class="secondary" type="button" onclick="retryAdvancedReference()">${T('حاول مرة أخرى','Try again')}</button></div>`;
  return;
 }
 host.innerHTML=`<p role="status">${T('جارٍ تحميل القوائم…','Loading the reference lists…')}</p>`;
 loadAdvancedReference();
}
function advancedReferenceRows(section){
 const level=$('#advanced-level').value,group=$('#advanced-group').value,relation=$('#advanced-relation').value;
 const query=normalizeSearchTerm($('#advanced-query').value).split(' ').filter(Boolean);
 const rows=section===advancedAllLists?Object.values(advancedReferenceData).flat():advancedReferenceData[section];
 $('#advanced-reference-host').querySelectorAll('[data-reference-level]').forEach(button=>{
  button.setAttribute('aria-pressed',String(button.dataset.referenceLevel===level));
 });
 return rows.filter(row=>{
  if(level&&row.level!==level||group&&(section===advancedAllLists?row.category:row.group)!==group)return false;
  if(!EPAdvancedReference.matchesEvidence(row,relation))return false;
  if(!query.length)return true;
  const meta=advancedReferenceCategories[row.category];
  const search=normalizeSearchTerm([row.en,row.ar,row.ruleAr,row.ruleEn,...row.translations,...row.examples,
   ...(row.forms||[]),...meta.title,...meta.groups[row.group],...row.evidence.flatMap(item=>[item.en,item.ar,item.pattern])].join(' '));
  return query.every(token=>search.includes(token));
 });
}
const advancedVerbForms=[['الأساسي','Base'],['المضارع مع he / she / it','Present with he / she / it'],
 ['الماضي البسيط','Simple past'],['التصريف الثالث','Past participle'],['صيغة ing','-ing form']];
const advancedPronounForms=[['فاعل','Subject'],['مفعول','Object'],['ملكية قبل الاسم','Possessive determiner'],
 ['ضمير ملكية مستقل','Possessive pronoun'],['ضمير انعكاسي','Reflexive pronoun']];
function advancedReferenceForms(row){
 if(!row.forms)return '';
 const labels=row.category==='verbs'?advancedVerbForms:advancedPronounForms;
 return `<dl class="advanced-reference-forms">${row.forms.map((value,index)=>`<div><dt>${index===1&&row.en==='be'?T('المضارع','Present'):T(...labels[index])}</dt>
  <dd lang="en" dir="ltr">${H(value)}</dd></div>`).join('')}</dl>`;
}
function advancedReferenceModel(text,translation){
 return `<div class="advanced-model">
  <p lang="en" dir="ltr">${H(text)}</p>${translation?EP.ar(translation):''}
  <button class="textlink" type="button" data-advanced-speak="${H(text)}">${T('استمع','Listen')}</button>
 </div>`;
}
function advancedRegionalSources(){
 return `<details class="advanced-region-sources panel">
  <summary>${T('ملاحظات ومراجع عن الاختلافات','Notes and sources on regional differences')}</summary>
  <p>${T('الأمثلة تعرض اختيارات شائعة. يختلف النطق والاستعمال داخل كلّ بلد أيضًا.',
   'The examples show common choices. Pronunciation and usage also vary within each country.')}</p>
  <ul>
   <li><a href="https://dictionary.cambridge.org/grammar/british-grammar/british-and-american-" target="_blank" rel="noopener noreferrer">Cambridge English Grammar Today</a></li>
   <li><a href="https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/british-english-american-english" target="_blank" rel="noopener noreferrer">British Council LearnEnglish</a></li>
  </ul>
 </details>`;
}
function advancedRegionalModels(row){
 const pronunciation=row.group==='pronunciation';
 const dictionary=`https://dictionary.cambridge.org/dictionary/english/${row.id}`;
 return `<div class="advanced-region-models">${row.examples.map((text,i)=>`<div>
  <p class="advanced-region-label">${i?T('البريطانية','British English'):T('الأمريكية','American English')}</p>
  ${pronunciation?`<p lang="en" dir="ltr" class="advanced-model">${H(text)}</p>`:advancedReferenceModel(text)}
 </div>`).join('')}</div>${EP.ar(row.translations[0])}
 ${pronunciation?`<a href="${H(dictionary)}" class="textlink" target="_blank" rel="noopener noreferrer">${T('استمع إلى النطقين في قاموس Cambridge','Hear both pronunciations in the Cambridge Dictionary')}</a>`:''}`;
}
function advancedReferenceEvidence(item){
 const isLesson=item.kind==='lesson';
 const isDialogue=item.kind==='dialogue';
 const target=JSON.stringify(item.id);
 const action=isLesson?`openPatternLesson(${item.patternId},this,0,${target})`:isDialogue?
  `openLinkedLearning('dialogue',${target},{turn:${item.turn}})`:`openLinkedLearning('reference',${target})`;
 return `<article class="advanced-evidence">
  <small>${isLesson?T('من درس نمط','From a pattern lesson'):isDialogue?T('من محادثات الموقع','From a site conversation'):
   T('من الألف جملة','From the 1,000-sentence archive')}</small>
  ${isLesson?`<strong class="advanced-evidence-pattern" lang="en" dir="ltr">${H(item.pattern)}</strong>`:''}
  ${advancedReferenceModel(item.en,item.ar)}
  <button class="secondary" type="button" onclick="${H(action)}">${isLesson?T('افتح الدرس على هذه الجملة','Open lesson at this example'):
   isDialogue?T('افتح المحادثة عند هذه الجملة','Open this turn in the conversation'):T('افتح شرح الجملة في الأرشيف','Open the archive explanation')}</button>
 </article>`;
}
function advancedReferenceCard(section,row){
 const category=advancedReferenceCategories[row.category];
 const lesson=row.evidence.some(item=>item.kind==='lesson');
 const priorTitle=lesson?T('شاهد مرتبط بدرس','Pattern lesson example'):
  row.evidence.length?T('شاهد من الأرشيف','Archive example'):T('أمثلة جديدة','New examples');
 const newExamples=row.category==='regions'?[]:row.examples.flatMap((example,i)=>row.evidence.some(item=>item.en===example)?
  []:[advancedReferenceModel(example,row.translations[i])]);
 const key=row.category+'/'+row.id;
 return `<details class="advanced-card advanced-reference-card panel" data-reference-id="${H(key)}" data-advanced-open-key="${H(key)}"><summary data-no-instant-lookup>
  <span class="advanced-card-title"><b lang="en" dir="ltr">${H(row.en)}</b><small>${H(row.ar)}</small><span class="advanced-card-origin">${priorTitle}</span>${advancedReadBadge(key)}</span>
  <bdi class="chip">${row.level}</bdi>
 </summary><div class="advanced-card-body">
  <small>${section===advancedAllLists?`${T(...category.title)} · ` :''}${T(...category.groups[row.group])}</small>
  ${advancedReferenceForms(row)}
  ${EP.pair(row.ruleAr,row.ruleEn)}
  ${row.category==='regions'?advancedRegionalModels(row):''}
  ${row.evidence.length?`<h3>${T('شواهد من الموقع','Examples from the site')}</h3>${row.evidence.map(advancedReferenceEvidence).join('')}`:''}
  ${newExamples.length?`<h3>${newExamples.length===1?
   T('مثال توضيحي جديد','New example'):T('أمثلة توضيحية جديدة','New examples')}</h3>${newExamples.join('')}`:''}
  ${row.practiceId?`<div class="buttonrow"><button class="secondary" type="button" onclick="openAdvancedItem('grammar','${row.practiceId}')">
   ${T('افتح القاعدة وجرّب سؤالها','Open the rule and try a question')}</button></div>`:''}
 </div></details>`;
}
