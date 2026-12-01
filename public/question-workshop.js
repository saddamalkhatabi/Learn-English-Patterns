/* Each family links question forms already taught in the core course to a conversational goal. */
const questionSkills=[
 {title:['التعرّف والوصف','Identify and describe'],patterns:[114,9053,9054,9055,9056,9057,9058],rules:['be','basic-questions'],model:'What is the main idea here?',next:'Which detail helped you decide?',hint:['مع be قدّم الفعل على الفاعل: Where is the station?','With be, put the verb before the subject: Where is the station?']},
 {title:['السؤال عن عادة أو طريقة','Ask about routines and methods'],patterns:[9059,9060,9061,9062,9063,9064,9065],rules:['simple-present','frequency'],model:'How does someone usually handle this situation?',next:'What does that person do first?',hint:['بعد does استخدم أصل الفعل: What does she need?','Use the base verb after does: What does she need?']},
 {title:['الاستفسار عما حدث','Ask about a past event'],patterns:[9073,9076],rules:['past-simple','past-continuous'],model:'What happened before this moment?',next:'Why did the situation change?',hint:['إذا كانت أداة السؤال هي الفاعل فقل What happened? وعند وجود فاعل بعد did قل Why did it happen?','Compare the subject question What happened? with Why did it happen?']},
 {title:['مقارنة خيارات وكميات','Compare options and quantities'],patterns:[9066,9067,9068,9069,9070],rules:['there','comparison-basic','quantifiers-a2'],model:'Which option would work better here, and why?',next:'What would change if we chose the other option?',hint:['اسأل بـ How many عن جمع معدود، وبـ How much عن مقدار: How much time do we need?','Use how many with a countable plural and how much for an amount: How much time do we need?']},
 {title:['طلب أمثلة تعبّر عن فكرة','Request examples for an idea'],patterns:[9037,9050,9126],rules:['can','imperatives'],model:'Could you give me three short sentences that express the same idea?',next:'Could you make the second sentence sound more natural in a conversation?',hint:['حدّد الفكرة وعدد الأمثلة وموقف استعمالها. بعد Could you يأتي أصل الفعل: give أو show.','Specify the idea, number of examples and situation. Use a base verb after Could you.']},
 {title:['الاستيضاح وتصحيح الفهم','Clarify and check understanding'],patterns:[12,9138,9163],rules:['embedded','reported-questions'],model:'Could you clarify what you mean by that?',next:'Could you tell me whether my example has the same meaning?',hint:['داخل السؤال غير المباشر يأتي الفاعل قبل الفعل: Could you tell me where it is?','Use statement order inside the embedded clause: Could you tell me where it is?']},
 {title:['اقتراح موقف وتبادل الأدوار','Suggest a role-play'],patterns:[4,9039,9051,9052,9127,9128,9132],rules:['verb-patterns','imperative-tags'],model:'Would you mind playing the other role while I ask the questions?',next:'Could we swap roles and practise a different ending?',hint:['بعد Would you mind استخدم playing، وبعد Would you like استخدم to play.','Use playing after Would you mind and to play after Would you like.']},
 {title:['التخطيط وطلب خطوة تالية','Plan a next step'],patterns:[9091,9094],rules:['will-future','future-arrangement'],model:'What are you going to do next?',next:'What will you do if that plan changes?',hint:['مع going to قدّم be في السؤال. ومع will استخدم أصل الفعل.','Invert be with going to. Use the base verb after will.']}
];
function questionWorkshop({patternId,context,words=[],photo=false,level=''}){
 const preferred=questionSkills.findIndex(skill=>skill.patterns.includes(Number(patternId)));
 const start=preferred<0?(photo?0:4):preferred;
 return `<details class="question-workshop grammar-study-more" data-context="${H(context||'')}" data-photo="${photo}" data-level="${H(level)}" data-words="${H(words.filter(Boolean).join(', '))}">
  <summary data-no-instant-lookup>${T('تدرّب على طرح الأسئلة مع المساعد','Practise asking your assistant questions')}</summary>
  <div class="grammar-study-content"><p lang="en" dir="ltr">${H(context||'')}</p>
  ${words.length?`<p lang="en" dir="ltr">${H(words.join(' · '))}</p>`:''}
  <label>${T('ماذا تريد أن تسأل؟','What do you want to ask?')}<select data-question-skill data-native-select onchange="refreshQuestionWorkshop(this)">${questionSkills.map((skill,i)=>`<option value="${i}" ${start===i?'selected':''}>${T(...skill.title)}</option>`).join('')}</select></label>
  <div data-question-guide>${questionGuide(start)}</div>
  <label>${T('فكرتك أو تفصيل من جواب المساعد','Your idea or a detail from the last reply')}<input type="text" dir="auto" data-question-idea></label>
  <label>${T('اكتب سؤالك بطريقتك، أو عدّل النموذج','Write your question or adapt the model')}<textarea rows="2" lang="en" dir="ltr" data-question-draft>${H(photo&&words[0]?`How could I use “${words[0]}” in a question about this photo?`:preferred>=0&&context?.endsWith('?')?context:questionSkills[start].model)}</textarea></label>
  <div class="buttonrow" data-no-instant-lookup><button type="button" class="primary" onclick="copyQuestionRound(this)">${T('انسخ سؤالي وسياقه','Copy my question and context')}</button>
  <button type="button" class="secondary" onclick="nextQuestionRound(this)">${T('ابنِ سؤال متابعة','Build a follow-up')}</button>
  <button type="button" class="secondary" onclick="speak(this.closest('details').querySelector('[data-question-draft]').value)">${T('استمع إلى سؤالك','Hear your question')}</button></div>
  <p role="status" data-question-status></p></div></details>`;
}
const questionChallenges=[
 ['تريد معرفة مكان مكتب التذاكر.','Find out where the ticket office is.','Where is the ticket office?'],
 ['اسأل زميلتك عن موعد بدء أخيها العمل عادةً.','Ask your colleague when her brother usually starts work.','When does your brother usually start work?'],
 ['فاتك لقاء الأمس. اسأل أولًا عمّا حدث، ثم عمّن ألغى الاجتماع.','You missed yesterday’s meeting. Ask what happened and who cancelled it.','What happened yesterday? Who cancelled the meeting?'],
 ['أمامك طريقان. اسأل عن الأسرع ثم عن الوقت الذي ستوفره.','Compare two routes. Ask which is faster and how much time you would save.','Which route is faster? How much time would I save?'],
 ['اطلب ثلاث عبارات مهذّبة للاعتذار عن التأخر، بينها عبارة لزميل في العمل.','Ask for three polite ways to apologise for being late, including one for a colleague.','Could you give me three polite ways to apologise for being late, including one I could use with a colleague?'],
 ['اسأل عن وقت الإغلاق بسؤال غير مباشر ثم تحقّق هل يتغير يوم الجمعة.','Ask indirectly about closing time and check whether it changes on Fridays.','Could you tell me when the shop closes? Does it close at the same time on Fridays?'],
 ['اقترح أن يؤدي المساعد دور موظف الاستقبال وأن تبدأ أنت بطلب غرفة هادئة.','Ask your assistant to play a receptionist. Then ask for a quiet room.','Would you mind playing the receptionist? Could I have a quiet room, please?'],
 ['اسأل عن الخطوة التالية، ثم اسأل عن البديل إذا أُلغي الموعد.','Ask about the next step and a backup plan if the appointment is cancelled.','What are you going to do next? What will you do if the appointment is cancelled?']
];
function questionGuide(index){
 const [ar,en,answer]=questionChallenges[index];
 return `<p class="lesson-hint">${T(...questionSkills[index].hint)}</p>
  <p>${T(ar,en)}</p><details><summary data-no-instant-lookup>${T('قارن سؤالك بنموذج','Compare your question with a model')}</summary>
  <p lang="en" dir="ltr">${H(answer)}</p></details>`;
}
function refreshQuestionWorkshop(select){
 const box=select.closest('.question-workshop'),index=Number(select.value);
 box.querySelector('[data-question-guide]').innerHTML=questionGuide(index);
 box.querySelector('[data-question-draft]').value=questionSkills[index].model;
 box.querySelector('[data-question-status]').textContent='';
 box.dataset.round='0';
}
function nextQuestionRound(button){
 const box=button.closest('.question-workshop');
 const round=Number(box.dataset.round||0);
 const skill=questionSkills[Number(box.querySelector('select').value)];
 const prompts=[skill.next,'Can you give me an example of that in everyday English?', 'How would the answer change in a different situation?', 'Which part of my last question could I phrase more clearly?'];
 box.querySelector('[data-question-draft]').value=prompts[round%prompts.length];
 box.dataset.round=String(round+1);
 box.querySelector('[data-question-status]').textContent=T('أضف تفصيلًا من آخر جواب، ثم عدّل سؤال المتابعة وانسخه.','Add a detail from the last answer, then adapt and copy your follow-up.');
 box.querySelector('[data-question-draft]').focus();
}
async function copyQuestionRound(button){
 const box=button.closest('.question-workshop'),draft=box.querySelector('[data-question-draft]'),status=box.querySelector('[data-question-status]');
 if(!draft.value.trim()){draft.focus();return}
 const idea=box.querySelector('[data-question-idea]').value.trim();
 const pace=['A1','A2'].includes(box.dataset.level)
  ?'Use familiar English and one short sentence. Wait after you answer. Accept a one-word reply. Offer one correction only if I ask.'
  :'Answer briefly in English. If my question needs correcting, show one natural version. Wait for my next question.';
 const prompt=[box.dataset.photo==='true'?'Use the shared photo if visible. Ask me to describe it if you cannot see it.':'Practise English with me using this lesson.',
  'Context: '+box.dataset.context,box.dataset.words&&'Useful vocabulary: '+box.dataset.words,idea&&'My idea or a detail from your last answer: '+idea,
  'My question: '+draft.value.trim(),pace].filter(Boolean).join('\n');
 try{await navigator.clipboard.writeText(prompt);status.textContent=T('نُسخ السؤال مع سياقه.','Question and context copied.')}
 catch{const field=document.createElement('textarea');field.value=prompt;field.dir='ltr';field.setAttribute('aria-label',T('النص للنسخ','Text to copy'));status.replaceChildren(field);field.select()}
}
