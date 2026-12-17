/* p = picture conversation, w = workplace, t = technology. Pattern 0 denotes a reviewed phrase outside the catalog. */
const goalLibrary=(()=>{
 const arabic=typeof module==='object'?require('./goal-arabic.js'):goalArabic;
 const tasks=typeof module==='object'?require('./goal-tasks.js'):speakingTasks;
 const learnLines=typeof module==='object'?require('./learn-anything.js'):learnAnythingLines;
 // Curated from recorded examples, in six groups of ten. IDs stay stable when catalog order changes.
 const essentials=new Set(["ask-name-01","pattern-9063-02","pattern-9064-02","can-01","pattern-9037-03","ref-0585","ref-0686","goal-own","dialog-talk-ready","want-01","can-09","can-07","pattern-9127-03","pattern-9139-01","pattern-9137-03","pattern-9136-02","ref-0310","ref-0661","ref-0691","ref-0873","know-01","know-03","pattern-9069-06","need-09","like-noun-04","pattern-9054-03","pattern-9056-03","ref-0486","can-10","pattern-9125-01","pattern-9129-05","like-02","can-03","like-noun-07","ref-0731","like-04","can-05","know-07","like-noun-02","pattern-9051-02","pattern-9017-01","pattern-9021-02","pattern-9022-02","pattern-9028-01","feel-01","got-01","dislike-01","pattern-9071-01","pattern-9081-01","ref-0631","goal-reply","need-03","pattern-9139-02","there-is-12","pattern-9103-05","pattern-9091-01","pattern-9124-02","pattern-9052-01","pattern-9090-01","learn-ai-09"]);
 const topics={s:'٦٠ عبارة أساسية للحياة اليومية',d:'الروتين والعلاقات الشخصية',v:'السفر والمواصلات والاتجاهات',b:'الشراء والمطاعم والدفع',w:'المقابلات والاجتماعات والبريد',e:'التحدث مع معلّم الإنجليزية',t:'التقنية والبرمجة وفحص الأدلة',a:'جلسات تطبيقية مع المساعد على الشاشة',p:'وصف الصور وبناء حوار حولها',l:'تعلّم مفهوم جديد خطوة بخطوة مع المساعد'};
 const steps=Object.fromEntries(Object.entries(tasks).map(([id,[title]])=>[id,title]));
 const related={
  screen:'access fallback map058',
  scene:'simple first shop clue proof read compare repair count hidden hint follow guess role customer change story',
  pattern:'own practice map016 map017 ref-0585 ref-0686 pattern-9138-10',
  talk:'short pause repeat map006 map038 pattern-9037-03 pattern-9126-04 pattern-9127-04',
  code:'source baseline steps code assume counter measure',
  check:'test budget safe verify map010 map070 map095'
 };
 const taskById=new Map(Object.entries(related).flatMap(([step,ids])=>ids.split(' ').map(id=>[/^(ref-|pattern-)/.test(id)?id:'goal-'+id,step])));
 const questions=typeof module==='object'?require('./goal-questions.js'):transferQuestions;
 const types={q:'سؤال',r:'طلب',s:'تقرير أو وصف',a:'رد أو تصحيح',i:'اقتراح'};
 const sources={pattern:'ضمن 180',reference:'ضمن الألف',both:'ضمن الاثنين',free:'خارج الأنماط',outside:'خارج الاثنين'};
 // Stable course and reference IDs. Only reference entries need an explicit pattern assessment.
 const existing=`pte r ref-0585 9037
te r ref-0686 9037
t q ref-0533 0
t s ref-0891 117
pw q ref-0021 9059
wt q can-01
w q can-09
p q can-07
w s need-03
w s like-11
t s like-10
w s name-06
wt s possess-10
p s these-07
pe r 9037-03
p r 9037-11
wt r 9037-12
w r 9037-09
pt q 9057-08
w q 9059-04
w q 9059-08
t q 9059-09
pe q 9059-10
p q 9066-03
w q 9066-07
t q 9066-09
t q 9066-10
wt q 9066-12
w s 9045-09
w a 9082-07
w s 9096-08
pwe r 9126-04
w r 9126-06
t r 9126-09
wb r 9126-11
w r 9126-12
w r 9127-03
pe r 9127-04
w r 9127-07
wt r 9127-12
w q 9138-01
wt q 9138-03
w q 9138-05
pt q 9138-07
pe q 9138-10
w q 9138-11
w q 9138-12
wt a 9139-01
w r 9139-02
wt r 9139-09
w s need-12
w q know-05
w s there-is-12
w s am-12
w s enjoy-10
w s 9029-05
w q 9069-12
wt a 9106-07
wv a 9131-10
t q 9058-08
w a 9082-10
w s 9120-11
w i 9132-12
w s 9083-11
w s 9096-12
w a 9121-10
w a 9133-03
w i 9169-08
wt q 9060-12
w a 9072-09
w s 9101-04
w a 9114-11
w q 9163-11
w q 9054-10
w s 9103-05
t s 9027-05
wt q 9129-02
w q 9055-12
w q 9056-12
w a 9148-11
w a 9137-03
e s want-01
e s want-07
e s 9031-01
e s 9031-04
e i 9047-10
e s 9084-01
e s 9146-12
pe r 9049-06
e q 9061-04
e s 9110-06
e s 9159-05
e q 9062-01
e s 9035-12
we q 9063-02
pe a 9075-05
e s 9036-08
ve q 9064-02
we q 9076-07
e q 9053-10
e s 9140-02
e s 9104-09
e s ref-0375 0
e q ref-0662 0
e s ref-0968 117
v q know-01
v q know-03
v q 9069-06
v s need-09
v s have-08
v s this-06
v i lets-09
v a managed-11
v q worth-09
v q know-08
v s there-is-02
v r like-noun-04
v s possess-11
v q 9057-05
v a 9143-01
v s 9045-05
v i 9132-04
v s 9096-05
v s 9096-09
v s 9097-08
v s 9097-12
v q 9037-08
v q 9053-08
v r 9139-07
v q 9163-02
v q 9163-07
v q 9054-03
v q 9054-08
v q 9066-06
v q 9067-05
v q 9056-03
v q 9056-11
v q 9068-06
v q 9068-10
v i ref-0409 6
v r ref-0486 9037
v r ref-0576 9037
v s ref-0052 10
b q 9129-05
b q ref-0558 0
b r like-02
b q ref-0525 0
b q ref-0636 0
b q can-03
b r like-noun-07
b q 9128-09
b s 9041-06
b s 9080-12
b s 9156-10
b q 9070-12
b a 9120-01
b s 9082-12
b a ref-0731 104
bw q 9129-09
b q ref-0562 9069
bd s 9074-01
bt s 9093-03
d s 9017-01
d s 9018-02
de s 9019-02
d s 9020-02
d s 9021-02
dw s 9022-02
de s 9023-10
d s 9024-01
d s 9025-02
dw s 9026-02
d s 9028-01
de s 9030-02
de s 9032-01
d s 9033-02
d s 9034-01
d s feel-01
d s used-02
pd s that-01
dw s got-01
d s dislike-01
d s 9044-01
de s 9046-02
d q 9073-02
d s 9071-01
d s 9077-02
pd s 9078-01
d s 9079-02
d s 9081-01
pd s 9088-02
d q 9091-01
de s 9092-01
d q 9094-01
d s 9100-01
d s 9102-01
d s 9105-01
d s 9107-01
d s 9116-01
d s 9142-01
d s 9151-03
d s 9154-01
db s 9155-01
d s 9173-01
d s ref-0058 0
d q ref-0631 0
w s 9099-01
w q 9073-10
w s 9113-02
w a 9122-02
w a 9124-02
we a 9134-01
w a 9135-01
w a 9136-02
w s 9147-02
w s 9153-07
w s 9160-01
w s 9161-02
w s 9171-01
w s 9173-04
wt s 9174-12
w q ref-0622 9063
w a ref-0310 0
w s ref-0319 0
w q ask-name-01
w s 9071-05
w s 9119-02
w i 9052-01
w s 9090-01
w a 9112-11
t s 9040-02
t s 9112-07
t s 9162-01
t q ref-0691 0
t r ref-0873 0
t s 9123-06
t s 9147-07
t s 9174-08
e q 9065-01
e s 9095-01
e s 9098-03
e s 9107-07
e s 9108-01
e s 9109-01
e a 9116-08
e s 9118-01
e s 9144-01
e s 9145-01
e s 9147-04
e s 9152-12
e s 9153-11
e s 9154-04
e i 9155-11
e s 9157-02
e s 9167-05
e s 9168-06
e s 9175-02
pe s 9154-08
p s there-are-01
p r ref-0806 0
p q ref-0642 0
p s 9165-04
p s 9123-07
p s 9111-02
p s that-11
pv s 9166-06
v q can-10
v s 9044-04
v s 9057-03
v s 9095-02
v s 9108-05
v a 9112-10
v s 9123-05
v q 9125-01
v a 9130-01
v s 9141-02
v s 9149-01
v s 9150-09
v s 9170-01
v s 9172-01
v s 9173-05
v r ref-0306 0
v i ref-0246 9049
v q ref-0661 0
v s ref-0993 0
vw q ref-0660 9064
b s want-noun-08
b s want-noun-11
b r like-04
b q can-05
b r can-12
b q know-06
b q know-07
b s name-08
b r like-noun-02
b r like-noun-10
b s enjoy-08
b s 9029-08
b q 9051-02
b s 9081-06
b s 9106-09
b a 9131-09
b s 9112-03
b s 9116-07
b s 9118-12
b s 9142-04
b q 9166-09
b q ref-0627 9069
b q ref-0639 9059
b q ref-0697 9070
b q ref-0505 0`;
 // id | topic(s) | function | lesson | model | translation | situation for speaking practice
 const additions=`access|p|q|9037|Can you see the image I sent?|هل ترى الصورة التي أرسلتها؟|Check whether your partner can see the image.
fallback|p|q|4|Can I describe the scene to you instead?|هل يمكنني أن أصف لك المشهد بدلًا من ذلك؟|The image failed to load. Offer a spoken description.
simple|p|r|9037|Can you describe the picture in simple English?|هل يمكنك وصف الصورة بإنجليزية بسيطة؟|Ask for a description a beginner can understand.
first|p|q|9059|What do you notice first?|ما أول ما تلاحظه؟|Find out which detail caught your partner's eye.
shop|p|s|9117|I think the shop is closed.|أظن أن المتجر مغلق.|The lights are off. Say what you think about the shop.
clue|p|s|117|There's a sign on the door.|توجد لافتة على الباب.|Point out a clue on the door.
proof|pt|q|0|What makes you think so?|ما الذي جعلك تظن ذلك؟|Ask for the reason behind a guess.
read|p|q|9059|What do you think the sign says?|ماذا تظن أن اللافتة تقول؟|Ask your partner to interpret a blurry sign.
compare|p|q|9070|Which one looks more likely, a shop or a café?|أيهما أرجح، متجر أم مقهى؟|Ask your partner to choose between two interpretations.
repair|p|a|9158|What I mean is the door on the left.|أقصد الباب الذي على اليسار.|Your partner chose the wrong door. Correct them.
count|p|q|9068|How many people are waiting outside?|كم شخصًا ينتظر في الخارج؟|Ask for a count of the people in line.
hidden|p|q|9066|Is there a clue in the background?|هل هناك دليل في الخلفية؟|Ask about a less obvious part of the scene.
hint|pe|r|9126|Could you please give me a hint without telling me the answer?|هل تتكرم بإعطائي تلميحًا دون إخباري بالإجابة؟|Ask for help while keeping the puzzle open.
follow|p|r|9037|Can you ask me one follow-up question about the picture?|هل يمكنك أن تسألني سؤال متابعة واحدًا عن الصورة؟|Invite one more question about your description.
guess|p|q|4|Can I try again without looking at the picture?|هل يمكنني المحاولة مجددًا دون النظر إلى الصورة؟|Ask to describe the scene from memory.
own|pte|q|4|Can I answer in my own words?|هل يمكنني الإجابة بأسلوبي؟|Ask permission to paraphrase the answer.
short|pe|q|9039|Is it okay if I keep my answer short?|هل من المقبول أن أختصر إجابتي؟|Ask whether a brief answer is fine.
pause|pe|r|9127|Would you mind giving me time to answer?|هل تمانع أن تمنحني وقتًا للإجابة؟|Ask politely for thinking time.
role|pwe|i|9132|How about we switch roles for the next dialogue?|ما رأيك أن نتبادل الأدوار في الحوار التالي؟|Suggest swapping roles for another round.
customer|p|s|3|I'd like to play the customer.|أود أن أمثّل دور الزبون.|Choose your part in a shop conversation.
change|p|q|9059|What do you think happens next?|ماذا تتوقع أن يحدث بعد ذلك؟|Invite a prediction about the next scene.
story|p|r|9037|Can you turn this scene into a four-line dialogue?|هل يمكنك تحويل هذا المشهد إلى حوار من أربع جمل؟|Ask for a short script based on the scene.
intro|w|s|105|I have two years of experience in customer support.|لدي خبرة سنتين في دعم العملاء.|Interview — introduce your experience in customer support.
interview|w|q|4|Can I give you an example from my last job?|هل يمكنني إعطاؤك مثالًا من عملي السابق؟|Interview — offer a real example from a previous role.
expect|w|q|9138|Could you clarify what you expect me to deliver by Friday?|هل يمكنك توضيح ما تتوقع مني تسليمه بحلول الجمعة؟|Meeting — confirm the expected deliverable.
owner|w|q|9138|Could you clarify who will contact the client?|هل يمكنك توضيح من سيتواصل مع العميل؟|Meeting — find out who owns the follow-up.
draft|w|r|9127|Would you mind reviewing my draft before lunch?|هل تمانع مراجعة مسودتي قبل الغداء؟|Ask a colleague for feedback before lunch.
update|w|s|9148|The draft is ready, but we're still waiting for approval.|المسودة جاهزة، لكننا ما زلنا ننتظر الموافقة.|Team update — report progress and a delay.
confirm|w|r|9126|Could you please confirm our meeting time by email?|هل تتكرم بتأكيد موعد اجتماعنا بالبريد الإلكتروني؟|Formal follow-up — request written confirmation.
attach|w|r|9050|Please find the revised proposal attached.|يرجى الاطلاع على المقترح المنقح المرفق.|Formal email — draw attention to the new attachment.
reply|w|a|0|Friday works for me.|يوم الجمعة يناسبني.|Reply to a colleague suggesting Friday.
delay|w|r|9139|Let me know if you need more time.|أخبرني إن احتجت إلى مزيد من الوقت.|Offer a teammate flexibility on a deadline.
recap|w|s|3|I'd like to summarize what we agreed on.|أود تلخيص ما اتفقنا عليه.|Close a meeting by offering a recap.
source|t|r|9037|Can you link to the original study?|هل يمكنك وضع رابط للدراسة الأصلية؟|Ask for the primary research source.
baseline|t|q|9059|What do you use as a baseline?|ماذا تستخدم معيارًا للمقارنة؟|Ask how a new model is compared with earlier results.
test|t|q|9076|Did you test the model on new data?|هل اختبرت النموذج على بيانات جديدة؟|Check whether the test used unseen data.
limit|t|q|9066|Is there a limit on the number of requests?|هل هناك حد لعدد الطلبات؟|Check the service limits before a trial.
budget|t|q|9069|How much does the cheapest plan cost per month?|كم تبلغ التكلفة الشهرية لأرخص خطة؟|Ask about the lowest monthly price.
safe|t|q|9066|Is there a way to test this without changing the live site?|هل هناك طريقة لاختبار ذلك دون تغيير الموقع الفعلي؟|Ask how to try a change away from the live site.
steps|t|r|9126|Could you please show me how to reproduce the result?|هل تتكرم بأن تريني كيف أعيد الحصول على النتيجة؟|Ask for steps to repeat an experiment.
code|t|r|9127|Would you mind explaining this line of code?|هل تمانع شرح هذا السطر البرمجي؟|Ask a mentor about a confusing line.
assume|t|q|9138|Could you clarify which parts are assumptions?|هل يمكنك توضيح أي الأجزاء مجرد افتراضات؟|Separate assumptions from findings.
counter|t|r|9037|Can you give me a case where this method fails?|هل يمكنك إعطائي حالة تفشل فيها هذه الطريقة؟|Explore the limits of a method.
verify|t|s|13|I need to verify the source before I cite it.|أحتاج إلى التحقق من المصدر قبل الاستشهاد به.|Explain why you are checking a citation.
permission|t|q|4|Can I use this dataset in a public project?|هل يمكنني استخدام مجموعة البيانات هذه في مشروع عام؟|Check permission before sharing a project.
repeat|pe|r|9127|Would you mind repeating just the last part?|هل تمانع إعادة الجزء الأخير فقط؟|You missed the end of the description. Ask to hear just that part.
practice|pe|s|3|I'd like to practice asking clearer questions.|أود التدرّب على طرح أسئلة أوضح.|Tell your tutor which speaking skill to work on.
demo|wt|s|3|I'd like to show you how the tool works.|أود أن أريك كيف تعمل الأداة.|Offer a short demonstration to your team.
feedback|w|s|3|I'd like to hear your feedback on the proposal.|أود سماع ملاحظاتك على المقترح.|Invite feedback at the end of a presentation.
measure|t|s|3|I'd like to compare the two models on the same task.|أود مقارنة النموذجين في المهمة نفسها.|Propose a fair comparison of two models.
map006|pe|r|9126|Could you please correct only my biggest mistake?|هل تتكرم بتصحيح أهم خطأ عندي فقط؟|Ask for feedback on one important mistake.
map010|wt|r|9126|Could you please put the key points in a short list?|هل تتكرم بوضع النقاط الرئيسية في قائمة قصيرة؟|Ask for a brief list after a long explanation.
map016|e|q|9059|What do you suggest I practice next?|ما الذي تقترح أن أتدرب عليه بعد ذلك؟|Ask your teacher to choose the next exercise.
map017|we|q|9059|What do you think of this short introduction?|ما رأيك في هذه المقدمة القصيرة؟|Before an interview, ask for feedback on your introduction.
map038|pe|r|9127|Would you mind asking me one question at a time?|هل تمانع أن تسألني سؤالًا واحدًا في كل مرة؟|Your tutor asks too many questions at once. Set a slower pace.
map058|t|q|9066|Is there a sample that shows the expected output?|هل يوجد مثال يوضح المخرجات المتوقعة؟|Ask to see a sample result before writing code.
map070|wt|q|9068|How many test cases should we run before launch?|كم حالة اختبار ينبغي أن ننفذ قبل الإطلاق؟|Agree on the scope of testing with your team.
map085|w|s|13|I need to decide what we can postpone until next week.|أحتاج إلى تحديد ما يمكننا تأجيله إلى الأسبوع القادم.|Explain a scheduling decision you need to make.
map095|w|r|9139|Let me know if you need my approval before continuing.|أخبرني إذا احتجت إلى موافقتي قبل المتابعة.|Email — invite a colleague to request approval if needed.
uncertain|t|a|0|The evidence is still inconclusive.|الأدلة لا تزال غير حاسمة.|Respond when a claim goes beyond the evidence.`;
 function collect(course,refs){
  const byId=new Map([...course,...refs].map(r=>[r.id,r]));
  const normalize=s=>s.toLowerCase().replace(/[’]/g,"'").replace(/[.?!]+$/,'').trim();
  const library=new Map(refs.map(r=>[normalize(r.sourceEn||r.en),r.id]));
  const rows=[];
  function add(row,goals,type,pid,referenceId){
   if(row.fresh&&!row.practicePurpose.ar){
    const prompt=arabic[row.id.replace(/^(dialog|goal)-/,'')];
    row.practicePurpose.ar=prompt.cue;
    row.goalRecall.ar=prompt.question;
   }
   const ref=referenceId||library.get(normalize(row.sourceEn||row.en));
   const task=row.task||taskById.get(row.id);
   if(essentials.has(row.id))goals+='s';
   rows.push({...row,task,goals:task&&!goals.includes('a')?'a'+goals:goals,type,pid,ref});
  }
  for(const [task,[,lines]] of Object.entries(tasks)){
   for(const line of lines.split('\n')){
    const [id,g,t,p,en,ar,cue,question]=line.split('|');
    add({id:'dialog-'+task+'-'+id,task,en,ar,fresh:true,practicePurpose:{en:cue,ar:''},goalRecall:{en:question,ar:''}},'a'+g,t,+p);
   }
  }
  for(const line of additions.split('\n')){
   const [id,g,t,p,en,ar,cue]=line.split('|');
   const qe=questions[id];
   add({id:'goal-'+id,en,ar,goalRecall:{en:qe},practicePurpose:{en:cue},fresh:true},g,t,+p);
  }
  for(const line of existing.split('\n')){
   const [g,t,key,p]=line.split(' '),row=byId.get(/^\d/.test(key)?'pattern-'+key:key);
   if(row)add(row,g,t,p===undefined?row.pattern_id:+p,key.startsWith('ref-')?key:null);
  }
  // Link question forms to grammar-study units independently of the 180 lesson IDs.
  const structures={
   '02':['passive','What + is + subject + used for?'],
   '03':['simple-present','How does + subject + base verb?'],
   '05':['should','What should I + base verb?'],
   '06':['present-now','What am I + verb-ing?'],
   '07':['present-now','Am I + verb-ing?'],
   '10':['should','What + noun + should I + base verb?'],
   '14':['basic-questions','What do you + base verb?'],
   '20':['can','Can we + base verb?']
  };
  for(const line of learnLines.split('\n')){
   const [id,pid,type,en,ar,cue,cueAr,question,questionAr]=line.split('|');
   const [grammarUnit,structure]=structures[id]||['can','Can you + base verb?'];
   add({id:'learn-ai-'+id,en,ar,grammarUnit,structure,fresh:true,practicePurpose:{en:cue,ar:cueAr},goalRecall:{en:question,ar:questionAr}},'l',type,+pid);
  }
  return rows;
 }
 function matches(row,{topic,type,source,pattern,task}){
  return (!task||row.task===task)&&(!topic||topic.split(',').some(g=>row.goals.includes(g)))&&(!type||row.type===type)&&(!pattern||row.pid===+pattern)&&
   (!source||({pattern:!!row.pid,reference:!!row.ref,both:!!row.pid&&!!row.ref,free:row.pid===0,outside:row.pid===0&&!row.ref})[source]);
 }
 function mindMap(rows,patterns,topic=''){
  const forms=new Map(patterns.map(p=>[p.id,p.form]));
  const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const node=(id,text,html)=>({id,text,noteEditors:['html'],notes:{html:'<div dir="rtl" lang="ar">'+html+'</div>'}});
  const root=node('ep-goals','English Patterns · '+rows.length+' جملة',
   '<p>ابدأ بموقف يهمك. اخفِ الجملة، وقلها من ترجمتها، ثم غيّر تفصيلًا في الموقف. قد تظهر الجملة في أكثر من فرع بالمعرّف نفسه في الملاحظات.</p>');
  root.layout='map';
  root.children=[];
  const colors=['#256b65','#365a97','#82568e','#9b552e','#736423','#136787'];
  Object.keys(topics).forEach((g,index)=>{
   if(topic&&!topic.split(',').includes(g))return;
   const group=rows.filter(r=>r.goals.includes(g));
   if(!group.length)return;
   const branch=node('goal-'+g,topics[g]+' · '+group.length,'<p>'+topics[g]+'</p>');
   Object.assign(branch,{side:index%2?'left':'right',color:colors[index%colors.length],children:[]});
   for(const [type,label] of Object.entries(g==='a'?steps:types)){
    const subset=group.filter(r=>(g==='a'?r.task:r.type)===type);
    if(!subset.length)continue;
    const section=node(g+'-'+type,label+' · '+subset.length,'<p>'+label+'</p>');
    section.children=subset.map(r=>{
     const form=r.structure||(r.pid?forms.get(r.pid):'خارج الأنماط');
     const cue=r.practicePurpose?.en||r.context||'';
     return node(g+'-'+r.id,r.en,'<p>'+escape(r.ar)+'</p><p dir="ltr" lang="en">'+escape(r.en)+'</p>'+
      '<p>النمط · <bdi>'+escape(form)+'</bdi></p><p>'+[...r.goals].map(k=>topics[k]).join(' · ')+'</p>'+
      (r.practicePurpose?'<p>'+escape(r.practicePurpose.ar)+'</p>':'')+
      (cue?'<p dir="auto">'+escape(cue)+'</p>':'')+
      (r.goalRecall?'<p dir="ltr">'+escape(r.goalRecall.en)+'</p><p>'+escape(r.goalRecall.ar)+'</p>':'')+
      '<p dir="ltr">ID '+escape(r.id)+' · '+(r.pid||'—')+(r.ref?' · '+escape(r.ref):'')+'</p>');
    });
    branch.children.push(section);
   }
   root.children.push(branch);
  });
  return {schemaVersion:1,theme:'circuit',purpose:'study',noteProfile:{mode:'study',primary:'html',editors:['html'],preview:['html']},root,relations:[]};
 }
 const order=[...essentials];
 return {collect,matches,types,topics,steps,sources,mindMap,essentialOrder:row=>order.indexOf(row.id)};
})();
if(typeof module==='object')module.exports=goalLibrary;
