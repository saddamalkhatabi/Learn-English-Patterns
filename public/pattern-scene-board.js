function mountPatternSceneBoard(pattern,catalog,dialogues,board,host){
 const records=catalog.map(entry=>patternPracticeScene(entry,pattern.id,dialogues));
 const entries=new Map(records.map(scene=>[scene.id,scene]));
 const topics=new Map([...(sceneArchive?.topics||[]),...(ideaLibrary?.topics||[])].map(topic=>[topic.id,topic]));
 const patternTopics=new Set(records.filter(scene=>scene.direct).flatMap(scene=>scene.topics));
 const purpose=EPPurposes.forPattern(pattern.id);
 const purposeName=EPPurposes.get(purpose);
 const level=learningLevels.patterns[pattern.id];
 const favoritesKey='patterns-scene-favorites:'+pattern.id;
 let favorites=new Set();
 try{
  const saved=JSON.parse(localStorage.getItem(favoritesKey)||'[]');
  if(Array.isArray(saved))favorites=new Set(saved.filter(id=>entries.has(id)));
 }catch{}
 const sources=[
  ['suggested','مقترحة لهذا النمط','Suggested for this pattern'],
  ['pattern','شواهد النمط الأصلية','Original pattern examples'],
  ['new','سياقات جديدة للتطبيق','New contexts for practice'],
  ['library','كل صور المكتبة','All library photos'],
  ['favorites','المفضّلة لهذا النمط','Favorites for this pattern']
 ];
 host.innerHTML=`<section class="pattern-scene-board coaching-controls" aria-labelledby="pattern-scene-heading">
  <header class="pattern-board-heading">
   <div><h2 id="pattern-scene-heading" data-set-heading tabindex="-1">${T('لوحة الممارسة بالصور','Photo practice board')}</h2>
    <p class="pattern-board-form" lang="en" dir="ltr">${H(pattern.form)}</p></div>
   <div class="buttonrow" data-no-instant-lookup>
    <button type="button" class="primary" data-board-present>${T('اعرض اللوحة للمشاركة','Present the board')}</button>
    <button type="button" class="secondary" data-board-edit hidden>${T('تعديل المجموعة','Edit the set')}</button>
    <button type="button" class="secondary" data-set-copy="prompt"></button>
    <button type="button" class="secondary" data-set-copy="link">${T('انسخ رابط المجموعة للعرض','Copy presentation link')}</button>
    <p data-practice-copy-status role="status"></p>
   </div>
  </header>
  <section class="pattern-board-settings" aria-label="${T('إعدادات الجولة','Round settings')}">
   <label>${T('طريقة الممارسة','Practice with')}<select data-set-audience data-native-select>
    <option value="ai">${T('مساعد ذكي · تعلّم ذاتي','AI assistant · Self-study')}</option>
    <option value="group">${T('زملائي · عصف ذهني جماعي','Classmates · Group brainstorm')}</option></select></label>
   <label>${T('هدف الجولة','Round goal')}<select data-set-goal data-native-select>${practiceGoalOptions(patternSetGoals,board.goal)}</select></label>
  </section>
  <section class="pattern-board-brief" aria-label="${T('بداية الجولة','Start this round')}">
   <div>
    <p class="pattern-board-purpose">${H(T(purposeName.ar,purposeName.en))}${level?' · '+H(level):''}</p>
    <h3 data-board-goal></h3>
    <p data-board-start></p>
    <p data-board-follow></p>
   </div>
   <div class="pattern-board-audience">
    <b data-board-audience></b>
    <p data-board-instructions></p>
    <p class="pattern-board-opener" data-board-opener lang="en" dir="ltr"></p>
   </div>
  </section>
  <p class="pattern-board-empty" data-board-empty>${T('أضف من صورتين إلى ست صور من المكتبة أدناه، أو اطلب اقتراح مجموعة. تظهر هنا مرتّبة وجاهزة للعرض مع أرقامها.',
   'Choose two to six photos below, or ask for a suggested set. They will appear here in numbered presentation order.')}</p>
  <ol class="pattern-board-scenes" data-set-preview></ol>
  <div class="pattern-board-share" data-no-instant-lookup>
   ${practiceCopyFields({status:false})}
  </div>
 </section>
 <section class="coaching-card pattern-board-picker" aria-labelledby="pattern-picker-heading">
  <header><h2 id="pattern-picker-heading">${T('اختر مشاهد الجولة','Choose your scenes')}</h2>
   <p>${T('ابدأ بشاهد من الدرس ثم جرّب النمط في مواقف أخرى. تُرتّب المقترحات حسب غرض التعبير وموضوع المشهد والمستوى وهدف الجولة.',
    'Start with a course example, then try the pattern in other situations. Suggestions consider the communication purpose, scene topic, level and round goal.')}</p></header>
  <div class="pattern-picker-filters" data-no-instant-lookup>
   <label>${T('نوع الصور','Photo source')}<select data-set-source data-native-select>${practiceGoalOptions(Object.fromEntries(sources.map(([id,ar,en])=>[id,[ar,en]])),'suggested')}</select></label>
   <label>${T('الموضوع','Topic')}<select data-set-topic data-native-select><option value="">${T('كل الموضوعات','All topics')}</option>
    ${[...topics.values()].map(topic=>`<option value="${H(topic.id)}">${H(T(topic.ar,topic.en))}</option>`).join('')}</select></label>
   <label>${T('مستوى المثال','Example level')}<select data-set-level data-native-select>${learningLevelOptions()}</select></label>
   <label>${T('ابحث في الصور','Search photos')}<input type="search" data-set-query></label>
  </div>
  <div class="buttonrow coaching-selection-summary" data-no-instant-lookup>
   <p data-set-selection role="status"></p>
   <button type="button" class="secondary" data-set-suggest>${T('اقترح مشاهد متنوعة','Suggest a mix of scenes')}</button>
   <button type="button" class="secondary" data-show-selection>${T('انتقل إلى اللوحة','Go to the board')}</button>
  </div>
  <p data-set-count role="status"></p>
  <div class="pattern-picker-scenes" data-set-results></div>
  <div class="buttonrow" data-no-instant-lookup>
   <button type="button" class="secondary" data-set-page="-1">${T('الصور السابقة','Previous photos')}</button>
   <button type="button" class="secondary" data-set-page="1">${T('الصور التالية','Next photos')}</button>
  </div>
 </section>`;
 const get=selector=>host.querySelector(selector);
 const source=get('[data-set-source]'),topic=get('[data-set-topic]'),difficulty=get('[data-set-level]'),query=get('[data-set-query]');
 const preview=get('[data-set-preview]'),results=get('[data-set-results]'),heading=get('[data-set-heading]');
 const show=get('[data-show-selection]'),suggest=get('[data-set-suggest]');
 const openPresentation=get('[data-board-present]'),editPresentation=get('[data-board-edit]');
 const pages=[...host.querySelectorAll('[data-set-page]')],copy=[...host.querySelectorAll('[data-set-copy]')];
 const audience=get('[data-set-audience]'),goal=get('[data-set-goal]');
 const root=host.closest('.pattern-practice');
 const kind=scene=>scene.direct?T('شاهد من الدرس','Original pattern example'):T('سياق جديد للتطبيق','New context for practice');
 let ranked,filtered=[],offset=0;
 audience.value=board.audience;

 function paintBrief(){
  const [ar,en]=patternSetGoals[board.goal];
  get('[data-board-goal]').textContent=T(ar,en);
  get('[data-board-start]').textContent=T(...patternSceneGoals(board.goal));
  get('[data-board-follow]').textContent=T(...patternPracticeStarters[purpose]);
  get('[data-board-opener]').textContent=patternRoundOpeners[board.goal];
  const group=board.audience==='group';
  get('[data-board-audience]').textContent=group?T('عصف ذهني جماعي','Group brainstorm'):T('تعلّم ذاتي مع مساعد ذكي','Self-study with AI');
  get('[data-board-instructions]').textContent=group?
   T('خذوا لحظة للتأمّل. يبدأ أحدكم بفكرة، ويسأل الثاني سؤال متابعة، ويجرّب الثالث النمط في صورة أخرى.',
    'Take a moment to look. One person suggests an idea, another asks a follow-up, and a third tries the pattern in another scene.'):
   T('شارك اللوحة مع مساعدك والصق الطلب. قل إجابتك أولًا، واطلب منه سؤال متابعة واحدًا في كل مرة.',
    'Share this board and paste the prompt into your assistant. Give your answer first, then ask for one follow-up at a time.');
  copy[0].textContent=group?T('انسخ خطة العصف الذهني','Copy the brainstorm plan'):T('انسخ طلب المساعد','Copy the AI prompt');
 }
 function showPresentation(present,{focus=true}={}){
  board.present=present&&board.photos.length>=2;
  root.toggleAttribute('data-board-presentation',board.present);
  editPresentation.hidden=!board.present;
  openPresentation.hidden=board.present;
  copy[0].className=board.present?'primary':'secondary';
  resetPracticeCopy(host);
  if(focus)(board.present?heading:openPresentation).focus();
 }
 function paintChoices(){
  for(const button of results.querySelectorAll('[data-set-photo]')){
   const picked=board.photos.includes(button.dataset.setPhoto);
   button.setAttribute('aria-pressed',String(picked));
   button.disabled=!picked&&board.photos.length===6;
   button.textContent=picked?T('تم الاختيار','Selected'):T('أضف للوحة','Add to board');
  }
  suggest.disabled=board.photos.length===6||!filtered.some(scene=>!board.photos.includes(scene.id));
 }
 function paintBoard(){
  preview.innerHTML=board.photos.map((id,i)=>{
   const scene=entries.get(id),number=i+1;
   return `<li class="pattern-board-scene">
    <figure><div class="pattern-board-photo"><span class="pattern-board-number" aria-label="${T('المشهد','Scene')} ${number}">${number}</span>${scene.image()}</div>
     <figcaption><span class="pattern-board-relation" data-direct="${scene.direct}">${kind(scene)}</span>
      <h3>${H(T(scene.ar,scene.en))}</h3>
      <small>${scene.direct?T('استعمال النمط في المشهد','Pattern in the original scene'):T('جملة المشهد للسياق','Original scene line for context')}</small>
      <p lang="en" dir="ltr">${H(scene.line)}</p></figcaption></figure>
    <div class="buttonrow pattern-board-order" data-no-instant-lookup>
     <button type="button" class="secondary" data-set-edit="${i}" data-move="-1" ${i===0?'disabled':''} aria-label="${T('قدّم المشهد','Move earlier')} ${number}">↑</button>
     <button type="button" class="secondary" data-set-edit="${i}" data-move="1" ${i===board.photos.length-1?'disabled':''} aria-label="${T('أخّر المشهد','Move later')} ${number}">↓</button>
     <button type="button" class="secondary" data-set-edit="${i}" data-move="0" aria-label="${T('أزل المشهد','Remove scene')} ${number}">${T('إزالة','Remove')}</button>
    </div></li>`;
  }).join('');
  get('[data-board-empty]').hidden=board.photos.length>0;
  get('[data-set-selection]').textContent=T(`الصور المختارة ${board.photos.length} من 6`,`${board.photos.length} of 6 photos selected`);
  openPresentation.disabled=board.photos.length<2;
  copy.forEach(button=>{button.disabled=board.photos.length<2});
  show.disabled=board.photos.length===0;
  paintChoices();
  resetPracticeCopy(host);
 }
 function paintResults(){
  const words=normalizeSceneQuery(query.value).trim().split(/\s+/).filter(Boolean);
  const pool=source.value==='library'?records:ranked;
  filtered=pool.filter(scene=>{
   if(topic.value&&!scene.topics.includes(topic.value)||difficulty.value&&scene.level!==difficulty.value)return false;
   if(source.value==='pattern'&&!scene.direct||source.value==='new'&&scene.direct||source.value==='favorites'&&!favorites.has(scene.id))return false;
   return words.every(word=>scene.searchable.includes(word));
  });
  const size=8;
  const total=Math.max(1,Math.ceil(filtered.length/size));
  offset=Math.min(Math.max(0,offset),total-1);
  get('[data-set-count]').textContent=filtered.length?T(`${filtered.length} مشهد · صفحة ${offset+1} من ${total}`,
   `${filtered.length} scenes · Page ${offset+1} of ${total}`):T('لا توجد صور مطابقة. جرّب خيارات بحث أخرى.','No matching photos. Try different filters.');
  pages[0].disabled=offset===0;
  pages[1].disabled=offset+1>=total;
  mapResults(results,filtered);results.epMapPage=()=>filtered.slice(offset*size,(offset+1)*size);results.innerHTML=filtered.slice(offset*size,(offset+1)*size).map(scene=>{
   const saved=favorites.has(scene.id);
   return `<article class="pattern-picker-card">
    <div class="coaching-thumbnail">${scene.image()}</div>
    <div class="pattern-picker-description"><small>${kind(scene)}${scene.level?' · '+H(scene.level):''}</small>
     <h3 id="pattern-candidate-${H(scene.id)}">${H(T(scene.ar,scene.en))}</h3></div>
    <div class="buttonrow">
     <button type="button" class="secondary" data-set-photo="${H(scene.id)}" aria-describedby="pattern-candidate-${H(scene.id)}"></button>
     <button type="button" class="secondary" data-set-favorite="${H(scene.id)}" aria-pressed="${saved}" aria-describedby="pattern-candidate-${H(scene.id)}">${T('المفضّلة','Favorite')} ${saved?'★':'☆'}</button>
    </div></article>`;
  }).join('');
  paintChoices();
 }
 const rank=()=>{ranked=rankPatternScenes(records,{purpose,level,topics:patternTopics,favorites,goal:board.goal})};
 results.onclick=event=>{
  const photo=event.target.closest('[data-set-photo]');
  if(photo){
   const id=photo.dataset.setPhoto,index=board.photos.indexOf(id);
   if(index>=0)board.photos.splice(index,1);
   else if(board.photos.length<6)board.photos.push(id);
   paintBoard();
   return;
  }
  const favorite=event.target.closest('[data-set-favorite]');
  if(!favorite)return;
  const id=favorite.dataset.setFavorite;
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  try{localStorage.setItem(favoritesKey,JSON.stringify([...favorites]))}catch{}
  rank();
  if(source.value==='favorites')paintResults();
  else {
   favorite.setAttribute('aria-pressed',String(favorites.has(id)));
   favorite.textContent=T('المفضّلة','Favorite')+' '+(favorites.has(id)?'★':'☆');
  }
  if(!favorite.isConnected)(results.querySelector('[data-set-favorite]')||source).focus();
 };
 preview.onclick=event=>{
  const button=event.target.closest('[data-set-edit]');
  if(!button)return;
  const index=Number(button.dataset.setEdit),move=Number(button.dataset.move);
  const [scene]=board.photos.splice(index,1);
  if(move)board.photos.splice(index+move,0,scene);
  paintBoard();
  const controls=[...preview.querySelectorAll(`[data-set-edit="${Math.min(index+move,board.photos.length-1)}"]`)];
  (controls.find(control=>control.dataset.move===button.dataset.move&&!control.disabled)||
   controls.find(control=>!control.disabled)||source).focus();
 };
 [source,topic,difficulty].forEach(filter=>{filter.onchange=()=>{offset=0;paintResults()}});
 query.oninput=()=>{offset=0;paintResults()};
 pages.forEach(button=>{button.onclick=()=>{offset+=Number(button.dataset.setPage);paintResults()}});
 suggest.onclick=()=>{
  const selected=board.photos.map(id=>entries.get(id));
  const added=suggestPatternSceneSet(filtered,selected);
  board.photos.push(...added.map(scene=>scene.id));
  paintBoard();
 };
 show.onclick=()=>heading.focus();
 openPresentation.onclick=()=>showPresentation(true);
 editPresentation.onclick=()=>showPresentation(false);
 audience.onchange=()=>{board.audience=audience.value;paintBrief();resetPracticeCopy(host)};
 goal.onchange=()=>{board.goal=goal.value;rank();paintBrief();paintResults();resetPracticeCopy(host)};
 copy.forEach(button=>{button.onclick=()=>{
  if(board.photos.length<2)return;
  const link=sceneCoachResourceLink('service',{target:'scene-studio',action:'pattern-set',item:String(pattern.id),
   view:{photoSet:board.photos,setGoal:board.goal,setAudience:board.audience,present:true}});
  copyPracticeText(host,button.dataset.setCopy==='link'?link:
   patternSetPrompt(pattern,board.photos.map(id=>entries.get(id)),board.goal,board.audience,link));
 }});
 rank();
 paintBrief();
 paintResults();
 paintBoard();
 showPresentation(board.present,{focus:false});
}
