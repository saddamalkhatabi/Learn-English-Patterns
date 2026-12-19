function openChunks(rows,{trigger=document.activeElement,onStart,onExit,onCorrect,seen=new Set()}={}){
 const pool=rows.filter(r=>r.en?.trim()).map(r=>({...r,parts:r.parts||EPLab.split(r.en,r.pattern_id)}));
 if(!pool.length)return false;
 const dialog=document.createElement('dialog');
 dialog.className='ep-builder';
 dialog.dataset.noInstantLookup='';
 dialog.innerHTML='<button class="secondary">'+T('رجوع','Back')+'</button><h2>'+T('ركّب من المقاطع','Build with phrases')+'</h2><p>'+T('اختر البداية ثم تابع من اليسار. يمكنك تغيير أي جزء.','Choose an opening, then continue from the left. Change any part to try again.')+'</p><div dir="ltr"></div><p role="status"></p><button class="primary">'+T('جملة جديدة','New sentence')+'</button>';
 const grid=dialog.querySelector('div'),status=dialog.querySelector('[role=status]');
 const inputs=['Opening','Middle','Ending'].map((name,i)=>{
  const input=document.createElement('select');
  input.setAttribute('aria-label',name);
  input.onchange=()=>update(i+1);
  grid.append(input);
  return input;
 });
 function update(from){
  let matches=pool;
  status.textContent='';
  for(const [i,input] of inputs.entries()){
   if(i>=from){
    const values=[...new Set(matches.map(r=>r.parts[i]))];
    input.replaceChildren(new Option(T(['البداية','الوسط','النهاية'][i],input.getAttribute('aria-label')),''),
     ...values.map(v=>new Option(v||T('انتهت الجملة','End sentence'),v||'∅')));
    input.disabled=!values.length;
    if(values.length===1&&!values[0])input.selectedIndex=1;
   }
   matches=matches.filter(r=>(r.parts[i]||'∅')===input.value);
  }
  const row=matches[0];
  if(!row)return;
  status.innerHTML='✓ '+T('تركيب صحيح','Correct')+'<br><b dir="ltr">'+H(row.en)+'</b><br>'+H(row.ar||'');
  if(row.id&&!seen.has(String(row.id))){seen.add(String(row.id));onCorrect?.(String(row.id))}
 }
 dialog.firstChild.onclick=()=>dialog.close();
 dialog.lastChild.onclick=()=>{update(0);inputs[0].focus()};
 dialog.onclose=()=>{dialog.remove();trigger?.focus();onExit?.()};
 onStart?.();document.body.append(dialog);update(0);dialog.showModal();
 return true;
}

const readingTranslations=[false,false,false];
let readingIndex=0;
async function renderReading(){
 stopSpeech();stopCreativePlayback();if(route?.running)route.pause();
 nav();
 $('#app').innerHTML='<section id="ep-reader" class="panel" aria-live="polite">'+epToolLoading()+'</section>';
 const host=$('#ep-reader');
 let books;
 try{
  const response=await fetch('reading.json');
  if(!response.ok)throw Error();
  books=await response.json();
 }catch{
  host.innerHTML='<button>'+T('أعد تحميل القصص','Retry loading stories')+'</button>';
  host.firstChild.onclick=renderReading;return;
 }
 if(!host.isConnected)return;
 host.removeAttribute('aria-live');
 function draw(){
  const {title,lines,vocab,glossary}=books[readingIndex],used=new Set();
  const groups=T(['تحديات شخصية','مهارات وعادات','أحلام وقرارات','مواقف غير متوقعة','العمل والحياة','التجربة والتغيير'],['Challenges','Skills and habits','Dreams and decisions','Unexpected events','Work and life','Change']);
  const {english,definitions}=books[readingIndex];
  const backButton='<button class="secondary read-back">'+T('السابق','Previous')+'</button>',nextButton='<button class="primary read-next">'+T('التالي','Next')+'</button>';
  host.innerHTML='<div class="read-nav read-controller" role="group" aria-label="'+T('التنقل بين القصص','Story navigation')+'"><strong>'+T('التنقل بين القصص','Story navigation')+'</strong>'+backButton+
   '<select aria-label="'+T('اختر قصة','Choose a story')+'">'+groups.map((group,g)=>'<optgroup label="'+group+'">'+books.slice(g*5,g*5+5).map((b,j)=>'<option value="'+(g*5+j)+'">'+(g*5+j+1)+' · '+H(T(b.title,b.english))+'</option>').join('')+'</optgroup>').join('')+'</select>'+nextButton+'</div>'+
   '<div class="read-cover"><img alt="" src="assets/reading/'+(readingIndex+1)+'.webp"><div><small>'+T('اقرأ واسأل','READ & ASK')+' &nbsp; / &nbsp; '+(readingIndex+1)+' · '+books.length+'</small><h1 lang="ar" dir="rtl">'+H(title)+'</h1><strong lang="en" dir="ltr">'+H(english)+'</strong><p>Power English · A.J. Hoge</p><button>'+T('ابدأ القراءة ↓','Start reading ↓')+'</button></div></div>'+
   '<article lang="en" dir="ltr"></article><div class="read-nav">'+backButton+nextButton+'</div>';
  const select=host.querySelector('select');
  select.value=readingIndex;
  function go(i){readingIndex=i;draw();host.scrollIntoView({block:'start'})}
  select.onchange=()=>go(+select.value);
  for(const button of host.querySelectorAll('.read-back,.read-next')){
   const i=readingIndex+(button.matches('.read-back')?-1:1);
   button.disabled=!books[i];button.onclick=()=>go(i);
  }
  host.querySelector('.read-cover button').onclick=()=>controls.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  const article=host.querySelector('article');
  const controls=document.createElement('div');
  controls.className='reader-options';
  const labels=[['السرد','Story'],['الأسئلة','Questions'],['الأجوبة','Answers']];
  controls.innerHTML='<strong>'+T('الترجمة العربية','Arabic translation')+'</strong>'+labels.map(([ar,en],i)=>'<label><input type="checkbox" '+(readingTranslations[i]?'checked':'')+'> '+T(ar,en)+'</label>').join('')+
   '<button class="secondary" type="button">'+T('مراجعة المفردات','Review vocabulary')+' · '+Object.keys(glossary).length+'</button><small>'+T('ترجمة آلية مع مراجعة جزئية. ارجع إلى الإنجليزية عند الالتباس.','Machine translation, partially reviewed. Check the English when unsure.')+'</small>';
  article.before(controls);
  article.insertAdjacentHTML('beforebegin','<p class="read-guide">'+T('؟ أسئلة الجملة · ↺ استرجاع · اضغط على الكلمات الحمراء لمعرفة معناها.','? Questions · ↺ Recall · Tap a red word for its meaning.')+'</p>');
  const translations=controls.querySelectorAll('input');
  function sync(){
   translations.forEach((input,i)=>{
    readingTranslations[i]=input.checked;
    article.classList.toggle('read-ar-'+i,input.checked);
   });
  }
  controls.onchange=sync;sync();
  const arabic=(i,text)=>'<span class="reader-ar ar-'+i+'" lang="ar" dir="rtl">'+H(text)+'</span>';
  const keys=Object.keys(vocab).sort((a,b)=>b.length-a.length);
  const matcher=new RegExp('\\b('+keys.map(s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
  for(const [index,[text,questions,ar,recall]] of lines.entries()){
   const block=document.createElement('span');
   let sentence='',start=0;
   for(const hit of text.matchAll(matcher)){
    const key=hit[0].toLowerCase();
    if(used.has(key))continue;
    for(const part of keys)if((' '+key+' ').includes(' '+part+' '))used.add(part);
    sentence+=H(text.slice(start,hit.index))+'<mark tabindex="0" role="button" title="'+H(vocab[key])+'">'+H(hit[0])+'</mark>';
    start=hit.index+hit[0].length;
   }
   sentence+=H(text.slice(start));
   const pairs=questions.length?questions:[[recall[0],text,recall[1],ar]];
   block.innerHTML='<span>'+sentence+'</span>&nbsp;<button class="ask-dot" aria-haspopup="dialog" aria-label="'+T(questions.length?'أسئلة الجملة':'استرجاع الجملة',questions.length?'Questions':'Recall')+' '+(index+1)+'">'+(questions.length?'?':'↺')+'</button>'+arabic(0,ar)+' ';
   const trigger=block.querySelector('button');
   trigger.onclick=()=>{
    const dialog=document.createElement('dialog');
    dialog.className='reading-popup';
    dialog.setAttribute('aria-labelledby','ask-heading');
    readingTranslations.forEach((enabled,i)=>dialog.classList.toggle('read-ar-'+i,enabled));
    dialog.innerHTML='<div><header><button autofocus aria-label="'+T('إغلاق','Close')+'">×</button><b id="ask-heading">'+T(questions.length?'أسئلة الجملة':'استرجاع الجملة',questions.length?'Questions':'Recall')+' · '+(index+1)+'</b></header>'+
      (questions.length?'<blockquote dir="ltr">'+H(text)+arabic(0,ar)+'</blockquote>':'')+
      pairs.map(([q,a,qa,aa])=>'<section dir="ltr"><strong>'+H(q)+'</strong>'+arabic(1,qa)+'<details><summary dir="auto">'+T('عرض الإجابة','Answer')+'</summary>'+H(a)+arabic(2,aa)+'</details></section>').join('')+'</div>';
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.onclose=()=>{dialog.remove();trigger.removeAttribute('aria-expanded');trigger.focus({preventScroll:true})};
    trigger.setAttribute('aria-expanded','true');
    host.append(dialog);dialog.showModal();
   };
   for(const mark of block.querySelectorAll('mark')){
    const gloss=document.createElement('small');
    gloss.hidden=true;gloss.lang='ar';gloss.dir='rtl';gloss.textContent=' ('+mark.title+') ';
    mark.after(gloss);
    mark.onclick=()=>{gloss.hidden=!gloss.hidden};
    mark.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mark.click()}};
   }
   if(index%5===0)article.append(document.createElement('p'));
   article.lastChild.append(block);
  }
  const review=document.createElement('section');
  review.className='reading-review';
  review.tabIndex=-1;
  review.innerHTML='<h3>'+T('مفردات الدرس','Lesson vocabulary')+'</h3><div><table><thead><tr><th>English</th><th>العربية</th><th>English meaning</th><th>'+T('الموضع','Source')+'</th></tr></thead><tbody></tbody></table></div>';
  const body=review.querySelector('tbody');
  for(const [word,ar] of Object.entries(glossary).sort(([a],[b])=>Number(used.has(b))-Number(used.has(a)))){
   const row=body.insertRow();
   row.insertCell().innerHTML='<button class="textlink" dir="ltr" lang="en">'+H(word)+'</button>';
   row.insertCell().textContent=ar;
   const meaning=row.insertCell(),definition=definitions[word];
   meaning.dir='ltr';meaning.lang='en';
   if(definition.length>44){
    const cut=definition.lastIndexOf(' ',42);
    meaning.innerHTML='<details><summary>'+'<span>'+H(definition.slice(0,cut))+'… </span><b>'+T('المزيد','More')+'</b><i>'+T('أقل','Less')+'</i></summary>'+H(definition)+'</details>';
   }else meaning.textContent=definition;
   const cell=row.insertCell();
   const mark=Array.from(article.querySelectorAll('mark')).find(m=>(' '+m.textContent.toLowerCase()+' ').includes(' '+word+' '));
   if(mark){
    cell.innerHTML='<button class="secondary">'+T('في القصة ↑','In story ↑')+'</button>';
    cell.firstChild.onclick=()=>{
     mark.focus();mark.scrollIntoView({block:"center"});
    };
   }else cell.textContent=T('درس المفردات','Vocabulary lesson');
   row.querySelector('button').onclick=async()=>{
    const data=await loadVocabulary();
    const entry=data?.entries.find(e=>e.en.toLowerCase()===word);
    if(entry&&host.isConnected)openLinkedLearning('atlas',entry.id,{});
   };
  }
  article.after(review);
  controls.querySelector('button').onclick=()=>{review.focus();review.scrollIntoView({block:'start'})};


 }
 draw();
}
document.addEventListener('DOMContentLoaded',()=>{
 const before=render;
 render=function(){if(page==='reading')return renderReading();return before()};
 if(location.hash==='#reading'){page='reading';render()}
},{once:true});
