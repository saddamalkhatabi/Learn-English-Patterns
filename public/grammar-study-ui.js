let grammarStudy=null,grammarStudyRequest=null;
function loadGrammarStudy(){
 if(grammarStudy)return Promise.resolve(grammarStudy);
 if(!grammarStudyRequest)grammarStudyRequest=epFetchJSON('grammar-study.json').then(data=>{
  if(data?.schema!==1||!data.units||!EPAdvanced.grammar.every(row=>data.units[row.id]))throw Error('Grammar study data');
  grammarStudy=data.units;
  return grammarStudy;
 }).catch(()=>null).finally(()=>{grammarStudyRequest=null});
 return grammarStudyRequest;
}

function grammarStudyMarkup(row){
 return `<div data-grammar-main="${H(row.id)}">${advancedExample(row)}</div>
  <div data-course-rule-links></div>
  <details class="grammar-study-more" data-grammar-more="${H(row.id)}">
   <summary data-no-instant-lookup>${T('الصيغ والاستثناءات وأمثلة إضافية','Forms, exceptions and more examples')}</summary>
   <div class="grammar-study-content"></div>
  </details>`;
}

async function prepareGrammarExamples(card){
 const host=card.querySelector('[data-grammar-main]');
 if(!host||host.dataset.ready)return;
 const links=card.querySelector('[data-course-rule-links]');
 if(links)addCourseBookRuleLinks(links,host.dataset.grammarMain);
 const units=await loadGrammarStudy();
 if(!units||!host.isConnected)return;
 const example=units[host.dataset.grammarMain].evidence[0];
 if(example)host.innerHTML=advancedReferenceEvidence(example);
 host.dataset.ready='true';
}

async function prepareGrammarDetails(details){
 if(details.dataset.ready)return;
 const host=details.lastElementChild;
 host.innerHTML=`<p role="status">${T('جارٍ تحميل شرح القاعدة…','Loading the rule notes…')}</p>`;
 const units=await loadGrammarStudy();
 if(!details.isConnected)return;
 if(!units){
  host.innerHTML=`<p role="status">${T('تعذّر تحميل الشرح. أغلق التوسعة وافتحها مجددًا للمحاولة.','Could not load the notes. Close and reopen this section to retry.')}</p>`;
  return;
 }
 const unit=units[details.dataset.grammarMore];
 const row=EPAdvanced.get('grammar',details.dataset.grammarMore);
 const linkedTexts=new Set(unit.evidence.map(item=>EPInstantVocabulary.key(item.en)));
 const extra=[{en:unit.en,ar:unit.ar},...(unit.evidence.length?[{en:row.example,ar:row.translation}]:[])]
  .filter(example=>!linkedTexts.has(EPInstantVocabulary.key(example.en)));
 host.innerHTML=`<h3>${T('تركيب القاعدة','How to build it')}</h3><p class="grammar-study-form" dir="ltr" lang="en">${H(unit.form)}</p>
  <h3>${T('الاستخدام والاستثناءات الشائعة','Use and common exceptions')}</h3>${EP.pair(unit.noteAr,unit.noteEn)}
  ${grammarPronounTable(row.id)}
  ${unit.evidence.length>1?`<h3>${T('شاهد آخر من الموقع','Another example from the site')}</h3>${advancedReferenceEvidence(unit.evidence[1])}`:''}
  ${extra.length?`<h3>${T('أمثلة توضيحية','Worked examples')}</h3>${extra.map(example=>advancedReferenceModel(example.en,example.ar)).join('')}`:''}`;
 details.dataset.ready='true';
 const skill=questionSkills.find(item=>item.rules.includes(row.id));
 const patternId=skill?.patterns[0]||unit.evidence.find(item=>item.kind==='lesson')?.patternId;
 if(patternId){
  const [,songs]=await Promise.all([pilotReady,songCatalogReady]);
  if(details.isConnected)host.insertAdjacentHTML('beforeend',grammarPracticeLinks(patternId,songs||[]));
 }
}

function grammarPracticeLinks(id,songs){
 const pattern=PILOT?.patterns.find(item=>item.id===id);
 if(!pattern)return '';
 const dialogue=PILOT.dialogues.find(item=>item.lines.some(line=>line.patterns?.includes(id)));
 const turn=dialogue?.lines.findIndex(line=>line.patterns?.includes(id));
 const song=songs.find(item=>item.patterns.some(term=>term.id===id));
 const descriptor=song&&EPShare.normalize('service',{target:'songs',action:'lyrics',item:song.id});
 const songUrl=descriptor&&EPShare.link(new URL('index.html',location.href),descriptor).href;
 return `<section><h3>${T('طبّق القاعدة في المسار الأساسي','Practise in the core course')}</h3>
  <p lang="en" dir="ltr">${H(pattern.form)}</p><div class="buttonrow" data-no-instant-lookup>
  <button type="button" class="secondary" onclick="openPatternLesson(${id},this)">${T('درس النمط','Pattern lesson')}</button>
  <button type="button" class="secondary" onclick="openLinkedLearning('pattern-photos',${id})">${T('صور النمط','Pattern photos')}</button>
  ${dialogue?`<button type="button" class="secondary" onclick="${H(`openLinkedLearning('dialogue',${JSON.stringify(dialogue.id)},{turn:${turn}})`)}">${T('دور في محادثة','Conversation turn')}</button>`:''}
  ${songUrl?`<a class="secondary" target="_blank" rel="noopener" href="${H(songUrl)}">${T('كلمات الأغنية','Song lyrics')} · ${H(song.title)}</a>`:''}</div></section>`;
}

const grammarPronouns=[
 ['I','me','my','mine','myself','I called her. She called me.','اتصلتُ بها، واتصلتْ بي.','This is my key. It is mine.','هذا مفتاحي. إنه لي.','I made it myself.','صنعته بنفسي.'],
 ['you','you','your','yours','yourself / yourselves','You called us. We called you.','اتصلتَ بنا، واتصلنا بك.','That is your seat. It is yours.','ذاك مقعدك. إنه لك.','Help yourselves to some tea.','تفضّلوا بتناول الشاي.'],
 ['he','him','his','his','himself','He called us. We called him.','اتصل بنا، واتصلنا به.','This is his bag. It is his.','هذه حقيبته. إنها له.','He introduced himself.','عرّف بنفسه.'],
 ['she','her','her','hers','herself','She waved to me. I waved to her.','لوّحت لي، ولوّحتُ لها.','Those are her books. They are hers.','تلك كتبها. إنها لها.','She taught herself to swim.','علّمت نفسها السباحة.'],
 ['it','it','its','—','itself','It scares them. They avoid it.','إنه يخيفهم، وهم يتجنبونه.','The cat hurt its paw.','أصابت القطة مخلبها.','The machine switches itself off.','تطفئ الآلة نفسها.'],
 ['we','us','our','ours','ourselves','We helped him. He helped us.','ساعدناه، وساعدنا.','That is our car. It is ours.','تلك سيارتنا. إنها لنا.','We checked it ourselves.','فحصناه بأنفسنا.'],
 ['they','them','their','theirs','themselves','They invited us. We thanked them.','دعونا، وشكرناهم.','Those are their chairs. They are theirs.','تلك كراسيهم. إنها لهم.','They blamed themselves.','لاموا أنفسهم.']
];
function grammarPronounTable(id){
 const columns={
  'subject-object':[[0,1],5,[['الفاعل','Subject'],['المفعول','Object']]],
  possessive:[[0,2,3],7,[['الفاعل','Subject'],['قبل الاسم','Before a noun'],['ملكية مستقلة','Independent possessive']]],
  reflexives:[[0,4],9,[['الفاعل','Subject'],['الضمير الانعكاسي','Reflexive']]]
 }[id];
 if(!columns)return '';
 const [fields,example,labels]=columns;
 return `<div class="grammar-study-table"><table><caption>${T('الضمائر مع أمثلة','Pronouns with examples')}</caption>
  <thead><tr>${[...labels,['مثال','Example']].map(label=>`<th scope="col">${T(...label)}</th>`).join('')}</tr></thead>
  <tbody>${grammarPronouns.map(row=>`<tr>${fields.map((field,i)=>i===0?
   `<th scope="row" lang="en" dir="ltr">${H(row[field])}</th>`:`<td lang="en" dir="ltr">${H(row[field])}</td>`).join('')}
   <td><span lang="en" dir="ltr">${H(row[example])}</span><small lang="ar" dir="rtl">${H(row[example+1])}</small></td></tr>`).join('')}</tbody>
 </table></div>`;
}

const grammarApplications=[
 {id:'work-schedule',level:'B2',title:['رسالة لتأكيد موعد عمل','A work email confirming an appointment'],rules:['future-perf','embedded'],
  task:['اكتب رسالة قصيرة للمورد. أكّد أن الفريق سينتهي من مراجعة الطلب قبل الخميس، ثم اسأل بأدب هل يمكنه إرسال السعر النهائي قبل الاجتماع.','Write a short email to a supplier. Confirm that the team will finish reviewing the order by Thursday, then politely ask whether the final price can be sent before the meeting.'],
  model:"We'll have finished reviewing the order by Thursday. Could you let us know whether you can send the final price before the meeting?",
  translation:'سنكون قد أنهينا مراجعة الطلب بحلول الخميس. هل يمكنك إخبارنا إن كان بإمكانك إرسال السعر النهائي قبل الاجتماع؟',
  check:['تحقّق من will have + التصريف الثالث. بعد whether استخدم ترتيب الخبر.','Check will have + past participle. Use statement word order after whether.']},
 {id:'work-interview',level:'C1',title:['مقابلة عمل عن موقف سابق','A job interview about a past decision'],rules:['past-perfect','third-condition','causative'],
  task:['أجب شفهيًا عن سؤال كيف تعاملت مع مشكلة في العمل. اذكر ما سبق المشكلة، وما رتّبت فعله، وما كان يمكن أن تفعله لو توفر وقت أطول.','Answer aloud: How did you handle a problem at work? Mention what had happened first, what you arranged to have done and what you would have done with more time.'],
  model:"By the time I joined the call, the order had already been cancelled. I had the booking team check the records. If I'd had another hour, I would have contacted the supplier directly.",
  translation:'حين انضممت إلى المكالمة كان الطلب قد أُلغي. كلّفت فريق الحجز بفحص السجلات. لو توفّرت لي ساعة إضافية لتواصلت مع المورد مباشرةً.',
  check:['هل فصلت الحدث الأسبق عن خط السرد؟ هل ذكرت من نفّذ الإجراء؟ وهل بقي الافتراض في الماضي؟','Distinguish the earlier event from the narrative, identify the agent and keep the counterfactual in the past.']},
 {id:'ielts-report',level:'B2',title:['IELTS Academic · مقارنة بيانات','IELTS Academic · Comparing data'],rules:['comparison-basic','substitution-formal'],
  task:['اكتب جملتين تقارنان استخدام الحافلات: المدينة أ 20٪ في 2015 و35٪ في 2025، والمدينة ب 30٪ ثم 32٪. اكتب نظرة عامة ثم قارن قيمة 2025.','Write two sentences about bus use. City A: 20% in 2015 and 35% in 2025. City B: 30% and 32%. Give an overview, then compare the 2025 figures.'],
  model:'Bus use rose in both cities, but the increase was considerably larger in City A. In 2025, the proportion in City A was 35%, slightly higher than that in City B (32%).',
  translation:'ازداد استخدام الحافلات في المدينتين، لكن الزيادة كانت أكبر بكثير في المدينة أ. في 2025 بلغت النسبة في المدينة أ 35٪، وهي أعلى قليلًا من نظيرتها في المدينة ب (32٪).',
  check:['قارن النسبة بنسبة أخرى. ثم راجع صيغة المقارنة وعلامات الترقيم.','Compare one proportion with another. Check comparative form and punctuation.']},
 {id:'ielts-argument',level:'C1',title:['IELTS Writing · حجة مع تحفّظ','IELTS Writing · A qualified argument'],rules:['modal-hedging','concession-advanced'],
  task:['هل يُفضّل تمويل النقل العام أم توسيع الطرق لتخفيف الازدحام؟ اكتب فقرة قصيرة تبيّن موقفك، وتقرّ بفائدة محتملة للخيار الآخر وتتفادى تعميم النتيجة.','Should cities fund public transport or expand roads to reduce congestion? Write a short paragraph taking a position, acknowledging a possible advantage of the other option and qualifying the result.'],
  model:'Although wider roads can relieve some bottlenecks, investment in reliable public transport may reduce car use in densely populated areas. The effect is likely to depend on how often services run and whether fares are affordable.',
  translation:'مع أن توسيع الطرق قد يخفف بعض الاختناقات، فإن الاستثمار في نقل عام موثوق قد يقلل استخدام السيارات في المناطق المكتظة. ويُرجّح أن يتوقف الأثر على انتظام الخدمة وإمكانية تحمّل أجرتها.',
  check:['بيّن التنازل بجملة كاملة، ثم استخدم تحفّظًا يناسب الدليل. راجع الاتفاق بين الفعل والفاعل.','Write a complete concessive clause, match the hedge to the evidence and check agreement.']},
 {id:'ielts-personal-story',level:'B2',title:['IELTS Speaking · سرد تجربة','IELTS Speaking · Telling a story'],rules:['past-continuous','past-perfect','relative-defining'],
  task:['تحدّث لمدة دقيقة أو دقيقتين عن مرة تعلمت فيها مهارة جديدة. صِف ما كنت تفعله في البداية، وما حدث قبل لحظة مهمة، ومن ساعدك.','Speak for one or two minutes about a time you learned a new skill. Describe what you were doing at first, what had happened before a key moment and who helped you.'],
  model:"I was trying to make bread when I realised I'd forgotten to add salt. The neighbour who had given me the recipe showed me how to start again. By the end of the afternoon, I could make a loaf without looking at the instructions.",
  translation:'كنت أحاول صنع الخبز عندما أدركت أنني نسيت إضافة الملح. أراني الجار الذي أعطاني الوصفة كيف أبدأ من جديد. وبنهاية العصر صرت أستطيع صنع رغيف دون النظر في التعليمات.',
  check:['استمع إلى إجابتك وميّز الخلفية من الحدث. ثم تحقّق من وضوح مرجع الجملة الموصولة.','Listen back for a clear contrast between background and event. Make sure the relative clause has a clear antecedent.']},
 {id:'ielts-discussion',level:'C2',title:['IELTS Speaking · مقارنة وجهات نظر','IELTS Speaking · Comparing viewpoints'],rules:['scope-negation','correlative','mixed'],
  task:['ناقش شفهيًا هل يستفيد كل الموظفين من العمل عن بُعد. قدّم حالة لا ينطبق عليها التعميم، ثم اشرح كيف يمكن لقرار اتُّخذ في الماضي أن يغيّر الوضع الحالي.','Discuss aloud whether all employees benefit from remote work. Give a case where the generalisation does not apply, then explain how a past decision might affect the present.'],
  model:"Not all employees benefit equally. The less suitable someone's home workspace is, the harder it may be to concentrate. If companies had invested earlier in shared local offices, some staff would have more choices today.",
  translation:'لا يستفيد جميع الموظفين بالقدر نفسه. كلما كان مكان العمل في المنزل أقل ملاءمة، زادت صعوبة التركيز. ولو استثمرت الشركات باكرًا في مكاتب محلية مشتركة، لكانت لدى بعض الموظفين خيارات أكثر اليوم.',
  check:['اضبط نطاق النفي، واربط التغيّرين بالمقارنة، ثم افصل أثر الحاضر عن شرط الماضي.','Check the scope of negation, the linked comparison and the contrast between past condition and present result.']}
];
function openGrammarApplications(trigger){
 stopSpeech();
 const dialog=document.createElement('dialog');
 dialog.className='advanced-dialog grammar-applications';
 dialog.setAttribute('aria-labelledby','grammar-applications-title');
 dialog.innerHTML=`<div class="advanced-dialog-head" data-no-instant-lookup><h2 id="grammar-applications-title">${T('تطبيقات العمل والكتابة والتحدّث','Work, writing and speaking practice')}</h2>
  <form method="dialog"><button class="secondary" aria-label="${T('إغلاق','Close')}" autofocus>×</button></form></div>
  <p>${T('جرّب الإجابة كتابيًا أو بصوتك، ثم افتح النموذج وقارن استعمال القواعد.','Try an answer in writing or aloud, then compare your grammar with the model.')}</p>
  ${grammarApplications.map(item=>`<details class="grammar-study-more"><summary data-no-instant-lookup><bdi>${item.level}</bdi> ${T(...item.title)}</summary>
   <div class="grammar-study-content"><p>${T(...item.task)}</p>
    <label for="grammar-draft-${item.id}">${T('مساحة لإجابتك أو ملاحظاتك','Space for your answer or notes')}</label>
    <textarea id="grammar-draft-${item.id}" rows="4" lang="en" dir="auto"></textarea>
    <details class="grammar-study-more"><summary data-no-instant-lookup>${T('النموذج ومعايير المراجعة','Model and self-check')}</summary><div class="grammar-study-content">
     ${advancedReferenceModel(item.model,item.translation)}<p>${T(...item.check)}</p>
     <div class="buttonrow" data-no-instant-lookup>${item.rules.map(id=>{
      const rule=EPAdvanced.get('grammar',id);
      return `<button class="secondary" type="button" onclick="openAdvancedItem('grammar','${id}')">${H(T(rule.ar,rule.en))}</button>`;
     }).join('')}</div></div></details></div></details>`).join('')}
  <p class="advanced-reference-note"><a href="https://ielts.org/take-a-test/preparation-resources/writing-test-resources/" target="_blank" rel="noopener noreferrer">${T('معايير IELTS للكتابة','IELTS writing criteria')}</a>
  · <a href="https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking" target="_blank" rel="noopener noreferrer">${T('معايير IELTS للتحدّث','IELTS speaking criteria')}</a></p>`;
 document.body.append(dialog);
 dialog.addEventListener('close',()=>{stopSpeech();dialog.remove();trigger?.focus({preventScroll:true})},{once:true});
 dialog.showModal();
}

document.addEventListener('toggle',event=>{
 const details=event.target;
 if(!details.isConnected||!details.open)return;
 if(details.dataset.grammarMore)prepareGrammarDetails(details);
 if(details.dataset.advancedOpenKey?.startsWith('grammar/'))prepareGrammarExamples(details);
},true);
