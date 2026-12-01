const dialoguePracticeGoals={
 understand:['فهم المحادثة أو عبارة منها','Understand the conversation','Use the chosen scope. Explain what the speakers want and why they use a particular expression, then check my understanding with one question.',
  'What does each speaker want to achieve here?','ما الذي يحاول كل متحدث تحقيقه؟'],
 rephrase:['قول الفكرة بطرق أخرى','Say it another way','Offer one natural alternative and explain when it fits. Let me try another version before you give further examples.',
  'How else could I say this in a polite way?','كيف أعبّر عن الفكرة نفسها بصيغة مهذبة أخرى؟'],
 roles:['تبادل الأدوار','Role-play','Ask which role I want, play the other role and wait for my reply. Use the scenes to continue the exchange.',
  'Can you take the other role and wait for my reply?','هل يمكنك أداء الدور الآخر وانتظار ردي؟'],
 questions:['التدرّب على طرح الأسئلة','Practise asking questions','Ask me to find out a detail about a scene. Let me form my own question, help me improve it and answer it in character.',
  'What would you ask to find out more about this scene?','ما السؤال الذي ستطرحه لتعرف المزيد عن المشهد؟'],
 change:['تغيير الموقف أو متابعة الحوار','Change or extend the dialogue','Change one detail or suggest a next turn. Let me try a reply, then build on my response.',
  'What might they say next if their plans changed?','ماذا قد يقولان بعد ذلك لو تغيّرت خطتهما؟'],
 scenes:['ناقش ما تراه في المشاهد','Discuss what the scenes show','Choose a numbered scene. Ask me to name one visible detail, then make a possible inference and explain which detail supports it.',
  'What can you see, and what might it tell you?','ماذا ترى؟ وما الذي قد يدل عليه هذا التفصيل؟'],
 create:['ابتكر حوارًا جديدًا من المشاهد','Create a new dialogue from the scenes','Use two numbered scenes as a starting point. Let me choose new roles or a new goal, then improvise the dialogue with me one exchange at a time.',
  'Could we use these scenes for a different conversation?','كيف نستخدم هذه المشاهد في حوار مختلف؟'],
 explore:['وسّع الفكرة وناقش وجهات النظر','Explore ideas and perspectives','Ask me to propose two interpretations or responses to the situation. Follow up on my reasons and connect them to the original dialogue or a scene.',
  'How might another speaker see this situation differently?','كيف يمكن لطرف آخر أن يرى الموقف من زاوية مختلفة؟']
};

function dialoguePracticeRecord(id){
 return PILOT?.dialogues.find(dialogue=>dialogue.id===id)||speakingDialogues.find(dialogue=>dialogue.id===id);
}
function dialoguePracticeButton(id,turn){
 return `<button type="button" class="primary" data-dialogue-practice="${H(id)}"${Number.isInteger(turn)?` data-practice-turn="${turn}"`:''}
  onclick="openDialoguePractice(this)" data-no-instant-lookup>${T('شارك وتدرّب على المحادثة','Share and practise the conversation')} ↗</button>`;
}
function openDialoguePractice(button){
 const panel=button.closest('.dialogue-panel');
 const liveTurn=panel?.querySelector('.dialogue-active')?.dataset.turn?.split(':').pop();
 const index=Number(button.dataset.practiceTurn??liveTurn);
 const pattern=Number(panel?.dataset.targetPattern)||undefined;
 const target=panel?.querySelector('[data-target-turn]')?.dataset.targetTurn;
 const turn=Number.isInteger(index)&&index>=0?index:Number(target)||0;
 return openLinkedLearning('dialogue-practice',button.dataset.dialoguePractice,{turn,pattern,scope:pattern?'turn':'conversation'});
}
function practiceGoalOptions(goals,selected){
 return Object.entries(goals).map(([value,[ar,en]])=>
  `<option value="${value}" ${value===selected?'selected':''}>${T(ar,en)}</option>`).join('');
}
async function copyPracticeText(host,value){
 const field=host.querySelector('[data-practice-copy-text]');
 const status=host.querySelector('[data-practice-copy-status]');
 field.value=value;
 field.parentElement.hidden=false;
 try{
  await navigator.clipboard.writeText(value);
  if(field.value===value)status.textContent=T('تم النسخ.','Copied.');
 }catch{
  if(field.value!==value)return;
  field.focus();
  field.select();
  status.textContent=T('النص محدّد. انسخه من الحقل.','The text is selected. Copy it from the field.');
 }
}
function resetPracticeCopy(host){
 const field=host.querySelector('[data-practice-copy-text]');
 field.value='';
 field.parentElement.hidden=true;
 host.querySelector('[data-practice-copy-status]').textContent='';
}
function practiceCopyFields({status=true}={}){
 return `${status?'<p data-practice-copy-status role="status"></p>':''}<label class="practice-output" hidden>
  ${T('النص الجاهز للنسخ','Text ready to copy')}
  <textarea data-practice-copy-text readonly dir="ltr" lang="en" rows="6"></textarea></label>`;
}
function practiceCoachInstructions(level){
 return [
  `My English level is ${level||'not specified'}. ${/^(A1|A2)$/.test(level)?
   'Use short sentences and familiar words. Give me one small task at a time. Wait for my answer and offer a simple starter if I get stuck.':
   'Match my level and adjust after my first reply. Give one task at a time and wait for my answer.'}`,
  'Let me speak or type before you offer a model. Correct the most important error at a time. Explain in simple Arabic if I ask.',
  'If the shared screen or link is unavailable, use the scene descriptions and actual lines below. Treat invented details as possibilities.'
 ];
}
function dialoguePracticeName(line){return line.voice==='male'?'Omar':'Sara'}
function dialoguePracticePhoto(dialogue,index){
 const archive=dialogueSceneArchive[dialogue.id];
 return archive?.turns?.[index+1]||archive?.cover;
}
function dialoguePracticeScenes(dialogue){
 const scenes=new Map();
 dialogue.lines.forEach((line,index)=>{
  const id=dialoguePhotoId(dialogue,index);
  if(!id)return;
  if(!scenes.has(id)){
   const photo=dialoguePracticePhoto(dialogue,index);
   const source=dialogueScene(line.scene);
   scenes.set(id,{number:scenes.size+1,index,turns:[],description:photo?.en||source?.scene_description||source?.context||''});
  }
  scenes.get(id).turns.push(index+1);
 });
 return [...scenes.values()];
}
function dialoguePracticeOverview(dialogue,scenes){
 if(!scenes.length)return '';
 const life=dialogueLifecycles[dialogue.id];
 const purpose=life?T(life.goalAr,life.goalEn):
  T(dialogue.taskAr,dialogue.taskEn)||purposeLabel(EPPurposes.forDialogue(dialogue));
 return `<details class="dialogue-practice-overview">
  <summary>${T('عرض كل المشاهد','Show all scenes')} · ${scenes.length}</summary>
  <section class="dialogue-practice-board" data-four-scenes="${scenes.length===4}" aria-label="${T('مشاهد المحادثة','Conversation scenes')}">
   <div class="dialogue-practice-center">
    <h2>${T('غرض المحادثة','Conversation purpose')}</h2>
    <p>${H(purpose)}</p>
    <div><b>${T('هدف الجولة','Practice goal')}</b><p data-dialogue-visual-goal></p></div>
   </div>
   ${scenes.map(scene=>{
    const stage=life?.stages.find(item=>item.from===scene.index+1);
    const label=stage?T(stage.ar,stage.en):T('المشهد','Scene')+' '+scene.number;
    return `<figure class="dialogue-practice-scene">
     <button type="button" class="secondary dialogue-practice-scene-image" data-practice-turn="${scene.index}" data-practice-scene="${scene.number}"
      aria-label="${H(T('اختر المشهد','Select scene')+' '+scene.number+' · '+label)}">
      ${dialogueVisual(dialogue,scene.index)}<b class="dialogue-scene-number">${scene.number}</b>
     </button>
     <figcaption><b>${H(label)}</b>${scene.turns.map(turn=>EP.ar(dialogue.lines[turn-1].ar)).join('')}</figcaption>
    </figure>`;
   }).join('')}
  </section>
 </details>`;
}
function dialoguePracticePrompt(dialogue,index,level,{goal,audience,scope},pattern,question,link,sourceLink,scenes){
 const selected=dialoguePracticeGoals[goal];
 const line=dialogue.lines[index],photo=dialoguePracticePhoto(dialogue,index);
 const description=photo?.en||dialogueScene(line.scene)?.context;
 const purpose=dialogueLifecycles[dialogue.id]?.turnPurposes?.[index]?.[1];
 const matches=pattern&&line.patterns.includes(pattern.id);
 const examples=pattern?sentenceRows(pattern.id).slice(0,2).map(row=>englishDisplay(row.en,row)):[];
 const scene=scenes.find(item=>item.turns.includes(index+1));
 return [
  audience==='group'?'Facilitate a group brainstorm in English using this course conversation and its numbered scenes.':
   'Help me practise English from this course conversation, one exchange at a time.',
  ...practiceCoachInstructions(level),
  audience==='group'&&'Give everyone time to notice one detail. Ask one learner to suggest an idea, a second to ask a follow-up, and another to try a new line. Invite different views before offering a model.',
  `Goal: ${selected[2]}\nOpening question: ${selected[3]}`,
  `Scope: ${scope==='turn'?'Begin with the selected turn and use the rest as context.':'Use the whole conversation and any relevant numbered scenes.'}`,
  `Conversation: ${dialogue.en}\nPractice view with the selected goal: ${link}\nOriginal course conversation: ${sourceLink}`,
  `Selected turn ${index+1} (${dialoguePracticeName(line)}): ${englishDisplay(line.en,line)}`,
  description&&`Selected image${scene?' (Scene '+scene.number+')':''}: ${description}`,
  purpose&&`Purpose of this turn: ${purpose}`,
  question&&`My question or idea for the session: ${question}`,
  pattern&&`Lesson pattern: ${pattern.form}. ${matches?'It appears in the selected line.':'Help me try it in a new reply when it fits.'}${examples.length?' Course models: '+examples.join(' / '):''}`,
  'Original transcript:\n'+dialogue.lines.map((row,i)=>`${i+1}. ${dialoguePracticeName(row)}: ${englishDisplay(row.en,row)}`).join('\n'),
  scenes.length&&'Numbered course scenes:\n'+scenes.map(item=>`Scene ${item.number} (turns ${item.turns.join(', ')}): ${item.description||'Refer to the shared image for visual details.'}`).join('\n'),
  'Refer to images by scene number. Separate observations from imagined details and mark any new dialogue as practice.'
 ].filter(Boolean).join('\n\n');
}
function showDialoguePractice(dialogue,{turn=0,pattern,goal,audience,scope}={}){
 const level=learningLevels.dialogues[dialogue.id]||dialogue.level||'';
 const related=PILOT?.patterns.find(row=>row.id===pattern);
 let index=Number.isInteger(turn)&&dialogue.lines[turn]?turn:0;
 const scenes=dialoguePracticeScenes(dialogue);
 const who=line=>line.voice==='male'?T('عمر','Omar'):T('سارة','Sara');
 const host=$('#app');
 host.innerHTML=`<section class="coaching-workspace dialogue-sharing-workspace" aria-labelledby="dialogue-practice-title">
  <header class="dialogue-sharing-heading"><div><h1 id="dialogue-practice-title">${H(T(dialogue.ar,dialogue.en))}</h1>
   ${level||related?`<p>${level?H(learningLevelLabel(level)):''}${related?` · <b lang="en" dir="ltr">${H(related.form)}</b>`:''}</p>`:''}</div>
   ${dialogueCatalogBackButton()}</header>
  ${dialoguePracticeOverview(dialogue,scenes)}
  <div class="coaching-columns">
   <div class="coaching-card">
    <figure class="coaching-visual" data-practice-visual></figure>
    <div data-practice-line aria-live="polite"></div>
    <div class="buttonrow" data-no-instant-lookup>
     <button type="button" class="secondary" data-practice-back>${T('الدور السابق','Previous turn')}</button>
     <button type="button" class="secondary" data-practice-listen>▶ ${T('استمع للدور','Listen to the turn')}</button>
     <button type="button" class="secondary" data-practice-next>${T('الدور التالي','Next turn')}</button>
     <button type="button" class="secondary" data-practice-vocabulary hidden>${T('افتح مفردات المشهد','Open scene vocabulary')} ↗</button>
    </div>
   </div>
   <div class="coaching-sidebar"><section class="coaching-card">
    <h2>${T('نص المحادثة','Conversation transcript')}</h2>
    <ol class="coaching-transcript">${dialogue.lines.map((line,i)=>`<li>
     <button type="button" class="secondary" data-practice-turn="${i}">
      <small>${i+1} · ${who(line)}${related&&line.patterns.includes(related.id)?' · '+T('النمط الحالي','Current pattern'):''}</small>
      <span lang="en" dir="ltr">${H(englishDisplay(line.en,line))}</span>
     </button></li>`).join('')}</ol>
   </section>
  <section class="coaching-card coaching-controls dialogue-sharing-controls" data-no-instant-lookup>
   <h2>${T('مشاركة الشاشة وجلسة الحوار','Screen sharing and discussion')}</h2>
   <p data-dialogue-practice-guide></p>
   <div class="dialogue-practice-fields">
    <label>${T('طريقة الممارسة','Practice with')}<select data-practice-audience data-native-select>
     <option value="ai">${T('مساعد ذكي · تعلّم ذاتي','AI assistant · Self-study')}</option>
     <option value="group" ${audience==='group'?'selected':''}>${T('عصف ذهني جماعي','Group brainstorm')}</option></select></label>
    <label>${T('نطاق الجولة','Session scope')}<select data-practice-scope data-native-select>
     <option value="conversation">${T('المحادثة ومشاهدها','Conversation and its scenes')}</option>
     <option value="turn" ${scope==='turn'?'selected':''}>${T('ابدأ بالدور المحدد','Start with the selected turn')}</option></select></label>
    <label>${T('غرض الجولة','Practice goal')}<select data-practice-goal data-native-select>${practiceGoalOptions(dialoguePracticeGoals,goal)}</select></label>
   </div>
   <div class="dialogue-practice-opener"><b>${T('سؤال للبدء','A question to get started')}</b>
    <p lang="en" dir="ltr" data-dialogue-practice-opener></p><p lang="ar" dir="rtl" class="ar-content" data-dialogue-practice-opener-ar></p></div>
   <label>${T('سؤال أو فكرة تريد مناقشتها (اختياري)','A question or idea to discuss (optional)')}
    <input type="text" maxlength="300" dir="auto" data-practice-question placeholder="${T('مثلًا: كيف سيتغيّر الحوار إذا كان المكان مزدحمًا؟','Example: How would the conversation change if the place were crowded?')}"></label>
   <div class="buttonrow">
    <button type="button" class="primary" data-practice-copy="prompt">${T('انسخ طلب المحادثة','Copy conversation prompt')}</button>
    <button type="button" class="secondary" data-practice-copy="link">${T('انسخ رابط جلسة الممارسة','Copy practice session link')}</button>
   </div>
   ${practiceCopyFields()}
  </section></div></div>
 </section>`;
 const view=host.querySelector('.coaching-workspace');
 const get=selector=>view.querySelector(selector);
 const overview=get('.dialogue-practice-overview');
 if(overview)overview.ontoggle=()=>{
  view.toggleAttribute('data-dialogue-overview',overview.open);
  overview.querySelector('summary').textContent=(overview.open?T('إخفاء عرض المشاهد','Hide scene overview'):T('عرض كل المشاهد','Show all scenes'))+' · '+scenes.length;
 };
 const audienceControl=get('[data-practice-audience]'),goalControl=get('[data-practice-goal]'),scopeControl=get('[data-practice-scope]');
 const updateGoal=()=>{
  const choice=dialoguePracticeGoals[goalControl.value],group=audienceControl.value==='group';
  const visualGoal=get('[data-dialogue-visual-goal]');
  if(visualGoal)visualGoal.textContent=T(choice[0],choice[1]);
  get('[data-dialogue-practice-opener]').textContent=choice[3];
  get('[data-dialogue-practice-opener-ar]').textContent=choice[4];
  get('[data-dialogue-practice-guide]').textContent=group?
   T('اعرض النص والمشاهد للمجموعة. يبدأ مشارك بملاحظة، ويسأل آخر سؤال متابعة، ثم يجرّب ثالث ردًا أو حوارًا جديدًا. يمكنكم لصق الخطة في مساعد ذكي ليدير الجولة.',
    'Show the transcript and scenes to the group. One person observes, another asks a follow-up, and a third tries a new reply or dialogue. Paste the plan into an AI assistant if you want it to facilitate.'):
   T('اختر الغرض، وشارك هذه النافذة من تطبيق المساعد، ثم الصق الطلب ليبدأ من نص المحادثة ومشاهدها.',
    'Choose the goal, share this window from your AI assistant, then paste the prompt to start from the transcript and scenes.');
  get('[data-practice-copy="prompt"]').textContent=group?T('انسخ خطة العصف الذهني','Copy brainstorm plan'):
   T('انسخ طلب المحادثة','Copy conversation prompt');
  resetPracticeCopy(view);
 };
 const refresh=()=>{
  const line=dialogue.lines[index],visual=dialogueVisual(dialogue,index);
  const figure=view.querySelector('[data-practice-visual]');
  figure.hidden=!visual;
  const scene=scenes.find(item=>item.turns.includes(index+1));
  get('[data-practice-vocabulary]').hidden=!scene;
  figure.innerHTML=visual?`<div class="dialogue-presentation-image">${visual}${scene?
   `<b class="dialogue-scene-number">${T('المشهد','Scene')} ${scene.number}</b>`:''}</div><figcaption>${dialogueSceneExplanation(dialogue,index,true)}</figcaption>`:'';
  view.querySelector('[data-practice-line]').innerHTML=`<small>${who(line)} · ${index+1} / ${dialogue.lines.length}</small>
   <p class="coaching-spoken-line" lang="en" dir="ltr">${dialogueWords(line,related?.id)}</p>${EP.ar(line.ar)}`;
  view.querySelector('[data-practice-back]').disabled=index===0;
  view.querySelector('[data-practice-next]').disabled=index===dialogue.lines.length-1;
  view.querySelectorAll('[data-practice-turn]').forEach(button=>{
   const position=button.dataset.practiceScene?scene?.number===Number(button.dataset.practiceScene):Number(button.dataset.practiceTurn)===index;
   button.setAttribute('aria-current',String(position));
  });
  const transcript=view.querySelector('.coaching-transcript');
  const current=transcript.querySelector('[aria-current="true"]');
  const bounds=transcript.getBoundingClientRect(),lineBounds=current.getBoundingClientRect();
  if(lineBounds.top<bounds.top)transcript.scrollTop+=lineBounds.top-bounds.top;
  else if(lineBounds.bottom>bounds.bottom)transcript.scrollTop+=lineBounds.bottom-bounds.bottom;
 };
 const select=next=>{
  if(next===index||!dialogue.lines[next])return;
  stopSpeech();
  index=next;
  refresh();
  resetPracticeCopy(view);
 };
 view.querySelector('[data-practice-back]').onclick=()=>select(index-1);
 view.querySelector('[data-practice-next]').onclick=()=>select(index+1);
 get('[data-practice-vocabulary]').onclick=()=>{
  const photo=dialoguePhotoId(dialogue,index);
  if(photo)openLinkedLearning('photo',photo);
 };
 view.querySelector('[data-practice-listen]').onclick=()=>{
  const line=dialogue.lines[index];
  if(dialogue.audio?.turns[index])playStudioDialogueRange(dialogue,index,index,view.querySelector('[data-practice-line]'));
  else speak(line.en,Number(line.voice==='female'));
 };
 audienceControl.onchange=goalControl.onchange=updateGoal;
 scopeControl.onchange=()=>resetPracticeCopy(view);
 view.querySelector('[data-practice-question]').oninput=()=>resetPracticeCopy(view);
 view.querySelectorAll('[data-practice-turn]').forEach(button=>{button.onclick=()=>select(Number(button.dataset.practiceTurn))});
 view.querySelectorAll('[data-practice-copy]').forEach(button=>{button.onclick=()=>{
  const settings={goal:goalControl.value,audience:audienceControl.value,scope:scopeControl.value};
  const link=sceneCoachResourceLink('service',{target:'dialogues',action:'practice',item:dialogue.id,
   view:{turn:index,dialogueGoal:settings.goal,dialogueAudience:settings.audience,dialogueScope:settings.scope,pattern:related?.id}});
  const sourceLink=sceneCoachResourceLink('service',{target:'dialogues',action:'dialogue',item:dialogue.id,view:{turn:index}});
  const question=view.querySelector('[data-practice-question]').value.trim();
  copyPracticeText(view,button.dataset.practiceCopy==='link'?link:dialoguePracticePrompt(dialogue,index,level,settings,related,question,link,sourceLink,scenes));
 }});
 window.addEventListener('pagehide',()=>stopSpeech(),{once:true});
 updateGoal();
 refresh();
}
