const goalPanel=(()=>{
 const {topics,types,sources,collect,matches}=goalLibrary;
 const key='ep-sentence-goals-v1';
 const prefs={topic:'s',task:'',source:'',type:'',pattern:'',voice:'alternate',purpose:'off',recall:'off',wait:'4'};
 try{const saved=JSON.parse(localStorage.getItem(key));for(const k of Object.keys(prefs))if(typeof saved?.[k]==='string')prefs[k]=saved[k]}catch{}
 const voices={alternate:'بالتناوب بين الجمل · ذكر ثم أنثى',both:'الجملة نفسها · ذكر ثم أنثى',male:'آدم · ذكر',female:'بيلا · أنثى'};
 const waits={4:'٤ ثوانٍ',7:'٧ ثوانٍ',12:'١٢ ثانية'};
 if(!Object.hasOwn(voices,prefs.voice))prefs.voice='alternate';
 if(!Object.hasOwn(waits,prefs.wait))prefs.wait='4';
 function voiceAt(i){
  if(prefs.voice==='alternate')return i%2?'female':'male';
  return prefs.voice==='both'?'male':prefs.voice;
 }
 function option(key,text){
  return `<label class="setting-toggle"><input type="checkbox" data-goal="${key}" ${prefs[key]==='on'?'checked':''} onchange="goalPanel.change(this)"> ${text}</label>`;
 }
 let rows=[],sound,token=0,media={};
 const audioReady=epFetchJSON('goal-audio.json').then(data=>{media=data}).catch(()=>null);
 const timingReady=epFetchJSON('goal-timing.json').then(data=>{timing=data}).catch(()=>null);
 let timing={},resumeId='';
 const checkpoint=()=>key+'-position-'+JSON.stringify([prefs.topic,prefs.task,prefs.type,prefs.source,prefs.pattern]);
 function position(id){
  resumeId=id;
  try{if(id)localStorage.setItem(checkpoint(),id);else localStorage.removeItem(checkpoint())}catch{}
 }
 function resumeIndex(){
  return rows.findIndex(row=>row.id===resumeId);
 }
 function updateButtons(active){
  const resume=$('#goal-resume'),pause=$('#goal-pause'),start=$('#goal-auto');
  if(!resume||!pause||!start)return;
  const i=resumeIndex();
  resume.hidden=active||i<0;
  resume.textContent='▶ استكمال من الجملة '+(i+1);
  pause.hidden=!active;
  start.disabled=active||start.hasAttribute?.('data-unavailable')===true;
 }
 function highlight(audio,clip,text,el){
  if(!el?.ownerDocument)return ()=>{};
  const offset=clip.start_ms||0;
  const data=timing[clip.path+'@'+offset];
  const spans=data?.[0]===text?data[1]:clip.words?.map(w=>[w.start_ms,w.end_ms]);
  const words=text.trim().split(/\s+/);
  if(!spans||spans.length!==words.length)return ()=>{};
  el.innerHTML=words.map(w=>'<span>'+H(w)+'</span>').join(' ');
  const parts=[...el.children];
  let last=-1,frame;
  function tick(){
   const ms=audio.currentTime*1000-offset;
   const i=spans.findIndex(([a,b],n)=>ms>=a&&ms<Math.min(spans[n+1]?.[0]??Infinity,b+120));
   if(i!==last){
    parts[last]?.classList.remove('goal-spoken');
    parts[i]?.classList.add('goal-spoken');
    last=i;
   }
   frame=requestAnimationFrame(tick);
  }
  tick();
  return ()=>{cancelAnimationFrame(frame);parts[last]?.classList.remove('goal-spoken')};
 }
 function trainingClip(track,rate,el){
  if(!track.recording?.path)return playPurposeTrack(track,rate);
  const audio=new Audio();
  const clip=playVocabularyClip(track.recording,{audio,rate});
  const clear=highlight(audio,track.recording,track.text,el);
  clip.done.then(clear,clear);
  return clip;
 }
 const tips={
  screen:'اعرض نافذة واحدة تخلو من المعلومات الخاصة. اسأل عمّا يظهر فعلًا، ثم اطلب خطوة واحدة.',
  scene:'جرّب مشهد حافلة وراكب يحمل تذكرة. اطلب دليلًا، ثم خذ دور الراكب وتبادل الأدوار.',
  pattern:'اختر جملة تعرفها. اطلب تغيير الموقف ثم حوّل الجملة إلى سؤال قبل رؤية الإجابة.',
  talk:'تحدّث لمدة نصف دقيقة. اطلب تأجيل التصحيح حتى تنتهي، ثم أعد المحاولة.',
  code:'اشرح ما فعلته وما توقعت حدوثه، ثم اسأل عن أصغر تعديل ممكن.',
  check:'اسأل أين أُجري الاختبار، وماذا أثبت، وما الذي بقي قبل التوسّع.'
 };
 function save(){
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
 }
 function start(){
  Object.assign(prefs,{topic:'a',task:'screen',type:'',pattern:'',source:''});
  save();paint();$('[data-goal="task"]').focus();
 }
 function select(field,title,options,all='الكل'){
  const items=all?{'':all,...options}:options;
  return `<label>${title}<select class="search" style="width:100%;min-width:0" data-goal="${field}" onchange="goalPanel.change(this)">${Object.entries(items).map(([id,label])=>`<option value="${H(id)}" ${prefs[field]===id?'selected':''}>${H(label)}</option>`).join('')}</select></label>`;
 }
 function panel(){
  return `<details class="panel" id="goal-panel" ontoggle="goalPanel.toggle(this)"><summary style="cursor:pointer"><strong>${T('مسارات تدريب تحت التجربة','Experimental practice routes')}</strong> · ${T('جمل حسب الغرض','Sentences by purpose')}</summary><p>جرّب جملًا مخصّصة لمواقف محددة لقياس فائدة التدريب الموجّه. التصنيفات تجريبية وقد تناسب الجملة أكثر من موقف.</p><div id="goal-body"></div></details>`;
 }
 function stop(){
  token++;sound?.stop();sound=null;
  updateButtons(false);
  document.querySelectorAll('#goal-body mark').forEach(el=>el.replaceWith(el.textContent));
  const status=$('#goal-status');if(status)status.textContent=resumeIndex()>=0?'متوقف · الجملة '+(resumeIndex()+1):'';
 }
 const previousStop=stopSpeech;
 stopSpeech=function(options){stop();return previousStop(options)};
 async function toggle(el){
  stop();
  if(!el.open){el.querySelector('#goal-body').textContent='';return}
  $('#goal-body').innerHTML=epToolLoading();
  await Promise.allSettled([referenceDataReady,trainingAudioReady,audioReady,timingReady]);
  if(el.isConnected&&el.open)paint();
 }
 function change(el){
  if(el.dataset.goal==='topic'){
   prefs.task='';
   prefs.topic=el.value?[...document.querySelectorAll('#goal-body [data-goal=topic]:checked')].map(box=>box.value).join(','):'';
  }else prefs[el.dataset.goal]=el.type==='checkbox'?(el.checked?'on':'off'):el.value;
  if(['topic','task','source','type'].includes(el.dataset.goal))prefs.pattern='';
  save();paint();
  if(el.dataset.goal==='topic'){[...document.querySelectorAll('#goal-body [data-goal=topic]')].find(box=>box.value===el.value)?.focus({preventScroll:true});return}
  $(`[data-goal="${el.dataset.goal}"]`)?.focus();
 }
 function tracks(row,voice){
  const prompt=picturePracticePurpose(row);
  const q=row.goalRecall||PILOT.sentencePurposes[row.id]?.question||PILOT.referenceRecall[row.id];
  return [
   ['الجملة',row.en,row.recordings?.[voice]],
   ['الغرض',prompt.en,row.goalPurposeAudio?.[voice]||(prompt.path?prompt:referenceStudyRecording('purpose',prompt.en,'female'))],
   ['التثبيت',q?.en,q?.recordings?.[voice]]
  ];
 }
 function catalog(){
  const rows=collect(PILOT.sentences,REFERENCE_CORPUS?.sentences||[]);
  for(const row of rows)if(row.fresh){
   row.en=englishDisplay(row.en,row);
   const group=media[row.id];
   if(!group)continue;
   const valid=(role,text)=>Object.fromEntries(Object.entries(group[role]||{}).filter(([,clip])=>clip.path&&EPEnglish.sameSpeech(clip.text,text)));
   row.recordings=valid('sentence',row.en);
   row.goalPurposeAudio=valid('purpose',row.practicePurpose.en);
   row.goalRecall.recordings=valid('recall',row.goalRecall.en);
  }
  for(const row of rows)if(!row.fresh){
   row.goalRecall=PILOT.sentencePurposes[row.id]?.question||PILOT.referenceRecall[row.id];
  }
  return rows;
 }
 function paint(){
  stop();
  if(prefs.topic!=='a')prefs.task='';
  const all=catalog();
  if(prefs.topic==='s')all.sort((a,b)=>goalLibrary.essentialOrder(a)-goalLibrary.essentialOrder(b));
  if(prefs.topic==='a'){
   const order=Object.keys(goalLibrary.steps);
   all.sort((a,b)=>order.indexOf(a.task)-order.indexOf(b.task));
  }
  const pool=all.filter(r=>matches(r,{...prefs,pattern:''}));
  const forms=Object.fromEntries(PILOT.patterns.map(p=>[p.id,p.form]));
  const patterns=Object.fromEntries(pool.filter(r=>r.pid).map(r=>[r.pid,forms[r.pid]]));
  if(!patterns[prefs.pattern])prefs.pattern='';
  rows=pool.filter(r=>matches(r,prefs));
  try{resumeId=localStorage.getItem(checkpoint())||''}catch{resumeId=''}
  const ready=rows.filter((r,i)=>r.recordings?.[voiceAt(i)]?.path||(prefs.voice==='both'&&r.recordings?.female?.path)).length;
  $('#goal-body').innerHTML=`
   <section id="goal-player">
    <div class="buttonrow">
     <button class="primary" id="goal-auto" onclick="goalPanel.play()" ${ready?'':'disabled data-unavailable'}>▶ التشغيل التلقائي</button>
     <button class="secondary" id="goal-resume" hidden onclick="goalPanel.play(null,0,true)"></button>
     <button class="secondary" id="goal-pause" hidden onclick="goalPanel.stop()">Ⅱ إيقاف مؤقت</button>
    </div>
    <div id="goal-now" hidden>
     <progress id="goal-progress" max="${rows.length||1}" value="0"></progress>
     <div id="goal-status" role="status"></div>
     <div id="goal-spoken-line" dir="ltr" lang="en"></div>
     <div id="goal-translation"></div>
     <small id="goal-next"></small>
    </div>
   </section>
   <fieldset class="ep-goal-picker"><legend>اختر مسارًا أو أكثر</legend>
    <button class="textlink" type="button" data-goal="topic" value="" onclick="goalPanel.change(this)">كل المسارات</button>
    <small>تُجمع النتائج دون تكرار. ألغِ كل الاختيارات لعرض الجميع.</small>
    <div>${Object.entries(topics).map(([key,label])=>`<label><input type="checkbox" data-goal="topic" value="${key}" ${prefs.topic.split(',').includes(key)?'checked':''} onchange="goalPanel.change(this)">${H(label)}</label>`).join('')}</div>
   </fieldset>
   ${prefs.topic==='s'?'<p>٦٠ عبارة مختارة للبداية في التعارف وطلب المساعدة والتنقّل والشراء والروتين والعمل. جرّب عشر عبارات كل يوم وغيّر تفصيلًا في كل جملة.</p>':''}
   <div class="buttonrow" ${prefs.topic==='a'?'':'hidden'}><button class="secondary" onclick="goalPanel.start()">ابدأ من مشاركة الشاشة</button>
    <small>٦ مواقف مع مساعدك · لا يرسل التطبيق صورًا أو محتوى شاشتك.</small></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin-block:16px">
   ${prefs.topic==='a'?select('task','الموقف',goalLibrary.steps,'المواقف الستة'):''}${select('type','نوع الجملة',types)}${select('source','المصدر',sources)}
   ${select('pattern','النمط',patterns)}</div>
   <p class="lesson-hint">يشمل كل مصدر الجمل المشتركة. مطابقة النمط لا تعني نشر الجملة في درسه. لبعض الأغراض السابقة صوت واحد.</p>
   ${REFERENCE_CORPUS?'':'<p role="alert">لم تُحمّل مكتبة الألف. نتائج العضوية غير مكتملة.</p>'}
   ${prefs.topic==='a'?`<p><strong>${tips[prefs.task]||'ابدأ بسؤال قصير، ثم اطلب دليلًا أو مثالًا، وجرّب صياغتك دون قراءة.'}</strong></p>`:''}
   ${prefs.topic==='l'?'<p>ابدأ بمفهوم جديد، واطلب مثالًا عمليًا، ثم تحقّق من فهمك. تبقى بعض صيغ الأسئلة ضمن دروس القواعد فقط، ويمكنك إيجادها باختيار «خارج الأنماط».</p>':''}
   ${prefs.topic==='p'?`<p>جرّب هذا المشهد مع مساعدك بالإنجليزية. متجر مظلم، وعلى الباب لافتة، وشخصان ينتظران في الخارج. ابدأ بالوصف، ثم اطلب دليلًا، ثم بدّل الأدوار. انسخ سؤالك بنفسك، ولن يُرسل التطبيق صورة.</p>`:''}
   <fieldset style="min-width:0;border:1px solid #ccdad4;border-radius:12px;padding:12px">
    <legend>الصوت والحفظ</legend>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px">
     ${select('voice','ترتيب الأصوات',voices,'')}
     ${select('wait','مهلة الإجابة',waits,'')}
     ${option('purpose','نطق الغرض قبل الجملة')}
     ${option('recall','نطق سؤال التثبيت ثم انتظار إجابتي')}
    </div>
    <p class="lesson-hint">في الاستماع تسمع الجملة أولًا، ثم سؤال التثبيت إن فعّلته. بعد المهلة تتكرر الجملة للمراجعة. في التدريب تحاول الإجابة قبل سماع النموذج.</p>
   </fieldset>
   <p role="status">${rows.length} جملة · ${new Set(rows.filter(r=>r.pid).map(r=>r.pid)).size} نمطًا · ${rows.filter(r=>!r.pid).length} خارج الأنماط · ${ready} بصوت مسجّل ${rows.length?'':'— غيّر الغرض أو نوع الجملة أو المصدر.'}</p>
   ${rows.length?`<div class="buttonrow">
    <button class="primary" onclick="goalPanel.train(this)">تدرّب على النتائج</button>
    ${rows.length>5?'<button class="secondary" onclick="goalPanel.train(this,true)">جولة سريعة · 5 جمل</button>':''}
    ${mapAction('goals')}<button class="secondary" onclick="goalPanel.download()">تنزيل خريطة النتائج</button>

   </div><small>في التدريب يظهر تنبيه عند استخدام صوت الجهاز بدل التسجيل.</small>`:''}

   <div style="max-height:60vh;overflow:auto;overscroll-behavior:contain" tabindex="0">${rows.map((r,i)=>{
    const list=tracks(r,voiceAt(i));
    if(prefs.voice==='both'&&!list[0][2]?.path)list[0]=tracks(r,'female')[0];
    return `<article class="panel" style="overflow-wrap:anywhere">
     <small>${r.task&&prefs.topic==='a'?goalLibrary.steps[r.task]+' · ':''}${types[r.type]} · ${r.pid?'180 · <bdi>'+H(forms[r.pid])+'</bdi>':'خارج الأنماط'} ${r.ref?' · الألف':''} · ${[...r.goals].map(g=>topics[g]).join(' / ')}</small>
     ${r.structure?`<div>صيغة السؤال · <bdi lang="en">${H(r.structure)}</bdi></div>`:''}
     <h3 dir="ltr" lang="en" id="goal-line-${i}">${H(r.en)}</h3>${EP.ar(r.ar)}
     <p dir="ltr" lang="en">${H(list[1][1])}</p>${r.practicePurpose?EP.ar(r.practicePurpose.ar):""}
     <div class="buttonrow">${list.map(([label,text,clip],j)=>clip?.path?`<button class="secondary" onclick="goalPanel.play(${i},${j})">▷ ${label}</button>`:`<small>${label} بلا تسجيل</small>`).join('')}
     <button class="secondary" onclick="goalPanel.train(this,false,${i})">تدرّب عليها</button>
     <button class="secondary" onclick="goalPanel.copy(${i})">نسخ</button></div>
     ${list[2][1]?`<details><summary>نص سؤال التثبيت</summary><p dir="ltr">${H(list[2][1])}</p>${r.goalRecall?EP.ar(r.goalRecall.ar):""}</details>`:''}
    </article>`;
   }).join('')}</div>`;
  updateButtons(false);
 }
 async function play(index,role=0,resume=false){
  route.pause();stopSpeech();
  const current=++token,continuous=index==null,audio=new Audio();
  const status=$('#goal-status');
  const session=rows;
  if(!status)return;
  const first=resume?resumeIndex():index??0;
  if(first<0)return;
  updateButtons(true);
  $('#goal-now').hidden=false;
  $('#goal-player').scrollIntoView?.({block:'center'});
  sound=runCourseSpeakingSequence(async({play:hear,wait,stopped})=>{
   for(let i=first;i<session.length&&!stopped();i++){
    const row=session[i],line=$('#goal-line-'+i);
    if(!line||!status.isConnected)return false;
    const voice=voiceAt(i),list=tracks(row,voice);
    const models=[list[0]];
    if(prefs.voice==='both')models.push(tracks(row,'female')[0]);
    const available=models.filter(track=>track[2]?.path);
    if(continuous&&!available.length)continue;
    const queue=continuous?[
     ...(prefs.purpose==='on'&&list[1][2]?.path?[list[1]]:[]),
     ...available,
     ...(prefs.recall==='on'&&list[2][2]?.path?[list[2],null,available.at(-1)]:[])
    ]:role===0?available:[list[role]];
    if(continuous)position(row.id);
    $('#goal-progress').value=i+1;
    $('#goal-next').textContent=continuous&&session[i+1]?'التالي · '+session[i+1].en:'';
    if(line.parentElement.parentElement)line.parentElement.parentElement.scrollTop=line.parentElement.offsetTop-line.parentElement.parentElement.offsetTop;
    for(const track of queue){
     if(stopped()||!status.isConnected)return false;
     if(!track){
      for(let remaining=Number(prefs.wait);remaining>0;remaining--){
       status.textContent='دورك الآن · '+remaining+' ث';
       if(!await wait(1000))return false;
      }
      continue;
     }
     const [label,text,clip]=track;
     if(!clip?.path)continue;
     const speaker=clip===row.recordings?.male||clip.voice_id==='am_adam'||clip===row.goalRecall?.recordings?.male?'آدم':'بيلا';
     status.textContent=(i+1)+' / '+session.length+' · '+label+' · '+speaker;
     const target=$('#goal-spoken-line');
     target.textContent=text;
     const ar=track===list[1]?picturePracticePurpose(row).ar:track===list[2]?row.goalRecall?.ar:row.ar;
     $('#goal-translation').innerHTML=ar?EP.ar(ar):'';
     const clear=highlight(audio,clip,text,target);
     const ok=await hear(()=>playVocabularyClip(clip,{audio,rate:route.session.rate||1}));
     clear();
     if(stopped())return false;
     line.textContent=row.en;
     if(!ok)return false;
    }
    if(!continuous)break;
   }
   return true;
  });
  const ok=await sound.done;
  if(current!==token)return;
  sound=null;
  if(ok&&continuous)position('');
  updateButtons(false);
  if(!ok)status.textContent='تعذّر تشغيل التسجيل.';
  else if(continuous)status.textContent='انتهى الاستماع.';
 }
 function practice(chosen,trigger){
  const items=chosen.map((row,i)=>({...row,goalVoice:voiceAt(i),goalBoth:prefs.voice==='both',goalSpeakPurpose:prefs.purpose==='on'}));
  openCreativeActivity('say',items,{trigger,goalSettings:{recall:prefs.recall,wait:prefs.wait},exitLabel:'العودة إلى النتائج',
   onGoalSettings(settings){
    Object.assign(prefs,settings);save();
    for(const name of ['wait','recall']){
     const el=$(`#goal-body [data-goal="${name}"]`);
     if(!el)continue;
     if(name==='recall')el.checked=prefs.recall==='on';
     else {
      el.value=prefs.wait;
      const widget=window.jQuery?.(el).data('select2');
      widget?.dataAdapter.current(data=>widget.trigger('selection:update',{data}));
     }
    }
   }
  });
 }
 function train(trigger,quick=false,index=null){
  route.pause();stopSpeech();
  const chosen=index!=null?[rows[index]]:quick?[...rows]:rows;
  if(quick){
   for(let i=0;i<5;i++){
    const j=i+Math.floor(Math.random()*(chosen.length-i));
    [chosen[i],chosen[j]]=[chosen[j],chosen[i]];
   }
   chosen.length=5;
  }
  practice(chosen,trigger);
 }
 async function copy(i){
  const text=rows[i].en;
  try{await navigator.clipboard.writeText(text);toast('نُسخت الجملة')}catch{window.prompt('انسخ الجملة',text)}
 }
 function lessonRows(pid){
  return catalog().filter(row=>row.pid===pid);
 }
 function lesson(pid){
  const list=lessonRows(pid);
  if(!list.length)return '';
  const present=[...new Set(list.map(row=>row.type))];
  return `<details class="lesson-examples"><summary>جمل حسب الغرض · ${list.length}</summary>
   <label>نوع الجملة <select class="search" onchange="filterLessonTypes(this)">
    <option value="">كل الأنواع</option>${present.map(t=>`<option value="${t}">${types[t]}</option>`).join('')}
   </select></label>
   ${mapAction('lesson-goals',pid)}<button class="secondary" onclick="goalPanel.practiceLesson(this,${pid})">تدرّب على الاختيار</button>
   ${list.map(row=>`<p data-lesson-type="${row.type}"><small>${[...row.goals].map(g=>topics[g]).join(' / ')}</small><br><bdi lang="en">${H(row.en)}</bdi>${EP.ar(row.ar)}</p>`).join('')}
  </details>`;
 }
 async function practiceLesson(trigger,pid){
  await Promise.all([audioReady,timingReady]);
  if(!trigger.isConnected)return;
  const type=trigger.closest('details').querySelector('select').value;
  auto=false;stopSpeech();
  practice(lessonRows(pid).filter(r=>!type||r.type===type),trigger);
 }
 function download(){
  const map=goalLibrary.mindMap(rows,PILOT.patterns,prefs.topic);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(map,null,2)],{type:'application/json'}));
  link.download='english-patterns-'+(prefs.topic||'all')+'-'+rows.length+'.mind-api30';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }
 return {panel,trainingClip,start,download,mapRows:()=>rows.slice(),lessonRows,change,toggle,play,stop,train,copy,lesson,practiceLesson};
})();
