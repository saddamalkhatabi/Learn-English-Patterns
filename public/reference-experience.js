let epReferenceMini=false;
try{epReferenceMini=localStorage.getItem('patterns-reference-mini')==='1'}catch{}
function toggleReferenceMini(){epReferenceMini=!epReferenceMini;try{localStorage.setItem('patterns-reference-mini',epReferenceMini?'1':'0')}catch{}paintReferencePlayer()}
const referenceGuides=new WeakMap();
function referenceGuide(sentence,text=sentence.en){
 if(!referenceGuides.has(sentence))referenceGuides.set(sentence,new Map());
 const byText=referenceGuides.get(sentence);
 if(!byText.has(text))byText.set(text,EPTeaching.describeReference(sentence,text));
 return byText.get(text);
}
function referenceWords(s,attribute=''){
 return EP.words(s,attribute,true,text=>referenceGuide(s,text).highlight);
}
function referenceAnnotations(s){
 const guide=referenceGuide(s);
 const grammar=referenceTaxonomy('grammar').find(item=>item.id===guide.construction);
 const topics=s.domains.filter(id=>id!=='everyday').slice(0,2)
  .map(id=>referenceTaxonomy('domains').find(item=>item.id===id)).filter(Boolean);
 const tags=[grammar?epFacet('grammar',grammar):'',...topics.map(topic=>epFacet('domains',topic))].filter(Boolean);
 return `
  <p class="reference-translation ar-content" lang="ar" dir="rtl">${H(s.ar)}</p>
  <ul class="reference-tags" aria-label="${T('غرض الجملة وتصنيفاتها','Sentence purpose and categories')}">
   <li class="reference-purpose-tag">${EP.prefs.arabic?`<bdi lang="ar">${H(guide.purpose_ar)}</bdi>`:''}<bdi lang="en">${H(guide.purpose_en)}</bdi></li>
   <li>${purposeTag(sentencePurpose(s))}</li><li><button class="textlink" type="button" onclick="hearSentencePurpose('${H(s.id)}')">▷ ${T('اسمع الغرض','Hear the purpose')}</button></li>
   ${tags.map(tag=>`<li>${H(tag)}</li>`).join('')}</ul>
  ${guide.keywords.length?`<div class="reference-keywords"><b>${T('الكلمات المفتاحية','Keywords')}</b>
   <ul dir="ltr" lang="en">${guide.keywords.map(word=>`<li>${H(englishDisplay(word,s))}</li>`).join('')}</ul></div>`:''}`;
}
function referenceRule(s){
 const guide=referenceGuide(s,englishDisplay(s.en,s));
 return `<details class="reference-rule" data-reference-study="${H(s.id)}" ontoggle="if(this.open)openReferenceStudy(this)">
  <summary>${guide.form?`${T('بناء الجملة','Sentence structure')} <b class="pattern-form" dir="ltr" lang="en">${H(guide.form)}</b>`:
   T('أمثلة ومفردات','Examples and vocabulary')}</summary>
  ${guide.form?EP.pair(guide.rule_ar,guide.rule_en):''}<div class="reference-study-content"></div></details>`;
}
const referenceDefaults={query:'',grammar:'',domain:'',purpose:'',level:'',sort:'source',view:'cards',size:24,section:'sentences',patternScope:'',patternLevel:'',
 sentenceStrategy:'direct',patternStrategy:'direct',directExamples:false};
let epReference={...referenceDefaults};
try{
 const saved=JSON.parse(localStorage.getItem('patterns-reference-view')||'{}');
 for(const key of Object.keys(referenceDefaults))if(Object.hasOwn(saved,key))epReference[key]=saved[key];
 if(!Object.hasOwn(saved,'directExamples')){
  for(const key of ['sentenceStrategy','patternStrategy'])if(epReference[key]==='basic')epReference[key]='direct';
 }
 epReference.directExamples=epReference.directExamples===true;
}catch{}
function saveReferenceView(){if(document.body.dataset.sharedPlan==='reference-plan')return;try{localStorage.setItem('patterns-reference-view',JSON.stringify(epReference))}catch{}}
function epReferenceSet(key,value,paint=true){epReference[key]=key==='size'?Number(value):value;referencePage=0;saveReferenceView();if(paint)renderReferenceRows()}
function epReferenceReset(){
 for(const key of ['query','grammar','domain','purpose','level','patternScope','patternLevel'])epReference[key]='';
 epReferenceSet('query','',false);
 render();
 $('#reference-search')?.focus({preventScroll:true});
}
let referenceIndicatorStudy,referenceIndicatorsLoading=false;
const referenceStrategyOptions={
 direct:{icon:'▷',title:['الجملة الأساسية أولًا','Main sentence first'],
  help:['استمع إلى الجمل المرجعية بالترتيب المعروض. يمكنك سماع أمثلة النمط المطابق بعد كل جملة مرتبطة.','Hear the reference sentences in the displayed order. You can hear examples of the matching pattern after each linked sentence.'],
  patternHelp:['استمع إلى أول جملة من كل نمط بالترتيب المعروض. يمكنك إضافة بقية أمثلة كل نمط.','Hear the first sentence of each pattern in the displayed order. You can add the rest of each pattern’s examples.']},
 basic:{icon:'▶',title:['جمل الأنماط الأساسية بالتتابع','Core pattern sentences in sequence'],
  help:['استمع إلى جمل الأنماط الأساسية وأمثلتها بالتتابع. عند تصفية الجمل المرجعية، يشغّل المسار الأنماط المرتبطة بالنتائج.',
   'Hear the core pattern sentences and their examples in sequence. When you filter reference sentences, the playlist uses the core patterns linked to those results.'],
  patternHelp:['استمع إلى الجملة الأساسية وأمثلة كل نمط ضمن فلاتر الأنماط، جملة بعد جملة.',
   'Hear the main sentence and examples for each pattern in your filters, one sentence at a time.']},
 purpose:{icon:'↳',title:['الغرض ثم الجملة','Purpose then sentence'],
  help:['اسمع موقفًا قصيرًا يساعدك على تذكّر الجملة وقولها، ثم استمع إلى المثال. يمكنك إضافة الغرض العام وصيغة النمط من المشغّل.',
   'Hear a short situation to help you recall and say the sentence, then listen to the example. You can add the general purpose and pattern structure in the player.']},
 study:{icon:'≡',title:['شرح مع أمثلة إضافية','Explanation with additional examples'],
  help:['ابدأ بالجملة، ثم استمع إلى شرح البناء وأمثلة متنوعة ومفردات في سياقها. اختر هذه الطريقة لتفهم النمط وتستخدمه في جمل جديدة.',
   'Hear the sentence, its structure explained, varied examples and vocabulary in context. Choose this to understand the pattern and use it in new sentences.']}
};
const referenceStrategyKeys=Object.keys(referenceStrategyOptions);
function referenceStrategy(patternMode){
 const key=epReference[patternMode?'patternStrategy':'sentenceStrategy'];
 return referenceStrategyKeys.includes(key)?key:'direct';
}
function referenceStrategyControls(){
 return `<section class="reference-strategies panel" aria-labelledby="reference-strategy-title">
  <h2 id="reference-strategy-title">${T('طريقة الاستماع','Listening strategy')}</h2>
  <div class="reference-strategy-options" role="group" aria-labelledby="reference-strategy-title">
   ${referenceStrategyKeys.map(key=>{
    const {icon,title}=referenceStrategyOptions[key];
    return `<button type="button" data-reference-strategy="${key}" aria-controls="reference-strategy-help"
     onclick="selectReferenceStrategy(this)">
     <span class="reference-strategy-icon" aria-hidden="true">${icon}</span><strong>${T(...title)}</strong>
     <span class="reference-strategy-check" aria-hidden="true">✓</span></button>`;
   }).join('')}
  </div>
  <p id="reference-strategy-help" role="status"></p>
  <div id="reference-direct-options" hidden>
   <label class="reference-direct-check"><input type="checkbox" aria-describedby="reference-direct-status"
    ${epReference.directExamples?'checked':''} onchange="setReferenceDirectExamples(this.checked)">
    ${T('شغّل أمثلة الأنماط الـ180 بعد الجملة الأساسية','Play examples from the 180 patterns after the main sentence')}</label>
   <p id="reference-direct-status" role="status"></p>
  </div>
  <details class="reference-purpose-help"><summary>${T('شرح طرق الاستماع بأمثلة','Explain the listening strategies with examples')}</summary>
   <ul>
    <li>${T('الجملة الأساسية أولًا تشغّل الجملة مباشرة. مع تفعيل الأمثلة، تتبعها جمل النمط المطابق.','Main sentence first plays the sentence immediately. With examples enabled, sentences from the matching pattern follow.')} <bdi lang="en">This is my house. → This is my book.</bdi></li>
    <li>${T('جمل الأنماط الأساسية بالتتابع يشغّل الأمثلة مباشرة للمراجعة.','Core pattern sentences in sequence plays the examples directly for review.')} <bdi lang="en">This is my house. This is my book.</bdi></li>
    <li>${T('الغرض ثم الجملة يقدّم الموقف في سؤال أو توجيه، ثم تسمع المثال.','Purpose then sentence gives you a question or a situation, followed by the example.')} <bdi lang="en">Whose home are you pointing out? This is my house.</bdi></li>
    <li>${T('الشرح مع الأمثلة يوضّح القاعدة ويعرض استخدامات إضافية ومفردات.','Explanation with examples teaches the rule, additional uses and vocabulary.')} <bdi lang="en">Use this for something nearby. This is my house. This is my book.</bdi></li>
   </ul>
  </details>
  <div class="buttonrow">
   <button id="reference-play-results" type="button" class="primary" onclick="startReferenceStrategy()">▷ ${T('شغّل النتائج بهذه الطريقة','Play results with this strategy')}</button>
   ${EPPractice.actions('openReferenceResultsPractice',{scope:T('نتائج الفلاتر الحالية في الألف جملة','Current filtered results in the sentence library')})}
   <button class="secondary" type="button" data-share="reference-plan">${T('شارك خطة التدريب','Share study plan')}</button>
   <button id="reference-resume-results" type="button" class="secondary" onclick="resumeReferenceStrategy()" hidden></button>
  </div>
 </section>`;
}
function referenceBasicPatterns(all,patternMode){
 if(!PILOT||!COURSE_CATALOG)return [];
 if(patternMode)return all.filter(pattern=>referenceCourseExamples(pattern).length);
 const filtered=['query','grammar','domain','purpose','level'].some(key=>epReference[key].trim());
 const matching=filtered?new Set(all.map(row=>row.id)):null;
 const catalog=new Map(COURSE_CATALOG.patterns.map(pattern=>[referencePatternId(pattern),pattern]));
 return PILOT.pattern_order.map(id=>catalog.get(id)).filter(pattern=>
  pattern&&(!matching||pattern.reference_ids.some(id=>matching.has(id)))&&referenceCourseExamples(pattern).length);
}
function refreshReferenceResume(){
 const resume=$('#reference-resume-results');
 if(!resume)return;
 const patterns=epReference.section==='patterns',key=referenceStrategy(patterns);
 const includeExamples=key==='direct'&&epReference.directExamples;
 resume.hidden=(includeExamples&&referenceDirectExamplesStatus(patterns)!=='ready')||!referenceListeningCheckpoint(key,patterns,includeExamples);
 resume.textContent=key==='direct'?T('استكمل الجمل الأساسية','Resume main sentences'):
  key==='purpose'?T('استكمل الغرض ثم الجملة','Resume purpose then sentence'):
  key==='study'?T('استكمل الشرح مع أمثلة إضافية','Resume explanation with additional examples'):
   T('استكمل جمل الأنماط الأساسية','Resume core pattern sentences');
}
function resumeReferenceStrategy(){
 const patterns=epReference.section==='patterns',strategy=referenceStrategy(patterns);
 const includeExamples=strategy==='direct'&&epReference.directExamples;
 if(includeExamples&&referenceDirectExamplesStatus(patterns)!=='ready')return;
 const checkpoint=referenceListeningCheckpoint(strategy,patterns,includeExamples);
 if(checkpoint)openReferenceGuided(checkpoint.ids,{strategy,checkpoint,includeExamples});
}
function paintReferenceStrategy(all,patternMode){
 const key=referenceStrategy(patternMode), option=referenceStrategyOptions[key];
 document.querySelectorAll('[data-reference-strategy]').forEach(button=>
  button.setAttribute('aria-pressed',String(button.dataset.referenceStrategy===key)));
 $('#reference-strategy-help').textContent=T(...(patternMode&&option.patternHelp||option.help));
 $('#reference-direct-options').hidden=key!=='direct';
 const status=key==='direct'&&epReference.directExamples?referenceDirectExamplesStatus(patternMode):'';
 $('#reference-direct-status').textContent=status==='loading'?T('جارٍ تجهيز أمثلة الأنماط…','Loading pattern examples…'):
  status==='failed'?T('تعذّر تحميل الأمثلة. ألغِ تفعيل الخيار ثم فعّله للمحاولة مجددًا.','Could not load examples. Turn the option off and on to retry.'):'';
 const play=$('#reference-play-results');
 play.textContent=key==='direct'?T('▷ شغّل الجمل الأساسية','▷ Play main sentences'):
  key==='purpose'?T('▷ ابدأ بالغرض ثم الجملة','▷ Start with purpose then sentence'):
  key==='study'?T('▷ ابدأ الشرح مع أمثلة إضافية','▷ Start explanation with additional examples'):
   T('▷ شغّل جمل الأنماط الأساسية','▷ Play core pattern sentences');
 const basic=key==='basic'?referenceBasicPatterns(all,patternMode):null;
 play.disabled=status==='loading'||status==='failed'||!(basic||all).length;
 refreshReferenceResume();
 referenceResultSummary(all,patternMode,basic);
}
function selectReferenceStrategy(button){
 const patterns=epReference.section==='patterns';
 epReference[patterns?'patternStrategy':'sentenceStrategy']=button.dataset.referenceStrategy;
 saveReferenceView();
 renderReferenceRows();
}
function setReferenceDirectExamples(enabled){
 referenceDirectLinksFailed=false;
 epReference.directExamples=enabled;
 saveReferenceView();
 renderReferenceRows();
}
function referenceDirectBadge(count){
 return count?`<span class="reference-foundation reference-direct-badge">${T('جملة أساسية مرتبطة بنمط · تليها أمثلة','Linked main sentence · Examples follow')} · ${count}</span>`:'';
}
function referenceVisibleDirectBadge(base,pattern){
 const patternMode=Boolean(pattern);
 if(referenceStrategy(patternMode)!=='direct'||!epReference.directExamples||referenceDirectExamplesStatus(patternMode)!=='ready')return '';
 return referenceDirectBadge(referenceDirectFollowups(base,pattern||referenceDirectLinks?.get(base.id)).length);
}
function startReferenceStrategy(){
 const patterns=epReference.section==='patterns', key=referenceStrategy(patterns);
 if(key==='purpose')return playReferencePurposes();
 const all=patterns?referencePatterns():referenceRows();
 if(key==='direct'){
  const includeExamples=epReference.directExamples;
  if(includeExamples&&referenceDirectExamplesStatus(patterns)!=='ready')return;
  const ids=patterns?all.filter(pattern=>referencePlayer.ready(referenceCourseExamples(pattern)[0])).map(referencePatternId):
   all.filter(row=>referencePlayer.ready(row)).map(row=>row.id);
  if(ids.length)openReferenceGuided(ids,{strategy:key,includeExamples});
  return;
 }
 const ids=key==='basic'?referenceBasicPatterns(all,patterns).map(referencePatternId):
  patterns?all.map(referencePatternId):all.map(row=>row.id);
 if(ids.length)openReferenceGuided(ids,{strategy:key});
}
function refreshReferenceSummary(){
 if(page!=='references'||!$('#reference-summary'))return;
 const patterns=epReference.section==='patterns';
 paintReferenceStrategy(patterns?referencePatterns():referenceRows(),patterns);
}
function referenceResultSummary(all,patternMode,basic){
 const host=$('#reference-summary');
 const strategy=referenceStrategy(patternMode);
 const rows=patternMode?all.flatMap(referenceCourseExamples):all;
 const active=patternMode?['query','patternScope','patternLevel','purpose']:['query','grammar','domain','purpose','level'];
 EPFilters.show($('.reference-filters'),Object.fromEntries(active.map(key=>[key,epReference[key]])),epReferenceReset);
 if(strategy==='study'&&typeof loadReferenceStudy==='function'&&!referenceIndicatorStudy&&!referenceIndicatorsLoading){
  referenceIndicatorsLoading=true;
  loadReferenceStudy().then(data=>{
   referenceIndicatorsLoading=false;
   if(!data)return;
   referenceIndicatorStudy=data;
   refreshReferenceSummary();
  });
 }
 const counts=[
  ...(patternMode?[[all.length,T('نمطًا','patterns')]]:[]),
  [patternMode&&strategy==='purpose'?all.filter(pattern=>referenceCourseExamples(pattern).length).length:rows.length,
   strategy==='purpose'?T('جملة أساسية','main sentences'):T('جملة في النتائج','sentences in results')]
 ];
 if(strategy==='basic'){
  const playable=basic.flatMap(referenceCourseExamples);
  const recordings=playable.reduce((count,row)=>count+Object.values(row.recordings||{}).filter(rec=>rec.path).length,0);
  const scenes=playable.filter(row=>['assistant-reviewed','visually_reviewed','imported-unreviewed'].includes(row.image?.status)).length;
  counts.push([basic.length,T('نمطًا للاستماع','patterns to listen to')],[playable.length,T('جملة من الأنماط الأساسية','core pattern sentences')],
   [recordings,T('تسجيلًا للجمل','sentence recordings')],[scenes,T('مشهدًا','scenes')]);
 }else if(strategy==='direct'){
  if(epReference.directExamples&&referenceDirectExamplesStatus(patternMode)==='ready'){
   const examples=all.reduce((total,row)=>total+(patternMode?
    referenceDirectFollowups(referenceCourseExamples(row)[0],row).length:
    referenceDirectFollowups(row,referenceDirectLinks?.get(row.id)).length),0);
   counts.push([examples,T('مثالًا يتبع الجمل الأساسية','examples after the main sentences')]);
  }
 }else if(strategy==='purpose'){
  const lessons=(patternMode?all.map(referencePatternId):rows.map(row=>row.id)).map(referenceGuidedLesson).filter(Boolean);
  const totals=new Map();
  for(const lesson of lessons)for(const track of referencePurposeTracks(lesson))if(track.recording)
   totals.set(track.kind,(totals.get(track.kind)||0)+1);
  for(const [kind,count] of totals)counts.push([count,T(...referencePurposeSteps[kind])]);
 }else{
  const lessons=(patternMode?all.map(referencePatternId):rows.map(row=>row.id)).map(referenceGuidedLesson).filter(Boolean);
  counts.push([lessons.filter(lesson=>lesson.ruleSpeech).length,T('شرحًا للبناء','structure explanations')]);
  if(patternMode||referenceIndicatorStudy&&PILOT){
   const examples=lessons.reduce((count,lesson)=>count+referenceGuidedExamples(lesson,referenceIndicatorStudy).length,0);
   counts.push([examples,T('مثالًا إضافيًا','additional examples')]);
  }
  if(referenceIndicatorStudy){
   const references=patternMode?all.flatMap(pattern=>pattern.reference_ids):rows.map(row=>row.id);
   const terms=new Set(references.flatMap(id=>referenceIndicatorStudy.rows[id]?.terms||[]));
   counts.push([terms.size,patternMode?T('مفردة في الجمل المرجعية المرتبطة','terms in linked reference sentences'):T('مفردة وعبارة مرتبطة','related words and phrases')]);
  }
 }
 host.innerHTML=counts.map(([count,label])=>`<span><b>${count}</b> ${label}</span>`).join('');
}
function playReferencePurposes(id){
 const ids=id?[id]:epReference.section==='patterns'?referencePatterns().map(referencePatternId):referenceRows().map(row=>row.id);
 if(ids.length)openReferenceGuided(ids,{strategy:'purpose'});
}
const epFacetEnglish={learning:'Learning & languages',work:'Work & careers',food:'Food & dining',travel:'Travel & transport',family:'Family & relationships',home:'Home & daily life',health:'Health & feelings',money:'Money & shopping',leisure:'Hobbies & leisure',nature:'Nature & weather',technology:'Technology',community:'Places & community',everyday:'Everyday situations'};
const referenceGrammarEnglish={
 accustomed:'Being accustomed', 'past-habit':'Past habit','lack-necessity':'Lack of necessity','polite-request':'Polite request or permission',
 'offer-invitation':'Offer or invitation','reported-question':'Reported question','reported-command':'Request or intention with an object',
 'indirect-question':'Embedded question','wh-question':'Information question','yes-no-question':'Yes/no question',
 suggestion:'Suggestion','permission-let':'Permission and offers',wish:'Wish',concession:'Concession',condition:'Condition or precaution',
 'correlative-comparison':'Linked comparatives',superlative:'Superlative',comparison:'Comparison',quantity:'Quantity',existence:'Existence',
 demonstrative:'Demonstrative',cleft:'Focus construction','relative-clause':'Relative clause',causative:'Causative',perception:'Perception and impressions',
 obligation:'Obligation and advice',ability:'Ability',possibility:'Possibility',passive:'Passive','perfect-continuous':'Perfect continuous',
 perfect:'Perfect','future-intention':'Future and intention',gerund:'-ing form',infinitive:'Infinitive with to','habit-frequency':'Habit and frequency',
 'time-connection':'Time connector','reason-result':'Reason and result',discourse:'Discourse phrase',possession:'Possession',
 negation:'Negation',description:'Description',imperative:'Imperative',statement:'Statement'
};
function referenceTaxonomy(type){
 const items=REFERENCE_CORPUS.taxonomy[type];
 return type==='grammar'?[...items,{id:'offer-invitation',ar:'عرض أو دعوة',form:'Would you like …?'}]:items;
}
function epFacet(type,item){
 const en=type==='grammar'?referenceGrammarEnglish[item.id]||item.form:EPTeaching.purposes[item.id]?.[1]||epFacetEnglish[item.id]||item.id;
 return T(item.ar,en);
}
function referencePurposeFilter(){
 return `<label>${T('الغرض','Purpose')}<select aria-label="${T('الغرض','Purpose')}" onchange="epReferenceSet('purpose',this.value)">${purposeOptions(epReference.purpose)}</select></label>`;
}
function epReferenceSelect(type,key,ar,en){return `<label>${T(ar,en)}<select aria-label="${T(ar,en)}" onchange="epReferenceSet('${key}',this.value)"><option value="">${T('الكل','All')}</option>${referenceTaxonomy(type).map(x=>`<option value="${x.id}" ${epReference[key]===x.id?'selected':''}>${H(epFacet(type,x))}</option>`).join('')}</select></label>`}
function referenceLibraryTabs(){
 const patternMode=epReference.section==='patterns';
 return `${EPLab.workshop()}<div class="reference-library-options">
  <nav class="buttonrow" aria-label="${T('أقسام مكتبة الألف جملة','Sentence library sections')}">
   <button class="secondary" type="button" data-reference-section="sentences" aria-pressed="${!patternMode}" onclick="setReferenceSection(this)">${T('الجمل المرجعية','Reference sentences')}</button>
   <button class="secondary" type="button" data-reference-section="patterns" aria-pressed="${patternMode}" onclick="setReferenceSection(this)">${T('الأنماط الـ180','180 patterns')}</button>
  </nav>
 </div>`;
}
function setReferenceSection(button){
 const section=button.dataset.referenceSection;
 if(epReference.section===section)return;
 epReferenceSet('section',section,false);
 render();
 $(`[data-reference-section="${section}"]`)?.focus({preventScroll:true});
}
function referencePatternFilters(){
 return `<label>${T('مجموعة الأنماط','Pattern collection')}<select onchange="epReferenceSet('patternScope',this.value)">
  <option value="">${T('الأنماط الـ180 كلها','All 180 patterns')}</option>
  <option value="foundation" ${epReference.patternScope==='foundation'?'selected':''}>${T('★ الأنماط التأسيسية','★ Foundation patterns')}</option>
 </select></label>
 <label>${T('مستوى التعلّم','Learning level')}<select onchange="epReferenceSet('patternLevel',this.value)">${learningLevelOptions(epReference.patternLevel)}</select></label>
 ${referencePurposeFilter()}`;
}
function referenceSentenceFilters(){
 return `${epReferenceSelect('grammar','grammar','البناء','Structure')}${epReferenceSelect('domains','domain','الموقف','Situation')}${referencePurposeFilter()}
  <label>${T('المستوى التقريبي','Approximate level')}<select onchange="epReferenceSet('level',this.value)">
   <option value="">${T('الكل','All')}</option>${['A1–A2','A2–B1','B1–B2'].map(x=>`<option ${epReference.level===x?'selected':''}>${x}</option>`).join('')}
  </select></label>`;
}
function renderReferencePage(){
 const app=$('#app');
 if(!$('#reference-browser'))app.innerHTML=`
  <div id="reference-heading"></div>
  <section class="reference-song-entry" aria-label="${T('أغاني الأنماط','Pattern songs')}">
   <button class="secondary" type="button" aria-expanded="false" aria-controls="reference-song-player" onclick="toggleReferenceSongs(this)"></button>
   <div id="reference-song-player" hidden></div>
  </section>
  <div id="reference-browser"></div>`;
 $('#reference-heading').innerHTML=head(T('ابحث عن المعنى. واسمع البناء.','Find the meaning. Hear the structure.'),
  T('استمع إلى الجمل المرجعية أو تعلّم الأنماط بالصور والصوت.','Listen to reference sentences or study patterns with photos and audio.'),'1,000 SENTENCES · REAL CONNECTIONS');
 const section=app.querySelector('.reference-song-entry');
 section.setAttribute('aria-label',T('أغاني الأنماط','Pattern songs'));
 paintReferenceSongButton(section.querySelector('button'));
 const player=$('#reference-song-player');
 if(!player.hidden)renderSongLibrary(player);
 $('#reference-browser').innerHTML=REFERENCE_CORPUS?referencePageHTML():`<p role="status">${epToolLoading()}</p>`;
}
referencePageHTML=function(){
 const patternMode=epReference.section==='patterns';
 const sortOptions=[['source','ترتيب المصدر','Source order'],['az','أبجدي إنجليزي','English A–Z'],['level','المستوى','Level'],['grammar','البناء','Structure']];
 return `${epSectionLinks(['scene-studio'])}${referenceLibraryTabs()}${referenceStrategyControls()}
  <div class="reference-summary" id="reference-summary" aria-label="${T('مؤشرات النتائج المعروضة','Result statistics')}"></div>
  <section class="panel reference-filters"><label>${T('ابحث بالعبارة أو المعنى','Search a phrase or meaning')}
   <input id="reference-search" class="search" value="${H(epReference.query)}" placeholder="${T('جملة، كلمة، معنى عربي أو قاعدة…','A sentence, word, Arabic meaning or structure…')}" oninput="epReferenceSet('query',this.value)"></label>
   ${patternMode?referencePatternFilters():referenceSentenceFilters()}</section>
  <div class="reference-results-head"><p id="reference-count" role="status"></p></div>
  <div class="reference-toolbar" id="reference-view-options"><label>${T('الترتيب','Sort')}
   <select aria-label="${T('ترتيب النتائج','Result order')}" onchange="epReferenceSet('sort',this.value)">
    ${sortOptions.map(([v,ar,en])=>`<option value="${v}" ${epReference.sort===v?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label>
   <label>${T('العرض','View')}<select aria-label="${T('طريقة عرض النتائج','Result layout')}" onchange="epReferenceSet('view',this.value)">
    ${[['cards','بطاقات','Cards'],['rows','صفوف','Rows'],['compact','قائمة مختصرة','Compact list']].map(([v,ar,en])=>`<option value="${v}" ${epReference.view===v?'selected':''}>${T(ar,en)}</option>`).join('')}
   </select></label>
   <label>${T('في الصفحة','Per page')}<select aria-label="${T('عدد النتائج في الصفحة','Results per page')}" onchange="epReferenceSet('size',this.value)">
    ${[12,24,48,100].map(n=>`<option ${epReference.size===n?'selected':''}>${n}</option>`).join('')}</select></label>
   ${patternsImageControls()}</div>
  <div id="reference-results" class="reference-grid"></div><div class="pagination">
   <button id="reference-prev" class="secondary" onclick="changeReferencePage(-1)">${T('السابق','Previous')}</button>
   <span id="reference-pages"></span><button id="reference-next" class="secondary" onclick="changeReferencePage(1)">${T('التالي','Next')}</button></div>`;
};
referenceRows=function(search=epReference.query){
 if(!REFERENCE_CORPUS)return [];
 const normalize=value=>String(value).toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F]/g,'').replace(/’/g,"'");
 const words=normalize(search).trim().split(/\s+/).filter(Boolean);
 const grammarNames=new Map(referenceTaxonomy('grammar').map(item=>[item.id,item]));
 const rows=REFERENCE_CORPUS.sentences.filter(s=>{
  const guide=referenceGuide(s),grammar=grammarNames.get(guide.construction);
  const hay=normalize([s.en,s.englishUsage?.us,s.englishUsage?.uk,s.ar,guide.form,guide.purpose_ar,guide.purpose_en,
   grammar?.ar,referenceGrammarEnglish[guide.construction],...guide.keywords,...s.source_ids].join(' '));
  return (!epReference.grammar||guide.construction===epReference.grammar)&&
   (!epReference.domain||s.domains.includes(epReference.domain))&&EPPurposes.matches(epReference.purpose,sentencePurpose(s))&&
   (!epReference.level||s.level===epReference.level)&&words.every(word=>hay.includes(word));
 });
 if(epReference.sort==='az')rows.sort((a,b)=>a.en.localeCompare(b.en));
 else if(epReference.sort==='level')rows.sort((a,b)=>a.level.localeCompare(b.level)||a.ordinal-b.ordinal);
 else if(epReference.sort==='grammar')rows.sort((a,b)=>referenceGuide(a).construction.localeCompare(referenceGuide(b).construction)||a.ordinal-b.ordinal);
 return rows;
};
renderReferenceRows=function(){
 const box=$("#reference-results");
 if(!box||!REFERENCE_CORPUS)return;
 const patternMode=epReference.section==='patterns';
 const all=patternMode?referencePatterns():referenceRows(),size=[12,24,48,100].includes(epReference.size)?epReference.size:24,pages=Math.ceil(all.length/size);
 referencePage=Math.max(0,Math.min(referencePage,Math.max(0,pages-1)));
 const loading=patternMode&&(!COURSE_CATALOG||!PILOT);
 $("#reference-count").textContent=loading?T('جارٍ تجهيز الأنماط…','Preparing patterns…'):patternMode
  ?T(`${all.length} نمطًا تطابق اختياراتك`,`${all.length} patterns match your filters`)
  :T(`${all.length} جملة تطابق اختياراتك`,`${all.length} sentences match your filters`);
 paintReferenceStrategy(all,patternMode);
 $("#reference-pages").textContent=`${all.length?referencePage+1:0} / ${pages}`;
 $("#reference-prev").disabled=referencePage===0;$("#reference-next").disabled=referencePage+1>=pages;
 mapResults(box,all);box.epMapPage=()=>all.slice(referencePage*size,(referencePage+1)*size);const visible=all.slice(referencePage*size,(referencePage+1)*size);
 box.dataset.view=epReference.view;
 box.innerHTML=loading?epToolLoading():visible.map(patternMode?referencePatternCard:referenceCard).join('')||`<div class="empty">${T('لا توجد نتائج. غيّر البحث أو امسح الفلاتر.','No results. Change your search or reset the filters.')}</div>`;
 EP.decorate();if(!patternMode)window.EPOffline?.rememberSentences(visible);
};
function referenceCard(s){
 return `<article class="reference-card panel" id="card-${s.id}">
  ${['assistant-reviewed','imported-unreviewed'].includes(s.image.status)?`<div class="reference-photo">${pilotScene({...s,context:s.ar})}</div>`:
   `<span class="pending-scene">${T('الصورة بانتظار المراجعة','Scene awaiting review')}</span>`}
  <div class="reference-card-content">
   <div class="reference-card-meta"><span>${String(s.ordinal).padStart(4,'0')}</span><span>${s.level}</span>${referenceVisibleDirectBadge(s)}</div>
   <h2 lang="en" dir="ltr">${referenceWords(s)}</h2>
   ${referenceAnnotations(s)}${referenceRule(s)}<div id="practice-${s.id}"></div>
  </div>
  <div class="reference-card-actions buttonrow">
   <button class="secondary" onclick="playReferenceCard('${s.id}','male')">▷ Adam</button>
   <button class="secondary" onclick="playReferenceCard('${s.id}','female')">▷ Bella</button>
   <button class="secondary" type="button" onclick="openReferenceGuided(['${H(s.id)}'])">${T('شرح مع أمثلة إضافية','Explanation with additional examples')}</button>
   <button class="secondary" type="button" onclick="playReferencePurposes('${H(s.id)}')">${T('الغرض ثم الجملة','Purpose then sentence')}</button>
   ${mapAction('reference',s.id)}<button class="secondary" type="button" data-share="service" data-share-id="references" data-share-action="sentence" data-share-item="${H(s.id)}">${T('شارك الجملة','Share sentence')}</button>
   <button class="textlink" onclick="practiceReference('${s.id}')">${T('تدرّب','Practise')} ←</button>
  </div>${EPLab.card(0,s.id)}</article>`;
}
function playReferenceCard(id,voice){
 if(referenceStrategy(false)==='direct'&&epReference.directExamples&&referenceDirectExamplesStatus(false)==='ready'){
  const ids=referenceRows().filter(row=>referencePlayer.ready(row)).map(row=>row.id);
  const index=ids.indexOf(id);
  openReferenceGuided(index>=0?ids.slice(index):[id],{strategy:'direct',includeExamples:true,voice});
 }else playReference(id,voice);
}
setReferenceDomain=function(id){epReferenceSet('domain',id,false);render()};
function paintReferenceWordCue(player,bar){
 const previous=bar.querySelector('[data-reference-word].speaking'),cue=player.cue();
 const active=cue<0?null:bar.querySelector(`[data-reference-word="${cue}"]`);
 if(active===previous)return;
 previous?.classList.remove('speaking');
 active?.classList.add('speaking');
}
function attachReferenceWordClock(player,bar){
 const {audio}=player;
 let frame;
 function tick(){
  if(!referencePlayerOpen||audio.paused)return;
  paintReferenceWordCue(player,bar);
  frame=requestAnimationFrame(tick);
 }
 audio.addEventListener('playing',()=>{cancelAnimationFrame(frame);tick()});
 audio.addEventListener('pause',()=>cancelAnimationFrame(frame));
}
function referencePictureAlternatives(row){
 if(!row?.grammar?.length)return [];
 const tags=new Set(row.grammar);
 return (REFERENCE_CORPUS?.sentences||[]).filter(candidate=>candidate.id!==row.id&&
  candidate.grammar?.some(tag=>tags.has(tag))&&EPPractice.pictureKey(candidate)).slice(0,4);
}
function openReferenceResultsPractice(kind,trigger,startId){
 const rows=epReference.section==='patterns'?referencePatterns().flatMap(referenceCourseExamples):referenceRows();
 const index=rows.findIndex(row=>row.id===startId);
 if(index>0)rows.unshift(...rows.splice(index,1));
 return openCreativeActivity(kind,rows,{trigger,onStart:()=>stopSpeech()});
}
function openReferencePlayerPractice(kind,trigger){
 const player=referencePlayer,session=player?.state;
 if(!player?.sentence||!session)return;
 const rows=session.ids.map(id=>player.rows.get(id)).filter(Boolean);
 const alternatives=session.ids.slice(Math.max(0,session.cursor-3),session.cursor+4).map(id=>player.rows.get(id));
 if(kind==='pictures'&&EPPractice.distinctRows([...rows,...alternatives],kind).length<2)alternatives.push(...referencePictureAlternatives(player.sentence));
 const playing=!player.audio.paused||player.loading&&player.resumeRequested;
 const seen=new Set(session.practice?.[kind]||[]);
 const save=()=>{
  if(player.state!==session)return;
  session.practice={...session.practice,[kind]:[...seen]};
  player.save();
 };
 return openCreativeActivity(kind,rows,{alternatives,seen,trigger,onCorrect:save,onStart:()=>player.pause(),onExit(){
  save();
  if(referencePlayer===player&&player.state===session&&referencePlayerOpen&&playing)player.play();
 }});
}
paintReferencePlayer=function(){const p=referencePlayer,s=p?.sentence,bar=$('#reference-player');if(!bar||!s||!referencePlayerOpen)return;bar.hidden=false;bar.dataset.mini=epReferenceMini;bar.setAttribute('aria-label',T('مشغل مكتبة الجمل','Sentence library player'));const key=[s.id,p.state.voice,EP.prefs.language,EP.prefs.englishUsage,EP.prefs.arabic,Boolean(EP.teaching),epReferenceMini,p.state.complete].join('/');if(key!==referencePaint){const ruleOpen=bar.querySelector('.reference-rule')?.open;referencePaint=key;bar.innerHTML=`<button class="reference-player-close" aria-label="${T('إغلاق المشغل','Close player')}" onclick="closeReferencePlayer()">×</button><button type="button" class="reference-player-minimize secondary" onclick="toggleReferenceMini()">${epReferenceMini?T('توسيع المشغل','Expand player'):T('تصغير المشغل','Minimize player')}</button><div class="reference-player-title"><b id="reference-player-position"></b><span>${p.state.voice==='male'?'Adam':'Bella'}</span></div><div class="reference-player-scene">${patternsSentenceScene(s)}</div><div class="reference-player-words" lang="en" dir="ltr">${referenceWords(s,'data-reference-word')}</div><div class="reference-player-details">${referenceAnnotations(s)}${referenceRule(s)}</div><div class="ep-player-progress-label"><span>${T('تقدم المسار','Route progress')}</span><span id="reference-route-progress-label"></span></div><progress class="ep-player-progress" id="reference-route-progress" max="100" value="0"></progress><div class="reference-player-actions"><button class="secondary" onclick="referencePlayer.move(-1)" aria-label="${T('الجملة السابقة','Previous sentence')}">←</button><button class="primary" id="reference-play-toggle" onclick="referencePlayer.audio.paused?referencePlayer.play():referencePlayer.pause()"></button><button class="secondary" onclick="referencePlayer.move(1)" aria-label="${T('الجملة التالية','Next sentence')}">→</button><button class="secondary" onclick="referencePlayer.switchVoice()">⇄ ${T('الصوت الآخر','Other voice')}</button><label>${T('السرعة','Speed')}<select aria-label="${T('سرعة الاستماع','Listening speed')}" onchange="referencePlayer.rate(this.value)">${[.65,.75,.85,1,1.15].map(r=>`<option value="${r}" ${r===p.state.rate?'selected':''}>${r}×</option>`).join('')}</select></label><label><input type="checkbox" ${p.state.auto?'checked':''} onchange="referencePlayer.state.auto=this.checked;referencePlayer.save()">${T('تتابع تلقائي','Auto advance')}</label>${patternsImageControls()}</div>${EPPractice.actions('openReferencePlayerPractice',{atEnd:p.state.complete})}<input id="reference-seek" type="range" min="0" step=".01" max="${p.recording.duration_ms/1000}" aria-label="${T('موضع التسجيل','Audio position')}" oninput="referencePlayer.seek(this.value)"><small id="reference-player-status" role="status"></small>`;const rule=bar.querySelector('.reference-rule');if(ruleOpen&&rule)rule.open=true;window.EPOffline?.rememberSentences([s])}
 applyPatternsImageMode();$('#reference-player-position').textContent=T(`الجملة ${p.state.cursor+1} من ${p.state.ids.length} · المرجع ${s.ordinal}`,`Sentence ${p.state.cursor+1} of ${p.state.ids.length} · Reference ${s.ordinal}`);$('#reference-play-toggle').textContent=p.audio.paused?'▷ '+T('تشغيل','Play'):'Ⅱ '+T('إيقاف','Pause');$('#reference-seek').value=p.audio.currentTime||0;paintReferenceWordCue(p,bar);const progress=p.state.complete?100:100*(p.state.cursor+Math.min(1,(p.audio.currentTime||0)/(p.recording.duration_ms/1000)))/p.state.ids.length;$('#reference-route-progress').value=progress;$('#reference-route-progress-label').textContent=progress.toFixed(1)+'%';$('#reference-player-status').textContent=p.error||(p.state.complete?T('اكتمل هذا المسار.','This route is complete.'):`${(p.audio.currentTime||0).toFixed(1)} / ${(p.recording.duration_ms/1000).toFixed(1)} ${T('ثانية','seconds')}`);EP.apply()};
