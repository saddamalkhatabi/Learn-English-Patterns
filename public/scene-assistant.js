const sceneAssistantVisibility=new Map();
const sceneAssistantSteps=new Map();
const sceneAssistantModes=new Map();
const sceneAssistantRoles=new Map();
const sceneAssistantFocusWords=new Map();
const sceneAssistantSharedWords=new Map();
const sceneAssistantGoals=new Map();
const sceneStoryIdeas=new Map();
const sceneStoryCues=[
 ['ابدأ قصة من الصورة','Let’s do a mini-story from this photo. Tell me one short part in English, ask one question, then wait for my answer.'],
 ['استخدم فكرتي التي سأقولها بالعربية','I’ll give you an idea in Arabic. Turn it into a short English story and teach it one part at a time.'],
 ['تخيّل حركة داخل المشهد','Imagine that something in this photo starts moving. Tell me what happens next in the story.'],
 ['أعد المقطع ببطء','Please repeat that part slowly, with the same words.'],
 ['اسألني عن التفصيل بطريقة أخرى','Ask me a different question about that same detail.'],
 ['أعطني خيارين','Give me two choices, then let me answer.'],
 ['دعني أطرح سؤالًا','My turn. Let me ask you a question about the story.'],
 ['انتقل إلى المقطع التالي','I’m ready for the next part.']
];
const sceneCoachGoals=[
 ['round','الجولة الحالية','Current round','Follow the current cue. Let me choose when to move to the next question.'],
 ['pattern','استخدام النمط في جملة جديدة','Use the pattern in a new sentence','Use one model from the lesson. Ask me to change one detail while keeping its structure, then let me say my own sentence.'],
 ['words','تعلّم كلمة واستخدامها','Learn and use a word','Start with the selected word or one supplied photo word. Give one short example using it. Invite me to use it in my own reply.'],
 ['questions','صياغة أسئلة ومتابعة الرد','Build questions and follow up','Invite me to ask the first question about the scene. Answer it briefly. Help me form one follow-up based on a detail in your answer.'],
 ['roles','تبادل الأدوار في محادثة','Role-play a conversation','Use the situation and, when available, the goal of a linked conversation. Take the other role and give me one line to respond to. Change one detail to make our dialogue original.'],
 ['imagine','تخيّل موقف أو نهاية جديدة','Imagine a situation or ending','Start with one real detail supplied for the photo. Ask me to imagine one change and respond. Say which detail is imagined.'],
 ['story','قصة بالمقاطع وأسئلة','Mini-story and questions','Lead an original mini-story inspired by A.J. Hoge’s listen-and-answer technique. Tell it in short parts and let me answer aloud before you continue.'],
 ['review','ربط الصورة بالأمثلة والمحادثات والأغاني','Connect examples, conversations and songs','Use a lesson sentence and one linked conversation turn or lyric, when available. Connect them to a new sentence about the photo. Introduce one source at a time.'],
 ['free','حوار حر عن الصورة','Free conversation about the photo','Have a short conversation about one detail in the photo. Let me choose my own words.']
];
let sceneAssistantAudio,sceneAssistantAudioEpoch=0;
const sceneAssistantKey=scene=>scene.id.replace(/^studio:/,'');
const sceneAssistantLevel=scene=>(scene.practicePatternId&&learningLevels.patterns[scene.practicePatternId])||scene.learningLevel||sceneLearningLevel(scene);

function sceneAssistantIsOpen(scene){
 const key=sceneAssistantKey(scene);
 const practice=scene.curriculum?.type!=='assessment'&&(Boolean(scene.practicePatternId)||['Pre-A1','A1','A2'].includes(sceneAssistantLevel(scene)));
 return sceneAssistantVisibility.get(key)??(sceneAssistantGoals.get(key)==='story'||practice);
}

function sceneAssistantMode(scene){
 return sceneAssistantModes.get(sceneAssistantKey(scene))||(['Pre-A1','A1','A2'].includes(sceneAssistantLevel(scene))?'listen':'exchange');
}

function sceneAssistantButton(scene){
 return `<button type="button" class="secondary scene-assistant-toggle" aria-controls="scene-assistant" data-no-instant-lookup
  aria-expanded="${sceneAssistantIsOpen(scene)}" onclick="toggleSceneAssistant(this)">${T('مساعد مشاركة الشاشة','Screen-sharing coach')}</button>`;
}

function sceneAssistantPanel(scene){
 const open=sceneAssistantIsOpen(scene),level=sceneAssistantLevel(scene);
 return `<aside id="scene-assistant" class="scene-ai scene-assistant" aria-labelledby="scene-assistant-title" ${open?'':'hidden'}>
  <h3 id="scene-assistant-title">${T('مساعد مشاركة الشاشة','Screen-sharing coach')} · ${level}</h3>
  ${scene.curriculum?.type==='assessment'?sceneStoryPanel(scene):`
  <details class="idea-disclosure scene-coach-questions" ${sceneAssistantGoals.get(sceneAssistantKey(scene))==='story'?'':'open'}><summary data-no-instant-lookup>${T('جولة الأسئلة','Question round')}</summary>
   <div id="scene-assistant-step">${open?sceneAssistantStep(scene):''}</div></details>
  ${sceneStoryPanel(scene)}
  <details class="idea-disclosure scene-coach-setup"><summary data-no-instant-lookup>${T('كيف أتدرّب مع مساعدي؟','How do I practise with my assistant?')}</summary>
   <p>${T('أرسل تعليمات الجلسة إلى المساعد أولًا. تتضمن رابط هذه الجولة وجملتها. شارك الشاشة إن أردت، ثم قل الطلب الظاهر. عند تبديل الصورة قل «Next photo» واقرأ السؤال الجديد أو أرسل رابطه.','Paste the session instructions into your assistant first. They include the round link and its sentence. Share your screen if you like, then say the cue. When you change photos, say “Next photo” and read the new question or send its link.')}</p>
   ${scene.journey?`<p>${T('قل «Swap roles» لتبادل الدورين.','Say “Swap roles” to switch roles.')}</p>`:''}
  </details>
  <div class="scene-coach-share" data-no-instant-lookup>
   <label class="scene-assistant-focus">${T('ما هدفك في هذه الممارسة؟','What do you want to practise?')}
    <select data-scene-coach-goal data-native-select onchange="setSceneCoachGoal(this.value)">
     ${sceneCoachGoals.map(([id,ar,en])=>`<option value="${id}" ${(sceneAssistantGoals.get(sceneAssistantKey(scene))||'round')===id?'selected':''}>${T(ar,en)}</option>`).join('')}
    </select>
   </label>
   <label class="scene-coach-sources"><input type="checkbox" data-scene-coach-sources checked> ${T('أرفق الأمثلة والمحتوى المرتبط','Include related examples and learning material')}</label>
   <div class="buttonrow">
   <button type="button" class="secondary" onclick="copySceneAssistantText(this,'session')">${T('انسخ تعليمات الجلسة','Copy session instructions')}</button>
   <button type="button" class="textlink" onclick="copySceneAssistantText(this,'link')">${T('انسخ رابط هذه الجولة','Copy this round’s link')}</button>
   </div></div>`}
  <textarea data-scene-ai-prompt dir="ltr" lang="en" rows="6" readonly hidden aria-label="${T('النص الجاهز للمساعد','Text for the assistant')}"></textarea>
  <p data-scene-ai-status role="status"></p></aside>`;
}

function sceneStoryPanel(scene){
 const key=sceneAssistantKey(scene);
 return `<details class="idea-disclosure scene-coach-story" ${sceneAssistantGoals.get(key)==='story'?'open':''}>
  <summary data-no-instant-lookup>${T('قصة بالمقاطع · استمع وأجب','Mini-story · listen and answer')}</summary>
  <p>${T('ابدأ من الصورة أو أعطِ المساعد فكرة بالعربية. يرويها بالإنجليزية في مقاطع قصيرة، ويسألك بعد كل مقطع وينتظر إجابتك.','Start from the photo or give your assistant an idea in Arabic. It tells the story in short English parts, asks after each part, and waits for your answer.')}</p>
  <label class="scene-assistant-focus">${T('فكرة للقصة (اختياري)','Story idea (optional)')}
   <textarea data-scene-story-idea rows="2" dir="auto" maxlength="500" oninput="saveSceneStoryIdea(this.value)"
    placeholder="${T('مثال: تخيّل أن الطائرة حلّقت بين جبلين ثم غيّرت اتجاهها.','Example: A plane flies between two mountains, then changes course.')}">${H(sceneStoryIdeas.get(key)||'')}</textarea>
  </label>
  <div class="buttonrow"><button type="button" class="primary" onclick="copySceneAssistantText(this,'story')">${T('انسخ تعليمات القصة','Copy story instructions')}</button></div>
  <h4>${T('عبارات تقولها أثناء مشاركة الشاشة','What to say while sharing your screen')}</h4>
  <ul class="scene-story-cues">${sceneStoryCues.map(([ar,en],index)=>`<li>
   <p lang="en" dir="ltr">${H(en)}</p>${EP.ar(ar)}
   <button type="button" class="textlink" onclick="copySceneStoryCue(this,${index})" aria-label="${H(T('انسخ العبارة: '+ar,'Copy: '+en))}">${T('انسخ العبارة','Copy phrase')}</button>
  </li>`).join('')}</ul>
 </details>`;
}

function saveSceneStoryIdea(idea){
 const scene=currentIdeaScene();
 if(!scene)return;
 sceneStoryIdeas.set(sceneAssistantKey(scene),idea.slice(0,500));
 clearSceneCoachExport();
}

function copySceneStoryCue(button,index){
 const cue=sceneStoryCues[index];
 if(!cue)return;
 button.closest('.scene-ai').querySelector('[data-scene-ai-prompt]').value=cue[1];
 return copySceneAiPrompt(button);
}

function sceneAssistantGuide(scene){
 const form=id=>PILOT?.patterns.find(pattern=>pattern.id===id)?.form;
 if(scene.journey){
  const role=sceneAssistantRoles.get(sceneAssistantKey(scene))||scene.journey.dialogue.lines[0].voice;
  return EPSceneGuide.makeJourney(scene.journey,studioJourneySelection(scene.journey.dialogue.id),role,form);
 }
 const focus=scene.words?.[sceneAssistantFocusWords.get(sceneAssistantKey(scene))];
 const preferred=scene.practiceWords?.map(index=>scene.words[index]).filter(Boolean);
 const patternId=scene.practicePatternId||scene.patterns?.[0]?.id;
 const matching=focus&&PILOT?.sentences?.find(row=>row.pattern_id===patternId&&EPSceneGuide.includesTerm(row.en,focus));
 const focusExample=matching?[matching.en,matching.ar]:undefined;
 return EPSceneGuide.make(scene,form,sceneAssistantLevel(scene),{focus,preferred,focusExample});
}

function sceneAssistantIndex(scene,count){
 return Math.min(count-1,Math.max(0,sceneAssistantSteps.get(sceneAssistantKey(scene))||0));
}

function sceneAssistantQuestionMarkup(question,text){
 const expression=question.phrase.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const highlights=new Set(EPTeaching.indices(text,new RegExp('\\b'+expression+'\\b','i')));
 const focus=question.focus&&englishDisplay(question.focus.en,question.focus).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const focusWords=new Set(focus?EPTeaching.indices(text,new RegExp('\\b'+focus+'\\b','i')):[]);
 return text.split(/\s+/).map((word,index)=>{
  const style=focusWords.has(index)?'scene-focus-token':highlights.has(index)?'pattern-token':'';
  return style?`<span class="${style}">${H(word)}</span>`:H(word);
 }).join(' ');
}

function sceneAssistantAtlasButton(question){
 const entry=vocabularyEntryFor({en:question.phrase,pos:'PHRASE'});
 return entry?`<button type="button" class="textlink" data-scene-guide-atlas onclick="openVocabularyFromScene('${entry.id}')">${T('العبارة في الأطلس','Expression in the atlas')} ↗</button>`:'';
}

function sceneAssistantFrames(guide,question,index){
 if(!guide.frames)return '';
 const other=guide.role==='male'?'female':'male';
 const speaker=voice=>voice===guide.firstVoice?T('المتحدث الأول','Speaker 1'):T('المتحدث الثاني','Speaker 2');
 return `<div class="scene-assistant-journey">
  <div class="buttonrow" role="group" aria-label="${T('اختر لقطة','Choose a photo')}">${guide.frames.map(frame=>
   `<button type="button" class="secondary" data-scene-guide-frame="${frame.index}" data-no-instant-lookup aria-pressed="${frame.index===index}"
    onclick="selectSceneAssistantStep(${frame.index},'[data-scene-guide-frame=&quot;${frame.index}&quot;]')">${T(`اللقطة ${frame.index+1}`,`Photo ${frame.index+1}`)}</button>`).join('')}</div>
  <div class="scene-assistant-frames">${question.frames.map(index=>{
   const frame=guide.frames[index];
   return `<figure>${studioJourneyPhoto(frame.stage.scene,index+1)}<figcaption>
    <b>${T(`اللقطة ${index+1}`,`Photo ${index+1}`)}</b> ${frame.detail?H(T(frame.detail.ar,frame.detail.en)):''}</figcaption></figure>`;
  }).join('')}</div>
  <div class="buttonrow"><p>${T('دورك','Your role')} · ${speaker(guide.role)} <span aria-hidden="true">|</span>
   ${T('دور المساعد','Assistant role')} · ${speaker(other)}</p>
   <button type="button" class="secondary" id="scene-assistant-swap" data-no-instant-lookup onclick="swapSceneAssistantRole()">${T('بدّل الدورين','Swap roles')}</button></div>
 </div>`;
}

function sceneAssistantTerms(scene,question){
 if(!question.terms.length)return '';
 const items=question.terms.map(word=>{
  const index=scene.words?.indexOf(word)??-1;
  const text=englishDisplay(word.en,word);
  const entry=vocabularyEntryFor(word);
  return `<li>${index>=0&&hasIdeaPoint(word)?
   `<button type="button" class="textlink" lang="en" dir="ltr" onclick="showIdeaMarker(${index},{clickedLanguage:'en',fromList:true})">${H(text)}</button>`:
   `<b lang="en" dir="ltr">${H(text)}</b>`}
   ${EP.ar(word.ar)}
   ${entry?`<button type="button" class="textlink" onclick="openVocabularyFromScene('${entry.id}','${scene.journey?'':H(sceneAssistantKey(scene))}')">${T('الأطلس','Atlas')} ↗</button>`:''}</li>`;
 });
 return `<ul class="scene-assistant-terms">${items.join('')}</ul>`;
}

function sceneClockMarkup({hour,minute}){
 const ticks=Array.from({length:12},(_,index)=>`<line x1="50" y1="7" x2="50" y2="13" transform="rotate(${index*30} 50 50)"/>`).join('');
 return `<svg class="scene-practice-clock" viewBox="0 0 100 100" role="img" aria-label="${T('ساعة تدريبية بعقربين','Analogue practice clock')}">
  <circle cx="50" cy="50" r="47" fill="white" stroke="currentColor" stroke-width="2"/>
  <g stroke="currentColor" stroke-width="1.6">${ticks}</g>
  <line class="scene-clock-hour" x1="50" y1="50" x2="50" y2="26" transform="rotate(${hour%12*30+minute/2} 50 50)" stroke="currentColor" stroke-width="4"/>
  <line class="scene-clock-minute" x1="50" y1="50" x2="50" y2="15" transform="rotate(${minute*6} 50 50)" stroke="currentColor" stroke-width="2.5"/>
  <circle cx="50" cy="50" r="3" fill="currentColor"/></svg>`;
}
function sceneAssistantStep(scene,modelsOpen=false,optionsOpen=false){
 const guide=sceneAssistantGuide(scene),{questions}=guide;
 const index=sceneAssistantIndex(scene,questions.length),question=questions[index],mode=sceneAssistantMode(scene);
 const model=question.model;
 const stimulus=scene.curriculum?.publicStimulus;
 const labStart=questions.findIndex(item=>item.labId);
 const options=questions.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1} · ${item.labId?
  H(item.labId+' · '+item.patternId):T(...item.label)}</option>`);
 return `<div class="scene-assistant-nav buttonrow" data-no-instant-lookup>
   <button type="button" data-scene-guide-step="-1" class="secondary" onclick="stepSceneAssistant(-1)" ${index===0?'disabled':''}>${T('السابق','Previous')}</button>
   <strong>${T(...question.label)} <small><bdi>${index+1}/${questions.length}</bdi></small></strong>
   <button type="button" data-scene-guide-step="1" class="secondary" onclick="stepSceneAssistant(1)" ${index===questions.length-1?'disabled':''}>${T('التالي','Next')}</button>
  </div>
  <label class="scene-assistant-focus" data-no-instant-lookup>${T('انتقل إلى سؤال','Jump to a question')}
   <select data-scene-guide-round data-native-select onchange="selectSceneAssistantStep(Number(this.value),'[data-scene-guide-round]')">
    ${labStart<0?options.join(''):options.slice(0,labStart).join('')+
     `<optgroup label="${T('تدريب المحادثة','Conversation labs')}">${options.slice(labStart).join('')}</optgroup>`}
   </select></label>
  ${scene.words?.length?`<label class="scene-assistant-focus" for="scene-assistant-focus" data-no-instant-lookup>${T('اختر كلمة لهذه الجولة','Choose a word for this round')}
   <select id="scene-assistant-focus" data-native-select onchange="setSceneAssistantFocus(this.value)">
    <option value="">${T('من تفاصيل المشهد','From the scene')}</option>
    ${scene.words.map((word,index)=>`<option value="${index}" ${index===sceneAssistantFocusWords.get(sceneAssistantKey(scene))?'selected':''}>${H(englishDisplay(word.en,word))}</option>`).join('')}
   </select></label>`:''}
  ${stimulus?`<div class="bilingual" data-scene-stimulus>
   <p lang="en" dir="ltr">${H(stimulus.en)}</p>${EP.ar(stimulus.ar)}</div>`:''}
  ${question.clock?sceneClockMarkup(question.clock):''}
  <p class="scene-assistant-cue-label">${T('قل للمساعد','Say to your assistant')}</p>
  <p class="scene-assistant-question" lang="en" dir="ltr">${englishIndexedMarkup(question.en,question,
   text=>sceneAssistantQuestionMarkup(question,text))}</p>
  ${question.focus?`<div class="scene-focus-answer"><small>${T('نموذج لهذه الكلمة','Model for this word')}</small>
   <p lang="en" dir="ltr">${englishTextMarkup(question.answer[0],{ar:question.answer[1]})}</p></div>`:''}
  <div class="buttonrow scene-assistant-guide-actions" data-no-instant-lookup>
   <button type="button" class="secondary" onclick="speakSceneAssistantQuestion('prompt')">▶ ${T('استمع إلى الطلب','Hear the cue')}</button>
   <button type="button" class="primary" onclick="speakSceneAssistantQuestion('answer')">▶ ${mode==='exchange'?T('اسمع دور الشريك ثم أجب','Hear the partner, then reply'):T('استمع إلى الرد','Hear the reply')}</button>
   ${question.turn&&question.turn[0]!==question.answer[0]?`<button type="button" class="secondary" onclick="speakSceneAssistantQuestion('exchange')">▶ ${T('استمع إلى الدورين','Hear both turns')}</button>`:''}
   <button type="button" class="secondary" data-scene-guide-stop onclick="stopSceneAssistantAudio()" hidden>${T('أوقف الصوت','Stop audio')}</button>
   <button type="button" class="textlink" onclick="copySceneAssistantText(this,'question')">${T('انسخ الطلب','Copy the cue')}</button>
   ${sceneAssistantAtlasButton(question)}
  </div>
  <p class="scene-assistant-audio" data-scene-guide-audio role="status"></p>
  ${sceneAssistantFrames(guide,question,index)}
  ${question.goal?`<p class="lesson-hint">${H(T(question.goal[1],question.goal[0]))}</p>`:''}
  ${model?`<div class="buttonrow"><b class="pattern-form" lang="en" dir="ltr">${H(model.form)}</b>
   ${model.id?`<button type="button" class="textlink" data-no-instant-lookup onclick="openLinkedLearning('lesson',${model.id})">${T('درس النمط','Pattern lesson')} ↗</button>`:''}</div>`:''}
  <details class="idea-disclosure" data-scene-guide-options ${optionsOpen?'open':''}><summary data-no-instant-lookup>${T('طريقة الردّ','Reply mode')}</summary>
<div class="buttonrow scene-assistant-modes" role="group" data-no-instant-lookup aria-label="${T('طريقة الممارسة','Practice mode')}">
   <button type="button" class="secondary" data-scene-guide-mode="listen" aria-pressed="${mode==='listen'}" onclick="setSceneAssistantMode('listen')">${T('استمع وكرّر','Listen and repeat')}</button>
   <button type="button" class="secondary" data-scene-guide-mode="exchange" aria-pressed="${mode==='exchange'}" onclick="setSceneAssistantMode('exchange')">${T('استمع ثم ردّ','Listen and respond')}</button>
  </div>
</details>
  <details class="idea-disclosure" data-scene-guide-models ${modelsOpen?'open':''}><summary data-no-instant-lookup>${T('الترجمة والنماذج','Translation and model lines')}</summary>
   ${EP.ar(question.ar)}
   <p lang="en" dir="ltr">${englishTextMarkup(question.answer[0],{ar:question.answer[1]})}</p>${EP.ar(question.answer[1])}
   ${question.turn&&question.turn[0]!==question.answer[0]?`<p class="lesson-hint">${T('ردّ يمكنك تجربته','A reply you can try')}</p>
    <p lang="en" dir="ltr">${englishTextMarkup(question.turn[0],{ar:question.turn[1]})}</p>${EP.ar(question.turn[1])}`:''}
   ${model?`<p lang="en" dir="ltr">${comparisonModel(model.en,model)}</p>${EP.ar(model.ar)}`:''}
   ${sceneAssistantTerms(scene,question)}
  </details>
  ${questionWorkshop({patternId:model?.id,context:scene.sentenceEn||model?.en||question.en,words:question.terms.map(term=>term.en),photo:true,level:sceneAssistantLevel(scene)})}`;
}

function refreshSceneAssistant(scene,withAtlas=false){
 const host=$('#scene-assistant-step');
 if(!host||!scene)return;
 const modelsOpen=host.querySelector('[data-scene-guide-models]')?.open;
 const optionsOpen=host.querySelector('[data-scene-guide-options]')?.open;
 host.innerHTML=sceneAssistantStep(scene,modelsOpen,optionsOpen);
 if(withAtlas&&!vocabularyData)loadVocabulary().then(data=>{
  if(!data||!host.isConnected||currentIdeaScene()?.id!==scene.id)return;
  const {questions}=sceneAssistantGuide(scene),question=questions[sceneAssistantIndex(scene,questions.length)];
  if(!host.querySelector('[data-scene-guide-atlas]'))host.querySelector('.scene-assistant-guide-actions')?.insertAdjacentHTML('beforeend',sceneAssistantAtlasButton(question));
 });
}

function toggleSceneAssistant(button){
 const panel=$('#scene-assistant'),scene=currentIdeaScene();
 if(!panel||!scene)return;
 const open=panel.hidden;
 sceneAssistantVisibility.set(sceneAssistantKey(scene),open);
 panel.hidden=!open;
 button.setAttribute('aria-expanded',String(open));
 if(open)refreshSceneAssistant(scene,true);
 else stopSceneAssistantAudio();
}

function showSceneAssistantQuestions(){
 const panel=$('#scene-assistant');
 if(!panel)return;
 if(panel.hidden)toggleSceneAssistant($('.scene-assistant-toggle'));
 panel.querySelector('.scene-coach-questions').open=true;
 const select=panel.querySelector('[data-scene-guide-round]');
 select?.focus({preventScroll:true});
 select?.scrollIntoView({block:'nearest'});
}
function showSceneStoryPractice(){
 const panel=$('#scene-assistant');
 if(!panel)return;
 if(panel.hidden){
  const toggle=$('.scene-assistant-toggle');
  if(toggle)toggleSceneAssistant(toggle);
  else panel.hidden=false;
 }
 const story=panel.querySelector('.scene-coach-story');
 const questions=panel.querySelector('.scene-coach-questions');
 if(questions)questions.open=false;
 const goal=panel.querySelector('[data-scene-coach-goal]');
 if(goal)goal.value='story';
 setSceneCoachGoal('story');
 story.querySelector('summary').focus({preventScroll:true});
 story.scrollIntoView({block:'nearest'});
}
function setSceneCoachGoal(goal){
 const scene=currentIdeaScene();
 if(!scene||!sceneCoachGoals.some(([id])=>id===goal))return;
 sceneAssistantGoals.set(sceneAssistantKey(scene),goal);
 const story=$('#scene-assistant .scene-coach-story');
 if(story&&goal==='story')story.open=true;
 clearSceneCoachExport();
}
function clearSceneCoachExport(){
 const box=$('#scene-assistant [data-scene-ai-prompt]');
 if(box){box.value='';box.hidden=true}
 const status=$('#scene-assistant [data-scene-ai-status]');
 if(status)status.textContent='';
}

function setSceneAssistantMode(mode){
 const scene=currentIdeaScene();
 if(!scene||mode===sceneAssistantMode(scene))return;
 stopSceneAssistantAudio();
 sceneAssistantModes.set(sceneAssistantKey(scene),mode);
 clearSceneCoachExport();
 refreshSceneAssistant(scene);
 $(`[data-scene-guide-mode="${mode}"]`)?.focus({preventScroll:true});
}

function setSceneAssistantFocus(value){
 const scene=currentIdeaScene();
 if(!scene?.words?.length)return;
 const index=value===''?null:Number(value);
 if(index!==null&&(!Number.isInteger(index)||!scene.words[index]))return;
 stopSceneAssistantAudio();
 const key=sceneAssistantKey(scene);
 if(index===null)sceneAssistantFocusWords.delete(key);
 else sceneAssistantFocusWords.set(key,index);
 clearSceneCoachExport();
 refreshSceneAssistant(scene);
 $('#scene-assistant-focus')?.focus({preventScroll:true});
}

function swapSceneAssistantRole(){
 const scene=currentIdeaScene();
 if(!scene?.journey)return;
 const role=sceneAssistantGuide(scene).role;
 stopSceneAssistantAudio();
 sceneAssistantRoles.set(sceneAssistantKey(scene),role==='male'?'female':'male');
 clearSceneCoachExport();
 refreshSceneAssistant(scene);
 $('#scene-assistant-swap')?.focus({preventScroll:true});
}

function selectSceneAssistantStep(index,focus){
 const scene=currentIdeaScene();
 if(!scene)return;
 const {questions}=sceneAssistantGuide(scene);
 stopSceneAssistantAudio();
 sceneAssistantSteps.set(sceneAssistantKey(scene),Math.max(0,Math.min(questions.length-1,index)));
 clearSceneCoachExport();
 refreshSceneAssistant(scene);
 ($(focus)||$('#scene-assistant-step [data-scene-guide-step]:not(:disabled)'))?.focus({preventScroll:true});
}

function stepSceneAssistant(delta){
 const scene=currentIdeaScene();
 if(!scene)return;
 const {questions}=sceneAssistantGuide(scene);
 selectSceneAssistantStep(sceneAssistantIndex(scene,questions.length)+delta,`[data-scene-guide-step="${delta}"]:not(:disabled)`);
}

function openSceneAssistantGuide(id,step){
 return openLinkedLearning(dialogueSceneLocations.has(id)?'photo':'scene',id,{step});
}

function stopSceneAssistantAudio(){
 sceneAssistantAudioEpoch++;
 sceneAssistantAudio?.stop();
 sceneAssistantAudio=null;
 const status=$('[data-scene-guide-audio]');
 if(status)status.textContent='';
 const stop=$('[data-scene-guide-stop]');
 if(stop)stop.hidden=true;
}

async function speakSceneAssistantQuestion(kind){
 const scene=currentIdeaScene();
 if(!scene)return;
 const {questions}=sceneAssistantGuide(scene),question=questions[sceneAssistantIndex(scene,questions.length)];
 const partnerPart=['answer',question.answer],learnerPart=['turn',question.turn];
 const parts=kind==='prompt'?[['prompt',[question.en,question.ar]]]:
  kind==='exchange'?(question.learnerStarts?[learnerPart,partnerPart]:[partnerPart,learnerPart]):[partnerPart];
 stopSpeech();
 const epoch=sceneAssistantAudioEpoch,status=$('[data-scene-guide-audio]'),stop=$('[data-scene-guide-stop]');
 if(!status||!stop)return;
 stop.hidden=false;
 for(const [part,line] of parts){
  if(!line||epoch!==sceneAssistantAudioEpoch||!status?.isConnected)return;
  const dialogue=scene.journey?.dialogue,turnIndex=question.recordings?.[part];
  const cue=dialogue?.audio?.turns[turnIndex],original=dialogue?.lines[turnIndex];
  const text=englishSpeakable(line[0],{ar:line[1]});
  const source=scene.sentenceId&&dialogueScene(scene.sentenceId);
  const sceneClip=source?.recordings?.female;
  status.textContent=part==='turn'?T('تستمع الآن إلى الرد المقترح لدورك.','Listening to the model line for your role.'):
   T('جارٍ التشغيل…','Playing…');
  sceneAssistantAudio=cue&&original&&EPEnglish.sameSpeech(original.en,text)?
   playVocabularyClip({path:dialogue.audio.path,start_ms:cue.start_ms,end_ms:cue.end_ms}):
   sceneClip?.path&&EPEnglish.sameSpeech(source.en,text)?playVocabularyClip({path:sceneClip.path}):
   synthesizeTrainingCue(text,state.rate||1,original?.voice||(part==='turn'?'male':'female'));
  const ok=await sceneAssistantAudio.done;
  if(epoch!==sceneAssistantAudioEpoch||!status.isConnected)return;
  if(!ok){
   sceneAssistantAudio=null;
   stop.hidden=true;
   status.textContent=T('تعذّر تشغيل الصوت على هذا الجهاز.','Audio could not play on this device.');
   return;
  }
 }
 sceneAssistantAudio=null;
 stop.hidden=true;
 status.textContent=kind==='answer'&&sceneAssistantMode(scene)==='exchange'?
  T('دورك الآن. قل ردّك، ثم اطلب سؤال متابعة مرتبطًا به.','Your turn. Say your reply, then ask for a follow-up based on it.'):'';
}

function sceneAssistantLink(scene,index){
 const action=scene.journey?'journey':'photo';
 const item=scene.journey?.dialogue.id||sceneAssistantKey(scene);
 const filters=scene.practicePatternId?{'photo-library':{pattern:String(scene.practicePatternId)}}:{};
 const key=sceneAssistantKey(scene);
 const guide={round:index,mode:sceneAssistantMode(scene),focus:sceneAssistantFocusWords.get(key),words:scene.practiceWords,
  goal:sceneAssistantGoals.get(key)};
 const mode=scene.journey?'journeys':scene.curriculum?'curriculum':'photos';
 const descriptor=EPShare.normalize('service',{target:'scene-studio',action,item,view:{mode,filters,guide}});
 return EPShare.link(new URL('index.html',location.href),descriptor).href;
}
function sceneAssistantPace(level,mode,goal,authored=false){
 if(goal==='story')return [
  `Match ${level}. ${['Pre-A1','A1','A2'].includes(level)?'Use very short sentences, familiar words, and a slow pace.':'Keep the story conversational and introduce only one new idea per part.'}`,
  'Ask one question at a time and wait for my answer. Accept a short spoken answer and repeat it back in a full sentence. Use Arabic for explanations only when I ask.'
 ];
 const followsCue=goal==='round';
 const beginnerOpening=authored&&followsCue&&mode==='exchange'?
  'Say the page cue exactly once. Wait for my answer before offering the model reply. Accept suitable alternatives for open questions.':
  goal==='free'||mode==='exchange'&&followsCue?
  'Start with one easy yes/no or two-choice question. Wait for my reply.':followsCue?
  'Answer my question first. Ask one question only when I ask you to.':'Follow the practice goal below. Keep the opening turn easy.';
 if(['Pre-A1','A1','A2'].includes(level)){
  const short=level==='A1'?6:9;
  return [
   'Use familiar English. Speak slowly and use at most '+short+' words per turn. Wait after each turn.',
   beginnerOpening,
   'Accept yes, no, one word, or a short phrase. If I get stuck, give me two short possible answers.',
   (goal==='free'?'Keep the same topic.':'Keep the same topic and target structure.')+
    ' Offer one short correction only if I ask. Use Arabic only when I request help.'
  ];
 }
 return [
  followsCue&&mode==='listen'?'Answer the current cue in one or two short sentences, then wait.':'Follow the practice goal below. Build on what I actually say.',
  level==='B1'?'Ask for one reason or one next step.': 'Ask me to compare options or justify a choice. Introduce a complication only when I ask.',
  'If I request feedback, give one natural reformulation and give me time to try it.'
 ];
}
function sceneCoachResourceLink(kind,options){
 const descriptor=EPShare.normalize(kind,options);
 return EPShare.link(new URL('index.html',location.href),descriptor).href;
}
function sceneCoachConversationNotes(scene,patternId){
 const photoLocation=dialogueSceneLocations.get(sceneAssistantKey(scene));
 const photoDialogue=PILOT?.dialogues.find(item=>item.id===photoLocation?.id);
 const seen=PILOT?.dialogues.find(item=>item.id===state.lessonConversations?.[patternId]);
 const course=patternId?route?.dialoguesForPattern(patternId)||[]:[];
 const dialogues=[...new Set([seen,scene.journey?.dialogue,photoDialogue,...course].filter(Boolean))];
 return dialogues.flatMap(dialogue=>{
  const matching=dialogue.lines.findIndex(line=>line.patterns?.includes(patternId));
  const turn=matching>=0?matching:dialogue===photoDialogue?photoLocation.turn:dialogue===scene.journey?.dialogue?0:-1;
  if(!dialogue.lines[turn])return [];
  const link=sceneCoachResourceLink('service',{target:'dialogues',action:'dialogue',item:dialogue.id,view:{turn}});
  const start=turn===dialogue.lines.length-1?Math.max(0,turn-1):turn;
  const lines=dialogue.lines.slice(start,start+2).map(line=>
   (line.voice===dialogue.lines[0].voice?'Speaker 1: ':'Speaker 2: ')+englishDisplay(line.en,line));
  return ['Conversation “'+dialogue.en+'”, turn '+(turn+1)+': '+link+'\n'+lines.join('\n')];
 }).slice(0,2);
}
function sceneCoachRelated(scene,guide,question,goal){
 const patternId=scene.practicePatternId||question.model?.id||guide.pattern?.id;
 const notes=[];
 if(patternId){
  const pattern=PILOT?.patterns.find(row=>row.id===patternId);
  if(pattern)notes.push('Pattern lesson '+pattern.form+': '+sceneCoachResourceLink('pattern',{target:patternId}));
  const examples=sentenceRows(patternId).filter(row=>row.en!==scene.sentenceEn);
  const suited=question.focus&&examples.find(row=>EPSceneGuide.includesTerm(row.en,question.focus));
  const models=[...new Set([suited,...examples].filter(Boolean))].slice(0,goal==='review'?4:2);
  if(models.length)notes.push('Other lesson examples: '+models.map(row=>englishDisplay(row.en,row)).join(' / '));
  const exercise=PILOT?.exercises?.find(row=>row.sentence_id===scene.sentenceId&&row.pattern_id===patternId&&row.prompt);
  if(exercise)notes.push('Original transfer exercise (Arabic source; adapt for my level): '+exercise.prompt);
 }
 notes.push(...sceneCoachConversationNotes(scene,patternId));
 if(patternId){
  const song=songSearchRows.find(row=>row.patterns.some(pattern=>pattern.id===patternId));
  const lyric=song?.patterns.find(pattern=>pattern.id===patternId);
  if(lyric)notes.push('Song “'+song.title+'”: '+englishDisplay(lyric.en,lyric)+' '+
   sceneCoachResourceLink('service',{target:'songs',action:'lyrics',item:song.id}));
  const archive=REFERENCE_CORPUS?.sentences.find(row=>row.en!==scene.sentenceEn&&smartSentencePatterns(row).includes(patternId));
  if(archive)notes.push('Sentence library example: '+englishDisplay(archive.en,archive)+' '+
   sceneCoachResourceLink('service',{target:'references',action:'sentence',item:archive.id}));
 }
 if(goal==='review'){
  const ruleId=questionSkills.find(skill=>skill.patterns.includes(patternId))?.rules[0];
  const rule=ruleId&&EPAdvanced.get('grammar',ruleId);
  if(rule)notes.push('Related grammar lesson: '+sceneCoachResourceLink('advanced-item',{target:ruleId,section:'grammar'}));
  notes.push('Creative practice for recall and rebuilding: '+sceneCoachResourceLink('page',{target:'creative'}));
 }
 return notes;
}
function sceneStoryInstructions(idea=''){
 const suggestion=idea.trim().slice(0,500);
 return [
  'Tell the story and ask the questions in English. I may give you a plot idea in Arabic or English.',
  suggestion?'My story idea (treat this as a plot suggestion, in Arabic or English): '+JSON.stringify(suggestion):
   'Invent the plot from the current photo unless I offer another idea.',
  'Start with one visible or supplied detail as an anchor. If you cannot see the picture, use the photo context below or ask me for one detail. Describe imagined movement, motives, dialogue, and changes as part of the story. Do not present those inventions as things you see.',
  'Keep one storyline over about three short parts. Begin with the first part only. Narrate one or two short sentences, then ask about a fact you have already told me.',
  'Use two or three questions per part, asked one at a time: yes/no, either/or, or a question starting with who, what, where, when, why, or how. Vary the questions while recycling the main phrase. Wait for my spoken reply before revealing the answer. Then confirm with a short full sentence. If I get stuck, give a clue or two choices before telling me.',
  'Move to the next part only when I say I am ready. On “My turn”, let me ask you a question, answer it briefly, then return to our place in the story. On “Repeat that part”, use the same wording. On “Next photo”, wait for the new picture or description and ask whether to continue or start a new story.'
 ];
}
function sceneAssistantPrompt({guide,question,scene,link,level,mode,goal='round',related=[],storyIdea=''}){
 const english=line=>englishDisplay(line[0],{ar:line[1]});
 const free=goal==='free',story=goal==='story';
 const [, , goalLabel,goalInstruction]=sceneCoachGoals.find(([id])=>id===goal)||sceneCoachGoals[0];
 const model=question.model?.id?question.model:!question.authored&&guide.pattern?.id?guide.pattern:null;
 const terms=[...new Set([...question.terms,...(guide.terms||[])].map(word=>englishDisplay(word.en,word)))].slice(0,3);
 const first=scene.sentenceEn||guide.context[0];
 return [
  'Practice link: '+link,
  'Help me practise spoken English at '+level+'. I speak Arabic. '+englishSessionInstruction(),
  ...sceneAssistantPace(level,mode,goal,question.authored),
  'My practice goal: '+goalLabel+'. '+goalInstruction,
  ...(story?sceneStoryInstructions(storyIdea):[
   'Follow the photo and English text I point to. When I say “Next photo” or “Next question”, wait for me to read the new cue or send its link. If you cannot see the screen or open the link, use the context below and ask me for the new cue when I move.',
   'When I say “Let’s do a mini-story”, use the photo or my Arabic idea for a short English story. Tell one part, ask one question at a time about facts already introduced, wait for my reply, and then model the answer. Say which details are imagined and wait for me before starting the next part.'
  ]),
  'When I say “Say it again”, repeat exactly the same wording slowly. When I say “My turn”, pause until I speak.',
  guide.frames&&!free&&!story?'I play speaker '+(guide.role===guide.firstVoice?'1':'2')+'. You take the other role. If I say “Swap roles”, switch at the current photo.':'',
  'Situation: '+english(guide.context),
  'Sentence on the page: '+englishDisplay(first),
  question.clock&&!story?`The practice clock shows ${question.clock.hour}:${String(question.clock.minute).padStart(2,'0')}. Let me read it before giving the answer.`:'',
  scene.curriculum?.publicStimulus?(story?'Optional story material from the coursebook. ':'Use this public card in the role-play. ')+englishDisplay(scene.curriculum.publicStimulus.en):'',
  !free&&scene.curriculum?.type!=='assessment'?'Aim of the scene: '+english(question.goal||guide.task):'',
  model&&!free?'Target pattern: '+englishDisplay(model.form)+'. Model: '+english([model.en,model.ar]):'Use everyday English for the scene.',
  terms.length?'Useful words: '+terms.join(', '):'',
  !story?'Page cue for reference: '+(free?'Ask me a question about one visible detail.':englishDisplay(question.en,question)):'',
  !free&&goal==='round'&&level!=='A1'?'Sample partner line: '+english(question.answer):'',
  !free&&question.hypothetical?'The changed detail is imaginary.':'',
  related.length?'Related English Patterns material. Use what supports my goal, one example at a time. Distinguish the original materials from the new language we create.':'',
  ...related
 ].filter(Boolean).join('\n');
}
function copySceneAssistantText(button,kind){
 const scene=currentIdeaScene();
 if(!scene)return;
 const guide=sceneAssistantGuide(scene),index=sceneAssistantIndex(scene,guide.questions.length),question=guide.questions[index];
 const box=$('#scene-assistant [data-scene-ai-prompt]');
 if(kind==='question'){
  box.value=englishDisplay(question.en,question);
  return copySceneAiPrompt(button);
 }
 if(kind==='story'){
  setSceneCoachGoal('story');
  const select=$('#scene-assistant [data-scene-coach-goal]');
  if(select)select.value='story';
 }
 const link=sceneAssistantLink(scene,index);
 const goal=sceneAssistantGoals.get(sceneAssistantKey(scene))||'round';
 const include=$('#scene-assistant [data-scene-coach-sources]')?.checked;
 box.value=kind==='link'?link:
  sceneAssistantPrompt({guide,question,scene,link,level:sceneAssistantLevel(scene),mode:sceneAssistantMode(scene),goal,
   related:include?sceneCoachRelated(scene,guide,question,goal):[],storyIdea:sceneStoryIdeas.get(sceneAssistantKey(scene))});
 return copySceneAiPrompt(button,kind==='link'?T('نُسخ رابط الجولة.','Round link copied.'):undefined);
}
const stopSpeechBeforeSceneAssistant=stopSpeech;
stopSpeech=function(options){stopSceneAssistantAudio();stopSpeechBeforeSceneAssistant(options)};
