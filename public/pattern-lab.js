/* Keep curated rows separate from private, device-only practice. */
const EPLab=(()=>{
 const content=typeof module==='object'&&module.exports?require('./asking-content.js'):EPAsking;
 const topics=typeof module==='object'&&module.exports?require('./lab-fields.js'):EPFields;
 const headings=['الغرض · Purpose','البداية · Opening','الوسط · Middle','النهاية · Ending','الترجمة · Translation'];
 function split(en,id){
  const words=en.trim().split(/\s+/);
  const opening=content.ai[id]?.[0];
  const connector=en.match(/^(.+?) (because of|so that|even though|because|unless|instead of|but|while|so|although|such as) (.+)$/i);
  if(connector&&!en.startsWith(opening+' '))return connector.slice(1);
  const match=en.match(/^(I (?:would like to|want to|need to|have to|used to|managed to|don't like|can|can't|am|was)|I'd like to|Do you know where|Would you mind|(?:What|Why|When|Where|How) (?:do you|does|did|is|are)|(?:Can|Could|Would|Did|Do) (?:you|I)|(?:This|That|There) is|(?:These|Those|There) are) /i);
  const start=opening&&en.startsWith(opening+' ')?opening:match?.[1];
  const n=start?start.split(' ').length:1;
  return [words.slice(0,n).join(' '),words.slice(n,n+1).join(' '),words.slice(n+1).join(' ')];
 }
 const everydayReplies=[
  ['Can you','say that','again?','هل يمكنك قول ذلك مرة أخرى؟'],
  ['Please','speak','more slowly.','من فضلك تحدّث ببطء أكثر.'],
  ['Let me','try','again.','دعني أحاول مرة أخرى.'],
  ["I'm",'not sure','yet.','لست متأكدًا بعد.'],
  ['I need','a little','more time.','أحتاج إلى وقت أطول قليلًا.'],
  ['That sounds','really','good.','يبدو ذلك جيدًا جدًا.'],
  ['That makes','perfect','sense.','هذا منطقي تمامًا.'],
  ['What do','you mean','by that?','ماذا تقصد بذلك؟'],
  ['I think','it’s','possible.','أعتقد أن ذلك ممكن.'],
  ['I agree','with you','on that.','أتفق معك في ذلك.'],
  ['Could you','help me','with this?','هل يمكنك مساعدتي في هذا؟'],
  ['How about','trying','something different?','ما رأيك في تجربة شيء مختلف؟'],
  ['I feel','more confident','now.','أشعر الآن بثقة أكبر.'],
  ['It’s','too difficult','for me.','هذا صعب جدًا بالنسبة لي.'],
  ['Is there','an easier','way?','هل توجد طريقة أسهل؟'],
  ['I’m','ready','to start.','أنا مستعد للبدء.']
 ];
 const adjectives=[
  ["I'm",'ready','to try again.','أنا مستعد للمحاولة من جديد.'],
  ["I'm",'happy','to help.','يسعدني أن أساعد.'],
  ["I'm",'busy','right now.','أنا مشغول الآن.'],
  ["I'm",'free','this afternoon.','لدي وقت فراغ بعد ظهر اليوم.'],
  ["I'm",'sorry','about the delay.','أعتذر عن التأخير.'],
  ["I'm",'curious','about that.','لدي فضول لمعرفة المزيد عن ذلك.'],
  ["I'm",'confused','about the last step.','أنا محتار بشأن الخطوة الأخيرة.'],
  ["I'm",'worried','about the result.','أنا قلق بشأن النتيجة.'],
  ["I'm",'excited','to learn more.','أنا متحمّس لتعلّم المزيد.'],
  ["I'm",'comfortable','speaking slowly.','أشعر بالارتياح عندما أتحدّث ببطء.'],
  ['That’s','clear','now.','أصبح الأمر واضحًا الآن.'],
  ['That’s','helpful','for beginners.','هذا مفيد للمبتدئين.'],
  ['Is it','safe','to share this?','هل من الآمن مشاركة هذا؟'],
  ['Is it','necessary','to repeat it?','هل من الضروري تكراره؟'],
  ['It’s','important','to check first.','من المهم أن نتحقّق أولًا.'],
  ['It’s','hard','to explain.','يصعب شرح ذلك.']
 ];

 const tutor=[
  ['Ask me','one question','at a time.','اطرح عليّ سؤالًا واحدًا في كل مرة.'],
  ['Wait','for my answer','before you continue.','انتظر إجابتي قبل أن تتابع.'],
  ['Give me','a hint','instead of the answer.','أعطني تلميحًا بدلًا من الإجابة.'],
  ['Correct','my sentence','and explain why.','صحّح جملتي واشرح السبب.'],
  ['Keep','the same pattern','but change the verb.','حافظ على النمط نفسه وغيّر الفعل.'],
  ['Show me','a more natural','way to say it.','أرني طريقة أكثر طبيعية لقول ذلك.'],
  ['What’s','the difference','between these two words?','ما الفرق بين هاتين الكلمتين؟'],
  ['Which preposition','goes with','this verb?','أي حرف جر يأتي مع هذا الفعل؟'],
  ['Can you','use it','in a short dialogue?','هل يمكنك استخدامه في حوار قصير؟'],
  ['Play','the other role','and let me respond.','مثّل الدور الآخر ودعني أردّ.'],
  ['Break','this sentence','into short chunks.','قسّم هذه الجملة إلى مقاطع قصيرة.'],
  ['Help me','pronounce','the last word.','ساعدني على نطق الكلمة الأخيرة.'],
  ['Test me','again','without showing the answer.','اختبرني مجددًا دون عرض الإجابة.'],
  ['What should','I practice','next?','ما الذي ينبغي أن أتدرّب عليه بعد ذلك؟']
 ];
 function conversations(id){
  const all=typeof module==='object'&&module.exports?require('./pattern-conversations.json').dialogues:PILOT?.dialogues||[];
  return all.filter(d=>d.after===+id&&d.id.startsWith('pattern-'+id+'-conversation-')).flatMap((d,i)=>
   d.lines.map((line,j)=>['حوار '+(i+1)+' · '+(j%2?'B':'A'),...split(line.en,id),line.ar]));
 }
 function lessonRows(id,rows){
  return rows.map(s=>[s.context&&s.context!==s.ar?s.context:'تطبيق · Practice',...split(s.en,id),s.ar||'']);
 }
 function mapTables(id,rows){
  const preview=lessonRows(id,rows.slice(0,3));
  const all=table(id,rows);
  return all.length>preview.length?{table:preview,csv:all}:{table:preview};
 }
 function table(id,rows,includeGeneral=false){
  const lesson=lessonRows(id,rows);
  if(!content.ai[id]&&!includeGeneral)return lesson;
  const ai=content.ai[id];
  const specific=ai?[['حوار المساعد · AI',...ai,topics.ai(id)]]:[];
  // General conversation starters are labelled separately from the target construction.
  return [...lesson.slice(0,1),...specific,...conversations(id),...topics.common(id),
   ...lesson.slice(1),...tutor.map(r=>['تدريب المساعد · Tutor',...r]),
   ...everydayReplies.map(r=>['رد يومي · Reply',...r]),
   ...adjectives.map(r=>['صفة شائعة · Adjective',...r]),...topics.rows(id)];
 }


 function examples(id){
  const rows=PILOT?.sentences.filter(s=>s.pattern_id===+id)||[];
  if(rows.length)return rows;
  return COURSE_CATALOG?.patterns.find(p=>(p.planned_pattern_id||p.id)===+id)?.examples||[];
 }
 function card(id,ref='',open=false){
  return '<details class="ep-lab" data-no-instant-lookup data-pid="'+(+id||0)+'" data-ref="'+H(ref)+'" ontoggle="EPLab.show(this)" '+(open?'open':'')+'><summary>'+T('جدول الأفعال والعبارات · بدّل واستمع','Expand the sentence · swap chunks and listen')+'</summary></details>';
 }
 function speak(text){
  if(!window.speechSynthesis)return toast(T('النطق غير متاح','Speech unavailable'));
  const u=new SpeechSynthesisUtterance(text);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u);
 }
 async function show(host){
  if((host.matches('details')&&!host.open)||host.querySelector('section'))return;
  const {pid,ref}=host.dataset;
  const source=ref?REFERENCE_CORPUS?.sentences.find(s=>s.id===ref):null;
  let rows=examples(pid),target=pid;
  if(source){
   if(host.dataset.loading)return;
   host.dataset.loading='1';
   const study=await loadReferenceStudy();
   delete host.dataset.loading;
   const link=study?.rows[ref];
   const direct=referenceDirectLinks?.get(ref);
   target=direct?referencePatternId(direct):link?.lessonId||0;
   rows=(link?.examples||[]).map(id=>referenceExampleRow(id,study)).filter(Boolean);
   if(!rows.length)rows=REFERENCE_CORPUS.sentences.filter(s=>s.id!==ref&&s.construction===source.construction).slice(0,5);
   rows.unshift(source);
  }else if(ref){
   const index=rows.findIndex(s=>s.id===ref);
   if(index>0)rows.unshift(...rows.splice(index,1));
  }
  const base=table(target,rows,true);

  if(!base.length)return;
  const key='ep-lab-v1:'+(source?ref:pid);
  const section=document.createElement('section');host.append(section);
  if(!source&&ref&&rows.some(r=>r.id===ref)){
   const scope=document.createElement('label');
   scope.className='ep-lab-scope';
   scope.innerHTML='<input type="checkbox"> '+T('خصّص الحفظ والاستيراد لهذه الجملة فقط','Save and import for this sentence only');
   section.before(scope);
   scope.firstChild.onchange=()=>{
    section.replaceChildren();
    editor(section,{base,target,key:scope.firstChild.checked?key+':'+ref:key,source});
   };
  }
  editor(section,{base,target,key,source});
 }
 function importRows(raw,lesson){
  const cleaned=raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  const result=JSON.parse(cleaned);
  if(result?.lesson!==lesson||!Array.isArray(result.rows)||!result.rows.length||result.rows.length>60)throw Error('lesson');
  return result.rows.map(row=>{
   if(!Array.isArray(row)||row.length!==5||!row.every(v=>typeof v==='string'&&v.trim().length>0&&v.length<=200)||!row.slice(1,4).every(v=>/[a-z]/i.test(v)))throw Error('row');
   return row.map(v=>v.trim());
  });
 }
 function correction(id){
  const pair=topics.corrections[id];
  return pair?['تجنّب هذا الاستعمال · Check the pattern',pair[0],'الصيغة المستهدفة · Target',pair[1],pair[2]]:[];
 }
 function mistake(id){
  const error=correction(id);
  return error.length?`<aside class="ep-lab-error"><b>${T('خطأ شائع في هذا النمط','Common pattern mistake')}</b>
   <p dir="ltr"><del>${H(error[1])}</del> → <strong>${H(error[3])}</strong></p><p dir="auto">${H(error[4])}</p></aside>`:'';
 }
 function prompt(lesson,form,example,interest){
  return 'درّبني على النمط الإنجليزي '+form+' من خلال مجال '+interest+'. الجملة المرجعية هي '+example+
   '\nاعرض ست عبارات طبيعية مع ترجمتها. غيّر الأفعال حين يسمح النمط بذلك، أو الأسماء والصفات بحسب القاعدة. اشرح خطأ شائعًا. ثم أعطني كتلة JSON مستقلة قابلة للاستيراد بهذه البنية، واستبدل الصف التوضيحي بالصفوف الستة. التزم بمعرّف الدرس. قسّم كل عبارة إلى ثلاثة مقاطع إنجليزية غير فارغة تُقرأ بالترتيب عند وصلها بمسافات. الحد 200 حرف لكل خلية.\n'+
   JSON.stringify({lesson,rows:[[interest,'English opening','middle','ending.','الترجمة العربية']]});
 }
 function editor(section,{base,target,key,source}){
  const lesson=key.slice('ep-lab-v1:'.length);
  const form=PILOT?.patterns.find(p=>p.id===+target)?.form||source?.en||base[0].slice(1,4).join(' ');
  const domains=topics.rows(target);
  const choices=[...new Set([...topics.common(target),...domains].map(r=>r[0]))];
  const read=()=>JSON.parse(localStorage.getItem(key)||'[]');
  let mine=[];
  try{mine=read()}catch{}
  if(!Array.isArray(mine)||!mine.every(r=>Array.isArray(r)&&r.length===5&&r.every(v=>typeof v==='string'))){
   section.textContent=T('تعذّرت قراءة إضافاتك. احتفظ بنسخة احتياطية أولًا.','Unable to read saved rows. Back up your data first.');return;
  }
  const btn=(id,label)=>'<button type="button" data-lab="'+id+'">'+label+'</button>';
  section.innerHTML=`
   <h3 dir="ltr" lang="en">${H(form)}</h3>
   <p>${T('اضغط الغرض لاختيار الصف، أو خلية لتغيير مقطع واحد.','Choose a field. Tap a purpose to use a row, or a cell to change one chunk.')}</p>
   <div class="buttonrow"><label>${T('المجال','Field')} <select data-native-select data-lab="filter"><option value="">${T('كل الأمثلة','All examples')}</option>
   <option value="talk" ${base.some(r=>/^حوار [0-9]/.test(r[0]))?'':'disabled'}>${T('جمل المحادثات','Dialogue turns')}</option>
   <option value="tutor">${T('التفاعل مع المساعد','Talk to AI')}</option>
   <option value="replies">${T('ردود يومية','Everyday replies')}</option>
   <option value="adjectives">${T('الصفات الشائعة','Common adjectives')}</option>
   <option value="mine">${T('عباراتي','My phrases')}</option>${choices.map(c=>'<option>'+H(c)+'</option>').join('')}</select></label>
   <label>${T('اهتمامي','My interest')} <input data-lab="goal" maxlength="80" placeholder="${T('مثلًا تحسين النطق','e.g. pronunciation')}"></label></div>
   ${btn('wide',T('توسيع الجدول','Expand table'))} ${btn('build',T('ركّب من هذه العبارات','Build with these phrases'))}
   <div class="ep-lab-scroll"><table><caption>${T('جدول الأفعال والعبارات','Verbs and phrases')}</caption><thead><tr>${headings.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
   <small>${T('اضغط أي مقطع لمراجعة البدائل، أو اكتب جزءًا من الكلمة لتضييق الخيارات.','Focus a chunk to review alternatives, or type to filter them.')}</small>
   <div class="ep-lab-edit" dir="ltr">${headings.slice(1,4).map(h=>'<input maxlength="200" aria-label="'+h+'">').join('')}</div>
   <div data-lab="suggest" class="lab-options" hidden></div>
   <output dir="ltr" lang="en"></output>
   <input data-lab="translation" dir="rtl" maxlength="200" aria-label="${T('الترجمة العربية','Arabic translation')}" placeholder="${T('أضف ترجمة لعبارتك الجديدة','Add your own translation')}">
   <div data-lab="report"></div>
   <div class="buttonrow">${btn('listen','▷ '+T('اسمع','Listen'))}${btn('proof',T('تدقيق الجملة','Check sentence'))}${btn('save','＋ '+T('احفظ عبارتي','Save phrase'))}
   ${btn('ai',T('توليد عبارات حسب اهتمامي مع AI','Generate phrases with AI'))}${btn('import',T('استيراد عبارات','Import phrases'))}</div>
   <div data-lab="assistant" hidden>
    <p>${T('انسخ الطلب وأرسله إلى مساعدك. الصق كتلة JSON من الإجابة أدناه. لا تُرسل بياناتك تلقائيًا.','Copy the prompt to your assistant. Paste its JSON block below. Nothing is sent automatically.')}</p>
    <textarea data-lab="request" aria-label="AI prompt" readonly rows="5" dir="auto"></textarea>
    ${btn('copy',T('نسخ الطلب','Copy prompt'))} <a target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/">${T('فتح ChatGPT','Open ChatGPT')} ↗</a>
   </div>
   <div data-lab="incoming" hidden>
    <label>${T('الصق JSON أو اختر ملفًا','Paste JSON or choose a file')} <input type="file" accept=".json,application/json"></label>
    <textarea data-lab="raw" rows="4" aria-label="JSON" dir="ltr"></textarea>
    ${btn('preview',T('معاينة قبل الحفظ','Preview before saving'))}
    <div data-lab="previewList"></div>
    ${btn('accept',T('حفظ العبارات المحددة','Save selected phrases'))}
   </div>
   <p role="status"></p>

   ${section.parentElement.hasAttribute("data-lesson-lab")?"":mistake(target)}
   ${target?mapAction('pattern',target,T('خريطة النمط وجدوله','Pattern map and table')):''}
   <span data-lab="privateMap">${mapAction('custom-lab',lesson,T('تضمين عباراتي في خريطة','Include my phrases in a map'))}</span>
   ${workshop()}`;
  const el=id=>section.querySelector('[data-lab="'+id+'"]');
  const status=section.querySelector('[role=status]');
  const fields=[...section.querySelectorAll('.ep-lab-edit input')];
  const goal=el('goal'),filter=el('filter'),raw=el('raw');
  const values=()=>fields.map(f=>f.value.trim());
  const line=()=>values().filter(Boolean).join(' ');
  const translation=el('translation'),suggest=el('suggest');
  const normalize=v=>v.toLowerCase().replace(/[’‘]/g,"'").replace(/[.?!,]/g,'').trim();
  const joined=r=>r.slice(1,4).filter(Boolean).join(' ');
  const currentRow=()=>[...base,...mine].find(r=>normalize(joined(r))===normalize(line()));
  function refresh(){
   el('report').replaceChildren();
   section.querySelector('output').textContent=line();
   translation.value=currentRow()?.[4]||'';
   el('assistant').hidden=true;status.textContent='';
  }
  function choose(r){fields.forEach((f,i)=>f.value=r[i+1]);refresh();translation.value=r[4];suggest.hidden=true}
  function suggestions(field,i,query=''){
   const seen=new Set(),term=normalize(query);
   suggest.replaceChildren();
   const list=[...base,...mine].filter(row=>{
    const value=normalize(row[i+1]);
    if(!value||!value.includes(term)||seen.has(value))return false;
    seen.add(value);return true;
   });
   // Keep compatible continuations ahead of other review material.
   const rank=row=>Number(normalize(row[i+1]).startsWith(term))*2+
    fields.reduce((score,f,j)=>score+Number(j!==i&&f.value===row[j+1]),0);
   list.sort((a,b)=>rank(b)-rank(a));
   for(const row of list){
    const b=document.createElement('button');
    b.type='button';b.textContent=row[i+1];b.dir='ltr';
    b.title=joined(row)+' — '+row[4];
    b.setAttribute('aria-label',row[i+1]+' · '+row[4]);
    b.onclick=()=>{field.focus();field.value=row[i+1];refresh();suggest.hidden=true};
    suggest.append(b);
   }
   if(!list.length)suggest.textContent=T('لا توجد مطابقة. يمكنك كتابة مقطعك الخاص.','No match. Type your own chunk.');
   suggest.hidden=false;suggest.scrollTop=0;
  }
  fields.forEach((field,i)=>{
   field.autocomplete='off';field.lang='en';
   field.onfocus=()=>{field.select();suggestions(field,i)};
   field.onclick=()=>{if(suggest.hidden)suggestions(field,i)};
   field.oninput=()=>{refresh();suggestions(field,i,field.value)};
   field.onkeydown=e=>{
    if(e.key==='Escape'&&!suggest.hidden){e.preventDefault();e.stopPropagation();suggest.hidden=true}
    if(e.key==='ArrowDown'&&!suggest.hidden){e.preventDefault();suggest.querySelector('button')?.focus()}
   };
  });
  section.addEventListener('click',e=>{if(!fields.includes(e.target)&&!suggest.contains(e.target))suggest.hidden=true});
  goal.oninput=()=>{el('assistant').hidden=true};
  el('proof').onclick=()=>EPWriting.review(el('report'),line,txt=>{
   fields.forEach((f,i)=>f.value=split(txt,target)[i]);
   refresh();
  });


  el('listen').onclick=()=>speak(line());
  el('ai').onclick=()=>{
   const interest=goal.value.trim()||T('الحياة اليومية','daily life');
   el('request').value=prompt(lesson,form,line(),interest);
   el('assistant').hidden=el('incoming').hidden=false;
   el('request').select();
  };
  el('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(el('request').value);status.textContent=T('نُسخ الطلب','Prompt copied')}
   catch{el('request').select();status.textContent=T('انسخ النص المحدد','Copy the selected text')}
  };
  el('import').onclick=()=>{el('incoming').hidden=false;raw.focus()};
  function persist(next){
   try{
    if(JSON.stringify(read())!==JSON.stringify(mine)){
     mine=read();draw();status.textContent=T('تغيّرت العبارات في نافذة أخرى. راجعها وأعد المحاولة.','Saved rows changed. Review and retry.');return false;
    }
    localStorage.setItem(key,JSON.stringify(next));mine=next;draw();return true;
   }catch{status.textContent=T('تعذّر الحفظ على الجهاز','Could not save locally');return false}
  }
  const signature=r=>r.slice(1,4).join(' ').toLowerCase().replace(/\s+/g,' ').trim();
  function add(rows){
   const used=new Set(mine.map(signature));
   const fresh=rows.filter(r=>{
    const k=signature(r);if(used.has(k))return false;
    used.add(k);return true;
   });
   if(!fresh.length){status.textContent=T('اختر عبارة جديدة غير محفوظة','Select a new phrase');return false}
   if(mine.length+fresh.length>60){status.textContent=T('الحد 60 عبارة. المتبقي ','Limit 60. Remaining ')+(60-mine.length);return false}
   if(!persist([...fresh,...mine]))return false;
   filter.value='mine';draw();choose(fresh[0]);status.textContent=T('حُفظت عبارات جديدة على الجهاز · ','New phrases saved · ')+fresh.length;
   return true;
  }
  el('save').onclick=()=>{
   if(!line()){status.textContent=T('اكتب عبارة أولًا','Enter a phrase first');return}
   add([[goal.value.trim()||T('تدريبي','My practice'),...values(),translation.value.trim()]]);
  };
  function resetPreview(){el('accept').hidden=true;el('previewList').replaceChildren()}
  raw.oninput=resetPreview;resetPreview();
  section.querySelector('input[type=file]').onchange=async e=>{
   resetPreview();raw.value='';
   const f=e.target.files[0];if(!f)return;
   try{if(f.size>300000)throw Error();raw.value=await f.text();el('preview').click()}
   catch{status.textContent=T('تعذّرت قراءة الملف أو تجاوز 300 كيلوبايت','Unreadable file or larger than 300 KB')}
  };
  el('preview').onclick=()=>{
   resetPreview();
   try{
    const rows=importRows(raw.value,lesson);
    for(const r of rows){
     const label=document.createElement('label'),check=document.createElement('input');
     check.type='checkbox';check.checked=true;check.row=r;
     label.append(check,document.createTextNode(' '+r.join(' · ')));el('previewList').append(label);
    }
    status.textContent=T('راجع المعنى والتركيب قبل الحفظ.','Check wording and meaning before saving.');
    el('accept').hidden=false;
   }catch{status.textContent=T('راجع صيغة JSON ومعرّف الدرس في الطلب. كل صف يتكوّن من خمس خلايا.','Check the lesson ID and JSON format. Each row needs five cells.')}
  };
  el('accept').onclick=()=>{
   if(add([...el('previewList').querySelectorAll(':checked')].map(c=>c.row))){
    resetPreview();raw.value='';el('incoming').hidden=true;
   }
  };
  el('wide').onclick=()=>{
   const dialog=document.createElement('dialog'),marker=document.createComment('table');
   dialog.className='ep-lab ep-wide';
   section.before(marker);
   dialog.innerHTML='<button type="button">'+T('عودة إلى الدرس','Return')+'</button>';
   dialog.firstChild.onclick=()=>dialog.close();
   document.body.append(dialog);dialog.append(section);
   dialog.onclose=()=>{marker.replaceWith(section);dialog.remove();el('wide').hidden=false;el('wide').focus()};
   el('wide').hidden=true;dialog.showModal();
  };
  function draw(){
   const body=section.querySelector('tbody');body.textContent='';
   el('privateMap').hidden=!mine.length;
   el('privateMap').querySelector('button').epPrivateRows={mine,form,target};
   const shown=filter.value==='mine'?mine:
    filter.value==='talk'?base.filter(r=>/^حوار [0-9]/.test(r[0])):
    filter.value==='tutor'?base.filter(r=>/· (Tutor|AI)$/.test(r[0])):
    filter.value==='adjectives'?base.filter(r=>r[0].endsWith('· Adjective')):
    filter.value==='replies'?base.filter(r=>r[0].endsWith('· Reply')):filter.value?[...base,...mine].filter(r=>r[0]===filter.value):[...base,...mine];
   el('build').disabled=!shown.length;
   el('build').onclick=()=>openChunks(shown.map(r=>({parts:r.slice(1,4),en:joined(r),ar:r[4]})),{trigger:el('build')});
   for(const row of shown){
    const tr=body.insertRow();
    const dialogue=/^حوار (\d+) · [AB]$/.exec(row[0]);
    if(dialogue&&!mine.includes(row)){
     tr.dataset.conversation=dialogue[1];
     tr.style.setProperty('--turn-hue',String((166+(Number(dialogue[1])-1)*137)%360));
    }
    row.forEach((value,i)=>{
     const cell=tr.insertCell();cell.dir=i>0&&i<4?'ltr':'auto';
     if(i===4){cell.textContent=value;cell.dir='rtl';return}
     const button=document.createElement('button');button.type='button';button.textContent=value||'—';
     button.onclick=()=>{if(!i)choose(row);else{fields[i-1].value=value;refresh();suggest.hidden=true}};
     cell.append(button);
    });
    if(mine.includes(row)){
     const del=document.createElement('button');del.type='button';del.textContent=T('حذف','Remove');
     del.onclick=()=>{if(persist(mine.filter(r=>r!==row)))status.textContent=T('حُذفت العبارة','Phrase removed')};
     tr.lastChild.append(del);
    }
   }
   if(!shown.length)body.insertRow().insertCell().textContent=T('لم تحفظ عبارات بعد','No saved phrases yet');
   section.querySelector('.ep-lab-scroll').scrollTop=0;
   return shown[0];
  }
  filter.onchange=()=>{
   goal.value=choices.includes(filter.value)?filter.value:'';
   const first=draw();if(first)choose(first);
  };
  choose(base[0]);draw();
 }


 function workshop(){
  return '<details class="ep-asking" ontoggle="EPLab.populate(this)"><summary>'+T('فن السؤال · 12 حوارًا مع المساعد وتصحيح الأخطاء','Asking AI · 12 dialogues and common mistakes')+'</summary></details>';
 }
 function populate(host){
  if(!host.open||host.querySelector('select'))return;
  const tracks=content.tracks;
  host.insertAdjacentHTML('beforeend','<select data-native-select class="search" aria-label="Dialogue">'+tracks.map(t=>'<option>'+H(T(t.title,t.english))+'</option>').join('')+'</select><div data-dialogue-turns></div><details><summary>'+T('176 عبارة للتطبيق','176 practice phrases')+'</summary>'+content.phrases.map(([en,ar])=>'<p><button type="button" dir="ltr" onclick="EPLab.speak(this.textContent)">'+H(en)+'</button> '+H(ar)+'</p>').join('')+'</details>'+mapAction('asking','',T('خريطة الحوارات','Dialogue map')));
  const select=host.querySelector('select');
  select.onchange=()=>{
   const {turns,error}=tracks[select.selectedIndex];
   host.querySelector('[data-dialogue-turns]').innerHTML=turns.map(t=>'<p><b>'+t.speaker+'</b> <button type="button" dir="ltr" onclick="EPLab.speak(this.textContent)">'+H(t.en)+'</button><br>'+H(t.ar)+'</p>').join('')+'<p dir="ltr"><del>'+H(error[0])+'</del> → <strong>'+H(error[1])+'</strong></p>'+H(error[2]);
  };select.onchange();
 }
 function dialogues(){
  return {text:'English Through AI',kind:'dialogue',children:content.tracks.map(t=>({text:t.english,details:[t.title,...t.error],children:t.turns.map(v=>({text:v.speaker+' · '+v.en,details:[v.ar]}))}))};
 }
 return {split,table,mapTables,mistake,correction,importRows,prompt,headings,card,show,workshop,populate,speak,dialogues};
})();
if(typeof module==='object'&&module.exports)module.exports=EPLab;
