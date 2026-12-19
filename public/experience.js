/* Shared navigation, reading preferences and pattern exploration. */
const T=(ar,en)=>EP.t(ar,en),H=EP.escape;
labels.curriculum='استكشف الأنماط';labels.library='تعلّم الأنماط';labels.references='مكتبة الألف جملة';labels.coach='الاستماع والتدريب';labels.settings='الإعدادات والتنزيل';labels.catalog='معرض المشاهد';labels.reading='اقرأ واسأل';labels.home='البداية';labels.purposes='أغراض التعبير';labels.advanced=EPAdvancedReference.pathTitle[0];
const epNavGroups=[
 ['تعلّم','LEARN',[['home','⌂','البداية','Home'],['library','▤','دروس الأنماط','Pattern lessons'],['advanced','✦',...EPAdvancedReference.pathTitle],['coach','▷','الاستماع والتدريب','Listen & practise'],['purposes','◎','أغراض التعبير','Communicative purposes'],['reading','▥','اقرأ واسأل','Read & ask'],['songs','♪',labels.songs,'Learn Patterns with Songs']]],
 ['طبّق','PRACTISE',[['creative','◐','الممارسات الإبداعية','Creative practice'],['scene-studio','▦','مكتبة الصور الذكية','Smart photo library'],['dialogues','▧','المحادثات','Conversations'],['comparisons','⇄','المقارنات','Comparisons']]],
 ['ارجع وتابع','FIND & REVIEW',[['references','◈','الألف جملة (نمط)','1,000 sentences (patterns)'],['vocabulary','Aa','أطلس المفردات','Vocabulary atlas'],['progress','◴','تقدّمي ومراجعتي','Progress & review'],['settings','⚙','الإعدادات والتنزيل','Settings & offline']]]
];
const epSubpages={
 path:['library','خطة التعلّم','Learning plan'],curriculum:['library','فهرس الأنماط','Pattern index'],
 routes:['coach','المسارات حسب الغرض','Purpose routes'],
 catalog:['scene-studio','مشاهد الدروس','Lesson scenes'],
 stories:['dialogues','قصة قصيرة','Short story'],review:['progress','المراجعة المستحقة','Due reviews'],
 settings:[null,'الإعدادات والتنزيل','Settings & offline']
};
function epToolLoading(){
 return `<span class="ep-tools-loading" role="status">
 <strong>${T('جارٍ تجهيز أدوات التعلّم…','Preparing your learning tools…')}</strong>
 <span>${T('عند أول زيارة، نحمّل الأدوات الأساسية مرة واحدة ونحفظها في المتصفح لتسريع الزيارات التالية. قد نحمّل تحديثات أو محتوى جديدًا لاحقًا.','On your first visit we download the essential tools once and cache them in this browser for faster visits. Updates and new content may download later.')}</span>
 <progress aria-label="${T('جارٍ التحميل','Loading')}"></progress></span>`;
}
function epLabel(key){return epNavGroups.flatMap(g=>g[2]).find(r=>r[0]===key)?.slice(2)||epSubpages[key]?.slice(1)||[labels[key]||key,({archive:'My files',quality:'Content status',about:'About English Patterns',production:'Production coverage'})[key]||key]}
const progressWithReviews=progress;
progress=function(){return progressWithReviews().replace('<div class="statgrid">',epSectionLinks(['review'])+'<div class="statgrid">')};
function epSectionLinks(keys){
 return `<nav class="ep-section-links" aria-label="${T('خيارات هذه المساحة','Related sections')}">${keys.map(key=>
  `<a class="secondary" href="#${key}">${T(...epLabel(key))} ↗</a>`
 ).join('')}</nav>`;
}
nav=function(){
 const label=epLabel(page),active=epSubpages[page]?.[0]||page;
 const links=$('#nav');
 const focused=links.contains(document.activeElement)?document.activeElement.getAttribute('href'):null;
 links.setAttribute('aria-label',T('التنقّل الرئيسي','Main navigation'));
 links.innerHTML=epNavGroups.map(([ar,en,group])=>`<div class="nav-group">${T(ar,en)}</div>${group.map(([key,icon,nameAr,nameEn])=>{
  const name=H(T(nameAr,nameEn));
  const current=active===key?(page===key?' aria-current="page"':' aria-current="location"'):'';
  const count=key==='progress'?due().length:0;
  return `<a href="#${key}" title="${name}" aria-label="${name}"${current}><span class="ico" aria-hidden="true">${icon}</span><span class="nav-link-label">${name}</span>${count?`<span class="badge" aria-hidden="true">${count}</span>`:''}</a>`;
 }).join('')}`).join('');
 links.insertAdjacentHTML('beforeend',mapAction('library','',T('مكتبة خرائطي','My mind maps')));
 if(focused)[...links.querySelectorAll('a')].find(link=>link.getAttribute('href')===focused)?.focus({preventScroll:true});
 mobileNavButton.setAttribute('aria-label',T('قائمة التبويبات','Navigation menu'));
 $('#crumb').innerHTML=`${T('مساحتك للتعلّم','Your learning space')} <span>/</span> ${T(...label)}`;
 document.querySelector('.navlabel').textContent=T('مساحتك للتعلّم','Your learning space');
 document.querySelector('.profile').innerHTML=`<span class="avatar">EP</span><div><b>${T('أهلًا بك','Welcome back')}</b><small>${T('على إيقاعك','At your own pace')}</small></div>`;
 document.querySelector('.brand').innerHTML=`<img src="icon.svg" width="48" height="48" alt=""><span class="brand-name">English Patterns<small>${T('افهم. اربط. عبّر.','NOTICE. CONNECT. CREATE.')}</small></span>`;
 document.querySelector('.header-tools').innerHTML=`${mapTrigger()}<button class="secondary ep-site-search" type="button" onclick="openSiteSearch()" aria-label="${T('بحث في الموقع','Search the site')}"><span class="site-search-icon" aria-hidden="true">⌕</span><span class="site-search-label">${T('بحث','Search')}</span></button><button type="button" class="secondary ep-share-service" data-share="page" data-share-services aria-label="${T('مشاركة خدمات الصفحة','Share page services')}"><span class="share-icon" aria-hidden="true">↗</span><span class="share-label">${T('مشاركة الخدمات','Share services')}</span></button><button class="language-switch" onclick="EP.set('language','${EP.prefs.language==='ar'?'en':'ar'}')" aria-label="${T('تغيير لغة الواجهة','Change interface language')}">${EP.prefs.language==='ar'?'English':'العربية'}</button><button class="iconbtn ep-settings" onclick="navigate('settings')" aria-label="${T('الإعدادات','Settings')}">⚙</button>`;
 document.querySelector('footer').innerHTML=`<b>English Patterns</b><span>${T('من بناء واضح إلى فكرة تخصك.','From a clear structure to your own idea.')}</span><button onclick="navigate('archive')">${T('ملفاتي ونسخ التقدم','My files & backups')} ↗</button><button onclick="navigate('quality')">${T('حالة المحتوى','Content status')} ↗</button>`;
};
const brand=document.querySelector('.brand'),sidebar=$('#sidebar');
const navHeading=document.createElement('div');
navHeading.className='nav-heading';
brand.before(navHeading);
navHeading.append(brand);
const mobileNavButton=document.createElement('button');
mobileNavButton.type='button';
mobileNavButton.className='mobile-sidebar-toggle';
mobileNavButton.textContent='☰';
mobileNavButton.setAttribute('aria-controls','nav');
mobileNavButton.setAttribute('aria-expanded','false');
mobileNavButton.setAttribute('aria-label',T('قائمة التبويبات','Navigation menu'));
navHeading.append(mobileNavButton);
const desktopNavButton=document.createElement('button');
desktopNavButton.type='button';
desktopNavButton.className='desktop-sidebar-toggle';
desktopNavButton.setAttribute('aria-controls','nav');
desktopNavButton.innerHTML='<span class="desktop-sidebar-icon" aria-hidden="true"></span>';
navHeading.append(desktopNavButton);
const sidebarPreference='patterns-sidebar-collapsed';
let sidebarCollapsed=false;
try{sidebarCollapsed=localStorage.getItem(sidebarPreference)==='true'}catch{}
function updateDesktopSidebar(){
 sidebar.dataset.collapsed=String(sidebarCollapsed);
 const label=sidebarCollapsed?T('توسيع الشريط الجانبي','Expand sidebar'):T('طيّ الشريط الجانبي','Collapse sidebar');
 desktopNavButton.setAttribute('aria-expanded',String(!sidebarCollapsed));
 desktopNavButton.setAttribute('aria-label',label);
 desktopNavButton.title=label;
}
desktopNavButton.addEventListener('click',()=>{
 sidebarCollapsed=!sidebarCollapsed;
 updateDesktopSidebar();
 try{localStorage.setItem(sidebarPreference,String(sidebarCollapsed))}catch{}
});
updateDesktopSidebar();
function setMobileNav(open){
 sidebar.dataset.expanded=String(open);
 mobileNavButton.setAttribute('aria-expanded',String(open));
}
function focusMobileTab(){
 requestAnimationFrame(()=>{
  const target=$('#app h1')||$('#app');
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  $('#app').scrollIntoView({block:'start'});
 });
}
mobileNavButton.addEventListener('click',()=>setMobileNav(sidebar.dataset.expanded!=='true'));
sidebar.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!link||!matchMedia('(max-width: 760px)').matches||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 setMobileNav(false);
 if(link.hash===location.hash)focusMobileTab();
 else window.addEventListener('hashchange',focusMobileTab,{once:true});
});
head=function(title,desc,kicker='ENGLISH PATTERNS'){return `<div class="pagehead"><div><span class="eyebrow">${H(kicker)}</span><h1>${title}</h1><p>${desc}</p></div></div>`};
bilingual=function(ar,en){return EP.pair(ar,en)};
const savedPatternFilters=EPFilters.read('curriculum',{query:'',status:'',group:'',level:''});
let epPatternView='cards',epPatternQuery=savedPatternFilters.query,epPatternStatus=savedPatternFilters.status,
 epPatternGroup=savedPatternFilters.group,epPatternLevel=savedPatternFilters.level;
function paintCurriculumFilters(){
 const values={query:epPatternQuery,status:epPatternStatus,group:epPatternGroup,level:epPatternLevel};
 EPFilters.save('curriculum',values);
 EPFilters.show($('#ep-pattern-query')?.closest('.toolbar'),values,()=>{
  epPatternQuery=epPatternStatus=epPatternGroup=epPatternLevel='';
  render();
  $('#ep-pattern-query')?.focus({preventScroll:true});
 });
}
let epCustom=[];try{epCustom=JSON.parse(localStorage.getItem('patterns-custom-v1')||'[]')}catch{}
function epSaveCustom(event){event.preventDefault();const form=document.querySelector('#personal-pattern-form'),values=new FormData(form),row={id:'personal-'+Date.now(),form:values.get('form').trim(),explanation_en:values.get('explanation_en').trim(),explanation_ar:values.get('explanation_ar').trim(),en:values.get('en').trim(),ar:values.get('ar').trim()};if(!row.form||!row.en||!row.explanation_en)return;epCustom.push(row);localStorage.setItem('patterns-custom-v1',JSON.stringify(epCustom));render();toast(T('حُفظ النمط الشخصي على هذا الجهاز.','Your personal pattern was saved on this device.'))}
curriculumPage=function(){if(!COURSE_CATALOG)return head(T('استكشف الأنماط','Explore patterns'),epToolLoading());return `${head(T('نمط لكل فكرة جديدة.','A pattern for your next idea.'),T('استكشف جميع الأنماط، وميّز الدروس المتاحة عن المواد التي يجري استكمال صورها وتدريباتها.','Explore every pattern and distinguish ready lessons from material whose images and exercises are still being prepared.'),'THE PATTERN COLLECTION')}<div class="toolbar"><input class="search" id="ep-pattern-query" value="${H(epPatternQuery)}" placeholder="${T('ابحث عن نمط أو معنى…','Search for a pattern or meaning…')}" oninput="epPatternQuery=this.value;filterCurriculum()"><select aria-label="${T('حالة النمط','Pattern status')}" onchange="epPatternStatus=this.value;filterCurriculum()"><option value="">${T('كل الحالات','All statuses')}</option><option value="ready" ${epPatternStatus==='ready'?'selected':''}>${T('دروس جاهزة','Ready lessons')}</option><option value="pending" ${epPatternStatus==='pending'?'selected':''}>${T('قيد الاستكمال','In production')}</option></select><select aria-label="${T('مجموعة الأنماط','Pattern group')}" onchange="epPatternGroup=this.value;filterCurriculum()"><option value="">${T('كل المجموعات','All groups')}</option>${COURSE_CATALOG.groups.map(g=>`<option value="${g.id}" ${epPatternGroup===g.id?'selected':''}>${T(g.title,'Group '+g.id.replace(/\D/g,''))}</option>`).join('')}</select><select aria-label="${T('طريقة عرض الأنماط','Pattern layout')}" onchange="epPatternView=this.value;filterCurriculum()"><option value="cards" ${epPatternView==='cards'?'selected':''}>${T('بطاقات','Cards')}</option><option value="rows" ${epPatternView==='rows'?'selected':''}>${T('صفوف','Rows')}</option></select></div><p id="curriculum-count"></p><div id="curriculum-list" class="ep-pattern-list"></div><details class="panel" style="margin-top:24px"><summary>${T('＋ أضف نمطًا إلى مجموعتك الشخصية','＋ Add a pattern to your personal collection')}</summary><p>${T('تُحفظ الأنماط الشخصية محليًا وتدخل نسخة تصدير تقدمك. لا تضاف إلى الدروس المنشورة أو الأصوات المسجلة تلقائيًا.','Personal patterns stay on this device and are included in your progress export. They are separate from published lessons and produced recordings.')}</p><form id="personal-pattern-form" class="personal-form" onsubmit="epSaveCustom(event)"><label>${T('صيغة النمط','Pattern form')}<input name="form" dir="ltr" required placeholder="I would rather + base verb"></label><label>${T('القاعدة بالإنجليزية','Rule in English')}<input name="explanation_en" dir="ltr" required></label><label>${T('مثال بالإنجليزية','English example')}<input name="en" dir="ltr" required></label><label>${T('الترجمة العربية الاختيارية','Optional Arabic translation')}<input name="ar" dir="rtl"></label><label class="wide">${T('شرح عربي اختياري','Optional Arabic explanation')}<textarea name="explanation_ar" dir="rtl"></textarea></label><button class="primary" type="submit">${T('احفظ نمطي','Save my pattern')}</button></form></details>${epCustom.length?`<div class="ep-section-title"><h2>${T('أنماطي الشخصية','My personal patterns')} (${epCustom.length})</h2></div><div class="ep-pattern-list">${epCustom.map(p=>`<article class="ep-pattern-item"><b class="pattern-form" dir="ltr">${H(p.form)}</b>${EP.pair(p.explanation_ar,p.explanation_en)}<p lang="en" dir="ltr">${H(p.en)}</p>${EP.ar(p.ar)}</article>`).join('')}</div>`:''}`};
filterCurriculum=function(){if(!$('#curriculum-list')||!COURSE_CATALOG)return;const q=epPatternQuery.toLowerCase().trim(),rows=COURSE_CATALOG.patterns.filter(p=>(!epPatternStatus||(epPatternStatus==='ready')===Boolean(p.lifecycle.published))&&(!epPatternGroup||p.group_ids.includes(epPatternGroup))&&(!q||JSON.stringify(p).toLowerCase().includes(q)));$('#curriculum-count').textContent=T(`${rows.length} نمطًا · 27 درسًا منشورًا` ,`${rows.length} patterns · 27 published lessons`);mapResults($('#curriculum-list'),rows);$('#curriculum-list').dataset.view=epPatternView;$('#curriculum-list').innerHTML=rows.map(p=>{const published=PILOT?.patterns.find(x=>x.id===p.id),meta=learningMeta(p.id);return `<details class="ep-pattern-item"><summary><span class="status-chip ${published?'ready':'pending'}">${published?T('درس جاهز','Ready lesson'):T('قيد الاستكمال','In production')}</span><strong class="pattern-form" lang="en" dir="ltr">${H(p.form)}</strong><span>${T(p.title,p.form)}</span></summary>${EP.pair(meta?.explanation_ar||p.explanation_ar,meta?.explanation_en||p.explanation_en||'Study the form and compare the examples below.')}<div class="imported-examples">${p.examples.slice(0,12).map(s=>`<div><b dir="ltr" lang="en">${H(s.en)}</b>${EP.ar(s.ar)}</div>`).join('')}</div>${published?`<div class="buttonrow"><button class="primary" onclick="openLesson(${p.id})">${T('تعلّم النمط','Study this pattern')}</button><button class="secondary" onclick="startSinglePattern(${p.id})">${T('استمع إلى أمثلته','Listen to its examples')}</button>${ideaPracticeButton(p.id)}</div>`:`<p class="lesson-hint">${T('أمثلة مؤلفة وصوتان منتجان؛ الدرس ينتظر اكتمال المشاهد ودمج التدريبات.','Examples are authored and both voices are produced; the lesson awaits complete scenes and exercise integration.')}</p>`}</details>`}).join('')||`<div class="empty">${T('لا توجد نتائج بهذه الخيارات.','No results match these filters.')}</div>`};
settings=function(){return `${head(T('إعدادات تناسب طريقتك.','Make learning work for you.'),T('لغة الواجهة، والعربية، ووقت القراءة، والتنزيل دون إنترنت.','Interface language, Arabic content, reading time and offline downloads.'),'YOUR LEARNING PREFERENCES')}<div class="settings-grid"><section class="panel"><h2>${T('اللغة والقراءة','Language & reading')}</h2><label class="field">${T('لغة الواجهة','Interface language')}<select id="interface-language" onchange="EP.set('language',this.value)"><option value="ar" ${EP.prefs.language==='ar'?'selected':''}>العربية</option><option value="en" ${EP.prefs.language==='en'?'selected':''}>English</option></select></label><label class="field">${T('استعمال الإنجليزية في التعلّم','English usage for learning')}<select id="english-usage-setting" onchange="EP.set('englishUsage',this.value)"><option value="us" ${EP.prefs.englishUsage==='us'?'selected':''}>${T('الأمريكية (الافتراضية)','American English (default)')}</option><option value="uk" ${EP.prefs.englishUsage==='uk'?'selected':''}>${T('البريطانية','British English')}</option></select></label><p>${T('يتغيّر نص الجملة والغرض والسؤال وتسجيل الكلمات المختلفة في الدروس والمكتبة. يحتفظ آدم وبيلا بلكنتيهما الأمريكيتين. استخدم مؤشر US ↔ UK للمقارنة.','Sentence, purpose and recall wording follows your choice. Adam and Bella use the selected words with their American accents. Use US ↔ UK to compare.')}</p><label class="setting-toggle"><input id="arabic-content" type="checkbox" ${EP.prefs.arabic?'checked':''} onchange="EP.set('arabic',this.checked)">${T('إظهار الترجمة والشروح العربية','Show Arabic translations and explanations')}</label><p>${T('هذا الخيار يخص محتوى التعلّم؛ لغة أزرار الموقع تحددها لغة الواجهة.','This controls learning content; the interface language controls site buttons and navigation.')}</p><label class="setting-toggle"><input id="instant-vocabulary-setting" type="checkbox" ${EP.prefs.instantVocabulary?'checked':''} onchange="EP.set('instantVocabulary',this.checked)">${T('الترجمة الفورية بالنقر مرتين أو بتحديد النص','Instant translation on double-click or text selection')}</label><p>${T('انقر مرتين على كلمة لسماعها ومعرفة معناها، أو حدّد كلمة أو عبارة لعرض ترجمتها.','Double-click a word to hear it and see its meaning, or select a word or phrase to translate it.')}</p><label class="field">${T('شرح القاعدة ووقت مراجعتها افتراضيًا','Default rule explanation and review')}<select id="reading-time" onchange="EP.set('readingSeconds',Number(this.value))">${ruleReviewOptions(EP.prefs.readingSeconds)}</select></label><p>${T('يُستخدم هذا الإعداد عند اختيار الإعداد العام في الاستماع والتدريب. تُعرض المراجعة مع شرح القاعدة نفسه.','Listen & practise uses this when you choose the default. Review is part of the same rule stage.')}</p><label class="field">${T('حجم المشاهد','Scene size')}<select onchange="setPatternsImageMode(this.value)">${[['normal','كاملة','Full'],['compact','مصغرة','Compact'],['hidden','مخفية','Hidden']].map(([v,ar,en])=>`<option value="${v}" ${patternsImageMode===v?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label></section><section class="panel" id="offline-settings"><h2>${T('تطبيقك دون إنترنت','Your offline app')}</h2><p>${T('تُحفظ المشاهد التي تفتحها وتسجيلاتها بصوتين تلقائيًا عند توفر الاتصال. نزّل مجموعة كاملة لتضمن جاهزيتها قبل مغادرة الشبكة.','Opened scenes and both recordings are saved automatically while online. Download a complete collection before going offline.')}</p><button class="primary" id="install-app" onclick="EPOffline.install()">${T('تثبيت التطبيق','Install app')} ↓</button><p id="install-help" class="lesson-hint"></p><label class="field">${T('المحتوى الذي تريد تنزيله','Content to download')}<select id="offline-scope" onchange="EPOffline.showSize()"><option value="course">${T('الدروس المنشورة والقصص','Published lessons & stories')}</option><option value="library">${T('مكتبة الألف جملة بصوتيها وصورها','1,000 sentences: both voices & scenes')}</option><option value="all">${T('كل الوسائط المنتجة، بما فيها التوسعة','All produced media, including expansion')}</option></select></label><p class="offline-sizes" id="offline-size"></p><div class="offline-actions"><button class="secondary" id="offline-download" onclick="EPOffline.download()">${T('تنزيل المحتوى دون إنترنت','Download for offline use')}</button><button class="secondary" id="offline-cancel" onclick="EPOffline.cancel()" hidden>${T('إيقاف التنزيل','Stop download')}</button><button class="textlink" onclick="EPOffline.refreshStatus()">${T('فحص المحفوظ','Check saved content')}</button></div><progress class="offline-progress" id="offline-progress" max="100" value="0" aria-label="${T('تقدم التنزيل','Download progress')}"></progress><div class="offline-state" id="offline-status" role="status">${T('جارٍ فحص دعم المتصفح…','Checking browser support…')}</div><p>${T('عند نشر تحديث جديد تُحدّث الواجهة تلقائيًا بعد حفظ موضعك. تبقى التسجيلات المحفوظة الصالحة وتفضيلاتك وتقدمك.','A new release automatically updates the interface after saving your place. Valid downloaded recordings, preferences and progress are retained.')}</p></section><section class="panel"><h2>${T('بياناتك معك','Keep your progress')}</h2><p>${T('احتفظ بنسخة من تقدّمك وتفضيلاتك وعباراتك ومفرداتك وخرائطك المحلية قبل مسح بيانات المتصفح. الملف شخصي وغير مشفّر.','Back up progress, settings, phrases, vocabulary and local maps before clearing your browser. This personal file is unencrypted.')}</p><div class="buttonrow"><button class="secondary" onclick="exportPatternsProgress()">${T('تصدير نسخة احتياطية','Export backup')} ↓</button><label class="secondary">${T('استعادة نسخة','Restore backup')}<input type="file" accept="application/json" onchange="importPatternsProgress(this.files[0])"></label></div><p class="lesson-hint">${T('نسخة التقدم لا تحتوي الملفات الصوتية؛ تنزّل الوسائط من قسم العمل دون إنترنت.','A progress backup does not contain audio files; download media using the offline controls.')}</p></section><section class="panel"><h2>${T('الاستماع بصوتين','Two voices, one learning path')}</h2><p>${T('الصوتان الثابتان Adam وBella متاحان لكل جملة مسجلة، مع سرعات مختلفة وتوقيت كلمات مستقل. غيّر الصوت من المشغّل دون فقد موضعك.','Adam and Bella are available for every produced sentence, with speed controls and independent word timing. Switch voices in the player without losing your place.')}</p><div class="buttonrow"><button class="secondary" onclick="navigate('coach')">${T('افتح التدريب الآلي','Open guided listening')}</button><button class="secondary" onclick="navigate('references')">${T('افتح مكتبة الجمل','Open sentence library')}</button><button class="secondary" type="button" onclick="navigate('songs')">${T('♪ التدرّب بالأغاني','♪ Practise with songs')}</button></div><label class="setting-toggle"><input id="song-estimates-setting" type="checkbox" ${EP.prefs.songEstimates!==false?'checked':''} onchange="EP.set('songEstimates',this.checked)">${T('عرض التوقيت التقديري في الأغاني','Show estimated timing in songs')}</label></section></div>`};
const epRenderBefore=render;render=function(){epRenderBefore();EP.apply();EP.decorate();updateDesktopSidebar();if(page==='settings'&&window.EPOffline)EPOffline.refreshStatus()};
const epRenderLessonBefore=renderLesson;
renderLesson=function(){
 epRenderLessonBefore();
 const s=lessonScene(),anchor=$('.lesson-body .lesson-stage-heading');
 const meta=learningMeta(current.id);
 const rule=compact=>{
  const entry=EP.entry(s);
  return EP.rule(s,{compact,entry:{...entry,form:current.form,
   rule_ar:meta?.explanation_ar||current.meaning||entry?.rule_ar,
   rule_en:meta?.explanation_en||entry?.rule_en}});
 };
 if([0,1].includes(stage)){
  $('.lesson-body')?.insertAdjacentHTML('beforeend',`<div class="lesson-rule-listen"><button class="secondary lesson-rule-audio" data-no-instant-lookup onclick="replayLessonStageCue()">♪ ${T('اسمع شرح النمط','Hear the pattern explanation')}</button></div>`);
 }
 if(s){
  $('.translation')?.classList.add('ar-content');
  if(stage===0)anchor?.insertAdjacentHTML('afterend',`<div id="lesson-rule">${rule(true)}
   ${s.image?`<button type="button" class="textlink" data-no-instant-lookup data-scene-id="${H(s.id)}" onclick="openLinkedLearning('pattern-photos',current.id,{example:this.dataset.sceneId})">${T('مارس هذا المثال بالصورة','Practise this example with its photo')} ↗</button>`:''}</div>`);
  if([2,3].includes(stage)){
   const quiz=current.comparisonQuiz;
   anchor?.insertAdjacentHTML('afterend',`<details class="lesson-rule-reminder"><summary>${T('تذكير بالقاعدة','Rule reminder')} · <b class="pattern-form" dir="ltr">${H(current.form)}</b></summary>${rule(false)}${stage===2?bilingual(quiz?.ar||meta?.comparison_ar||current.compare,meta?.comparison_en||''):''}</details>`);
  }
  window.EPOffline?.rememberSentences(sentenceRows());
 }
 EP.decorate();
};
EP.decorate=function(){EP.apply();if(PILOT){EP.dataTranslations(CURRICULUM);EP.dataTranslations(PILOT);EP.dataTranslations(SUPPLEMENT)}if(REFERENCE_CORPUS&&!EP.corpusIndexed){for(const s of REFERENCE_CORPUS.sentences)EP.learningArabic.add(s.ar);EP.corpusIndexed=true}for(const node of document.querySelectorAll('.spoken-text,.scene-card h3,.sentence-strip b,.reviewline strong')){const text=node.dataset.spokenText||node.textContent.trim(),s=PILOT?.sentences.find(s=>s.en===text)||SUPPLEMENT?.sentences.find(s=>s.en===text);if(!s)continue;const fixed=new Set(EP.entry(s)?.highlight||[]);const spans=node.querySelectorAll('[data-word],[data-cue]');if(spans.length)spans.forEach((span,i)=>span.classList.toggle('pattern-token',fixed.has(i)));else if(node.dataset.epSentence!==s.id){node.dataset.epSentence=s.id;node.innerHTML=EP.words(s)}}for(const el of document.querySelectorAll('.translation,#coach-arabic,.reference-ar,.imported-examples p,.lesson-scene>span,.lesson-mini-grid small,.scene-caption,.example-row small'))el.classList.add('ar-content');for(const el of document.querySelectorAll('.bilingual [lang=ar]'))el.classList.add('ar-content');EP.localize();decorateEnglishUsage()};
let epDecorating=false;new MutationObserver(()=>{if(epDecorating)return;epDecorating=true;queueMicrotask(()=>{EP.decorate();epDecorating=false})}).observe(document.body,{childList:true,subtree:true});
