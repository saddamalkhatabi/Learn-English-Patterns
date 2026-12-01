const patternPracticeStarters={
 'ask-information':['اطرح سؤالًا عن تفصيل لا تجيب عنه الصورة وحدها.','What would you ask to find out something the picture cannot tell you?'],
 clarify:['اختر تفصيلًا يحتمل تفسيرين، واطلب توضيحه من الطرف الآخر.','What could this detail mean? Ask your partner to clarify.'],
 description:['اختر شيئًا تراه في كل صورة، ثم صفه باستخدام النمط.','Pick one detail in each photo. How would you describe it with the target pattern?'],
 explain:['اختر نتيجة تراها أو تتخيلها، وفسّر سببًا محتملًا لها.','What could explain this situation? Give one possible reason with the target pattern.'],
 request:['تخيّل مهمة في المشهد. ما المساعدة التي ستطلبها؟','What help would you ask for in this scene?'],
 permission:['اختر شيئًا تريد فعله أو استخدامه، واطلب الإذن.','What would you ask permission to do or use here?'],
 offer:['اختر ما يمكنك تقديمه لأحد في المشهد. كيف تعرضه؟','What could you offer someone in this scene?'],
 advice:['تخيّل تحدّيًا يواجه أحدًا في الصورة، واقترح عليه ما يفعله.','Imagine a problem someone in the scene could have. What advice would you give?'],
 instruction:['اختر مهمة في المشهد واشرح أول خطوة فيها.','Choose a task in the scene. What is the first step?'],
 obligation:['اختر هدفًا لشخص في المشهد وحدّد ما يلزمه فعله.','What does someone need to do to reach a goal in this scene?'],
 ability:['اختر مهمة في المشهد واسأل عمّن يستطيع القيام بها أو كيف سينجزها.','Who could do this task, and what could they do first?'],
 planning:['اتفق مع شريكك على الخطوة التالية في هذا الموقف.','What should happen next? Agree on a plan with your partner.'],
 schedule:['تخيّل موعدًا أو نشاطًا في المشهد واسأل عن وقته.','What is scheduled to happen here, and at what time?'],
 social:['ابدأ الحوار بالطريقة التي تناسب العلاقة بين الطرفين.','How would you open a conversation between these two people?'],
 introduce:['تخيّل أنك تقابل أحدًا في الصورة لأول مرة. كيف تتعارفان؟','How would you introduce yourself to someone here or ask their name?'],
 gratitude:['تخيّل أن أحدًا قدّم لك مساعدة في المشهد. كيف تشكره؟','Imagine someone here has helped you. How would you thank them?'],
 apology:['تخيّل سوء فهم صغيرًا في المشهد. كيف تعتذر أو تطمئن الطرف الآخر؟','Imagine a small misunderstanding. How would you apologize or reassure the other speaker?'],
 emotion:['اختر شعورًا محتملًا واستعمل النمط للتعبير عنه في هذا الموقف.','How might someone feel here? Express that feeling in their voice.'],
 narration:['اقترح حدثًا وقع قبل التقاط الصورة، ثم اربطه بما تراه.','What might have happened before this photo? Connect it to a visible detail.'],
 routine:['تخيّل ما يفعله أحد الأشخاص عادةً في هذا المكان.','What might someone usually do in this setting?'],
 preference:['اعرض خيارين من المشاهد وقل أيهما تفضّل وما الذي ستفعله.','Which option would you choose, and what would you do?'],
 opinion:['اختر تفصيلين من صورتين وقدّم رأيك أو قارن بينهما.','Which difference matters most to you? Why?'],
 hypothetical:['غيّر تفصيلًا في المشهد. ماذا قد يحدث بعد هذا التغيير؟','What would happen if one detail in this scene changed?']
};

function patternSceneGoals(goal){
 return {
  reuse:['ابدأ بالمشهد الأول. احتفظ بتركيب النمط وغيّر الفكرة عند الانتقال إلى صورة أخرى.','Start with Scene 1. Keep the same structure and change the idea in the next scene.'],
  compare:['قارن المشهدين ١ و٢. ما التفصيل الذي غيّر ما يمكن قوله؟','Compare Scenes 1 and 2. What detail changes what you would say?'],
  dialogue:['اختر دورين. ابدأ بسؤال من مشهد، ثم تخيّل الرد أو انقل الحوار إلى المشهد التالي.','Choose two roles. Open with a question from one scene, then reply or move the dialogue to the next scene.'],
  story:['اقترح حدثًا يربط المشهدين الأول والثاني، ثم اسأل عمّا قد يحدث بعدهما.','Suggest one event that connects the first two scenes, then ask what might happen next.']
 }[goal];
}

const patternRoundOpeners={
 reuse:'What could you say with this pattern in Scene 1?',
 compare:'What can you say in Scene 1 that would change in Scene 2?',
 dialogue:'What would you ask first if you were in Scene 1?',
 story:'What could happen between Scene 1 and Scene 2?'
};

function rankPatternScenes(records,{purpose,level,topics,favorites,goal}){
 const ordered=records.map(scene=>{
  const purposeScore=scene.purposes.includes(purpose)?8:
   scene.purposes.some(id=>EPPurposes.get(id)?.group===EPPurposes.get(purpose)?.group)?3:0;
  const topicScore=scene.topics.some(id=>topics.has(id))?3:0;
  const dialogueScore=goal==='dialogue'&&scene.dialogue?3:0;
  return {scene,score:purposeScore+topicScore+dialogueScore+(scene.level===level?2:0)+(favorites.has(scene.id)?18:0)};
 }).sort((a,b)=>b.score-a.score);
 return ordered.map(({scene})=>scene);
}

function suggestPatternSceneSet(records,current=[]){
 const added=[],selected=new Set(current.map(scene=>scene.id));
 const usedTopics=new Set(current.flatMap(scene=>scene.topics));
 const usedDialogues=new Set(current.map(scene=>scene.dialogue).filter(Boolean));
 const add=scene=>{
  added.push(scene);
  selected.add(scene.id);
  scene.topics.forEach(topic=>usedTopics.add(topic));
  if(scene.dialogue)usedDialogues.add(scene.dialogue);
 };
 const original=records.find(scene=>scene.direct);
 if(original&&!current.length)add(original);
 const proposed=records.filter(scene=>!scene.direct);
 for(const [pool,uniqueDialogue] of [[proposed,true],[records,true],[records,false]]){
  while(added.length<Math.min(3,6-current.length)){
   const remaining=pool.filter(scene=>!selected.has(scene.id)&&(!uniqueDialogue||!usedDialogues.has(scene.dialogue)));
   const next=remaining.find(scene=>scene.topics.every(topic=>!usedTopics.has(topic)))||remaining[0];
   if(!next)break;
   add(next);
  }
 }
 return added;
}
