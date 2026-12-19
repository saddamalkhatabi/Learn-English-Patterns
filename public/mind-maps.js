/* Study map adapters. Keep row objects until export so translations and media never become node labels. */
function mapResults(host,rows,project=row=>row){
 if(host)host.epMapRows=()=>rows.map(project);
}
function epStudyTree(view,scope,id,screen){
 const course=PILOT?.sentences||[],references=REFERENCE_CORPUS?.sentences||[];
 const sentences=new Map([...course,...references,...(SUPPLEMENT?.sentences||[])].map(row=>[row.id,row]));
 const patternsById=new Map((PILOT?.patterns||[]).map(p=>[p.id,p]));
 const visible=el=>el&&!el.closest('[hidden]')&&el.getClientRects().length;
 const details=(...items)=>[...new Set(items.flat(2).filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()))];
 const root=(text,children,extra=[])=>({text,children,details:extra});
 const purpose=key=>{
  const item=EPPurposes.get(key);
  return item?[item.en,item.ar]:[];
 };
 function form(p){
  return (p?.form||'Pattern').replaceAll("فعل مثبت (بدون don't)",'base verb').replaceAll('فعل بالمضارع البسيط','present simple verb')
   .replaceAll('فعل مضارع، جملة رئيسية','present tense verb, main clause').replaceAll('الفعل الأساسي','base verb')
   .replaceAll('فعل أساسي','base verb').replaceAll('مكان','place').replaceAll('جملة','sentence').replaceAll('فعل','verb');
 }
 const voices=clips=>['male','female'].filter(v=>clips?.[v]?.path).map(v=>clip(clips[v],v==='male'?'Adam':'Bella'));
 function clip(c,label){return {label,path:c.path,start_ms:c.start_ms,end_ms:c.end_ms}}
 function photo(row){
  return row?.image?.crop&&['visually_reviewed','assistant-reviewed','imported-unreviewed'].includes(row.image.status)?row.id:undefined;
 }
 function sentence(row){
  const item=sentences.get(row.id)||row;
  const guide=item.grammar?referenceGuide(item,item.en):null;
  const cue=PILOT?.sentencePurposes?.[item.id]||row.practicePurpose;
  const words=studioVocabulary?.[item.id]?.words||item.words||item.vocabulary||[];
  const vocab=(Array.isArray(words)?words:[]).map(w=>w?.en&&[w.en,w.ar].filter(Boolean).join(' — ')).filter(Boolean);
  const level=item.difficulty?.cefr||item.level;
  const audio=voices(item.recordings||row.recordings);
  const recall=cue?.question||row.goalRecall||PILOT?.referenceRecall?.[item.id];
  if(cue?.path)audio.push(clip(cue,'Purpose'));
  if(row.goalPurposeAudio)audio.push(...voices(row.goalPurposeAudio).map(c=>({...c,label:'Purpose · '+c.label})));
  if(recall?.recordings&&audio.length<=4)audio.push(...voices(recall.recordings).map(c=>({...c,label:'Recall · '+c.label})));
  const key=item.pattern_id||item.grammar?sentencePurpose(item):null;
  return {kind:'sentence',table:item.grammar?EPLab.table(0,[item]):undefined,text:item.en||row.en,translation:!!(item.ar||row.ar),scene:photo(item),image:item.path,audio,
   details:details(item.ar,row.ar,item.scene_description,item.context,level,guide?.form,guide?.rule_en,guide?.rule_ar,
    guide?.purpose_en,guide?.purpose_ar,purpose(key),cue?.en,cue?.ar,recall?.en,recall?.ar,
    item.original_rules,item.grammar,item.domains,item.keywords,vocab.length?'Vocabulary · '+vocab.join(' / '):'')};
 }
 function pattern(pid,subset){
  const p=patternsById.get(+pid)||patterns.find(row=>row.id===+pid)||COURSE_CATALOG?.patterns.find(row=>(row.planned_pattern_id||row.id)===+pid);
  if(!p)return null;
  const meta=learningMeta(+pid)||p;
  const spec=COURSE_CATALOG?.patterns.find(item=>(item.planned_pattern_id||item.id)===+pid);
  const rows=subset||course.filter(row=>row.pattern_id===+pid);
  const sample=rows.length?rows:(p.examples||[]).map(pair=>Array.isArray(pair)?{en:pair[0],ar:pair[1]}:pair);
  const children=sample.map(sentence);
  return {...root(form(p),children,details(p.title,p.ar,p.topic,learningLevels.patterns[pid]||p.level,meta.explanation_en,meta.explanation_ar,
   spec?.explanation_en,spec?.explanation_ar,spec?.domains,spec?.purposes,p.explanation_en,p.explanation_ar,p.comparison?.en,p.comparison?.ar,purpose(EPPurposes.forPattern(+pid)),meta.keywords,p.keywords)),kind:'pattern',lesson:String(pid),correction:EPLab.correction(pid),...EPLab.mapTables(pid,sample),scene:photo(rows[0])};
 }
 function grouped(title,rows){
  const byPattern=new Map();
  for(const row of rows){
   const key=row.pattern_id||row.pid;
   if(!byPattern.has(key))byPattern.set(key,[]);
   byPattern.get(key).push(row);
  }
  return root(title,[...byPattern].flatMap(([pid,list])=>patternsById.has(+pid)?[pattern(pid,list)]:list.map(sentence)));
 }
 function dialogue(entry){
  const d=entry.dialogue||entry;
  const scenes=dialogueSceneArchive[d.id];
  const turns=(d.lines||[]).map((line,index)=>{
   const photoRow=sentences.get(line.scene||line.referenceId);
   const time=d.audio?.turns?.[index];
   const picture=scenes?.turns?.[index+1]?.path;
   return {text:line.en,translation:!!line.ar,details:details(line.ar,'Turn '+(index+1)+' · '+(line.speaker||line.voice||''),
     (line.patterns||[]).map(pid=>patternsById.get(pid)).filter(Boolean).map(form),scenes?.turns?.[index+1]?.ar),
    image:picture,scene:picture?undefined:photo(photoRow),
    audio:d.audio?.path&&time?[clip({...time,path:d.audio.path},'Turn '+(index+1))]:voices(photoRow?.recordings)};
  });
  return {...root(d.en||entry.en||'Conversation',turns,details(d.ar,entry.ar,d.level,entry.level,entry.taskEn,entry.taskAr,
   entry.category,purpose(entry.sharedPurpose||EPPurposes.forDialogue(d)))),kind:'dialogue',image:scenes?.cover?.path,
   audio:d.audio?.path?[clip(d.audio,'Conversation')]:[]};
 }
 function track({song,lyrics,timing}){
  const locations=new Map((lyrics?.scenes||[]).map(scene=>[scene.line,scene]));
  const cues=new Map((lyrics?.lines||timing?.lines||[]).map(cue=>[cue.line,cue]));
  const children=(lyrics?.text||'').split('\n').flatMap((line,index)=>{
   const text=line.trim();
   if(!text||/^\[.*\]$/.test(text))return [];
   const scene=locations.get(index),row=sentences.get(scene?.sentenceId||scene?.referenceId),cue=cues.get(index);
   const result=row?sentence(row):{details:[],audio:[]};
   result.text=text;
   result.translation=!!(lyrics?.translations?.[index]||row?.ar);
   result.details=details(lyrics?.translations?.[index],result.details,scene?.context);
   if(song.path&&cue&&Number.isFinite(cue.start_ms))result.audio.push(clip({...cue,path:song.path},'Song line'));
   return [result];
  });
  return {kind:'song',...root(song.title,children,details(song.topicAr,song.topicEn,song.level,(song.patterns||[]).map(p=>p.form))),audio:song.path?[clip(song,'Song')]:[]};
 }
 function generic(row){
  if(row.song)return track(row);
  if(!row.form&&(row.dialogue?.lines||Array.isArray(row.lines)))return dialogue(row);
  if(row.form&&(row.lifecycle||patternsById.has(+row.id)))return pattern(row.planned_pattern_id||row.id);
  if(row.recordings||row.grammar||sentences.has(row.id))return sentence(row);
  const title=[row.en,row.form,row.title,row.text,row.example,row.sentenceEn].find(v=>typeof v==='string'&&v.trim()&&!/[ء-ي]/.test(v));
  const children=(Array.isArray(row.examples)?row.examples:[]).map((ex,i)=>typeof ex==='string'?{text:ex,details:details(row.translations?.[i])}:ex?.en?sentence(ex):null).filter(Boolean);
  return {text:title||'Study item',translation:!!(row.ar||row.translation),details:details(row.ar,row.translation,row.definition,row.rule,row.ruleEn,row.ruleAr,row.example,row.translation,
   row.noteEn,row.noteAr,row.description,row.descriptionAr,row.sentenceAr,row.taskAr,row.taskEn,row.title).filter(x=>x!==title),
   image:row.path,audio:voices(row.audio),children};
 }
 if(!scope&&view.id==='app'&&page==='reading'&&view.querySelector('#ep-reader')?.readingBook){
  const book=view.querySelector('#ep-reader').readingBook;
  const passages=[];
  book.lines.forEach(([text,pairs,ar,recall],i)=>{
   if(i%5===0)passages.push({text:T('مقطع','Passage')+' '+(passages.length+1),children:[]});
   const questions=pairs.length?pairs:[[recall[0],text,recall[1],ar]];
   passages.at(-1).children.push({text,details:[ar],kind:'sentence',
    children:questions.map(([q,a,qa,aa])=>({text:q,kind:'questions',details:[qa,a,aa]}))});
  });
  passages.push({kind:'vocabulary',text:'Vocabulary',children:Object.entries(book.glossary).map(([text,ar])=>({text,details:[ar,book.definitions[text]]}))});
  return {...root(book.english,passages,[book.title]),kind:'reading'};
 }
 if(!scope&&view.id==='app'&&page==='creative'&&typeof creativeRows!=='undefined'){
  return {...grouped('Creative practice',creativeRows),kind:'creative'};
 }
 if(scope==='asking')return EPLab.dialogues();
 if(scope==='pattern'||!scope&&view.id==='lesson'&&!screen)return pattern(id||current?.id);
 if(scope==='reference')return sentences.has(id)?sentence(sentences.get(id)):null;
 if(scope==='dialogue'){
  const d=[...(PILOT?.dialogues||[]),...speakingDialogues].find(d=>d.id===id);
  return d?dialogue(d):null;
 }
 if(scope==='song'||(screen&&page==='songs'&&view.id==='app')){
  const selected=view.querySelector('#song-title')?.epSong?.();
  if(selected)return track(selected);
 }
 if(view.querySelector('.pattern-practice-intro')&&!scope&&!view.querySelector('#pattern-practice-detail [data-ep-dialogue]')&&!view.querySelector('#pattern-practice-detail article'))return pattern(studioPattern);
 if(scope==='lesson-goals'){
  const type=view.querySelector('[data-map-scope=lesson-goals]')?.closest('details')?.querySelector('select')?.value;
  return grouped('Sentence purposes',goalPanel.lessonRows(+id).filter(row=>!type||row.type===type));
 }
 if(scope==='goals'){
  return grouped('Sentence purposes',goalPanel.mapRows());
 }
 function makeRoute(id){
  const routeData=CURRICULUM?.routes.find(row=>row.id===id);
  return {...root(routeData?.title_en||String(id).replaceAll('-',' '),(routeData?.pattern_ids||[]).map(pid=>pattern(pid)).filter(Boolean),details(routeData?.title,routeData?.description)),kind:'route'};
 }
 if(scope==='route')return makeRoute(id);
 if(view.id==='app'){
  if(page==='routes'&&view.querySelector('#purpose-grid'))return root('Learning routes',[...view.querySelectorAll('[data-map-scope=route]')].map(el=>makeRoute(el.dataset.mapId)));
  if(page==='coach'&&route&&view.querySelector('#route-purpose')){
   const options=teacherRouteOptions();
   const active=route.session;
   const same=['patternIds','stage','sample','learningLevel','purposeId'].every(k=>JSON.stringify(active.filters?.[k]??active[k])===JSON.stringify(options[k]));
   const ids=same&&active.ids?.length?active.ids:route.queue(options);
   const rows=ids.map(key=>sentences.get(key)).filter(Boolean);
   if(screen&&same&&route.activeDialogue&&active.phase==='dialogue')return dialogue(route.activeDialogue);
   if(screen&&rows.length)return sentence(rows.find(row=>row.id===route.sentence?.id)||rows[0]);
   return grouped('Listening practice',rows);
  }
  if(page==='purposes'||scope==='purpose'){
   const selected=id||selectedPurpose;
   const choices=[...view.querySelectorAll('.purpose-branch:not([hidden]) li:not([hidden]) [data-purpose-id]')].map(el=>el.dataset.purposeId);
   const matches=new Set(choices.filter(key=>!selected||EPPurposes.matches(selected,key)));
   const buckets=new Map();
   for(const row of [...course,...references]){
    const key=sentencePurpose(row);
    if(!matches.has(key))continue;
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(row);
   }
   const make=key=>{
    const item=EPPurposes.get(key);
    const branch=grouped(item.en,buckets.get(key));
    branch.details=[item.ar];return branch;
   };
   if(buckets.size===1)return make([...buckets.keys()][0]);
   return root('Communicative purposes',[...buckets.keys()].map(make));
  }
  if(page==='review')return root('Due reviews',due().map(p=>pattern(p.id)).filter(Boolean));
  if(['library','path'].includes(page)){
   const ids=[...view.querySelectorAll('[data-pattern-lesson]')].filter(visible).map(el=>+el.dataset.patternLesson);
   if(ids.length||page==='library')return root('English patterns',[...new Set(ids)].map(pid=>pattern(pid)).filter(Boolean));
  }
  if(page==='dialogues'&&visible(view.querySelector('#dialogue-player [data-ep-dialogue]'))){
   const key=view.querySelector('#dialogue-player [data-ep-dialogue]').dataset.epDialogue;
   const d=[...PILOT.dialogues,...speakingDialogues].find(d=>d.id===key);
   if(d)return dialogue(d);
  }
 }
 const lists=[...view.querySelectorAll('*')].filter(el=>el.epMapRows&&(visible(el)||el.matches('.song-tracks')&&page==='songs'));
 if(lists.length){
  const rows=lists.flatMap(el=>screen&&el.epMapPage?el.epMapPage():el.epMapRows());
  return root(({references:'Sentence library',vocabulary:'Vocabulary',dialogues:'Conversations',songs:'Songs',curriculum:'Pattern index',catalog:'Lesson scenes','scene-studio':'Photo library',advanced:'English study',comparisons:'Comparisons'})[page]||'Study collection',rows.map(generic).filter(Boolean));
 }
 // Other screens may contain headings, examples, and explanations with no catalog record.
 const children=[];
 const copy=view.cloneNode(true);
 copy.querySelectorAll('button,input,select,textarea,script,style,svg,[hidden],[aria-hidden=true],dialog:not([open]),.ep-map-trigger').forEach(el=>el.remove());
 for(const el of copy.querySelectorAll('h1,h2,h3,h4,summary,p,li,bdi,blockquote,td,[lang=en],.pattern-form')){
  if(el.parentElement?.closest('p,li,summary,h1,h2,h3,h4,blockquote,td,[lang=en]'))continue;
  const line=el.textContent.trim().replace(/\s+/g,' ');
  if(!line)continue;
  const english=line.replace(/[\u0600-\u06ff]+/g,' ').replace(/\s+/g,' ').trim();
  if(/[a-z]/i.test(english))children.push({text:english.slice(0,2400),details:english!==line?[line.slice(0,4000)]:[]});
  else if(children.length&&children.at(-1).details.length<40)children.at(-1).details.push(line.slice(0,4000));
 }
 return root(epLabel(page)[1]||'English Patterns',children);
}
function mapAction(scope,id='',label=T('خريطة ذهنية','Mind map')){
 return `<button type="button" class="secondary ep-map-action" data-no-instant-lookup data-map-scope="${scope}" data-map-id="${H(String(id))}" onclick="openMindMap(this)">${label}</button>`;
}
function epMapStore(action){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('ep-study-maps',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('maps',{keyPath:'id'});
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('maps','readwrite');
   tx.onabort=()=>reject(tx.error);
   try{
    const query=action(tx.objectStore('maps'));
    tx.oncomplete=()=>resolve(query?.result);
   }catch(err){tx.abort();reject(err)}
   finally{db.close()}
  };
 });
}
async function openMindMap(trigger){
 const view=trigger.closest('dialog')||document.getElementById('app');
 const {mapScope:scope,mapId:id}=trigger.dataset;
 const dialog=document.createElement('dialog');
 dialog.className='ep-map-dialog';
 dialog.dataset.noInstantLookup='';
 dialog.innerHTML=`<form method="dialog"><button class="secondary" type="submit">${T('إغلاق','Close')} ×</button></form>
 <h2>${T('خريطة ذهنية','Mind map')}</h2>
 <button class="secondary ep-map-saved">${T('مكتبتي على هذا الجهاز','My maps on this device')}</button>
 <section hidden><p class="ep-ai-info"></p>
 <select class="search" aria-label="${T('نطاق الخريطة','Map content')}">
 <option value="all">${T('كل النتائج المفلترة','All filtered results')}</option>
 <option value="screen">${T('المعروض حاليًا','Current display')}</option></select>
 <select class="search" aria-label="${T('الأجزاء','Parts')}"></select>
 <details><summary></summary><pre dir="auto"></pre></details>
 <p>${T('يمكن لمن يملك الرابط قراءة النسخة لمدة 30 يومًا. تبقى النسخة الأصلية في هذا المتصفح حتى تمسح بياناته. احفظ التعديلات في تطبيق الخرائط.','Anyone with the link can read this snapshot for 30 days. Originals stay in this browser until its data is cleared. Save edits in Mind Maps.')}</p>
 <button type="button" class="primary"></button></section>
 <p role="status" aria-live="polite"></p><div class="ep-map-links"></div>`;
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();
 const find=s=>dialog.querySelector(s);
 const saved=find('.ep-map-saved'),status=find('[role=status]'),panel=find('section'),output=find('.ep-map-links');
 const [range,part]=dialog.querySelectorAll('select'),create=find('button.primary');
 let pieces=[],busy=false,library=false,local=true;
 const warn=T('تعذّر الحفظ في المتصفح. نزّل نسخة للاحتفاظ بها.','Browser storage unavailable. Download a backup.');
 function show(records){
  output.replaceChildren();
  if(!records.length)status.textContent=T('مكتبتك فارغة','No saved maps');
  const search=document.createElement('input');
  if(records.length>6){
   search.className='search';search.type='search';search.placeholder=T('ابحث في الخرائط','Search maps');
   output.append(search);
  }
  records.forEach(rec=>{
   const box=document.createElement('article');
   const first=rec.root.children?.[0]?.text;
   box.innerHTML=`<strong dir="auto"></strong><small dir="auto"></small>`;
   box.firstChild.textContent=rec.root.text;
   box.lastChild.textContent=[new Date(rec.created).toLocaleString(),first].filter(Boolean).join(' · ');
   function button(label,click){
    const btn=document.createElement('button');
    btn.type='button';btn.className='secondary';btn.textContent=label;btn.onclick=click;box.append(btn);
   }
   if(rec.expires>Date.now()&&/^\/api\/mind-maps\/[a-f0-9]{40}\.mind-api30$/.test(rec.path)){
    const link=document.createElement('a');
    link.href='https://mind-maps.yem1.com/?map='+encodeURIComponent(location.origin+rec.path);
    link.target='_blank';link.rel='noopener noreferrer';link.className='primary';
    link.textContent=T('فتح الخريطة','Open map')+' ↗';box.append(link);
    button(T('نسخ الرابط','Copy link'),async()=>{
     try{await navigator.clipboard.writeText(link.href);status.textContent=T('تم النسخ','Copied')}
     catch{prompt(T('انسخ الرابط','Copy link'),link.href)}
    });
   }
   button(T('رابط جديد','New link'),()=>publish([rec]));
   button(T('تنزيل','Download'),()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(EPStudyMap.build(rec.root))],{type:'application/json'}));
    const a=document.createElement('a');a.download=rec.root.text.replace(/[^a-z0-9_-]+/gi,'-')+'.mind-api30';a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
   });
   if(library)button(T('إزالة','Remove'),async()=>{
    if(!busy&&confirm(T('إزالة النسخة المحلية فقط؟','Remove the local copy only?'))){
     try{await epMapStore(store=>store.delete(rec.id));box.remove()}catch{status.textContent=warn}
    }
   });
   output.append(box);
  });
  search.oninput=()=>output.querySelectorAll('article').forEach(box=>box.hidden=!box.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));
 }
 function lock(value){
  busy=saved.disabled=create.disabled=range.disabled=part.disabled=value;
 }
 async function save(records){
  try{await epMapStore(store=>{for(const record of records)store.put(record)})}
  catch{local=false}
 }
 async function publish(records){
  if(busy)return;
  lock(true);
  status.textContent=T('جارٍ حفظ الخرائط…','Saving maps…');
  await save(records);
  try{
   let batch=[],bytes=0;
   async function flush(){
    const result=await fetch('/api/mind-maps',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({parts:batch.map(({root})=>({root}))})});
    if(!result.ok)throw Error(String(result.status));
    const {links}=await result.json();
    batch.forEach((rec,i)=>Object.assign(rec,links[i]));
    await save(batch);batch=[];bytes=0;
   }
   for(const rec of records){
    const size=new Blob([JSON.stringify(rec.root)]).size;
    if(batch.length&&(batch.length>=16||bytes+size>1800000))await flush();
    batch.push(rec);bytes+=size;
   }
   await flush();
   status.textContent=local?T('تم الحفظ في مكتبتك','Saved to your library'):warn;
  }catch(err){status.textContent=T('تعذّر إنشاء بعض الروابط. جرّب رابطًا جديدًا عند الاتصال.','Some links failed. Retry when online.')+' '+err.message+(local?'':' '+warn)}
  finally{lock(false);library=false;panel.hidden=true;saved.hidden=false;show(records)}
 }
 async function loadLibrary(){
  lock(true);library=true;panel.hidden=saved.hidden=true;status.textContent='';
  try{show((await epMapStore(store=>store.getAll())).sort((a,b)=>b.created-a.created||a.index-b.index))}
  catch{status.textContent=warn}
  finally{lock(false)}
 }
 saved.onclick=loadLibrary;
 if(scope==='library')return loadLibrary();
 const snapshots=new Map();
 const counts=document.createElement('p');
 counts.className='ep-map-counts';counts.setAttribute('aria-live','polite');
 find('.ep-ai-info').before(counts);
 const selection=()=>part.value===''?pieces:[pieces[Number(part.value)]];
 part.onchange=()=>{
  const rows=[];
  let patterns=0,sentences=0,csvRows=0;
  function walk(node,n){
   if(node.kind==='pattern'&&node.lesson)patterns++;
   if(node.kind==='sentence')sentences++;
   if(node.csv)csvRows+=node.csv.length;
   rows.push('  '.repeat(n)+node.text);
   if(scope==='custom-lab')for(const row of node.table||[])rows.push(row.join(' · '));
   for(const line of node.details||[])rows.push('  '.repeat(n+1)+line);
   (node.children||[]).forEach(child=>walk(child,n+1));
  }
  selection().forEach(node=>walk(node,0));
  const tree=selection()[0];
  counts.textContent=[patterns&&T('أنماط','Patterns')+' '+patterns,sentences&&T('عُقد الجمل','Sentence nodes')+' '+sentences,csvRows&&T('صفوف CSV','CSV rows')+' '+csvRows].filter(Boolean).join(' · ');
  counts.hidden=!counts.textContent;
   find('.ep-ai-info').textContent=tree?T('في مساعد الخريطة اختر غرضًا مثل ','In the map assistant choose a goal · ')+EPStudyMap.nodePurposes(tree).map(p=>p.label).join(' · '):'';
  find('pre').textContent=rows.join('\n');
  find('summary').textContent=T('معاينة النص','Preview text')+' · '+pieces[0].text.split(' · ')[0];
  create.textContent=selection().length>1?T('إنشاء الروابط','Create links')+' ('+pieces.length+')':T('إنشاء الرابط','Create link');
 };
 const size=document.createElement('label');
 size.innerHTML='<input type="checkbox" checked> '+T('إرفاق جدول العبارات الكامل في ملاحظات CSV. تبقى كل عُقد الجمل ومعاينة ثلاث جمل عند إلغاء الخيار.','Include full CSV tables in notes. All sentence nodes and a three-row preview remain when unchecked.');
 panel.prepend(size);
 size.firstChild.onchange=()=>{
  const selected=part.value;
  range.onchange();
  if(selected&&pieces[Number(selected)]){part.value=selected;part.onchange()}
 };
 range.onchange=()=>{
  try{
   if(scope==='custom-lab'){
    const {mine,form,target}=trigger.epPrivateRows;
    snapshots.set(range.value,{kind:'pattern',lesson:id,text:form,table:mine,details:[T('عباراتي المحفوظة · سيستطيع حامل الرابط قراءتها','My saved phrases · visible to anyone with the link')],correction:EPLab.correction(target)});
   }
   if(!snapshots.has(range.value))snapshots.set(range.value,epStudyTree(view,scope,id,range.value==='screen'));
   const tree=snapshots.get(range.value);
   if(tree&&!tree.kind)tree.kind=scope||page;

   const empty=!tree||(!tree.children?.length&&!tree.details?.length&&!tree.audio?.length);
   counts.hidden=size.hidden=find('.ep-ai-info').hidden=empty;
   panel.hidden=false;part.hidden=create.hidden=find('details').hidden=empty;
   status.textContent=empty?T('لا توجد نتائج','No results'):'';
   if(empty)return;
   const hasTables=EPStudyMap.hasCsv(tree);
   size.hidden=!hasTables;
   pieces=EPStudyMap.parts(hasTables&&!size.firstChild.checked?EPStudyMap.withoutCsv(tree):tree);
   part.hidden=pieces.length===1;
   part.replaceChildren(new Option(T('كل الأجزاء','All parts'),''),...pieces.map((p,i)=>new Option(p.text+' — '+(p.children?.[0]?.text||''),String(i))));
   part.onchange();
  }catch(err){console.error(err);panel.hidden=true;status.textContent=T('تعذّر تجهيز الخريطة','Unable to prepare map')}
 };
 create.onclick=()=>{
  const created=Date.now();
  publish(selection().map((root,index)=>({id:crypto.randomUUID?.()||created+'-'+index+'-'+Math.random(),index,created,root})));
 };
 status.textContent=T('جارٍ تجهيز المحتوى…','Preparing content…');
 await Promise.allSettled([pilotReady,referenceDataReady,loadStudioVocabulary(),learningLevelsReady,dialogueArchiveReady]);
 if(!dialog.open||library)return;
 range.hidden=!!scope||!view.querySelector('#route-purpose,.song-tracks')&&![...view.querySelectorAll('*')].some(el=>el.epMapPage);
 range.onchange();
}
function mapTrigger(){
 const label=T('خريطة ذهنية','Mind map');
 return `<button type="button" class="secondary ep-map-trigger" title="${label}" aria-label="${label}" onclick="openMindMap(this)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 12h6V5h6M12 12v7h6"/><circle cx="4" cy="12" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="20" cy="19" r="2"/></svg><span>${label}</span></button>`;
}
