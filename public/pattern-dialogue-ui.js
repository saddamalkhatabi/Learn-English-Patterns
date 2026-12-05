function patternDialogueTierLabel(tier) {
 return {
  1:T('محادثة أساسية','Core conversation'),
  2:T('محادثة أساسية مع متابعة','Core conversation with follow-up'),
  3:T('محادثة متقدمة','Advanced conversation')
 }[tier];
}
function patternDialogueGroup(dialogue){return (dialogue.tier||3)<3?'core':'advanced'}
function patternDialogueOptions(choices,selected){
 return [['core',T('محادثات أساسية','Core conversations')],['advanced',T('محادثات متقدمة','Advanced conversations')]].map(([group,label])=>{
  const rows=choices.filter(dialogue=>patternDialogueGroup(dialogue)===group);
  return rows.length?`<optgroup label="${H(label)}">${rows.map(d=>`<option value="${H(d.id)}" ${d.id===selected?'selected':''}>${d.bookId?T('الكتاب · ','Book · '):''}${H(T(d.ar,d.en))}${d.audio?'':T(' · النص فقط',' · Transcript only')}</option>`).join('')}</optgroup>`:'';
 }).join('');
}
function patternDialogueRecallButton(id) {
 return `<button class="secondary" type="button" data-pattern-dialogue-recall="${H(id)}"
  onclick="openPatternDialogueRecall(this.dataset.patternDialogueRecall,this)">${T('مارس دورك من الذاكرة','Practise your role from memory')}</button>`;
}
function patternConversationShortcut(id) {
 return `<button type="button" class="secondary" data-pattern-dialogue-shortcut="${Number(id)}"
  onclick="startPatternConversation(${Number(id)},this)">${T('مارس النمط بالمحادثة','Practise the pattern in conversation')}</button>`;
}
async function startPatternConversation(id,trigger){
 await pilotReady;
 if(!trigger.isConnected)return;
 const dialogue=route?.dialoguesForPattern(id)[0];
 if(dialogue&&openPatternDialogueRecall(dialogue.id,trigger,id))return;
 toast(T('تعذّر تحميل محادثات هذا النمط.','This pattern’s conversations could not load.'));
}
function playPatternDialogueTurn(dialogue, index, audio) {
 const timing = dialogue.audio?.turns[index];
 if (!timing) {
  speak(dialogue.lines[index].en,Number(dialogue.lines[index].voice==='female'));
  return;
 }
 audio.pause();
 if (audio.getAttribute('src')!==dialogue.audio.path) audio.src=dialogue.audio.path;
 const start=timing.start_ms/1000,end=timing.end_ms/1000;
 audio.ontimeupdate=()=>{if(audio.currentTime>=end)audio.pause()};
 const play=()=>{audio.currentTime=start;audio.play().catch(()=>toast(T('تعذّر تشغيل الدور.','This turn could not be played.')))};
 if(audio.readyState)play();else audio.onloadedmetadata=play;
}
function openPatternDialogueRecall(id, trigger=document.activeElement, patternId) {
 const dialogue = dialoguePracticeRecord(id);
 if (!dialogue?.lines.length) return false;
 stopSpeech();
 route?.pause();
 const pattern = PILOT.patterns.find(row=>row.id===(patternId??dialogue.after));
 const matching=patternId?dialogue.lines.findIndex(line=>line.patterns.includes(patternId)):-1;
 const turn=matching>=0?matching:dialogue.targetTurn??0;
 const target = dialogue.lines[turn];
 const partner = Math.max(0,turn?turn-1:Math.min(1,dialogue.lines.length-1));
 const choices = pattern?route.dialoguesForPattern(pattern.id):[];
 const next = choices[choices.findIndex(row=>row.id===id)+1];
 const host=document.createElement('dialog');
 const headingId='recall-title-'+dialogue.id;
 host.className='pattern-dialogue-recall';
 host.setAttribute('aria-labelledby',headingId);
 host.innerHTML=`<div class="pattern-dialogue-recall-inner">
  <form method="dialog" class="buttonrow"><h2 id="${H(headingId)}">${T('الممارسة بالمحادثات','Conversation practice')}</h2>
   <button class="secondary" aria-label="${T('إغلاق','Close')}" autofocus>×</button></form>
  <p>${H(patternDialogueTierLabel(dialogue.tier||3))} · <bdi lang="en">${H(pattern?.form || dialogue.en)}</bdi></p>
  ${choices.length?`<label>${T('اختر محادثة','Choose a conversation')}<select data-drill-dialogue>${patternDialogueOptions(choices,id)}</select></label>`:''}
  <div class="buttonrow">${dialogue.audio?`<button class="secondary" type="button" data-drill-full>${T('استمع إلى الحوار كله','Hear the whole conversation')}</button>`:''}
   <button class="secondary" type="button" data-drill-partner>${T('استمع إلى الطرف الآخر','Hear the other speaker')}</button></div>
  ${dialogue.audio?'':'<p>'+T('قراءة صوتية من الجهاز عند توفرها.','Device voice when available.')+'</p>'}
  <audio preload="none"></audio>
  <p>${turn===0?T('تخيّل أنك تبدأ الحوار. قل العبارة المناسبة لهذا المعنى.','Imagine that you start the exchange. Say the line that expresses this meaning.'):
   T('استمع إلى البداية. أجب بنفسك قبل إظهار النموذج.','Listen to the opening. Answer before revealing the model.')}</p>
  <p class="notice" lang="ar" dir="rtl">${H(target.ar||dialogue.contextAr||dialogue.ar)}</p>
  <label>${T('اكتب الدور الذي استرجعته','Write the line you recalled')}
   <textarea lang="en" dir="ltr" rows="2" data-drill-answer></textarea></label>
  <div class="buttonrow">
   <button class="primary" type="button" data-drill-check>${T('قارن إجابتك بالنموذج','Compare your answer with the model')}</button>
   <button class="secondary" type="button" data-drill-reveal>${T('أظهر النموذج','Reveal the model')}</button>
  </div>
  <p role="status" data-drill-feedback></p>
  <section data-drill-model hidden>
   <p lang="en" dir="ltr"><strong>${H(target.en)}</strong></p>
   <button class="secondary" type="button" data-drill-model-play>${T('استمع إلى النموذج','Hear the model')}</button>
   <h3>${T('طبّق في موقف جديد','Use it in a new situation')}</h3>
   <p>${T('غيّر تفصيلًا من دورك، مثل الشخص أو المكان أو الوقت. قل الجملة الجديدة ثم أكمل الحوار بردّ مناسب.',
    'Change a detail in your line, such as the person, place or time. Say the new line and add a suitable response.')}</p>
   <label>${T('جملتك في الموقف الجديد','Your line in the new situation')}<textarea lang="en" dir="ltr" rows="2" data-drill-transfer></textarea></label>
   <div class="buttonrow"><button type="button" class="primary" data-drill-log>${T('سجّل المحاولة','Log the attempt')}</button>
   ${next?`<button type="button" class="secondary" data-drill-next>${H(patternDialogueTierLabel(next.tier||3))} →</button>`:''}</div>
  </section></div>`;
 const parent=trigger?.closest('#lesson')||$('#lesson')?.open&&$('#lesson')||document.body;
 parent.append(host);
 const query=part=>host.querySelector('[data-drill-'+part+']');
 const audio=host.querySelector('audio');
 const reveal=()=>{query('model').hidden=false};
 const normalize=text=>text.normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ');
 query('partner').onclick=()=>playPatternDialogueTurn(dialogue,partner,audio);
 query('model-play').onclick=()=>playPatternDialogueTurn(dialogue,turn,audio);
 if(query('full'))query('full').onclick=()=>{
  audio.onloadedmetadata=null;audio.ontimeupdate=null;audio.src=dialogue.audio.path;
  audio.play().catch(()=>toast(T('تعذّر تشغيل التسجيل.','The recording could not be played.')));
 };
 query('check').onclick=()=>{
  const attempt=normalize(query('answer').value);
  if(!attempt){query('feedback').textContent=T('اكتب محاولتك أولًا، أو أظهر النموذج.','Write an attempt first, or reveal the model.');return}
  reveal();
  query('feedback').textContent=attempt===normalize(target.en)?T('تطابق النص مع النموذج. جرّب تغيير الموقف.','Your text matches the model. Try changing the situation.'):
   T('قارن المعنى وترتيب الكلمات بالنموذج. قد تكون صياغتك سليمة أيضًا.','Compare the meaning and word order with the model. Your version may also work.');
 };
 query('reveal').onclick=reveal;
 query('log').onclick=()=>{
  const attempt=normalize(query('transfer').value);
  if(!attempt||attempt===normalize(target.en)){
   query('feedback').textContent=T('اكتب جملة جديدة تختلف عن النموذج.','Write a new line that differs from the model.');
   query('feedback').scrollIntoView({block:'nearest'});return;
  }
  recordDailyPractice('dialogue-recall',dialogue.id);
  query('log').textContent=T('سُجلت محاولة التطبيق','Transfer attempt logged');
  query('log').disabled=true;
 };
 const switchDialogue=choice=>{
  close();
  openPatternDialogueRecall(choice,trigger,pattern?.id);
 };
 if(next)query('next').onclick=()=>switchDialogue(next.id);
 if(query('dialogue'))query('dialogue').onchange=()=>switchDialogue(query('dialogue').value);
 const close=()=>{audio.pause();audio.onloadedmetadata=null;audio.ontimeupdate=null;stopSpeech();host.close()};
 host.addEventListener('close',()=>{
  audio.pause();audio.onloadedmetadata=null;audio.ontimeupdate=null;
  stopSpeech();host.remove();if(!document.querySelector('.pattern-dialogue-recall[open]'))trigger?.focus();
 },{once:true});
 host.showModal();
 return true;
}
