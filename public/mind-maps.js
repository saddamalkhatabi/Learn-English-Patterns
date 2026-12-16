/* Keep the complete result set on its own view, before pagination. */
function mapResults(host,rows,label=mapRowText){
 if(host)host.epMapRows=()=>rows.map(label);
}
function mapRowText(row){
 const d=row.dialogue||row;
 return [...new Set([d.en,d.ar,d.definition,d.form,d.title,d.text,d.rule,d.ruleEn,d.ruleAr,d.example,d.translation,
  d.description,d.descriptionAr,d.noteEn,d.noteAr,...(Array.isArray(d.examples)?d.examples:[]),...(Array.isArray(d.translations)?d.translations:[])]
  .filter(x=>typeof x==='string'&&x.trim()))].join(' · ')||String(d.id||row.id||'');
}
function mapSnapshot(view,filtered){
 const title=view.querySelector('h1,h2,h3')?.innerText||T(...epLabel(page));
 const groups=[];
 const clean=t=>t.replace(/\s+/g,' ').trim();
 let heading=T('المحتوى','Content'),items=[];
 function flush(){
  if(items.length)groups.push([heading,items]);
  items=[];
 }
 function add(text){
  for(const part of text.split(/\n+/)){
   const line=clean(part);
   if(line&&/[\p{L}\p{N}]/u.test(line))items.push(line);
  }
 }
 function walk(el){
  if(el.matches('script,style,input,textarea,select,option,button:not([data-purpose-id]):not([data-atlas-entry]):not([data-song-track]):not([data-practice-dialogue]),audio,video,[hidden],[aria-hidden="true"],.select2,.ep-map-trigger,dialog:not([open])')||
    !el.getClientRects().length&&getComputedStyle(el).display!=='contents'||getComputedStyle(el).visibility==='hidden')return;
  if(filtered&&el.epMapRows){
   const rows=el.epMapRows();
   flush();
   const before=heading;
   heading=T('نتائج التصفية','Filtered results')+' · '+rows.length;
   items=rows.map(clean).filter(Boolean);
   if(!items.length)items.push(T('لا توجد نتائج','No results'));
   flush();heading=before;return;
  }
  if(el.matches('summary')&&!el.parentElement.open){add(el.innerText);return}
  if(el.matches('h1,h2,h3,h4,summary')){
   if(!items.length&&heading!==title&&heading!==T('المحتوى','Content'))items.push(heading);
   flush();heading=clean(el.innerText)||heading;return;
  }
  if(el.matches('img')){if(el.alt)add(el.alt);return}
  if(!el.children.length||el.matches('p,li,td,th,blockquote')&&!el.querySelector('button,input,textarea,select')){
   add(el.innerText||'');return;
  }
  let inline='';
  function finish(){if(inline)add(inline);inline=''}
  for(const child of el.childNodes){
   if(child.nodeType===3)inline+=child.textContent;
   else if(child.nodeType===1){
    if(child.matches('b,strong,bdi,em,mark,span,i,small')&&!child.querySelector('input,textarea,select,button')&&child.getClientRects().length)inline+=' '+child.innerText+' ';
    else{finish();walk(child)}
   }
  }
  finish();
 }
 walk(view);flush();
 if(filtered&&view.id==='app'&&page==='coach'&&route&&view.querySelector('#route-purpose')){
  const byId=new Map(PILOT.sentences.map(row=>[row.id,row]));
  const rows=route.queue(teacherRouteOptions()).map(id=>byId.get(id)).filter(Boolean);
  if(rows.length)groups.push([T('مسار الاستماع','Listening route')+' · '+rows.length,rows.map(mapRowText)]);
 }
 if(!groups.length)groups.push([T('الواجهة','View'),[title]]);
 return {title:clean(title),groups};
}
function openMindMap(trigger){
 const view=trigger.closest('dialog')||document.getElementById('app');
 const dialog=document.createElement('dialog');
 dialog.className='ep-map-dialog';
 dialog.innerHTML=`<form method="dialog"><button class="secondary" type="submit">${T('إغلاق','Close')} ×</button></form>
 <h2>${T('خريطة ذهنية','Mind map')}</h2>
 <select class="search" aria-label="${T('محتوى الخريطة','Map content')}">
 <option value="all">${T('كل النتائج المفلترة مع محتوى الواجهة','All filtered results and view content')}</option>
 <option value="screen">${T('المعروض فقط','Current display only')}</option></select>
 <details><summary></summary><pre dir="auto"></pre></details>
 <p>${T('يمكن لكل من يملك الرابط قراءة هذه النسخة لمدة 30 يومًا. راجعها قبل الإنشاء واحفظ تعديلاتك كنسخة في تطبيق الخرائط.','Anyone with the link can read this snapshot for 30 days. Review it first. Save edits as a copy in Mind Maps.')}</p>
 <button type="button" class="primary">${T('إنشاء الرابط','Create link')}</button>
 <div hidden><input class="search" readonly dir="ltr" aria-label="URL"><a class="primary" target="_blank" rel="noopener noreferrer">${T('فتح الخريطة','Open map')} ↗</a>
 <button class="secondary" type="button">${T('نسخ الرابط','Copy link')}</button></div><p role="status"></p>`;
 const select=dialog.querySelector('select'),output=dialog.querySelector('div'),link=output.querySelector('a'),field=output.querySelector('input');
 const create=dialog.querySelector('button.primary'),status=dialog.querySelector('[role=status]');
 let snapshot;
 select.onchange=()=>{
  snapshot=mapSnapshot(view,select.value==='all');
  dialog.querySelector('summary').textContent=T('معاينة','Preview')+' · '+snapshot.groups.reduce((sum,[,rows])=>sum+rows.length,0);
  dialog.querySelector('pre').textContent=[snapshot.title,...snapshot.groups.map(([h,items])=>h+'\n'+items.join('\n'))].join('\n\n');
  output.hidden=true;create.hidden=false;status.textContent='';
 };
 select.onchange();
 create.onclick=async()=>{
  create.disabled=select.disabled=true;
  try{
   const response=await fetch('/api/mind-maps',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snapshot)});
   if(!response.ok)throw Error(String(response.status));
   const {path}=await response.json();
   field.value=link.href='https://mind-maps.yem1.com/?map='+encodeURIComponent(location.origin+path);
   output.hidden=false;create.hidden=true;
  }catch(error){status.textContent=T('تعذّر الإنشاء. تحقّق من الاتصال أو قلّل النتائج.','Cannot create link. Check your connection or narrow the results.')+' '+error.message}
  finally{create.disabled=select.disabled=false}
 };
 output.querySelector('button').onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);status.textContent=T('تم النسخ','Copied')}
  catch{field.select();status.textContent=T('انسخ الرابط المحدد','Copy the selected link')}
 };
 dialog.onclose=()=>dialog.remove();
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dialog.close()};
 document.body.append(dialog);dialog.showModal();
}
function mapTrigger(){
 const label=T('خريطة ذهنية','Mind map');
 return `<button type="button" class="secondary ep-map-trigger" title="${label}" aria-label="${label}" onclick="openMindMap(this)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 12h6V5h6M12 12v7h6"/><circle cx="4" cy="12" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="20" cy="19" r="2"/></svg><span>${label}</span></button>`;
}
if(typeof window!=='undefined'&&window.MutationObserver){
 new MutationObserver(records=>{
  for(const record of records){
   const host=record.target;
   if(host.matches?.('dialog[open]:not(.ep-map-dialog)')&&!host.querySelector(':scope > .ep-map-trigger')){
    host.insertAdjacentHTML('beforeend',mapTrigger());
   }
  }
 }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true});
}
