(function(root){
'use strict';
const advancedReference=typeof module!=='undefined'&&module.exports?require('./advanced-reference-core.js'):root.EPAdvancedReference;
const sections={
 creative:['الممارسات الإبداعية','اختر جملة الصورة، أو استمع إلى الغرض وقل العبارة بصوتك.','scene-studio'],
 home:['English Patterns','تعلّم الإنجليزية من خلال الأنماط والصور والاستماع والتدريب.','library'],
 library:['دروس الأنماط','تعلّم تركيب الجملة من أمثلة وشرح وتدريبات متدرجة.','library'],
 coach:['الاستماع والتدريب','استمع إلى القاعدة والأمثلة وطبّقها في المحادثة.','coach'],
 purposes:['أغراض التعبير','استكشف الغرض من الجملة وتدرّب على فهمه واستخدامه.','references'],
 songs:['تعلّم الأنماط بالأغاني','غنِّ مع الكلمات المتزامنة وتابع الأنماط المميزة في النص.','songs'],
 'scene-studio':['مكتبة الصور الذكية','تعلّم مفردات الصور ومارس الإنجليزية في سياقات بصرية.','scene-studio'],
 dialogues:['المحادثات','استمع إلى حوارات وتدرّب على التعبير في مواقف الحياة.','dialogues'],
 comparisons:['المقارنات','قارن التراكيب القريبة لتعرف متى يناسبك كل منها.','comparisons'],
 references:['الألف جملة (نمط)','استكشف الجمل والتراكيب والأغراض وتدرّب بمسار الاستماع الذي تختاره.','references'],
 vocabulary:['أطلس المفردات','اعثر على الكلمة في سياق الجملة والصورة والمحادثة.','vocabulary'],
 advanced:[advancedReference.pathTitle[0],'ادرس القواعد من A1 إلى C2، ثم راجع قوائم اللغة وشواهدها في دروس الأنماط.','vocabulary'],
 progress:['التقدّم والمراجعة','راجع ما تعلّمته وخطط لممارستك التالية.','library'],
 path:['خطة التعلّم','اختر مستوى وابدأ بأنماط تناسب خطوتك التالية.','library'],
 curriculum:['فهرس الأنماط','ابحث في الأنماط المصنفة حسب المستوى.','library'],
 routes:['مسارات التعلّم','اختر مجموعة أنماط للغرض أو الموقف الذي تريد تعلّمه.','coach'],
 catalog:['معرض المشاهد','شاهد الأمثلة في صورها واستمع إلى التسجيلات.','scene-studio'],
 stories:['قصة قصيرة','تعلّم من الإنجليزية المستخدمة في قصة قصيرة.','dialogues'],
 review:['مراجعة الأنماط','استرجع الأنماط وتدرّب عليها من جديد.','library'],
 settings:['الإعدادات والتنزيل','خصص تجربة التعلّم وجهّزها للاستخدام دون إنترنت.','library'],
 archive:['ملفاتي','الوصول إلى خيارات النسخ الاحتياطي والملفات.','library'],
 quality:['حالة المحتوى','اطّلع على تغطية الدروس والوسائط.','library'],
 about:['عن English Patterns','افهم البناء واستخدمه للتعبير عن فكرتك.','library'],
 production:['تغطية المحتوى','اطّلع على وسائط وأمثلة المنهج.','library']
};
const advancedTabs={
 phrases:['تراكيب العبارات','قارن استخدام الأفعال وحروف الجر وتراكيب المكان والزمان.','comparisons'],
 comparisons:['مقارنات العبارات','اختر بين عبارات تبدو متشابهة وتُستخدم في سياقات مختلفة.','comparisons'],
 grammar:['مكتبة القواعد','ادرس قواعد الإنجليزية من A1 إلى C2، وحلّ اختبارات المستويات والاختبار الشامل.','library'],
 idioms:['التعابير الاصطلاحية','اعرف معنى التعابير في سياقها وقارن الاستعمال الأمريكي والبريطاني.','vocabulary'],
 review:['مراجعة أخطائي','راجع القواعد والأسئلة التي تحتاج إلى محاولة أخرى.','library']
};
const advancedReferenceTabs=Object.fromEntries(Object.entries(advancedReference.categories).map(([id,meta])=>
 [id,[meta.title[0],meta.description[0],'vocabulary']]));
advancedReferenceTabs['all-lists']=[advancedReference.allTitle[0],'ابحث في القوائم بحسب المستوى والشاهد من الأنماط.','vocabulary'];
const advancedSections={...advancedTabs,...advancedReferenceTabs,hub:sections.advanced};
const list=(value,options,fallback)=>options.includes(value)?value:fallback;
const key=value=>typeof value==='string'&&/^[a-z0-9-]{1,80}$/.test(value)?value:'';
const level=(value,allowApproximate=false)=>list(value,allowApproximate?['','A1–A2','A2–B1','B1–B2']:['','A1','A2','B1','B2','C1','C2'],'');
const flag=(value,fallback)=>typeof value==='boolean'?value:fallback;
const speed=value=>list(value,[.65,.75,.85,1,1.15],1);
const imageMode=value=>list(value,['normal','focus','compact','hidden'],'compact');
const purposeSteps=['pattern-purpose','pattern-form','example-purpose','recall'];
const serviceActions={
 library:['lessons','lesson-pictures','lesson-words'],coach:['route','pictures','words','simulation'],
 purposes:['practice','purpose-detail'],songs:['playlist','song','lyrics','pictures','words'],
 'scene-studio':['photos','photo','journeys','journey','pictures','words','pattern-set'],
 dialogues:['playlist','dialogue','practice','recall'],comparisons:['listen','read'],
 references:['results','pictures','words','sentence'],vocabulary:['atlas','term'],
 advanced:['phrases','comparisons','grammar','idioms','review','exam',...Object.keys(advancedReferenceTabs)],
 progress:['summary'],path:['levels'],curriculum:['filters'],routes:['route-list'],catalog:['scenes'],
 stories:['story'],review:['cards'],settings:['preferences','offline'],archive:['backups'],quality:['status'],production:['coverage']
};
const viewFilters={
 library:{lessons:['query','level','purpose']},
 purposes:{'purpose-tree-search':['query']},
 songs:{'song-library':['query','collection','level']},
 'scene-studio':{'photo-library':['query','topic','level','collection','pattern','purpose'],
  'curriculum-photos':['query','book','unit','type'],
  'studio-journeys':['query','level'],'studio-picture-practice':['scope','difficulty','order'],'photo-vocabulary':['type']},
 dialogues:{conversations:['query','level','purpose','category','visual','status','pattern','tier']},
 comparisons:{comparisons:['query','level','type','size','purpose']},
 vocabulary:{vocabulary:['query','type','collection','pattern','level','regional']},
 advanced:Object.fromEntries(Object.keys({...advancedTabs,...advancedReferenceTabs}).map(id=>
  ['advanced-'+id,['query','group','level',Object.hasOwn(advancedReferenceTabs,id)?'relation':'region']])),
 curriculum:{curriculum:['query','status','group','level']},
 catalog:{'scene-catalog':['query','pattern','level','purpose']}
};
function serviceView(target,s={}){
 const filters=Object.fromEntries(Object.entries(viewFilters[target]||{}).flatMap(([scope,fields])=>{
  const values=s.filters?.[scope];
  return values&&typeof values==='object'?[[scope,Object.fromEntries(fields.map(field=>[field,
   typeof values[field]==='string'?values[field].trim().slice(0,field==='query'?140:80):'']))]]:[];
 }));
 const view={filters};
 if(target==='songs'){
  view.mode=list(s.mode,['song','sentences','purposes'],'song');
  view.songEstimates=flag(s.songEstimates,true);view.transcript=flag(s.transcript,false);
 }
 if(target==='scene-studio'){
  view.mode=list(s.mode,['photos','journeys','curriculum'],'photos');
  if(s.guide&&typeof s.guide==='object')view.guide={
   round:Number.isInteger(s.guide.round)?Math.max(0,Math.min(99,s.guide.round)):0,
   mode:list(s.guide.mode,['listen','exchange'],'listen'),
   focus:Number.isInteger(s.guide.focus)&&s.guide.focus>=0&&s.guide.focus<100?s.guide.focus:null,
   words:Array.isArray(s.guide.words)?s.guide.words.filter(index=>Number.isInteger(index)&&index>=0&&index<100).slice(0,3):undefined,
   ...(s.guide.goal?{goal:list(s.guide.goal,['round','pattern','words','questions','roles','imagine','story','review','free'],'round')}:{})
  };
 }
 if(target==='purposes')view.purpose=key(s.purpose);
 if(target==='advanced')view.section=list(s.section,Object.keys(advancedSections),'hub');
 if(target==='dialogues'){
  view.priority=list(s.priority,['image','text'],'image');
  if(Number.isInteger(s.turn)&&s.turn>=0&&s.turn<100)view.turn=s.turn;
 }
 if(target==='vocabulary')view.voice=list(s.voice,['male','female'],'male');
 if(target==='comparisons')view.options={voice:list(s.options?.voice,['male','female','alternate'],'alternate'),
  delay:list(s.options?.delay,['8','15','25','45'],'15'),transition:list(s.options?.transition,['3','6','10','15'],'6')};
 if(target==='comparisons')view.imageMode=imageMode(s.imageMode);
 view.pictureAuto=flag(s.pictureAuto,true);
 if(target==='settings')view.preferences={
  language:list(s.preferences?.language,['ar','en'],'ar'),arabic:flag(s.preferences?.arabic,true),
  englishUsage:list(s.preferences?.englishUsage,['us','uk'],'us'),imageMode:imageMode(s.preferences?.imageMode),
  songEstimates:flag(s.preferences?.songEstimates,true),instantVocabulary:flag(s.preferences?.instantVocabulary,true),
  readingSeconds:list(s.preferences?.readingSeconds,[0,5,10,15,25,30,40,45,60],0)
 };
 return view;
}
const serviceItem=value=>key(value)||(/^EP-REF-SONG-\d{3}$/.test(value||'')?value:'');
const photoSetGoals=['reuse','compare','story','dialogue'];
const dialogueGoals=['understand','rephrase','roles','questions','change','scenes','create','explore'];
function coachPlan(source){
 const dialoguesPerPattern=list(source.dialoguesPerPattern,[-1,1,2,3],1);
 return {version:1,
  patternIds:[...new Set((Array.isArray(source.patternIds)?source.patternIds:[]).slice(0,180)
   .filter(id=>Number.isInteger(id)&&id>0&&id<100000))],
  routeId:key(source.routeId),stage:list(source.stage,[0,1,2,3,4,5,6],0),learningLevel:level(source.learningLevel),purposeId:[...new Set(String(source.purposeId||'').split(',').slice(0,100).map(key).filter(Boolean))].join(','),
  sample:list(source.sample,[0,3,6,-1,-2,-3],0),mode:list(source.mode,['listen','interactive'],'listen'),
  voiceMode:list(source.voiceMode,['male','female','alternate'],'alternate'),
  autoNextPattern:flag(source.autoNextPattern,true),
  ruleIntro:list(source.ruleIntro,['rule-and-purpose','rule','none'],flag(source.speakPurpose,true)?'rule-and-purpose':'rule'),
  showSentencePurposes:flag(source.showSentencePurposes,false),
  showRecallQuestions:flag(source.showRecallQuestions,false),
  expandVocabulary:flag(source.expandVocabulary,false),showEnglish:flag(source.showEnglish,true),
  dialoguesPerPattern,dialogueOrder:source.dialogueOrder==='random'&&[1,2].includes(dialoguesPerPattern)?'random':'ordered',
  dialogueTier:list(source.dialogueTier,['all','graded','core','advanced','1','2','3'],'all'),
  readingSeconds:list(source.readingSeconds,[null,0,5,10,15,25,30,40,45,60],null),rate:speed(source.rate),imageMode:imageMode(source.imageMode)
 };
}
function referencePlan(source){
 const strategy=value=>list(value,['direct','basic','study','purpose'],'direct');
 return {version:1,
  query:typeof source.query==='string'?source.query.trim().slice(0,180):'',
  section:list(source.section,['sentences','patterns'],'sentences'),grammar:key(source.grammar),domain:key(source.domain),
  purpose:key(source.purpose),level:level(source.level,true),patternScope:list(source.patternScope,['','foundation'],''),
  patternLevel:level(source.patternLevel),sort:list(source.sort,['source','az','level','grammar'],'source'),
  view:list(source.view,['cards','rows','compact'],'cards'),size:list(source.size,[12,24,48,100],24),
  sentenceStrategy:strategy(source.sentenceStrategy),patternStrategy:strategy(source.patternStrategy),
  directExamples:flag(source.directExamples,false),
  voice:list(source.voice,['male','female'],'male'),guideVoice:list(source.guideVoice,['pattern','stage','male','female'],'pattern'),
  rate:speed(source.rate),auto:flag(source.auto,true),imageMode:imageMode(source.imageMode),
  purposeSteps:Object.fromEntries(purposeSteps.map(step=>[step,flag(source.purposeSteps?.[step],step==='example-purpose')]))
 };
}
function normalize(kind,descriptor={}){
 const target=descriptor.target;
 if(kind==='page'&&Object.hasOwn(sections,target)){
  const section=target==='advanced'&&Object.hasOwn(advancedSections,descriptor.section)?descriptor.section:'';
  return {kind,target,section};
 }
 if(kind==='service'&&Object.hasOwn(sections,target)){
  const action=list(descriptor.action,['view',...(serviceActions[target]||[])],'');
  if(!action)return null;
  const item=serviceItem(descriptor.item);
  if(['song','photo','journey','dialogue','recall','term','sentence','lesson-pictures','lesson-words','purpose-detail'].includes(action)&&!item)return null;
  const source=descriptor.view||{},view=serviceView(target,source);
  if(action==='pattern-set'){
   if(!/^[1-9]\d{0,4}$/.test(item))return null;
   const photos=Array.isArray(source.photoSet)?source.photoSet.slice(0,6):[];
   view.photoSet=[...new Set(photos.map(key).filter(Boolean))];
   if(view.photoSet.length<2)return null;
   view.setGoal=list(source.setGoal,photoSetGoals,photoSetGoals[0]);
   if(source.setAudience)view.setAudience=list(source.setAudience,['ai','group'],'ai');
   if(typeof source.present==='boolean')view.present=source.present;
  }
  if(action==='practice'){
   if(!item)return null;
   view.dialogueGoal=list(source.dialogueGoal,dialogueGoals,dialogueGoals[0]);
   if(source.dialogueAudience)view.dialogueAudience=list(source.dialogueAudience,['ai','group'],'ai');
   if(source.dialogueScope)view.dialogueScope=list(source.dialogueScope,['conversation','turn'],'conversation');
   if(Number.isInteger(source.pattern)&&source.pattern>0&&source.pattern<100000)view.pattern=source.pattern;
  }
  return {kind,target,action,item,view};
 }
 if(kind==='pattern'&&/^\d{1,5}$/.test(String(target))&&+target>0){
  const stage=String(descriptor.stage)==='8'?1:/^[1-7]$/.test(String(descriptor.stage))?Number(descriptor.stage):0;
  return stage?{kind,target:Number(target),stage}:{kind,target:Number(target)};
 }
 if(kind==='advanced-item'&&Object.hasOwn(advancedTabs,descriptor.section)&&descriptor.section!=='review'&&key(target))
  return {kind,target,section:descriptor.section};
 if((kind==='coach-plan'||kind==='reference-plan')&&descriptor.plan?.version===1){
  const plan=kind==='coach-plan'?coachPlan(descriptor.plan):referencePlan(descriptor.plan);
  if(kind==='coach-plan'&&!plan.patternIds.length)return null;
  const action=list(descriptor.action,kind==='coach-plan'?['route','pictures','words','simulation']:['results','pictures','words'],'');
  const result={kind,target:kind==='coach-plan'?'coach':'references',plan};
  if(action){
   result.action=action;result.pictureAuto=flag(descriptor.pictureAuto,true);
   const item=serviceItem(descriptor.item);
   if(item)result.item=item;
  }
  return result;
 }
 return null;
}
function read(params){
 const kind=params.get('share'),encoded=params.get('plan'),state=params.get('view');
 if(encoded?.length>4800||state?.length>3200)return null;
 let plan,view;try{if(encoded)plan=JSON.parse(encoded);if(state)view=JSON.parse(state)}catch{return null}
 return normalize(kind,{target:params.get('target'),section:params.get('section'),plan,view,
  item:params.get('item'),action:params.get('action'),stage:params.get('stage'),pictureAuto:params.get('auto')!=='off'});
}
function destination(descriptor){
 if(descriptor.kind==='pattern')return 'library';
 if(descriptor.kind==='advanced-item')return 'advanced';
 return descriptor.target;
}
function link(base,descriptor){
 const url=new URL(base);
 url.search='';url.hash=destination(descriptor);
 url.searchParams.set('share',descriptor.kind);
 if(descriptor.plan)url.searchParams.set('plan',JSON.stringify(descriptor.plan));
 else url.searchParams.set('target',descriptor.target);
 if(descriptor.section)url.searchParams.set('section',descriptor.section);
 if(descriptor.action)url.searchParams.set('action',descriptor.action);
 if(descriptor.item)url.searchParams.set('item',descriptor.item);
 if(descriptor.view)url.searchParams.set('view',JSON.stringify(descriptor.view));
 if(descriptor.stage)url.searchParams.set('stage',descriptor.stage);
 if(descriptor.pictureAuto===false)url.searchParams.set('auto','off');
 return url;
}
const api={sections,advancedTabs:advancedSections,serviceActions,viewFilters,normalize,read,link,destination};
if(typeof module==='object')module.exports=api;else root.EPShare=api;
})(globalThis);
