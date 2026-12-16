/* Archive labels are derived from the original brief, sentence and course tags. */
let sceneArchive, studioPage=0, studioAudio=null, studioMode='curriculum', studioLearningLevel='',studioCollection='';
const archiveReady=Promise.all([fetch('scene-archive.json').then(r=>r.ok?r.json():null).catch(()=>null),courseScriptsReady,learningLevelsReady]).then(([data])=>data);
const normalizeSceneQuery=value=>String(value).normalize('NFKD').toLowerCase()
 .replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا');
const scenePrompts={
 home:['What are they doing at home?','I think they are getting ready for the day.','What might they do next?','Maybe they will make breakfast together.'],
 study:['What might this person be studying?','They might be preparing for a lesson.','Could we study together?','Yes. Let’s start with one example.'],
 work:['What might they be discussing?','They might be planning their next task.','When should we meet again?','Let’s meet after lunch.'],
 travel:['Where might they be going?','They might be looking for the next bus or train.','Could you tell me where to go?','Of course. Let’s look at the signs.'],
 water:['What might they say near the water?','I think they are talking about the conditions.','Is it safe to swim here?','Let’s ask someone who works here.'],
 outdoors:['How would you describe the weather?','It looks like a good day to be outside.','Would you like to go for a walk?','Yes. Let’s find a quiet place.'],
 food:['What might they order or prepare?','They might want something to eat and drink.','What would you like?','I’d like something warm, please.'],
 shopping:['What might they be looking for?','They might be deciding what to buy.','How much does this cost?','Let me check the price for you.'],
 health:['What kind of help might this person need?','They might need to ask for advice.','Could I make an appointment?','Yes. What time works for you?'],
 social:['How might these people know each other?','They might be friends or neighbors.','Would you like to join us?','Yes, thank you. What are you planning?'],
 objects:['What could someone use this object for?','They might need it to finish a task.','Can I borrow it for a moment?','Of course. I can show you how to use it.'],
 everyday:['What could be happening here?','I think the people are getting ready to do something.','What should we do next?','Let’s talk about our options.']
};
function sceneStudioPage(){
 const topics=new Map([...(sceneArchive?.topics||[]),...(ideaLibrary?.topics||[])].map(topic=>[topic.id,topic]));
 const subtitle=studioMode==='curriculum'?T('اختر درسًا أو مراجعة وتدرّب بالصورة.','Choose a lesson or review to practise with its photo.'):T(
  'تعلّم من صورة واحدة، أو تأمّل تسلسل محادثة وابتكر حوارك.',
  'Learn from a single photo or explore a conversation sequence and write your own dialogue.');
 return head(T('مكتبة الصور الذكية','Smart photo library'),subtitle)+
  `<nav class="studio-tabs" aria-label="${T('أقسام مكتبة الصور','Photo library sections')}">
   <button type="button" class="secondary" data-studio-mode="curriculum" aria-pressed="${studioMode==='curriculum'}" onclick="setStudioMode('curriculum')">${T('صور الممارسة المنهجية','Coursebook practice photos')}</button>
   <button type="button" class="secondary" data-studio-section="site" aria-pressed="${studioMode!=='curriculum'}" onclick="setStudioMode('photos',this)">${T('صور مكتبة الموقع','Site photo library')}</button>
  </nav>`+(studioMode==='curriculum'?'':`<nav class="studio-tabs" aria-label="${T('تصفّح مكتبة الموقع','Browse the site library')}">
   <button type="button" class="secondary" data-studio-mode="photos" aria-pressed="${studioMode==='photos'}" onclick="setStudioMode(this.dataset.studioMode)">${T('تصفّح الصور','Browse photos')}</button>
   <button type="button" class="secondary" data-studio-mode="journeys" aria-pressed="${studioMode==='journeys'}" onclick="setStudioMode(this.dataset.studioMode)">${T('مشاهد المحادثات','Conversation scenes')}</button>
  </nav>`)+(studioMode==='journeys'?studioJourneysPage():
  `<section class="scene-detail" id="scene-studio-active" hidden></section>
  <dialog id="idea-zoom" aria-labelledby="idea-zoom-title" onclose="restoreIdeaZoom()"><div class="idea-zoom-header"><h2 id="idea-zoom-title"></h2><form method="dialog"><button class="secondary" aria-label="${T('إغلاق عرض المشهد','Close scene view')}">×</button></form></div><div class="idea-zoom-content"></div></dialog>
  <section class="scene-gallery" id="scene-studio-gallery">
  ${studioMode==='curriculum'?curriculumPhotoFilters():epSectionLinks(['creative','references'])+`
  <div class="toolbar"><input type="search" id="scene-studio-query" oninput="studioPage=0;paintSceneStudio()" placeholder="${T('مسبح، مكتبة، train…','Pool, library, قطار…')}" aria-label="${T('بحث المشاهد','Search scenes')}">
  <select id="scene-studio-topic" onchange="studioPage=0;paintSceneStudio()" aria-label="${T('موضوع المشهد','Scene topic')}"><option value="">${T('كل الموضوعات','All topics')}</option><option value="conversation">${T('مشاهد المحادثات','Conversation scenes')}</option>${[...topics.values()].map(t=>`<option value="${t.id}">${H(T(t.ar,t.en))}</option>`).join('')}</select>
  <label>${T('مستوى التعلّم','Learning level')}<select id="scene-studio-level" onchange="setStudioLearningLevel(this.value)">${learningLevelOptions(studioLearningLevel)}</select></label>
  <label>${T('المجموعة','Collection')}<select id="scene-studio-collection" onchange="studioCollection=this.value;studioPage=0;paintSceneStudio()">
   ${[['','كل الصور','All photos'],['speaking','مشاهد ممارسة التحدث','Speaking practice scenes'],['saved','صور لها حوارات محفوظة','Photos with saved dialogues']].map(([id,ar,en])=>
    `<option value="${id}" ${studioCollection===id?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label>
  ${smartLibraryFilters()}<button type="button" class="secondary" id="scene-studio-suggest" onclick="surpriseScene()">${T('اقترح مشهدًا','Suggest a scene')}</button></div>`}
  ${studioMode==='curriculum'?'':studioPicturePracticeControls()}
  <section id="studio-pattern-context"></section>
  ${studioMode==='curriculum'?'<section id="curriculum-unit-reviews" hidden></section>':''}
  <p id="scene-studio-count" role="status"></p>
  <div id="scene-studio-results" class="scene-studio-grid"></div><div class="buttonrow" id="scene-studio-pagination">
   <button class="secondary" id="scene-studio-prev" onclick="studioPage--;paintSceneStudio()">${T('السابق','Previous')}</button>
   <button class="secondary" id="scene-studio-next" onclick="studioPage++;paintSceneStudio()">${T('التالي','Next')}</button></div>
  ${studioMode==='curriculum'?studioPicturePracticeControls():''}</section>`);
}
function curriculumPhotoFilters(){
 const practices=(curriculumPhotos||[]).map(scene=>scene.curriculum);
 const books=new Map(practices.map(row=>[row.bookId,row]));
 const units=new Map(practices.map(row=>[row.unitId,row]));
 return `<div class="toolbar"><input type="search" id="scene-studio-query" oninput="studioPage=0;paintSceneStudio()"
  placeholder="${T('ابحث في دروس الكتب','Search coursebook lessons')}" aria-label="${T('بحث المشاهد','Search scenes')}">
  <label>${T('المستوى والكتاب','Level and book')}<select id="curriculum-photo-book" onchange="$('#curriculum-photo-unit').value='';studioPage=0;paintSceneStudio()">
   <option value="">${T('جميع الكتب','All books')}</option>
   ${[...books].map(([id,row])=>`<option value="${H(id)}">${H(row.level+' · '+T(row.book.ar,row.book.en))}</option>`).join('')}</select></label>
  <label>${T('الوحدة','Unit')}<select id="curriculum-photo-unit" onchange="studioPage=0;paintSceneStudio()">
   <option value="">${T('جميع الوحدات','All units')}</option>
   ${[...units].map(([id,row])=>`<option value="${H(id)}">${books.size>1?H(row.level+' · '):''}${H(T(row.unit.ar,row.unit.en))}</option>`).join('')}</select></label>
  <label>${T('نوع الممارسة','Practice type')}<select id="curriculum-photo-type" onchange="studioPage=0;paintSceneStudio()">
   <option value="">${T('جميع الأنواع','All types')}</option>
   <option value="lesson">${T('دروس','Lessons')}</option><option value="review">${T('مراجعة','Review')}</option>
   <option value="assessment">${T('تقييم مستقل','Independent assessment')}</option></select></label>
  <button type="button" class="secondary" id="scene-studio-suggest" onclick="surpriseScene()">${T('اقترح مشهدًا','Suggest a scene')}</button></div>`;
}
function curriculumPhotoLabel(practice){
 if(practice.type==='assessment')return [practice.level,practice.assessmentId].join(' · ');
 const title=practice.type==='review'?T('مراجعة','Review'):practice.lessons.map(lesson=>lesson.id).join(', ');
 return [practice.level,T(practice.unit.ar,practice.unit.en),title].join(' · ');
}
function matchingCurriculumPhotos(tokens,{all=false,type=$('#curriculum-photo-type')?.value}={}){
 const book=!all&&$('#curriculum-photo-book')?.value,unit=!all&&$('#curriculum-photo-unit')?.value;
 return (curriculumPhotos||[]).filter(scene=>{
  const practice=scene.curriculum;
  if(!practice||book&&book!==practice.bookId||unit&&unit!==practice.unitId||!all&&type&&type!==practice.type)return false;
  const text=normalizeSceneQuery([scene.id,practice.assessmentId,scene.ar,scene.en,practice.level,practice.unit.en,practice.unit.ar,
   ...practice.lessons.flatMap(lesson=>[lesson.id,lesson.en,lesson.ar]),...scene.words.flatMap(word=>[word.en,word.ar])].join(' '));
  return tokens.every(token=>text.includes(token));
 });
}
function paintCurriculumReviews(query){
 const host=$('#curriculum-unit-reviews');
 const units=new Map();
 if($('#curriculum-photo-type').value==='review'){
  const tokens=normalizeSceneQuery(query).trim().split(/\s+/).filter(Boolean);
  for(const scene of matchingCurriculumPhotos(tokens,{type:''})){
   const {unitId,unit,reviewQuestions,questions}=scene.curriculum;
   if(!reviewQuestions?.length)continue;
   if(!units.has(unitId))units.set(unitId,{unit,turns:[]});
   reviewQuestions.forEach((question,index)=>units.get(unitId).turns.push({scene,question,step:questions.length+index}));
  }
 }
 host.hidden=!units.size;
 host.innerHTML=[...units.values()].map(({unit,turns})=>`<details class="panel">
  <summary>${H(T('مراجعة '+unit.ar,unit.en+' review'))}</summary>
  <div class="buttonrow">${turns.map(({scene,question,step})=>`<button type="button" class="secondary"
   data-review-scene="${H(scene.id)}" data-review-step="${step}" onclick="openCurriculumReviewTurn(this)">${H(T(question.ar,question.en))}</button>`).join('')}</div></details>`).join('');
}
async function openCurriculumReviewTurn(button){
 const {reviewScene,reviewStep}=button.dataset;
 sceneAssistantVisibility.set(reviewScene,true);
 sceneAssistantSteps.set(reviewScene,Number(reviewStep));
 sceneAssistantFocusWords.delete(reviewScene);
 await openSmartScene(reviewScene);
 if(studioActiveId===reviewScene)showSceneAssistantQuestions();
}
function sceneGalleryCard(id,picture,title,level,open){
 return `<article class="panel"><button type="button" class="scene-gallery-card" data-scene-card="${H(id)}" onclick="${open}(this.dataset.sceneCard)">
  <span class="scene-gallery-thumb">${picture}</span><b>${H(title)}</b><small>${H(level)}</small></button></article>`;
}
function sceneGalleryReturnButton(close,label=T('العودة إلى تصفّح الصور','Back to photos')){
 return `<button type="button" class="secondary scene-gallery-return" onclick="${close}()">${label}</button>`;
}
function returnToSceneGallery(gallery,detail,id,fallback='input'){
 stopSpeech();
 clearIdeaFlash();
 ideaFrameObserver?.disconnect();
 if($('#idea-zoom')?.open)$('#idea-zoom').close();
 $('#idea-zoom .idea-zoom-content')?.replaceChildren();
 detail.hidden=true;
 detail.replaceChildren();
 gallery.hidden=false;
 (gallery.querySelector(`[data-scene-card="${CSS.escape(id)}"]`)||gallery.querySelector(fallback))?.focus();
}
function setStudioMode(mode,section){
 if(mode===studioMode)return;
 studioMode=mode;studioPage=0;studioActiveId=null;studioWordScene=null;studioOpenEpoch++;
 if(mode==='curriculum'){studioPattern=null;studioPurpose=''}
 clearIdeaFlash();
 render();
 $(section?'[data-studio-section="site"]':`[data-studio-mode="${mode}"]`)?.focus();
}
function studioMatches({all=false,curriculum=studioMode==='curriculum'}={}){
 const tokens=normalizeSceneQuery(all?'':$('#scene-studio-query')?.value||'').trim().split(/\s+/).filter(Boolean);
 if(curriculum)return matchingCurriculumPhotos(tokens,{all}).map(scene=>({
  item:scene,row:{id:scene.id,pattern_ids:scene.patterns.map(pattern=>pattern.id)},scene,level:scene.curriculum.level
 }));
 const topic=!all&&$('#scene-studio-topic')?.value, topics=new Map(sceneArchive?.topics.map(t=>[t.id,t])||[]);
 const collection=all?'':studioCollection;
 const sentences=new Map([...(PILOT?.sentences||[]),...(REFERENCE_CORPUS?.sentences||[]),...(SUPPLEMENT?.sentences||[])].map(s=>[s.id,s]));
 const dialogues=new Map((PILOT?.dialogues||[]).map(dialogue=>[dialogue.id,dialogue]));
 const saved=new Set(collection==='saved'?ideaArchive.map(entry=>scenePhotoKey(entry.sceneId)):[]);
 const inCollection=id=>collection!=='saved'||saved.has(id);
 const inContext=row=>all||matchesStudioContext(row);
 const originals=(collection==='speaking'?[]:sceneArchive?.scenes||[]).flatMap(item=>{
  const row=sentences.get(item.id);
  if(!row||!inCollection(item.id)||!inContext(row)||topic&&!item.topics.includes(topic))return [];
  if(!tokens.length)return [{item,row,level:sentenceLearningLevel(row)}];
  const labels=item.topics.flatMap(id=>[topics.get(id).ar,topics.get(id).en]);
  const words=studioVocabulary?.[item.id]?.words.filter(hasIdeaPoint).flatMap(word=>[word.en,word.ar])||[];
  const text=normalizeSceneQuery([row.id,row.en,row.ar,item.description,item.descriptionAr,...item.keywords,...labels,...words].join(' '));
  return tokens.every(word=>text.includes(word))?[{item,row,level:sentenceLearningLevel(row)}]:[];
 });
 const visualPractice=(ideaLibrary?.scenes||[]).flatMap(scene=>{
  if(scene.curriculum)return [];
  const location=dialogueSceneLocations.get(scene.id);
  if(!inCollection(scene.id)||topic&&(topic==='conversation'?!location:scene.topic!==topic))return [];
  const dialogue=dialogues.get(location?.id);
  const row={id:scene.id,pattern_ids:scene.patterns.map(pattern=>pattern.id)};
  if(!inContext(row))return [];
  if(!tokens.length)return [{item:scene,row,scene,level:sceneLearningLevel(scene)}];
  const text=normalizeSceneQuery([scene.id,scene.en,scene.ar,scene.sentenceEn,scene.sentenceAr,scene.taskEn,scene.taskAr,
   ...scene.patterns.flatMap(pattern=>[pattern.en,pattern.ar]),dialogue?.en,dialogue?.ar,
   ...scene.words.flatMap(word=>[word.en,word.ar])].join(' '));
  return tokens.every(word=>text.includes(word))?[{item:scene,row,scene,level:sceneLearningLevel(scene)}]:[];
 });
 const levels=Object.keys(learningLevelNames);
 const rank=new Map(learningLevels.dialogueOrder.map((id,index)=>[id,index]));
 const firstScenes=new Map(learningLevels.starterScenes.map((id,index)=>[id,index]));
 const priority=({row})=>{
  const dialogueRank=rank.get(dialogueSceneLocations.get(row.id)?.id)??Infinity;
  return firstScenes.get(row.id)??(firstScenes.size+dialogueRank);
 };
 return [...originals,...visualPractice].filter(row=>all||!studioLearningLevel||row.level===studioLearningLevel)
  .sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||
   (!all&&studioPattern?Number(Boolean(a.scene))-Number(Boolean(b.scene)):0)||priority(a)-priority(b));
}

const studioPracticeDefaults={scope:'filtered',difficulty:'study',order:'library'};
const studioPracticeSeen=new Set();
const studioPracticeProgress='patterns-studio-picture-progress';
try{
 const ids=JSON.parse(localStorage.getItem(studioPracticeProgress)||'[]');
 if(Array.isArray(ids))for(const id of ids)if(typeof id==='string')studioPracticeSeen.add(id);
}catch{}

function studioPicturePracticeControls(){
 const prefs=EPFilters.read('studio-picture-practice',studioPracticeDefaults);
 const field=(name,ar,en,options)=>`<label>${T(ar,en)} <select name="${name}">${options.map(([value,ar,en])=>
  `<option value="${value}" ${prefs[name]===value?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label>`;
 return `<div class="studio-picture-practice" id="studio-picture-practice" onchange="saveStudioPicturePractice()">
  ${EPPractice.actions('openStudioCreativePractice',{attributes:'data-studio-picture-practice',scope:T('جمل صور مكتبة الصور الذكية','Sentences from the smart photo library')})}
  ${field('scope','مجموعة التمرين','Photo set',[
   ['filtered','الصور المطابقة للفلاتر','Photos matching the filters'],['all',studioMode==='curriculum'?'كل صور الممارسة المنهجية':'كل صور المكتبة',studioMode==='curriculum'?'All coursebook practice photos':'All library photos']])}
  ${field('difficulty','الصعوبة','Difficulty',[
   ['study','أساسي · عبارات متمايزة','Standard · Distinct sentences'],['challenge','تحدٍّ · عبارات متقاربة','Challenge · Similar sentences']])}
  ${field('order','ترتيب الصور','Photo order',[
   ['library','ترتيب المكتبة','Library order'],['shuffle','عشوائي','Shuffle']])}</div>`;
}

function saveStudioPicturePractice(){
 const fields=$('#studio-picture-practice')?.querySelectorAll('select')||[];
 if(fields.length)EPFilters.save('studio-picture-practice',Object.fromEntries([...fields].map(field=>[field.name,field.value])));
}

function studioPracticeRow({item,row,scene,level},dialogues){
 const base={practiceTopics:item.topics||[scene?.topic],practicePatterns:smartSentencePatterns(row),practiceLevel:level};
 if(!scene)return {...row,...base,practiceHint:item.description,practiceHintAr:item.descriptionAr};
 const location=dialogueSceneLocations.get(scene.id),dialogue=dialogues.get(location?.id);
 const line=dialogue?.lines[location?.turn];
 const matchesLine=line&&EPEnglish.sameSpeech(line.en,scene.sentenceEn);
 const turn=matchesLine&&dialogue.audio?.turns?.[location.turn];
 const focus=matchesLine?line.focus??line.patterns.flatMap(id=>
  EPTeaching.indices(line.en,dialogueAnchors[id])):[];
 const title=dialogueCategories[dialogue?.category];
 return {...base,id:scene.id,photo:scene.path,en:scene.sentenceEn,ar:scene.sentenceAr,
  practiceTopics:[...base.practiceTopics,...(dialogue?.category?[dialogue.category]:[])],practiceDialogue:location?.id,
  practiceFocus:focus,practiceAlternates:scene.patterns.map(pattern=>pattern.en).filter(Boolean),practiceSceneId:scenePhotoKey(scene.id),
  practiceSentenceRecording:turn?.end_ms>turn?.start_ms?{path:dialogue.audio.path,start_ms:turn.start_ms,end_ms:turn.end_ms}:null,
  practicePurpose:dialogue?{en:scene.taskEn,ar:scene.taskAr}:null,
  practiceActions:scene.words.filter(word=>word.kind==='action').map(word=>word.en),
  practiceHint:dialogue?scene.taskEn||title?.[1]:'',practiceHintAr:dialogue?scene.taskAr||title?.[0]:''};
}

function openStudioCreativePractice(kind,trigger){
 return openStudioPractice(kind,trigger,trigger.dataset.studioPracticeScene);
}
function openStudioPicturePractice(trigger,startId,{direct=false}={}){
 return openStudioPractice('pictures',trigger,startId,{direct});
}
async function openStudioPractice(kind,trigger,startId,{direct=false}={}){
 await Promise.allSettled(studioMode==='curriculum'?[loadCurriculumPhotos()]:
  [archiveReady,pilotReady,loadIdeaLibrary(),referenceDataReady,supplementReady,dialogueArchiveReady]);
 if(page!=='scene-studio'||studioMode==='journeys'||!direct&&startId&&studioActiveId!==startId)return false;
 if(!trigger?.isConnected)trigger=$(!direct&&startId?'[data-studio-practice-scene]':'[data-studio-picture-practice]');
 const prefs=EPFilters.read('studio-picture-practice',studioPracticeDefaults);
 const dialogues=new Map((PILOT?.dialogues||[]).map(dialogue=>[dialogue.id,dialogue]));
 const all=studioMatches({all:true}).filter(entry=>entry.scene?.curriculum?.type!=='assessment').map(entry=>studioPracticeRow(entry,dialogues));
 const photos=new Map(all.map(row=>[row.id,row]));
 const rows=prefs.scope==='all'?all:studioMatches().map(({row})=>photos.get(row.id)).filter(Boolean);
 if(startId&&!rows.some(row=>row.id===startId)&&photos.has(startId))rows.unshift(photos.get(startId));
 if(!rows.length){if(!direct)toast(T('لا توجد صور مطابقة للفلاتر الحالية.','No photos match the current filters.'));return false}
 const shared=document.body.dataset.sharedPlan==='service';
 const pictures=kind==='pictures',index=rows.findIndex(row=>row.id===startId);
 if(!pictures&&index>0)rows.unshift(...rows.splice(index,1));
 return openCreativeActivity(kind,rows,{
  gallery:pictures?{startId,challenge:prefs.difficulty==='challenge',shuffle:prefs.order==='shuffle'}:undefined,
  alternatives:pictures?all:[],seen:pictures&&!shared?studioPracticeSeen:new Set(),trigger,
  exitLabel:T('العودة إلى مكتبة الصور','Back to the photo library'),onStart:stopSpeech,
  onCorrect(){if(pictures&&!shared)try{localStorage.setItem(studioPracticeProgress,JSON.stringify([...studioPracticeSeen]))}catch{}}
 });
}
function setStudioLearningLevel(level){
 studioLearningLevel=level;
 studioPage=0;
 paintSceneStudio();
}
function refreshSavedPhotoResults(){
 if(page==='scene-studio'&&studioMode==='photos'&&studioCollection==='saved')paintSceneStudio();
}
function paintSceneStudio(){
 if(studioMode==='journeys'){paintStudioJourneys();return}
 if(!$('#scene-studio-results'))return;
 const query=$('#scene-studio-query');
 if(studioMode==='curriculum'){
  EPFilters.controls('curriculum-photos',query.closest('.toolbar'),{
   query,book:$('#curriculum-photo-book'),unit:$('#curriculum-photo-unit'),type:$('#curriculum-photo-type')
  },()=>{studioPage=0;paintSceneStudio()});
  paintCurriculumReviews(query.value);
 }else{
 const filters=EPFilters.controls('photo-library',query.closest('.toolbar'),{
  query,topic:$('#scene-studio-topic'),level:$('#scene-studio-level'),collection:$('#scene-studio-collection'),
  pattern:$('#studio-pattern'),purpose:$('#studio-purpose')
 },()=>{studioPage=0;paintSceneStudio()});
 studioLearningLevel=filters.level;studioCollection=filters.collection;
 if(!document.body.dataset.linkedLearning||$('#studio-pattern').options.length>1)studioPattern=Number(filters.pattern)||null;
 studioPurpose=filters.purpose;
 }
 const matches=studioMatches(), total=Math.max(1,Math.ceil(matches.length/24));
 studioPage=Math.max(0,Math.min(studioPage,total-1));
 $('#scene-studio-count').textContent=matches.length
  ?studioMode==='curriculum'&&total===1?T(`${matches.length} مشهد`,`${matches.length} scenes`):
   T(`${matches.length} مشهد · صفحة ${studioPage+1} من ${total}`,`${matches.length} scenes · Page ${studioPage+1} of ${total}`)
  :studioMode!=='curriculum'||curriculumPhotos?T('لا توجد صور مطابقة.','No matching photos.'):
   curriculumPhotoRequest?T('جارٍ تحميل صور الدروس…','Loading coursebook photos…'):
    T('تعذّر تحميل الصور.','The coursebook photos could not load.');
 $('#scene-studio-pagination').hidden=studioMode==='curriculum'&&total===1;
 $('#scene-studio-prev').disabled=studioPage===0;
 $('#scene-studio-next').disabled=studioPage+1>=total;
 const topics=new Map(sceneArchive?.topics.map(t=>[t.id,t])||[]);
 mapResults($('#scene-studio-results'),matches,m=>m.scene||m.row||m.item);$('#scene-studio-results').epMapPage=()=>matches.slice(studioPage*24,studioPage*24+24).map(m=>m.scene||m.row||m.item);$('#scene-studio-results').innerHTML=matches.slice(studioPage*24,studioPage*24+24).map(({item,row,scene,level},index)=>{
  const {ar,en}=scene||topics.get(item.topics[0]);
  const subtitle=scene?.curriculum?curriculumPhotoLabel(scene.curriculum):learningLevelLabel(level);
  return sceneGalleryCard(item.id,scene?ideaPicture(scene,Boolean(scene.curriculum),index===0):studioPicture(row,ar,en),T(ar,en),subtitle,'openStudioScene');
 }).join('')+(studioMode==='curriculum'&&!curriculumPhotos&&!curriculumPhotoRequest?
  `<button type="button" class="secondary" onclick="loadCurriculumPhotos();paintSceneStudio()">${T('أعد محاولة التحميل','Retry loading photos')}</button>`:'');
 prepareSmartSelection();
}
function studioPicture(row,ar,en){
 return pilotScene({...row,en,ar,context:''});
}
async function copySceneAiPrompt(button,success=T('نُسخ الطلب. الصقه في مساعدك المفضل.','Prompt copied. Paste it into your preferred assistant.')){
 const panel=button.closest('.scene-ai'),box=panel.querySelector('[data-scene-ai-prompt]'),status=panel.querySelector('[data-scene-ai-status]');
 try{await navigator.clipboard.writeText(box.value);status.textContent=success;box.hidden=true}
 catch{box.hidden=false;box.focus();box.select();status.textContent=T('حُدّد النص. انسخه يدويًا.','Text selected. Copy it manually.')}
}
async function surpriseScene(){
 const gallery=$('#scene-studio-gallery'),epoch=studioOpenEpoch;
 if(!gallery||gallery.hidden)return;
 if(studioMode!=='curriculum')await loadStudioVocabulary();
 if(!gallery.isConnected||gallery.hidden||epoch!==studioOpenEpoch)return;
 const matches=studioMatches();
 const withWords=matches.map(entry=>({id:entry.item.id,words:entry.scene?.words||studioVocabulary?.[entry.item.id]?.words||[]}))
  .filter(entry=>entry.words.length);
 const labelled=withWords.filter(entry=>entry.words.some(hasIdeaPoint));
 const candidates=labelled.length?labelled:withWords;
 if(!candidates.length){
  toast(T('لا توجد مشاهد بمفردات متاحة ضمن هذه الفلاتر.','No scenes with available vocabulary match these filters.'));
  return;
 }
 return openStudioScene(candidates[Math.floor(Math.random()*candidates.length)].id);
}
function openStudioScene(id){return openSmartScene(id)}
function playStudioSentence(id,voice){
 const scene=studioWordScene,row=dialogueScene(id);
 const recording=row?.recordings?.[voice];
 if(scene?.sentenceId!==id||!recording?.path)return;
 stopSpeech();
 if(ideaSequence||ideaSelected!==null)setIdeaWordMode(ideaWordMode==='flash'?'visible':ideaWordMode);
 const audio=new Audio(recording.path),host=$('#scene-studio-active');
 studioAudio=audio;
 audio.playbackRate=state.rate||1;
 const words=host.querySelectorAll('[data-studio-word]');
 const overlay=$('#idea-scene-viewer .studio-scene-cue');
 const cues=recording.words||[];
 const transcript=(recording.text||row.en).trim().split(/\s+/);
 const spokenWords=cues.map((cue,index)=>cue.text||transcript[index]||'');
 const wordsInCue=text=>EPVocabulary.tokens(text).map(EPVocabulary.normalize);
 const cueTerms=spokenWords.flatMap((text,cueIndex)=>wordsInCue(text).map(term=>({term,cueIndex})));
 const vocabulary=cues.map(()=>new Set());
 scene?.words.forEach((word,index)=>{
  const parts=wordsInCue(word.en);
  if(!parts.length)return;
  cueTerms.forEach((_,start)=>{
   if(parts.every((part,offset)=>cueTerms[start+offset]?.term===part))
    parts.forEach((_,offset)=>vocabulary[cueTerms[start+offset].cueIndex].add(index));
  });
 });
 let frame=0,last=-1;
 const paint=index=>{
  if(index===last)return;
  last=index;
  const spoken=spokenWords[index]||'';
  if(overlay){overlay.textContent=spoken;overlay.hidden=!spoken}
  words.forEach((word,i)=>word.classList.toggle('speaking',i===index));
  host.querySelectorAll('[data-idea-vocab]').forEach(item=>item.classList.toggle('studio-speaking',Boolean(vocabulary[index]?.has(+item.dataset.ideaVocab))));
  overlay?.parentElement.querySelectorAll('.idea-map-point').forEach(point=>point.classList.toggle('studio-speaking',Boolean(vocabulary[index]?.has(+point.dataset.word))));
 };
 const tick=()=>{
  if(audio.paused||audio.ended||studioAudio!==audio){paint(-1);return}
  const ms=audio.currentTime*1000;
  paint(cues.findIndex(cue=>cue.start_ms<=ms&&ms<cue.end_ms));
  frame=requestAnimationFrame(tick);
 };
 const clear=()=>{cancelAnimationFrame(frame);paint(-1)};
 audio.addEventListener('playing',()=>{cancelAnimationFrame(frame);tick()});
 for(const event of ['pause','ended','waiting','error'])audio.addEventListener(event,clear);
 audio.play().catch(()=>toast(T('تعذّر تشغيل الصوت.','Audio could not play.')));
}
labels['scene-studio']='مكتبة الصور الذكية';
if(location.hash==='#scene-studio')page=pageFromHash();
const stopSpeechBeforeStudio=stopSpeech;
stopSpeech=function(options){studioAudio?.pause();stopSpeechBeforeStudio(options)};
const renderBeforeSceneStudio=render;
render=function(){
 studioAudio?.pause();
 if(typeof clearIdeaFlash==='function'){clearIdeaFlash();ideaFrameObserver?.disconnect()}
 if(page!=='scene-studio'){loadIdeaLibrary();renderBeforeSceneStudio();return}
 const wide=studioMode==='curriculum'&&studioActiveId&&$('#idea-zoom')?.open;
 releaseDialoguePlayer();stopSpeech();nav();
 if(studioMode==='curriculum')loadCurriculumPhotos();
 else if(studioMode==='photos')loadIdeaLibrary();
 $('#app').innerHTML=sceneStudioPage();
 if(wide)$('#idea-zoom').showModal();
 paintSceneStudio();EP.decorate();
 if(studioMode==='photos'&&!studioVocabulary)loadStudioVocabulary().then(()=>{
  if(page==='scene-studio'&&$('#scene-studio-query')?.value)paintSceneStudio();
 });
};
archiveReady.then(data=>{sceneArchive=data;if(page==='scene-studio'&&studioMode!=='curriculum')render()});
pilotReady.then(()=>{if(page==='scene-studio'&&studioMode!=='curriculum')paintSceneStudio()});
Promise.all([dialogueArchiveReady,pilotReady,dialoguePlanReady]).then(()=>{if(page==='scene-studio'&&studioMode!=='curriculum')paintSceneStudio()});
function playStudioDialogueTurn(id){
 const location=dialogueSceneLocations.get(id);
 const dialogue=PILOT?.dialogues.find(row=>row.id===location?.id);
 if(dialogue)playStudioDialogueRange(dialogue,location.turn,location.turn,$('#scene-studio-active'));
}
function playStudioDialogueRange(dialogue,from,to,host,byTurn=false,rate=state.rate||1){
 const turns=dialogue?.audio?.turns;
 if(!turns?.[from]||!turns[to]||!host)return;
 stopSpeech();
 const audio=new Audio(dialogue.audio.path);
 studioAudio=audio;
 let frame=0;
 audio.playbackRate=rate;
 audio.currentTime=turns[from].start_ms/1000;
 const spans=Array.from({length:to-from+1},(_,index)=>{
  const line=byTurn?host.querySelector(`[data-studio-dialogue-turn="${from+index}"]`):host;
  return [...(line?.querySelectorAll('[data-dialogue-word]')||[])];
 });
 const paint=()=>{
  const ms=audio.currentTime*1000;
  if(!audio.paused&&ms>=turns[to].end_ms)audio.pause();
  spans.forEach((words,offset)=>{
   const index=audio.paused?-1:turns[from+offset].words.findIndex(word=>word.start_ms<=ms&&ms<word.end_ms);
   words.forEach((word,i)=>word.classList.toggle('speaking',index===i));
  });
 };
 const tick=()=>{
  paint();
  if(!audio.paused&&studioAudio===audio)frame=requestAnimationFrame(tick);
 };
 audio.addEventListener('playing',()=>{cancelAnimationFrame(frame);tick()});
 audio.addEventListener('pause',()=>{cancelAnimationFrame(frame);paint()});
 audio.play().catch(()=>toast(T('تعذّر تشغيل الصوت.','Audio could not play.')));
}
