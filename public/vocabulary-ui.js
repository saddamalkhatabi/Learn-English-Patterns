let vocabularyData=null,vocabularyLoad=null,vocabularyPageNumber=0,vocabularyTerm=null,vocabularyAudio=null;
const savedVocabularyFilters=EPFilters.read('vocabulary',{query:'',type:'',collection:'',pattern:'',level:'',regional:''});
let vocabularyQuery=savedVocabularyFilters.query,vocabularyType=savedVocabularyFilters.type,
 vocabularyCollection=savedVocabularyFilters.collection,vocabularyPattern=savedVocabularyFilters.pattern,
 vocabularyLevel=savedVocabularyFilters.level,vocabularyVoice='male',vocabularyRegional=savedVocabularyFilters.regional;
let vocabularyEntriesByKey=new Map(),vocabularySearch=new Map(),vocabularyPreferredScene='';
function loadVocabulary(){
 if(!vocabularyLoad)vocabularyLoad=fetch('vocabulary-index.json').then(response=>{
  if(!response.ok)throw Error('vocabulary');
  return response.json();
 }).then(data=>{
  return fetch('assets/reading/reading-words.json').then(r=>r.json()).then(words=>{
   const terms=new Map(data.entries.map(e=>[e.en.toLowerCase(),e]));
   for(const [story,en,ar,example] of words){
    let entry=terms.get(en);
    if(!entry){
     entry={id:'reading-'+en.replaceAll(' ','-'),en,ar,lemma:en,audio:{},pos:'X',sourceIds:[],sceneIds:[],patternIds:[]};
     terms.set(en,entry);data.entries.push(entry);
    }
    entry.sourceIds.push(data.sources.length);
    data.sources.push({type:'reading',id:'reading-'+story,story,en,example,ar,patternIds:[],sceneIds:[]});
   }
   return data;
  }).catch(()=>data);
 }).then(data=>{
  vocabularyData=data;
  vocabularyAllEntries=[...(data.regional||[]),...data.entries];
  vocabularyById=new Map(vocabularyAllEntries.map(entry=>[entry.id,entry]));
  vocabularyEntriesByKey=new Map(data.entries.map(entry=>[vocabularyKey(entry.en,entry.pos),entry]));
  vocabularyRegionalByKey=new Map((data.regional||[]).map(entry=>[entry.family+'|'+EPVocabulary.normalize(entry.en),entry]));
  vocabularySearch=new Map(vocabularyAllEntries.map(entry=>{
   const translations=new Set([entry.ar]);
   for(const index of entry.sourceIds){
    const source=data.sources[index];
    if(source.type==='reading')translations.add(source.ar);
    if(source.type==='idea-word'&&EPVocabulary.normalize(source.en)===EPVocabulary.normalize(entry.en)&&
     (!source.pos||source.pos===entry.pos))translations.add(source.ar);
   }
   return [entry.id,normalizeSceneQuery(EPVocabulary.normalize([entry.en,entry.uk,entry.lemma,entry.expansion,entry.definition,...translations].join(' ')))];
  }));
  return data;
 }).catch(()=>{
  vocabularyLoad=null;
  toast(T('تعذّر تحميل أطلس المفردات.','Could not load the vocabulary atlas.'));
  return null;
 });
 return vocabularyLoad;
}
function vocabularyKey(en,pos){return EPVocabulary.normalize(en)+'|'+pos}
let vocabularyAllEntries=[],vocabularyById=new Map(),vocabularyRegionalByKey=new Map();
function vocabularyEntryFor(word){
 const usage=EPEnglish.analyze(word.en,{...word,pos:EPVocabulary.posFor(word)});
 const change=usage.changes.find(change=>EPVocabulary.normalize(change.us)===EPVocabulary.normalize(usage.us));
 return (change&&vocabularyRegionalByKey.get(change.id+'|'+EPVocabulary.normalize(change.us)))||
  vocabularyEntriesByKey.get(vocabularyKey(word.en,EPVocabulary.posFor(word)));
}
function vocabularyEntryName(entry){return EP.prefs.englishUsage==='uk'&&entry.uk?entry.uk:entry.en}
function vocabularyUsageTags(entry){
 if(entry.uk)return `<span class="english-regional-tag" dir="ltr" lang="en">US · ${H(entry.en)} / UK · ${H(entry.uk)}</span>`;
 return entry.shared?`<span class="english-regional-tag">${T('US/UK · مشترك','US/UK · Shared')}</span>`:'';
}
function matchesVocabularyRegional(entry){
 if(!vocabularyRegional)return true;
 if(vocabularyRegional==='shared')return Boolean(entry.shared);
 return vocabularyRegional==='differences'?Boolean(entry.uk):entry.kind===vocabularyRegional;
}
function openVocabularyFromScene(id,sceneId=''){
 return openLinkedLearning('atlas',id,{scene:sceneId});
}
function wordTypeBadge(word){
 const type=EPVocabulary.types[EPVocabulary.posFor(word)]||EPVocabulary.types.X;
 return `<span class="word-type word-type-${type.color}" title="${H(T(type.ar,type.en))}"><b lang="en" dir="ltr">${type.code}</b> ${H(T(type.ar,type.en))}</span>`;
}
function vocabularyExpressionPatterns(entry){
 if(!entry||!['VERB','AUX','CONTR','PHRASE'].includes(entry.pos))return [];
 return (PILOT?.patterns||[]).filter(pattern=>entry.patternIds.includes(pattern.id)&&
  [entry.en,entry.lemma].some(term=>term&&EPVocabulary.includesTerm(pattern.form.split('+')[0],term))).slice(0,2);
}
function vocabularyPage(){
 return head(T('أطلس المفردات والعبارات','Words & phrases atlas'),
  T('ابحث عن كلمة، وتعرّف نوعها من استعمالها، ثم افتح جملها وصورها ومحادثاتها.','Find a word, see how it is used, then open its sentences, scenes and conversations.'))+
  `<div class="buttonrow vocabulary-review-entry" data-no-instant-lookup>
   <button class="primary" id="vocabulary-review-open" type="button" onclick="openVocabularyReview(this)">
    ${T('راجع الكلمات المحفوظة','Review saved words')} <bdi>${savedVocabulary().length}</bdi>
   </button>
  </div><div class="toolbar vocabulary-filters">
   <label>${T('الكلمة أو المعنى','Word or meaning')}<input type="search" id="vocabulary-query" data-atlas-filter value="${H(vocabularyQuery)}" oninput="vocabularyQuery=this.value;resetVocabulary()"></label>
   <label>${T('النوع','Type')}<select data-atlas-filter onchange="vocabularyType=this.value;resetVocabulary()"><option value="">${T('الكل','All')}</option>
    ${Object.entries(EPVocabulary.types).map(([id,type])=>`<option value="${id}" ${vocabularyType===id?'selected':''}>${type.code} · ${T(type.ar,type.en)}</option>`).join('')}</select></label>
   <label>${T('موضع الاستخدام','Used in')}<select data-atlas-filter onchange="vocabularyCollection=this.value;resetVocabulary()">
    ${[['','كل المحتوى','All content'],['sentence','الجمل والدروس','Sentences and lessons'],['reference-example','أمثلة بناء الجملة','Sentence structure examples'],['dialogue','المحادثات','Conversations'],['idea','مفردات المشاهد','Scene vocabulary']].map(([id,ar,en])=>`<option value="${id}" ${vocabularyCollection===id?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label>
   <label>${T('النمط','Pattern')}<select data-atlas-filter onchange="vocabularyPattern=this.value;resetVocabulary()"><option value="">${T('كل الأنماط','All patterns')}</option>
    ${(PILOT?.patterns||[]).map(p=>`<option value="${p.id}" ${vocabularyPattern==p.id?'selected':''}>${H(p.form)}</option>`).join('')}</select></label>
   <label>${T('مستوى التعلّم','Learning level')}<select data-atlas-filter onchange="vocabularyLevel=this.value;resetVocabulary()">${learningLevelOptions(vocabularyLevel)}</select></label>
   <label>${T('الاستعمال الأمريكي والبريطاني','American and British usage')}<select id="vocabulary-regional" data-atlas-filter onchange="vocabularyRegional=this.value;resetVocabulary()">
    ${[['','كل المداخل','All entries'],['differences','أبرز الاختلافات','Regional differences'],['vocabulary','اختلاف المفردات','Vocabulary differences'],
      ['spelling','اختلاف التهجئة','Spelling differences'],['construction','اختلاف التعبير','Usage and construction'],
      ['shared','عبارات مشتركة','Shared expressions']].map(([id,ar,en])=>
     `<option value="${id}" ${vocabularyRegional===id?'selected':''}>${T(ar,en)}</option>`).join('')}</select></label>
   <label>${T('الصوت','Voice')}<select onchange="vocabularyVoice=this.value"><option value="male" ${vocabularyVoice==='male'?'selected':''}>Adam</option><option value="female" ${vocabularyVoice==='female'?'selected':''}>Bella</option></select></label>
  </div>
  <p class="lesson-hint">${T('قد تكون للكلمة أدوار مختلفة. راجع معناها ونوعها في المثال الظاهر.','A word may have different roles. Check its meaning and type in the example shown.')}</p>
  <section id="vocabulary-detail"></section><p id="vocabulary-count" role="status"></p>
  <div class="vocabulary-grid" id="vocabulary-results"></div>
  <div class="buttonrow"><button class="secondary" id="vocabulary-prev" onclick="vocabularyPageNumber--;paintVocabulary()">${T('السابق','Previous')}</button>
   <button class="secondary" id="vocabulary-next" onclick="vocabularyPageNumber++;paintVocabulary()">${T('التالي','Next')}</button></div>`;
}
function resetVocabulary(){
 closeVocabularyTerm();
 vocabularyPageNumber=0;
 paintVocabulary();
}
function clearVocabularyFilters(){
 vocabularyQuery=vocabularyType=vocabularyCollection=vocabularyPattern=vocabularyLevel=vocabularyRegional='';
 if(document.body.dataset.linkedLearning==='atlas')document.body.dataset.atlasBrowsing='';
 document.querySelectorAll('[data-atlas-filter]').forEach(input=>{input.value=''});
 resetVocabulary();
 $('#vocabulary-query')?.focus();
}
function closeVocabularyTerm(focus=false){
 const id=vocabularyTerm;
 vocabularyTerm=vocabularyPreferredScene='';
 vocabularyAudio?.stop();
 $('#vocabulary-detail')?.replaceChildren();
 if(focus)($(`[data-atlas-entry="${CSS.escape(id)}"]`)||$('#vocabulary-query'))?.focus();
}
function vocabularyMatchesSource(source){
 return (!vocabularyCollection||source.type.startsWith(vocabularyCollection))&&
  (!vocabularyLevel||source.level===vocabularyLevel)&&
  (!vocabularyPattern||source.patternIds.includes(Number(vocabularyPattern)));
}
function matchesVocabularyEntry(entry){
 return matchesVocabularyRegional(entry)&&(!vocabularyType||entry.pos===vocabularyType)&&
  (!vocabularyPattern||entry.patternIds.includes(Number(vocabularyPattern)))&&
  (!(vocabularyCollection||vocabularyLevel||vocabularyPattern)||entry.sourceIds.some(id=>vocabularyMatchesSource(vocabularyData.sources[id])));
}
function paintVocabulary(){
 const host=$('#vocabulary-results');
 if(!host)return;
 const filters={query:vocabularyQuery,type:vocabularyType,collection:vocabularyCollection,
  pattern:vocabularyPattern,level:vocabularyLevel,regional:vocabularyRegional};
 if(!document.body.dataset.linkedLearning)EPFilters.save('vocabulary',filters);
 EPFilters.show($('.vocabulary-filters'),filters,clearVocabularyFilters);
 if(!vocabularyData){host.innerHTML=epToolLoading();return}
 const query=normalizeSceneQuery(EPVocabulary.normalize(vocabularyQuery)),size=36;
 const entries=vocabularyAllEntries.filter(entry=>matchesVocabularyEntry(entry)&&
  (!query||vocabularySearch.get(entry.id).includes(query))
 ).sort((a,b)=>(query?Number(Boolean(b.uk))-Number(Boolean(a.uk)):0)||b.sourceIds.length-a.sourceIds.length||a.en.localeCompare(b.en));
 const pages=Math.max(1,Math.ceil(entries.length/size));
 vocabularyPageNumber=Math.max(0,Math.min(vocabularyPageNumber,pages-1));
 $('#vocabulary-count').textContent=T(`${entries.length} مدخلًا · صفحة ${vocabularyPageNumber+1} من ${pages}`,`${entries.length} entries · page ${vocabularyPageNumber+1} of ${pages}`);
 $('#vocabulary-prev').disabled=vocabularyPageNumber===0;$('#vocabulary-next').disabled=vocabularyPageNumber+1>=pages;
 mapResults(host,entries);host.epMapPage=()=>entries.slice(vocabularyPageNumber*size,(vocabularyPageNumber+1)*size);host.innerHTML=entries.slice(vocabularyPageNumber*size,(vocabularyPageNumber+1)*size).map(entry=>
  `<article class="panel vocabulary-card">${wordTypeBadge(entry)}<button type="button" class="textlink" lang="en" dir="ltr" data-atlas-entry="${entry.id}" onclick="openVocabularyTerm(this.dataset.atlasEntry,'')">${H(vocabularyEntryName(entry))}</button>
   ${EP.ar(entry.ar)}${englishGloss(entry)}${vocabularyUsageTags(entry)}<small>${entry.sourceIds.length} ${T('مواضع استخدام','uses')} · ${entry.sceneIds.length} ${T('صور','scenes')}</small>
   <button class="secondary" onclick="playVocabularyEntry('${entry.id}')" aria-label="${T('انطق','Hear')} ${H(entry.en)}">▶</button></article>`
 ).join('');
}
function openVocabularyTerm(id,preferredScene=vocabularyPreferredScene,scroll=true){
 vocabularyTerm=id;vocabularyPreferredScene=preferredScene;
 const entry=vocabularyById.get(id),host=$('#vocabulary-detail');
 if(!entry||!host)return;
 const uses=entry.sourceIds.map(index=>({index,source:vocabularyData.sources[index]})).filter(({source})=>vocabularyMatchesSource(source));
 if(!uses.length){host.replaceChildren();return}
 const rank=source=>source.id===preferredScene&&source.type==='idea-word'?3:
  source.id===preferredScene||source.referenceId===preferredScene?2:entry.uk&&source.uk?1:0;
 uses.sort((a,b)=>rank(b.source)-rank(a.source));
 const byExample=new Map();
 for(const use of uses){
  const {source}=use,key=source.en+'|'+source.ar;
  if(!byExample.has(key))byExample.set(key,use);
 }
 const linkedEntry=document.body.dataset.linkedLearning==='atlas'&&!('atlasBrowsing' in document.body.dataset);
 host.innerHTML=`<article class="panel vocabulary-selected">
  <button type="button" class="secondary" onclick="${linkedEntry?'clearVocabularyFilters()':'closeVocabularyTerm(true)'}">${linkedEntry?T('تصفّح الأطلس','Browse the atlas'):T('العودة إلى النتائج','Back to results')}</button>
  <div class="buttonrow"><h2 lang="en" dir="ltr" tabindex="-1">${H(vocabularyEntryName(entry))}</h2>${wordTypeBadge(entry)}
   <button class="secondary" onclick="playVocabularyEntry('${entry.id}')">▶ ${T('استمع','Listen')}</button>
   <button class="secondary" type="button" data-atlas-save data-no-instant-lookup>${T('احفظ للمراجعة','Save for review')}</button>
   <button class="secondary" type="button" data-share="service" data-share-id="vocabulary" data-share-action="term" data-share-item="${H(entry.id)}">${T('شارك الكلمة','Share word')}</button></div>
   ${EP.ar(entry.ar)}${vocabularyUsageTags(entry)}${entry.uk?englishUsageButton(EPEnglish.analyze(entry.en,entry)):''}${entry.expansion?`<p lang="en" dir="ltr">${H(entry.expansion)}</p>`:''}
   ${englishGloss(entry)}<div data-english-gloss></div>${vocabularySceneLinks(uses)}
   <h3>${T('شاهدها في سياق','See it in context')}</h3>
   ${[...byExample.values()].slice(0,8).map(({source,index})=>{
    const sentence=lookupPurposeSentence(source.referenceId||source.id);
    return `<div class="vocabulary-use">${referenceExampleEnglish(source,(text,region)=>
     vocabularyMarked(text,region==='US'?entry.en:region==='UK'?entry.uk||entry.en:vocabularyEntryName(entry)))}${EP.ar(source.ar)}${sentence?sentencePurposeMarkup(sentence):''}
     <small>${learningLevelLabel(source.level||'')}</small> <button class="textlink" onclick="openVocabularyUse(${index})">${vocabularyUseLabel(source)} ↗</button></div>`;
   }).join('')}
   <details><summary>${T('كل مواضع الاستخدام','All uses')} · ${uses.length}</summary>${uses.map(({source,index})=>
    `<button class="textlink vocabulary-source-link" onclick="openVocabularyUse(${index})">${H(source.uk&&EP.prefs.englishUsage==='uk'?source.uk:englishDisplay(source.example||source.en,source))}${source.type==='idea-word'?` <span class="ar-content" lang="ar" dir="rtl">${H(source.ar)}</span>`:''}</button>`
   ).join('')}</details></article>`;
 offerEnglishGloss(host.querySelector('[data-english-gloss]'),entry,entry.en);
 bindVocabularySave(host.querySelector('[data-atlas-save]'),[EPVocabularyReview.record({
  en:vocabularyEntryName(entry),ar:entry.ar,entryId:entry.id,pos:entry.pos
 })]);
 if(scroll){
  host.querySelector('h2').focus({preventScroll:true});
  host.scrollIntoView({block:'start'});
 }
}
function vocabularySceneLinks(examples,limit=Infinity){
 const uses=new Map();
 for(const {index,source} of examples){
  for(const id of source.sceneIds)if(!uses.has(id))uses.set(id,{source,index});
 }
 const cards=[];
 for(const [id,use] of uses){
  const source=use.source;let photo='';
  if(source.type==='dialogue'){
   const dialogue=PILOT?.dialogues.find(d=>d.id===source.id);
   if(dialogue)photo=dialogueVisual(dialogue,source.turn);
  }else if(source.type.startsWith('idea')){
   const scene=ideaLibrary?.scenes.find(scene=>scene.id===source.id);
   if(scene)photo=ideaPicture(scene);
  }else photo=pilotScene(dialogueScene(source.id));
  const photoId=source.type==='sentence'&&source.id.startsWith('ref-')?source.id:
   !source.type.startsWith('idea-guide')&&dialogueSceneLocations.has(id)?id:'';
  const open=photoId?`openLinkedLearning('photo','${H(photoId)}')`:`openVocabularyUse(${use.index})`;
  if(!photo)continue;
  cards.push(`<button type="button" class="vocabulary-scene-card" data-no-instant-lookup onclick="${open}">${photo}<small>${H(source.title||source.en)}</small></button>`);
  if(cards.length===limit)break;
 }
 const title=Number.isFinite(limit)?T('صور من مواضع الاستخدام','Scenes from the usage examples'):T('الصور المرتبطة','Linked scenes');
 return cards.length?`<details class="vocabulary-scenes"><summary data-no-instant-lookup>${title} · ${cards.length}</summary><div class="vocabulary-scene-links">${cards.join('')}</div></details>`:'';
}
function vocabularyMarked(text,term){
 const wanted=EPVocabulary.tokens(term).map(EPVocabulary.normalize),words=text.split(/(\s+)/);
 const tokens=EPVocabulary.tokens(text).map(EPVocabulary.normalize),positions=new Set();
 tokens.forEach((_,i)=>{if(wanted.every((word,j)=>tokens[i+j]===word))wanted.forEach((_,j)=>positions.add(i+j))});
 let index=0;
 return words.map(word=>{
  const count=EPVocabulary.tokens(word).length,selected=Array.from({length:count},(_,i)=>index+i).some(i=>positions.has(i));index+=count;
  return selected?`<mark>${H(word)}</mark>`:H(word);
 }).join('');
}
function vocabularyUseLabel(source){
 if(source.type==='reading')return T('افتح قصة الدرس','Open story');
 if(source.type==='editorial')return T('استمع إلى المثال','Hear example');
 if(source.type==='reference-example'||source.type==='sentence'&&source.id.startsWith('ref-'))
  return T('افتح بناء الجملة وأمثلتها','Open sentence structure and examples');
 if(source.type==='dialogue')return T('افتح المحادثة عند هذا الدور','Open this conversation turn');
 if(source.type.startsWith('idea-guide'))return T('افتح تدريب المشهد','Open scene practice');
 if(source.type.startsWith('idea'))return T('افتح المشهد','Open scene');
 return T('افتح الجملة وصورتها','Open sentence and scene');
}
function openVocabularyUse(index){
 const source=vocabularyData?.sources[index];if(!source)return;
 if(source.type==='reading'){readingIndex=source.story;return navigate('reading')}
 if(source.type==='editorial'){
  if(!window.speechSynthesis)return toast(T('الصوت غير متاح','Speech unavailable'));
  const speech=new SpeechSynthesisUtterance(source.en);speech.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(speech);return;
 }
 if(source.type==='dialogue'){
  return openLinkedLearning('dialogue',source.id,{turn:source.turn});
 }else if(source.type.startsWith('idea-guide')){
  return openSceneAssistantGuide(source.id,source.step);
 }else if(source.type.startsWith('idea')){
  return openLinkedLearning(dialogueSceneLocations.has(source.id)?'photo':'scene',source.id);
 }else if(source.type==='reference-example'){
  return openLinkedLearning('reference',source.referenceId,{example:source.id});
 }else if(source.id.startsWith('ref-')){
  return openLinkedLearning('reference',source.id);
 }else{
  return openLinkedLearning('photo',source.id);
 }
}
function vocabularyAudioFor(text,voice){
 const normal=EPVocabulary.normalize(text);
 return vocabularyAllEntries.find(entry=>EPVocabulary.normalize(entry.en)===normal&&entry.audio[voice])?.audio[voice];
}
function playVocabularyClip(clip,{audio=new Audio(),rate=state.rate||1}={}){
 let finish,frame,timer,stopped=false;
 const done=new Promise(resolve=>{finish=resolve});
 const end=ok=>{
  if(stopped)return;
  stopped=true;clearTimeout(timer);cancelAnimationFrame(frame);
  audio.onloadedmetadata=audio.onplaying=audio.onended=audio.onerror=null;
  audio.pause();finish(ok);
 };
 audio.src=clip.path;
 audio.playbackRate=rate;
 audio.onloadedmetadata=()=>{if(clip.start_ms!=null)audio.currentTime=clip.start_ms/1000};
 audio.onplaying=()=>{
  if(clip.end_ms==null)return;
  clearTimeout(timer);cancelAnimationFrame(frame);
  const tick=()=>{if(stopped)return;if(audio.currentTime*1000>=clip.end_ms){end(true);return}frame=requestAnimationFrame(tick)};
  const checkEnd=()=>{
   const remaining=(clip.end_ms-audio.currentTime*1000)/audio.playbackRate;
   if(remaining<=0){end(true);return}
   timer=setTimeout(checkEnd,Math.max(20,remaining));
  };
  tick();
  if(!stopped)checkEnd();
 };
 audio.onended=()=>end(true);audio.onerror=()=>end(false);audio.play().catch(()=>end(false));
 return {done,stop:()=>end(false)};
}
function playVocabularyEntry(id){
 const entry=vocabularyById.get(id);
 if(!entry)return;
 const text=vocabularyEntryName(entry);
 const clip=EPEnglish.sameSpeech(entry.en,text)?entry.audio[vocabularyVoice]:null;
 stopSpeech();vocabularyAudio?.stop();
 if(!clip){speak(text,vocabularyVoice==='male'?0:1);return}
 vocabularyAudio=playVocabularyClip(clip);
}
labels.vocabulary='أطلس المفردات والعبارات';
const renderBeforeVocabulary=render;
render=function(){
 vocabularyAudio?.stop();
 if(page!=='vocabulary'){renderBeforeVocabulary();return}
 stopSpeech();nav();$('#app').innerHTML=vocabularyPage();paintVocabulary();
 loadVocabulary().then(()=>{if(page==='vocabulary'){paintVocabulary();if(vocabularyTerm)openVocabularyTerm(vocabularyTerm)}});
};
const stopBeforeVocabulary=stopSpeech;
stopSpeech=function(options){vocabularyAudio?.stop();stopBeforeVocabulary(options)};
if(location.hash==='#vocabulary'){page='vocabulary';render()}
