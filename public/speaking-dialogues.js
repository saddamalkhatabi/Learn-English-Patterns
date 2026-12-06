/* Original two-role speaking tasks. These use the device voice on request. */
const speakingDialogues=[
 {
  id:"speaking-ask-again",
  level:"A1",
  category:"travel",
  purpose:"ask",
  ar:"طلب تكرار اسم المحطة",
  en:"Asking for the station name again",
  taskAr:"تأكد من اسم المحطة ثم اسأل إن كانت قريبة.",
  taskEn:"Check the station name, then ask whether it is nearby.",
  lines:[
   {"en":"Excuse me. Where is the bus stop?","ar":"عذرًا، أين موقف الحافلة؟","voice":"male","patterns":[]},
   {"en":"It's by West Street station.","ar":"إنه بجوار محطة ويست ستريت.","voice":"female","patterns":[]},
   {"en":"West Street? Can you say that again, please?","ar":"ويست ستريت؟ هل يمكنك تكرار ذلك من فضلك؟","voice":"male","patterns":[]},
   {"en":"Yes. West Street. W-E-S-T.","ar":"نعم، ويست ستريت. تُهجّى ويست W-E-S-T.","voice":"female","patterns":[]},
   {"en":"Thank you. Is it near here?","ar":"شكرًا. هل هو قريب من هنا؟","voice":"male","patterns":[]},
   {"en":"Yes. Walk straight ahead. It's on your left.","ar":"نعم. سر إلى الأمام. ستجده عن يسارك.","voice":"female","patterns":[]}
  ]
 },
 {
  id:"speaking-three-ways",
  level:"A2",
  category:"study",
  purpose:"request",
  ar:"ثلاث طرق لطلب المساعدة",
  en:"Three ways to ask for help",
  taskAr:"اطلب أمثلة، ثم غيّر المخاطَب من صديق إلى زبون.",
  taskEn:"Ask for examples, then change the listener from a friend to a customer.",
  lines:[
   {"en":"Can you give me three ways to ask for help?","ar":"هل يمكنك أن تعطيني ثلاث طرق لطلب المساعدة؟","voice":"male","patterns":[]},
   {"en":"Sure. What do you need help with?","ar":"بالتأكيد. فيمَ تحتاج إلى المساعدة؟","voice":"female","patterns":[]},
   {"en":"I need to move a table. I'm asking a friend.","ar":"أحتاج إلى نقل طاولة. سأطلب من صديق.","voice":"male","patterns":[]},
   {"en":"You could say: Can you help me? Can you give me a hand? Can we move this together?","ar":"يمكنك قول «أتساعدني؟» أو «أتمد لي يد العون؟» أو «هل ننقلها معًا؟».","voice":"female","patterns":[]},
   {"en":"What if I want to offer help to a customer?","ar":"وإذا أردت عرض المساعدة على زبون؟","voice":"male","patterns":[]},
   {"en":"Then try: Would you like a hand with that table?","ar":"جرّب إذن أن تقول «هل تودّ أن أساعدك في نقل تلك الطاولة؟».","voice":"female","patterns":[]}
  ]
 },
 {
  id:"speaking-reply-followup",
  level:"B1",
  category:"study",
  purpose:"explain",
  ar:"من الجواب إلى سؤال المتابعة",
  en:"Following up on an unexpected answer",
  taskAr:"اختر تفصيلًا من جواب محاورك وابنِ عليه سؤالًا جديدًا.",
  taskEn:"Pick a detail from the reply and build your next question around it.",
  lines:[
   {"en":"What changed when you started practising with a partner?","ar":"ما الذي تغيّر عندما بدأت تتدرّب مع شريك؟","voice":"male","patterns":[]},
   {"en":"I started listening for details because I wanted to ask better questions.","ar":"بدأت أنصت إلى التفاصيل لأنني أردت طرح أسئلة أفضل.","voice":"female","patterns":[]},
   {"en":"You mentioned details. Could you give me an example?","ar":"ذكرتَ التفاصيل. هل تعطيني مثالًا؟","voice":"male","patterns":[]},
   {"en":"Yesterday my partner said she'd missed her train, so I asked what she did next.","ar":"أمس قالت زميلتي إنها فاتها القطار، فسألتها ماذا فعلت بعد ذلك.","voice":"female","patterns":[]},
   {"en":"And what did you ask after she explained?","ar":"وماذا سألت بعدما شرحت لك؟","voice":"male","patterns":[]},
   {"en":"She said a stranger helped her. I asked how they met.","ar":"قالت إن شخصًا لم تكن تعرفه ساعدها. فسألتها كيف التقيا.","voice":"female","patterns":[]}
  ]
 },
 {
  id:"speaking-two-accounts",
  level:"B2",
  category:"work",
  purpose:"solve",
  ar:"روايتان عن تأخّر التسليم",
  en:"Reconciling two accounts",
  taskAr:"وضّح معنى الموعد قبل نسبة الخطأ إلى أحد.",
  taskEn:"Clarify which deadline was meant before attributing fault.",
  lines:[
   {"en":"The client says we missed the deadline, but the courier says we were on time.","ar":"يقول العميل إننا تجاوزنا الموعد، بينما يقول المندوب إننا التزمنا به.","voice":"male","patterns":[]},
   {"en":"Could they be referring to different stages of the delivery?","ar":"هل يمكن أنهما يقصدان مرحلتين مختلفتين من التسليم؟","voice":"female","patterns":[]},
   {"en":"Possibly. The parcel left our office on Tuesday and arrived on Thursday.","ar":"ربما. غادر الطرد مكتبنا الثلاثاء ووصل الخميس.","voice":"male","patterns":[]},
   {"en":"Did the agreement say it had to be sent by Wednesday or received by Wednesday?","ar":"هل نصّ الاتفاق على إرساله بحلول الأربعاء أم استلامه بحلول الأربعاء؟","voice":"female","patterns":[]},
   {"en":"It says received. How could we explain that without blaming the courier?","ar":"ينصّ على الاستلام. كيف نوضّح ذلك دون إلقاء اللوم على المندوب؟","voice":"male","patterns":[]},
   {"en":"We could acknowledge the late arrival and offer to confirm both dates in future.","ar":"يمكننا الإقرار بتأخّر الوصول وعرض تأكيد التاريخين مستقبلًا.","voice":"female","patterns":[]}
  ]
 },
 {
  id:"speaking-test-the-claim",
  level:"C1",
  category:"study",
  purpose:"explain",
  ar:"اختبار الدليل وراء توصية",
  en:"Testing the evidence behind a recommendation",
  taskAr:"ميّز بين الملاحظة والاستنتاج واطلب دليلًا قد يغيّر رأيك.",
  taskEn:"Distinguish an observation from an inference and ask what evidence might change your mind.",
  lines:[
   {"en":"You suggest extending the pilot because attendance rose. What makes you link the two?","ar":"تقترح تمديد التجربة لأن الحضور ارتفع. ما الذي يجعلك تربط الأمرين؟","voice":"male","patterns":[]},
   {"en":"Attendance rose after the timetable changed, although we also made the sessions free.","ar":"ارتفع الحضور بعد تعديل الجدول، لكننا جعلنا الجلسات مجانية أيضًا.","voice":"female","patterns":[]},
   {"en":"So the figures are consistent with your explanation, but they don't rule out another one?","ar":"إذن الأرقام تنسجم مع تفسيرك، لكنها لا تستبعد تفسيرًا آخر؟","voice":"male","patterns":[]},
   {"en":"Exactly. We'd need a group whose fees changed but whose timetable stayed the same.","ar":"بالضبط. نحتاج إلى مجموعة تغيّرت رسومها وبقي جدولها كما هو.","voice":"female","patterns":[]},
   {"en":"Suppose that group showed the same increase. How would you revise the recommendation?","ar":"لو أظهرت تلك المجموعة الزيادة نفسها، فكيف ستعدّل التوصية؟","voice":"male","patterns":[]},
   {"en":"I'd keep the lower fees for now and test the timetable separately before committing to it.","ar":"سأُبقي الرسوم المخفّضة حاليًا وأختبر الجدول على حدة قبل اعتماده.","voice":"female","patterns":[]}
  ]
 },
 {
  id:"speaking-read-between-lines",
  level:"C2",
  category:"work",
  purpose:"explain",
  ar:"قراءة التحفّظ بين السطور",
  en:"Hearing the reservation behind a polite reply",
  taskAr:"استوضح ما يوحي به الرد ثم أعد صياغته بما يحفظ دقته ونبرته.",
  taskEn:"Probe the implication of a reply, then reformulate it without losing its nuance.",
  lines:[
   {"en":"When you called the proposal ambitious, were you endorsing it or leaving yourself room to object?","ar":"حين وصفت المقترح بالطموح، هل كنت تؤيّده أم تترك مجالًا للاعتراض؟","voice":"male","patterns":[]},
   {"en":"I meant the aim was defensible. I was rather less persuaded by the timetable.","ar":"قصدت أن الهدف يمكن الدفاع عنه. أما الجدول الزمني فكنت أقل اقتناعًا به.","voice":"female","patterns":[]},
   {"en":"Then would it be fair to minute that you supported the proposal in principle?","ar":"فهل من المنصف أن ندوّن في المحضر أنك أيّدت المقترح من حيث المبدأ؟","voice":"male","patterns":[]},
   {"en":"Only with a qualification. That wording could be read as consent to proceed, which I didn't give.","ar":"بشرط إضافة قيد. فقد تُفهم تلك الصياغة على أنها موافقة على المضيّ، وهو ما لم أُبدِه.","voice":"female","patterns":[]},
   {"en":"How about this: you endorsed the objective while reserving judgement on implementation?","ar":"ما رأيك في أن نقول إنك أيّدت الهدف وتحفّظت عن إصدار حكم بشأن التنفيذ؟","voice":"male","patterns":[]},
   {"en":"That captures it, provided we make clear that a revised timetable would reopen the question rather than settle it.","ar":"هذا دقيق، شريطة أن نوضّح أن تقديم جدول معدّل سيعيد فتح المسألة للنقاش دون أن يحسمها.","voice":"female","patterns":[]}
  ]
 }
];
const speakingLevels=['A1','A2','B1','B2','C1','C2'];
function showSpeakingDialogue(dialogue){
 stopSpeech();releaseDialoguePlayer();
 const host=$('#dialogue-player');
 host.dataset.dialogue=dialogue.id;
 host.innerHTML=dialogueCatalogBackButton()+`<section class="panel"><h2>${H(T(dialogue.ar,dialogue.en))}</h2>
 <p>${H(T(dialogue.taskAr,dialogue.taskEn))}</p>
 ${dialoguePracticeButton(dialogue.id)}
 <label>${T('الدور الذي تتدرّب عليه','Your speaking role')}<select data-native-select>
 <option value="">${T('اقرأ الدورين','Read both roles')}</option><option value="male">${T('المتحدث الأول','Speaker one')}</option>
 <option value="female">${T('المتحدث الثاني','Speaker two')}</option></select></label>
 <ol class="speaking-lines"></ol></section>`;
 const select=host.querySelector('select'),list=host.querySelector('ol');
 function paint(){
  list.innerHTML=dialogue.lines.map((line,i)=>{
   const model=`<p lang="en" dir="ltr">${H(line.en)}</p><button type="button" data-speak-turn="${i}" class="textlink">${T('استمع بصوت الجهاز','Hear device voice')}</button>`;
   return `<li><b>${line.voice==='male'?T('المتحدث الأول','Speaker one'):T('المتحدث الثاني','Speaker two')}</b>
   ${line.voice===select.value?`<p lang="ar" dir="rtl">${H(line.ar)}</p><details><summary>${T('قل دورك ثم اكشف النموذج','Say your line, then reveal the model')}</summary>${model}</details>`:
    model+EP.ar(line.ar)}</li>`;
  }).join('');
 }
 select.onchange=()=>{stopSpeech();paint()};
 list.onclick=event=>{
  const button=event.target.closest('[data-speak-turn]');if(!button)return;
  const line=dialogue.lines[Number(button.dataset.speakTurn)],row=button.closest('li');
  list.querySelector('[aria-current]')?.removeAttribute('aria-current');
  row.setAttribute('aria-current','true');
  revealDialogueSpokenText(host,row);
  speak(line.en,line.voice==='male'?0:1,()=>row.removeAttribute('aria-current'));
 };
 paint();
 showDialogueCatalogDetail(host);
}
