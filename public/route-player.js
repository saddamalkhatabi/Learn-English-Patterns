/* Nasaq sequencer: alternate BETWEEN distinct sentences; recordings remain independent. */
(function(root){
'use strict';
class NasaqRoutePlayer{
 static dialoguesInGroup(dialogues,group){
  if(group==='core')return dialogues.filter(row=>(row.tier||3)<3);
  if(group==='advanced')return dialogues.filter(row=>(row.tier||3)===3);
  if(['1','2','3'].includes(group))return dialogues.filter(row=>String(row.tier||3)===group);
  if(group==='graded')return [...dialogues].sort((a,b)=>(a.tier||3)-(b.tier||3));
  return dialogues;
 }
 static conversationCoverage(audio,previous=[]){
  const ranges=[...previous];
  for(let i=0;i<(audio.played?.length||0);i++)ranges.push([audio.played.start(i),audio.played.end(i)]);
  const merged=[];
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0])){
   const last=merged.at(-1);
   if(last&&start<=last[1]+.05)last[1]=Math.max(last[1],end);
   else merged.push([start,end]);
  }
  return merged;
 }
 static heardConversation(audio,recording,previous){
  const start=(recording?.turns?.[0]?.start_ms??0)/1000;
  const end=(recording?.turns?.at(-1)?.end_ms??recording?.duration_ms??0)/1000;
  if(end<=start)return false;
  let covered=start;
  for(const [a,b] of this.conversationCoverage(audio,previous)){
   if(b<=covered)continue;
   if(a>covered+.25)return false;
   covered=b;
   if(covered>=end-.25)return true;
  }
  return false;
 }
 constructor({data,audio,storage,narrate,narratePurpose,narrateRecall,narrateVocabulary,matchesPurpose=()=>true,observePageHide=true,
  readingDefault=()=>25,onchange=()=>{},now=()=>Date.now(),random=Math.random,setTimer=setTimeout,clearTimer=clearTimeout}){
  this.data=data;this.audio=audio;this.storage=storage;this.onchange=onchange;this.now=now;this.setTimer=setTimer.bind(root);this.clearTimer=clearTimer.bind(root);this.timer=null;this.running=false;this.error='';this.boundary=null;this.lastSave=0;this.generation=0;
  this.dialoguesByPattern=new Map();
  this.narrate=narrate;
  this.narratePurpose=narratePurpose;
  this.narrateRecall=narrateRecall;
  this.narrateVocabulary=narrateVocabulary;
  this.matchesPurpose=matchesPurpose;
  this.readingDefault=readingDefault;
  this.random=random;
  this.requireConversation=Boolean(data.requireConversation);
  for(const dialogue of data.dialogues||[]){
   const patterns=new Set([dialogue.after,...(dialogue.lines||[]).flatMap(line=>line.patterns||[])]);
   for(const id of patterns){
    if(id==null)continue;
    const list=this.dialoguesByPattern.get(id)||[];
    list.push(dialogue);
    this.dialoguesByPattern.set(id,list);
   }
  }
  for(const [id,list] of this.dialoguesByPattern){
   const levels=['A1','A2','B1','B2'];
   const target=levels.indexOf(data.learningLevels?.[id]);
   const difficulty=dialogue=>{
    const level=levels.indexOf(dialogue.learningLevel);
    return target<0||level<0?0:level>target?levels.length+level-target:target-level;
   };
   list.sort((left,right)=>(left.tier||3)-(right.tier||3)||
    Number(right.after===id&&Boolean(right.sourceSentenceId))-Number(left.after===id&&Boolean(left.sourceSentenceId))||
    Number(Boolean(right.bookId))-Number(Boolean(left.bookId))||difficulty(left)-difficulty(right)||Number(right.after===id)-Number(left.after===id));
  }
  let previous;try{previous=JSON.parse(storage.getItem('nasaq-route-v2'))}catch{}
  this.session={schema:2,ids:[],cursor:0,phase:'sentence',offset:0,voice:'male',voiceMode:'alternate',rate:1,mode:'listen',completed:[],autoNextPattern:true,includeDialogues:false,readingSeconds:null,
   showSentencePurposes:false,showRecallQuestions:false,expandVocabulary:false,...previous,
   ruleIntro:this.ruleIntroMode(previous?.ruleIntro,previous?.speakPurpose)};
  delete this.session.speakPurpose;
  const dialogueIds=new Set((data.dialogues||[]).map(dialogue=>dialogue.id));
  this.session.dialogueHistory=Array.isArray(this.session.dialogueHistory)?
   this.session.dialogueHistory.filter(id=>dialogueIds.has(id)):[];
  this.session.examplePurposeSentence??=this.session.purposeHeard;
  delete this.session.purposeHeard;
  delete this.session.examplePurposePattern;
  delete this.session.examplePurposes;
  if(this.requireConversation){this.session.includeDialogues=true;if(!this.session.dialoguesPerPattern)this.session.dialoguesPerPattern=1}
  this.session.ids=this.session.ids.filter(id=>data.sentences.some(s=>s.id===id));
  const resumeId=this.session.ids[this.session.cursor];
  const oldPilot=this.session.ids.length===36&&this.session.ids.every(id=>/^(want|need|have)-/.test(id));
  if(oldPilot&&data.sentences.length>36&&!this.session.filters?.routeId&&!this.session.expandedFromPilot){this.session.ids=data.pattern_order.flatMap(pid=>data.sentences.filter(s=>s.pattern_id===pid).map(s=>s.id));if(this.session.phase==='finished'){this.session.cursor=36;this.session.phase='sentence';this.session.offset=0;this.session.voice='male'}this.session.expandedFromPilot=true;this.save()}
  const priorFull=(data.previous_courses||[]).some(c=>c.sentence_ids.length===this.session.ids.length&&c.sentence_ids.every(id=>this.session.ids.includes(id)));
  if((this.session.fullCourse||priorFull)&&!this.session.filters?.sample&&!this.session.filters?.routeId&&!this.session.filters?.stage&&!this.session.filters?.cefr&&this.session.curriculumRevision!==data.revision){this.session.ids=data.pattern_order.flatMap(pid=>data.sentences.filter(s=>s.pattern_id===pid).map(s=>s.id));this.session.filters={...this.session.filters,patternIds:data.pattern_order};this.session.fullCourse=true;this.session.curriculumRevision=data.revision;this.save()}
  if(resumeId&&this.session.phase!=='finished'&&this.session.ids.includes(resumeId))this.session.cursor=this.session.ids.indexOf(resumeId);
  if(!this.session.ids.length)this.configure({patternIds:data.pattern_order});
  this.session.cursor=Math.min(Math.max(0,this.session.cursor),Math.max(0,this.session.ids.length-1));
  const updatedRecording=this.session.phase==='sentence'&&this.sentence?.regionalAudio||
   this.session.phase==='dialogue'&&this.activeDialogue?.regionalAudio;
  if(updatedRecording&&this.session.savedRecording!==this.recording?.sha256)this.session.offset=0;
  if((this.session.phase==='interlude'&&!this.session.includeDialogues)||
     (this.session.phase==='dialogue'&&(!this.session.includeDialogues||!this.activeDialogue?.audio))){
   if(this.requireConversation&&this.session.phase==='dialogue'){this.session.phase='conversation-pending';this.session.offset=0}
   else this.moveCursor();
  }
  audio.addEventListener('timeupdate',()=>{if(!this.hasAudio||audio.getAttribute('src')!==this.recording?.path)return;this.session.offset=Number.isFinite(audio.currentTime)?audio.currentTime:0;if(this.now()-this.lastSave>250){this.rememberDialogueCoverage();this.save();this.lastSave=this.now()}this.emit()});
  audio.addEventListener('ended',()=>{
   if(!this.running)return;
   if(this.session.phase==='sentence')this.finishSentence();
   else if(this.session.phase==='interlude')this.finishInterlude();
   else if(this.session.phase==='dialogue')this.finishDialogue(true);
  });
  audio.addEventListener('error',()=>{this.error='تعذر تحميل التسجيل. لم نتجاوز الجملة؛ يمكنك المحاولة مجددًا.';this.running=false;this.emit()});
  if(observePageHide)root.addEventListener?.('pagehide',()=>this.pause());
 }
 queue({patternIds=this.data.pattern_order,stage=0,cefr='',learningLevel='',sample=0,purposeId=''}={}){
  return [...new Set(patternIds)].filter(id=>this.data.pattern_order.includes(id)&&
   (!purposeId||purposeId.split(',').some(key=>this.matchesPurpose(key,id)))&&
   (!learningLevel||this.data.learningLevels?.[id]===learningLevel)).flatMap(pid=>{
   const rows=this.data.sentences.filter(s=>s.pattern_id===pid&&(!stage||s.difficulty.stage===+stage)&&
    (!cefr||s.difficulty.cefr===cefr)&&(!learningLevel||!this.data.sentenceLearningLevels?.[s.id]||this.data.sentenceLearningLevels[s.id]===learningLevel));
   if([-1,-2,-3].includes(sample)){
    const picks=[...rows];
    for(let i=0;i<picks.length-1;i++){
     const j=i+Math.floor(this.random()*(picks.length-i));
     [picks[i],picks[j]]=[picks[j],picks[i]];
    }
    const stages=new Set(),varied=[],remaining=[];
    for(const row of picks){
     const stage=row.difficulty?.stage;
     (stages.has(stage)?remaining:varied).push(row);
     stages.add(stage);
    }
    return [...varied,...remaining].slice(0,-sample).map(row=>row.id);
   }
   if(sample===3)return rows.slice(0,3).map(s=>s.id);
   if(sample!==6||rows.length<=sample)return rows.map(s=>s.id);
   return Array.from({length:sample},(_,i)=>rows[Math.round(i*(rows.length-1)/(sample-1))].id);
  });
 }
 ruleIntroMode(ruleIntro,speakPurpose){
  if(['rule-and-purpose','rule','none'].includes(ruleIntro))return ruleIntro;
  if(typeof speakPurpose==='boolean')return speakPurpose?'rule-and-purpose':'rule';
  return this.session?.ruleIntro||'rule-and-purpose';
 }
 configure({patternIds=this.data.pattern_order,stage=0,cefr='',learningLevel='',mode='listen',voiceMode='alternate',rate=1,autoNextPattern=true,routeId='',sample=0,
  includeDialogues=false,dialoguesPerPattern=includeDialogues?1:0,dialogueOrder='ordered',dialogueTier='all',readingSeconds=null,
  purposeId='',ruleIntro,speakPurpose,showSentencePurposes=this.session?.showSentencePurposes??false,
  showRecallQuestions=this.session?.showRecallQuestions??false,expandVocabulary=this.session?.expandVocabulary??false}={}){
  this.pause();const ids=this.queue({patternIds,stage,cefr,learningLevel,sample,purposeId});
  if(this.requireConversation&&!dialoguesPerPattern)dialoguesPerPattern=1;
  this.lastPractisedPattern=null;
  this.session={schema:2,ids,cursor:0,phase:'sentence',offset:0,voice:voiceMode==='female'?'female':'male',voiceMode,mode,rate:+rate,completed:[],autoNextPattern,includeDialogues:dialoguesPerPattern!==0,dialoguesPerPattern,readingSeconds,
   dialogueOrder,dialogueTier,dialogueHistory:this.session?.dialogueHistory||[],
   ruleIntro:this.ruleIntroMode(ruleIntro,speakPurpose),showSentencePurposes,showRecallQuestions,expandVocabulary,fullCourse:!sample&&!stage&&!cefr&&!learningLevel&&!routeId&&!purposeId&&new Set(patternIds).size===this.data.pattern_order.length,curriculumRevision:this.data.revision,
   filters:{patternIds,stage:+stage,cefr,learningLevel,routeId,sample,purposeId}};
  this.error='';this.save();this.emit();return ids.length;
 }
 get comparisonRemaining(){return this.comparisonEndsAt?Math.max(0,this.comparisonEndsAt-this.now()):Math.max(0,this.session.comparisonRemainingMs??this.session.comparisonDurationMs??25000)}
 get comparisonDuration(){return this.session.comparisonDurationMs||25000}
 extendComparison(ms=10000){this.session.comparisonRemainingMs=this.comparisonRemaining+ms;this.session.comparisonDurationMs=Math.max(this.comparisonDuration,this.session.comparisonRemainingMs);this.comparisonEndsAt=null;if(this.running)this.scheduleComparison();this.save();this.emit()}
 get activeInterlude(){return this.data.interlude_sequences?.find(s=>s.id===this.session.interludeId)}
 get interludeRows(){return this.activeInterlude?.items.map(item=>this.data.interludes.find(s=>s.id===item.sentence_id))||[]}
 get sentence(){if(this.session.phase==='interlude'){const s=this.interludeRows[this.session.interludeCursor||0];return s?{...s,pattern_id:this.activeInterlude.after_pattern_id,group_id:this.data.patterns.find(p=>p.id===this.activeInterlude.after_pattern_id)?.group_id}:undefined}return this.data.sentences.find(s=>s.id===this.session.ids[this.session.cursor])}
 get pattern(){return this.data.patterns.find(p=>p.id===this.sentence?.pattern_id)}
 get activeDialogue(){return this.data.dialogues?.find(d=>d.id===this.session.dialogueId)}
 get isPurposeCue(){return ['purpose-rule-intro','purpose-intro'].includes(this.session.phase)}
 get isCue(){return this.isPurposeCue||['pattern-intro','explanation-intro','dialogue-intro','vocabulary','recall'].includes(this.session.phase)}
 get needsExamplePurpose(){
  return Boolean(this.narratePurpose&&this.session.showSentencePurposes&&
   this.session.examplePurposeSentence!==this.sentence?.id);
 }
 get heardPatternConversation(){return this.session.heardConversationPattern===this.pattern?.id}
 get dialogueLimit(){return this.session.dialoguesPerPattern??(this.session.includeDialogues?1:0)}
 get dialogueOrder(){return this.session.dialogueOrder==='random'&&[1,2].includes(this.dialogueLimit)?'random':'ordered'}
 dialoguesForPattern(id){return this.dialoguesByPattern.get(id)||[]}
 dialoguesForPatterns(ids,{includeUnlinked=false}={}){
  const selected=new Map(ids.flatMap(id=>this.dialoguesForPattern(id)).map(row=>[row.id,row]));
  if(includeUnlinked)for(const row of this.data.dialogues||[])if(!selected.has(row.id))selected.set(row.id,row);
  return [...selected.values()];
 }
 dialogueQueueForPattern(id){
  const available=this.dialoguesForPattern(id).filter(dialogue=>dialogue.audio);
  const tier=this.session.dialogueTier;
  const limit=this.dialogueLimit;
  if(tier==='graded'&&limit!==-1)return [1,2,3].map(level=>available.find(row=>(row.tier||3)===level)).filter(Boolean);
  const poolByTier=NasaqRoutePlayer.dialoguesInGroup(available,tier);
  if(this.dialogueOrder==='ordered')return this.requireConversation||limit===-1?poolByTier:poolByTier.slice(0,limit);
  // Keep the saved queue stable for resume. At each new stage draw unheard recordings first.
  const pool=[...new Map(poolByTier.map(dialogue=>[dialogue.id,dialogue])).values()];
  const recent=new Map(this.session.dialogueHistory.map((dialogueId,index)=>[dialogueId,index]));
  const fresh=pool.filter(dialogue=>!recent.has(dialogue.id));
  const selected=[];
  while(fresh.length&&selected.length<limit){
   const index=Math.floor(this.random()*fresh.length);
   selected.push(fresh.splice(index,1)[0]);
  }
  if(selected.length===limit)return selected;
  const older=pool.filter(dialogue=>recent.has(dialogue.id)).sort((a,b)=>recent.get(a.id)-recent.get(b.id));
  return selected.concat(older.slice(0,limit-selected.length));
 }
 rememberDialoguePlayback(){
  const id=this.session.dialogueId,history=this.session.dialogueHistory;
  if(!id||history.at(-1)===id)return;
  this.session.dialogueHistory=[...history.filter(previous=>previous!==id),id];
  this.save();
 }
 get hasAudio(){return ['sentence','interlude','dialogue'].includes(this.session.phase)}
 get recording(){return this.session.phase==='dialogue'?this.activeDialogue?.audio:this.sentence?.recordings[this.session.voice]}
 get progress(){
  const {phase,cursor,ids,readingBeforeExamples,offset}=this.session;
  if(phase==='finished')return 100;
  const boundary=!readingBeforeExamples&&['recall','comparison','between','exercise','interlude','dialogue','explanation-intro','dialogue-intro','conversation-pending','vocabulary'].includes(phase);
  const fraction=boundary?1:phase==='sentence'&&this.recording?.duration_ms?Math.min(1,offset*1000/this.recording.duration_ms):0;
  return ids.length?100*(cursor+fraction)/ids.length:0;
 }
 get wordIndex(){const ms=this.session.offset*1000;return this.recording?.words?.findIndex(w=>w.start_ms<=ms&&ms<w.end_ms)??-1}
 save(){
  try{
   const savedRecording=this.hasAudio?this.recording?.sha256:undefined;
   this.storage?.setItem('nasaq-route-v2',JSON.stringify({...this.session,savedRecording}));
  }catch{this.error='تعذر حفظ موضعك على هذا المتصفح.'}
 }
 emit(){this.onchange(this)}
 async play(){
  if(!this.sentence){this.error='اختر مسارًا يحتوي جملًا أولًا.';this.emit();return}
  if(this.session.phase==='finished'){this.session.completed=[];this.session.completedDialogues=[];this.session.completedInterludes=[];delete this.session.introducedPattern;delete this.session.heardConversationPattern;this.jumpTo(this.session.ids[0])}
  this.error='';this.running=true;
  if(this.session.phase==='sentence'&&this.narrate&&this.session.ruleIntro!=='none'&&this.session.introducedPattern!==this.pattern?.id){
   this.session.resumeSentenceOffset=this.session.offset;
   const openingPurpose=this.narratePurpose&&this.session.ruleIntro==='rule-and-purpose'&&!this.session.offset;
   this.session.phase=openingPurpose?'purpose-rule-intro':'pattern-intro';this.session.offset=0;this.save();
  }
  if(this.session.phase==='purpose-intro'&&!this.needsExamplePurpose){
   this.session.phase='sentence';this.save();
  }
  if(this.session.phase==='sentence'&&!this.session.offset&&this.needsExamplePurpose){
   this.session.phase='purpose-intro';this.save();
  }
  if(this.isCue){
   const g=++this.generation,phase=this.session.phase;
   this.cue?.stop();
   this.cue=phase==='recall'?this.narrateRecall?.(this):
    this.isPurposeCue?this.narratePurpose?.(this.sentence,this.session.rate,phase):
    phase==='vocabulary'?this.narrateVocabulary?.(this):this.narrate?.(phase,this.pattern,this.session.rate);
   this.emit();
   await this.cue?.done;
   if(g!==this.generation||!this.running)return;
   this.cue=null;
   if(phase==='purpose-rule-intro')this.startCue('pattern-intro');
   else if(phase==='pattern-intro'){
    this.session.introducedPattern=this.pattern?.id;
    const seconds=this.session.readingSeconds??this.readingDefault();
    if(seconds>0){
     this.session.readingBeforeExamples=true;
     this.beginReading(seconds);
    }else this.playFirstExample();
   }else if(phase==='purpose-intro'){
    this.session.examplePurposeSentence=this.sentence.id;
    this.playFirstExample();
   }else if(phase==='recall')this.completeSentence();
   else if(phase==='vocabulary')this.continueAfterComparison();
   else if(phase==='explanation-intro')this.startReading();
   else this.startDialogue(this.session.dialogueIds[0]);
   return;
  }
  if(this.session.phase==='conversation-pending'){this.continueAfterComparison();return}
  if(this.session.phase==='comparison'){
   if(this.comparisonRemaining>0)this.scheduleComparison();
   else this.finishReading();
   this.emit();return;
  }
  if(this.session.phase==='between'){this.continueAfterComparison();return}
  if(this.session.phase==='exercise'){this.running=false;this.emit();return}
  const r=this.recording;
  const measured=this.session.phase==='dialogue'?r?.turns?.length:r?.words?.length&&['structurally_verified','auditory_sample_reviewed'].includes(r.status);
  if(!r?.sha256||!measured){this.running=false;this.error='هذا التسجيل لم يُنتج ويُتحقق منه بعد.';this.emit();return}
  const g=++this.generation;const offset=this.session.offset;
  const seek=()=>{if(g!==this.generation)return;try{this.audio.currentTime=Math.max(0,Math.min(offset,(r.duration_ms-10)/1000))}catch{}};
  if(this.audio.getAttribute('src')!==r.path){this.audio.setAttribute('src',r.path);this.audio.load();if(this.audio.readyState>=1)seek();else this.audio.addEventListener('loadedmetadata',seek,{once:true})}else seek();
  this.audio.playbackRate=this.session.rate;
  try{
   await this.audio.play();
   if(g!==this.generation||!this.running)return;
   if(this.session.phase==='dialogue')this.rememberDialoguePlayback();
   this.emit();
  }catch(e){if(g!==this.generation)return;this.running=false;this.error='اضغط تشغيل للسماح بالصوت في متصفحك. سيبقى موضع الاستكمال محفوظًا.';this.emit()}
 }
 pause(){if(this.session?.phase==='comparison'&&this.comparisonEndsAt){this.session.comparisonRemainingMs=this.comparisonRemaining;this.comparisonEndsAt=null}this.generation++;this.running=false;this.cue?.stop();this.cue=null;if(this.audio){if(this.hasAudio&&this.audio.getAttribute('src')===this.recording?.path&&Number.isFinite(this.audio.currentTime))this.session.offset=this.audio.currentTime;this.audio.pause();this.rememberDialogueCoverage()}if(this.timer)this.clearTimer(this.timer);this.timer=null;if(this.session){this.save();this.emit()}}
 finishSentence(){
  if(this.session.showRecallQuestions&&this.narrateRecall&&this.data.sentencePurposes?.[this.sentence.id]?.question){
   this.startCue('recall');return;
  }
  this.completeSentence();
 }
 completeSentence(){
  const sid=this.sentence.id;
  if(!this.session.completed.includes(sid))this.session.completed.push(sid);
  if(this.session.mode==='interactive'){
   this.audio.pause();this.session.phase='exercise';this.running=false;this.save();this.emit();return;
  }
  this.advance();
 }
 advance(){
  const next=this.data.sentences.find(s=>s.id===this.session.ids[this.session.cursor+1]);
  if(next?.pattern_id!==this.sentence?.pattern_id){
   this.lastPractisedPattern=this.sentence?.pattern_id;
   this.audio.pause();this.session.offset=0;
   if(this.narrateVocabulary&&this.session.expandVocabulary){this.startCue('vocabulary');return}
   if(this.narrate||this.session.ruleIntro==='none'){this.continueAfterComparison();return}
   this.startReading();return;
  }
  this.moveCursor();
 }
 startCue(phase){this.generation++;this.audio.pause();this.session.phase=phase;this.session.offset=0;this.save();this.emit();if(this.running)this.play()}
 startReading(){
  const seconds=this.session.readingSeconds??this.readingDefault();
  if(seconds===0){
   if(!this.requireConversation&&!this.session.autoNextPattern&&this.session.cursor+1<this.session.ids.length){
    this.session.phase='between';this.running=false;this.save();this.emit();return;
   }
   this.continueAfterComparison();return;
  }
  this.beginReading(seconds);
 }
 beginReading(seconds){
  this.session.phase='comparison';this.session.comparisonDurationMs=seconds*1000;
  this.session.comparisonRemainingMs=this.session.comparisonDurationMs;this.comparisonEndsAt=null;
  this.save();if(this.running)this.scheduleComparison();this.emit();
 }
 scheduleComparison(){if(this.timer)this.clearTimer(this.timer);const remaining=this.comparisonRemaining;this.comparisonEndsAt=this.now()+remaining;this.timer=this.setTimer(()=>{this.timer=null;this.comparisonEndsAt=null;this.session.comparisonRemainingMs=0;if(this.running&&(this.session.readingBeforeExamples||this.session.autoNextPattern))this.finishReading();else{this.running=false;this.save();this.emit()}},remaining)}
 finishReading(){
  if(this.session.readingBeforeExamples){this.playFirstExample();return}
  this.continueAfterComparison();
 }
 playFirstExample(){
  if(this.timer)this.clearTimer(this.timer);
  this.timer=null;this.comparisonEndsAt=null;this.session.comparisonRemainingMs=null;
  delete this.session.readingBeforeExamples;
  this.session.phase='sentence';this.session.offset=this.session.resumeSentenceOffset||0;
  delete this.session.resumeSentenceOffset;this.save();this.emit();if(this.running)this.play();
 }
 continueAfterComparison(){
  if(this.timer)this.clearTimer(this.timer);
  this.timer=null;this.comparisonEndsAt=null;this.session.comparisonRemainingMs=null;
  const pid=this.data.sentences.find(s=>s.id===this.session.ids[this.session.cursor])?.pattern_id;
  if(this.session.includeDialogues){
   const selected=this.dialogueQueueForPattern(pid);
   if(selected.length){
    this.session.dialogueIds=selected.map(dialogue=>dialogue.id);
    this.session.dialogueCursor=0;
    this.session.dialogueRemaining=this.session.dialogueTier==='graded'||this.dialogueLimit===-1?selected.length:Math.min(this.dialogueLimit,selected.length);
    this.session.dialoguePositions={};
    if(this.narrate)this.startCue('dialogue-intro');
    else this.startDialogue(selected[0].id);
    return;
   }
   if(this.requireConversation){
    this.session.phase='conversation-pending';this.running=false;
    this.error='لم يتوفر تسجيل محادثة لهذا النمط. أعد فتح المسار بعد الاتصال.';this.save();this.emit();return;
   }
   const sequence=!this.data.dialogues&&this.data.interlude_sequences?.find(s=>s.after_pattern_id===pid&&!(this.session.completedInterludes||[]).includes(s.id));
   if(sequence){this.session.interludeId=sequence.id;this.session.interludeCursor=0;this.session.phase='interlude';this.session.offset=0;this.session.voice=sequence.items[0].voice;this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();if(this.running)this.play();return}
  }
  if(this.requireConversation&&!this.session.autoNextPattern)this.running=false;
  this.moveCursor();
 }
 startDialogue(id,resume=false){
  this.generation++;
  this.audio.pause();
  this.session.dialogueId=id;this.session.phase='dialogue';
  const saved=resume?this.session.dialoguePositions?.[id]:null;
  const compatible=saved&&saved.sha256===this.activeDialogue?.audio?.sha256;
  this.session.offset=compatible?saved.offset:0;
  this.session.dialogueCoverage=compatible?saved.coverage:undefined;
  this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();
  if(this.running)this.play();
 }
 chooseDialogue(id){
  if(this.session.phase!=='dialogue'||id===this.session.dialogueId)return false;
  const index=this.session.dialogueIds?.indexOf(id)??-1;
  if(index<0||!this.data.dialogues?.some(d=>d.id===id&&d.audio))return false;
  const running=this.running;
  this.pause();
  const positions=this.session.dialoguePositions??={};
  positions[this.session.dialogueId]={sha256:this.recording?.sha256,offset:this.session.offset,coverage:this.session.dialogueCoverage};
  this.session.dialogueCursor=index;
  this.running=running;this.error='';
  this.startDialogue(id,true);
  return true;
 }
 get savedDialogueCoverage(){
  const stored=this.session.dialogueCoverage;
  return stored?.sha256===this.activeDialogue?.audio?.sha256?stored?.ranges:undefined;
 }
 rememberDialogueCoverage(){
  if(!this.requireConversation||this.session?.phase!=='dialogue'||!this.recording||this.audio.getAttribute('src')!==this.recording.path)return;
  const ranges=NasaqRoutePlayer.conversationCoverage(this.audio,this.savedDialogueCoverage);
  this.session.dialogueCoverage={sha256:this.recording.sha256,ranges};
 }
 finishDialogue(ended=false){
  const heard=ended&&NasaqRoutePlayer.heardConversation(this.audio,this.activeDialogue?.audio,this.savedDialogueCoverage);
  if(this.requireConversation&&!this.heardPatternConversation&&!heard){
   if(ended){this.running=false;this.session.offset=0;this.audio.currentTime=0;this.rememberDialogueCoverage();this.save()}
   this.error='استمع إلى محادثة واحدة كاملة قبل الانتقال إلى النمط التالي.';this.emit();return false;
  }
  this.error='';
  if(heard||!this.requireConversation){
   this.session.completedDialogues=[...new Set([...(this.session.completedDialogues||[]),this.session.dialogueId])];
   this.session.heardConversationPattern=this.pattern?.id;
  }
  const next=(this.session.dialogueCursor??0)+1;
  const ids=this.session.dialogueIds||[];
  if(this.requireConversation)this.session.dialogueRemaining=Math.max(0,(this.session.dialogueRemaining??1)-1);
  const index=this.requireConversation?(next%ids.length):next;
  if(ids[index]&&(!this.requireConversation||this.session.dialogueRemaining>0)){
   this.session.dialogueCursor=index;
   this.startDialogue(ids[index]);
   return;
  }
  this.session.dialogueIds=[];this.session.dialogueCursor=0;
  delete this.session.dialogueCoverage;
  if(this.requireConversation&&!this.session.autoNextPattern)this.running=false;
  this.moveCursor();
  return true;
 }
 finishInterlude(){const sequence=this.activeInterlude;if(!sequence)return;this.generation++;this.audio.pause();this.session.offset=0;if((this.session.interludeCursor||0)+1<sequence.items.length){this.session.interludeCursor++;this.session.voice=sequence.items[this.session.interludeCursor].voice;this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();if(this.running)this.play();return}this.session.completedInterludes=[...new Set([...(this.session.completedInterludes||[]),sequence.id])];if(this.session.autoNextPattern===false){this.session.phase='comparison';this.running=false;this.save();this.emit();return}this.moveCursor()}
 jumpInterlude(index){const sequence=this.activeInterlude;if(!sequence?.items[index])return false;this.pause();this.session.phase='interlude';this.session.interludeCursor=index;this.session.offset=0;this.session.voice=sequence.items[index].voice;this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();this.play();return true}
 continueAfterExercise(){this.session.phase='sentence';this.running=true;this.advance()}
 moveCursor(){const keepPlaying=this.running;this.generation++;this.audio.pause();if(this.session.cursor+1>=this.session.ids.length){this.session.phase='finished';this.running=false;this.session.offset=0;this.save();this.emit();return}this.session.cursor++;this.session.phase='sentence';this.session.offset=0;this.session.voice=this.session.voiceMode==='alternate'?(this.session.cursor%2?'female':'male'):this.session.voiceMode;this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();if(keepPlaying)this.play()}
 jumpTo(id){const idx=this.session.ids.indexOf(id);if(idx<0)return false;this.pause();if(this.session.readingBeforeExamples)delete this.session.introducedPattern;delete this.session.readingBeforeExamples;delete this.session.resumeSentenceOffset;delete this.session.examplePurposeSentence;this.session.cursor=idx;this.session.phase='sentence';this.session.offset=0;this.session.voice=this.session.voiceMode==='alternate'?(idx%2?'female':'male'):this.session.voiceMode;this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();return true}
 otherVoice(){if(this.session.phase!=='sentence')return;const was=this.running;this.pause();this.session.voice=this.session.voice==='male'?'female':'male';this.session.offset=0;this.session.phase='sentence';this.audio.removeAttribute('src');this.audio.load();this.save();this.emit();if(was)this.play()}
 setRate(rate){this.session.rate=+rate;this.audio.playbackRate=+rate;this.save();this.emit()}
 seek(seconds){if(!this.hasAudio)return;const max=(this.recording?.duration_ms||0)/1000;this.session.offset=Math.max(0,Math.min(+seconds,max));if(this.audio.getAttribute('src')===this.recording?.path)this.audio.currentTime=this.session.offset;this.save();this.emit()}
}
if(typeof module!=='undefined')module.exports=NasaqRoutePlayer;else root.NasaqRoutePlayer=NasaqRoutePlayer;
})(typeof window!=='undefined'?window:globalThis);
