# QA-08 — مراجعة الاختبارات والتقييم وقياس الإتقان

التاريخ: 2026-12-06 | المستودع: saddamalkhatabi/Learn-English-Patterns | مراجعة أولية مصدرية وليست اعتمادًا أكاديميًا.

## النطاق والحصر
- 11 كتابًا، 344 درسًا. 1376 تمارين موجهة؛ 600 سؤال قراءة درسي؛ 344 سؤال استماع درسي؛ 64 سؤال استماع في مراجعات الوحدات؛ 64 سؤالًا في النصوص الممتدة؛ 89 بند لغة، 49 قراءة و49 استماع في التقييمات الختامية. إجمالي سجل البنود 2635 (لا يشمل كل تكليف كتابة/محادثة أو مهام المشروع المفتوحة). تم فحص البنية وحصر جميع البنود، وقراءة التمارين الموجهة وتقييمات الكتب والوحدات، مع مراجعة موضعية دلالية؛ ليست جميع مفاتيح القراءة والاستماع والنصوص الطويلة معتمدة بعد.
- ثلاثة كتب ابتدائية تأخذ تقييماتها من learning-design.cjs؛ الكتب الثمانية الأخرى تحتوي assessment في JSON. العدد 49 في الاستماع الختامي، وليس 40؛ سبق استدراك 9 في QA-06. الملاحظة المكررة موسومة cross_phase_existing.
- 8 مجموعات تكرار نص سؤال موجه بعد التطبيع، ولا تعارض مفاتيح بينها وفق المقارنة النصية. في C2.2: 96 إكمالًا مطابقًا لنماذج الدرس من أصل 128 تمرينًا موجهًا (32 شرح فرق)، و10 أسئلة لغة ختامية من نوع Complete. هذا لا ينفي وجود capstone وتفاعل وكتابة؛ لكنه يثبت أن استرجاع النموذج يجب فصله من إثبات الأداء المستقل.
- 51 ملاحظة موضعية، منها 6 أخطاء محددة، والباقي تحسينات/سياق/بدائل/استدراك، و15 متطلبًا نظاميًا مقترحًا. انظر JSON للموضع والنص الفعلي وشروط القبول.

## النتائج التفصيلية
### QA-08-001 — FND-03 — confirmed_prompt_key_mismatch / medium
المصدر: `content/curriculum/pre-a1.json` · `lessons[id=FND-03].practice[3]`

السؤال: Complete: sh__p (short vowel sound: ship / sheep).

المفتاح: ship

الملاحظة: المطلوب الظاهر إكمال الحرف الناقص في sh__p، لكن المفتاح كلمة كاملة؛ الاختيار بين كلمتين يغير وحدة الإجابة.

التصحيح: Choose the word with the short /ɪ/ sound: ship / sheep. Key: ship. Or keep sh__p with key i.

القبول: يتطابق نوع الإجابة وطولها مع واجهة السؤال، ويقبل ship في صيغة الاختيار أو i في صيغة إكمال الحرف.

### QA-08-002 — FND-06 — clarification / low
المصدر: `content/curriculum/pre-a1.json` · `lessons[id=FND-06].practice[2]`

السؤال: Choose: I’m / I Sara.

المفتاح: I’m

الملاحظة: الخيار الأول جزء من جملة والثاني جملة غير سليمة؛ لا يحدد هل المطلوب اختيار العبارة أم إكمالها.

التصحيح: Choose the correct introduction: I’m Sara. / I Sara. Key: I’m Sara.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-003 — A1-16 — accepted_variants / medium
المصدر: `content/curriculum/a1.json` · `lessons[id=A1-16].practice[1]`

السؤال: Complete: __ half past eight.

المفتاح: at

الملاحظة: التوقيت يمكن التعبير عنه بأكثر من صيغة صحيحة؛ المفتاح المفرد قد يرفض الإجابة الطبيعية.

التصحيح: Accept quarter past ten, a quarter past ten, ten fifteen; if practicing quarter past, say so explicitly.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-004 — A1-18 — accepted_variants / medium
المصدر: `content/curriculum/a1.json` · `lessons[id=A1-18].practice[2]`

السؤال: Complete: Do you have __ cheese?

المفتاح: any

الملاحظة: some ممكن في سؤال له توقع إيجابي؛ لا يحدد السياق أن السؤال محايد.

التصحيح: Complete with some or any in a neutral question: Do you have __ cheese? Key: any. Explain positive-expectation use of some separately.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-005 — A1-24 — accepted_variants / low
المصدر: `content/curriculum/a1.json` · `lessons[id=A1-24].practice[3]`

السؤال: Complete: Good __!

المفتاح: idea

الملاحظة: Good __ مفتوح لأكثر من إكمال طبيعي في غياب سياق.

التصحيح: Reply to a suggestion using the expression Good idea!: Good __! Key: idea.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-006 — A2-08 — accepted_variants / medium
المصدر: `content/curriculum/a2.json` · `lessons[id=A2-08].practice[1]`

السؤال: Complete: When I arrive, I __ call.

المفتاح: will

الملاحظة: يمكن إكمال الجملة بمساعدات مختلفة بحسب القصد، مثل can؛ الهدف will يحتاج تقييدًا.

التصحيح: Complete with will: When I arrive, I __ call. Key: will.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-007 — A2-19 — clarification / medium
المصدر: `content/curriculum/a2.json` · `lessons[id=A2-19].practice[3]`

السؤال: Choose an acceptance: No, of course not / Yes, I mind.

المفتاح: No, of course not

الملاحظة: سؤال القبول دون تكرار صيغة الطلب قد يوهم المتعلم أن No قبول في جميع الطلبات؛ ينبغي ربط الرد بسؤال Do you mind.

التصحيح: Reply to: Do you mind if I sit here? Choose No, of course not / Yes, I mind. Contrast with Can I sit here? — Yes, of course.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-008 — B11-13 — accepted_variants / medium
المصدر: `content/curriculum/b1-1.json` · `lessons[id=B11-13].practice[2]`

السؤال: Correct: The first thing I need to do is to setting a goal.

المفتاح: The first thing I need to do is set a goal.

الملاحظة: المصدر يصحح to setting، لكن الصيغة is to set سليمة أيضًا بعد جملة do؛ المفتاح ليس وحيدًا.

التصحيح: Accept The first thing I need to do is (to) set a goal.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-009 — B11-14 — accepted_variants / medium
المصدر: `content/curriculum/b1-1.json` · `lessons[id=B11-14].practice[2]`

السؤال: Correct: It helps me remembering.

المفتاح: It helps me remember.

الملاحظة: help + object يقبل المصدر المجرد أو to-infinitive.

التصحيح: Accept It helps me remember. / It helps me to remember.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-010 — B11-17 — accepted_variants / medium
المصدر: `content/curriculum/b1-1.json` · `lessons[id=B11-17].practice[1]`

السؤال: Complete: Do you know __ the shop is open?

المفتاح: if

الملاحظة: if وwhether كلاهما صحيح في هذا السؤال المنقول.

التصحيح: Accept if / whether; do not store the slash-separated phrase as a literal required answer.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-011 — B11-23 — accepted_variants / low
المصدر: `content/curriculum/b1-1.json` · `lessons[id=B11-23].practice[0]`

السؤال: Join: I read a book. You recommended it.

المفتاح: I read the book you recommended.

الملاحظة: يجوز إعادة الربط باستخدام that أو which أو حذف الموصول المفعولي، مع الحفاظ على المعنى.

التصحيح: Accept I read the book (that/which) you recommended; consider I read a book you recommended where reference is not uniquely specified.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-012 — B12-05 — context_decision / medium
المصدر: `content/curriculum/b1-2.json` · `lessons[id=B12-05].practice[0]`

السؤال: Report: 'I am tired,' said Ali.

المفتاح: Ali said that he was tired.

الملاحظة: النقل إلى الماضي طبيعي لكنه ليس الخيار الوحيد إذا كانت الحالة مستمرة؛ السؤال لا يحدد وقت النقل.

التصحيح: Report this later, after Ali is no longer tired: Ali said (that) he was tired. If the situation is still current, accept contextually valid present.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-013 — B12-06 — accepted_variants / medium
المصدر: `content/curriculum/b1-2.json` · `lessons[id=B12-06].practice[0]`

السؤال: Report: 'Are you ready?' she asked me.

المفتاح: She asked if I was ready.

الملاحظة: whether وif كلاهما صالحان؛ وفي سياق مناسب يمكن المحافظة على الزمن الحالي.

التصحيح: Accept She asked if/whether I was ready; specify later reporting context if backshift is tested.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-014 — B12-07 — context_decision / medium
المصدر: `content/curriculum/b1-2.json` · `lessons[id=B12-07].practice[1]`

السؤال: Report: 'Don't use this door,' he told us.

المفتاح: He told us not to use this door.

الملاحظة: this/that يتغير بحسب مكان وزمن النقل؛ لا يجب فرض this بدون سياق.

التصحيح: Accept this door or that door with a stated reporting context; preserve prohibition.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-015 — B12-24 — accepted_variants / medium
المصدر: `content/curriculum/b1-2.json` · `lessons[id=B12-24].practice[0]`

السؤال: Complete: __ the first option is cheaper, the second is faster.

المفتاح: While

الملاحظة: While وwhereas وalthough قد تصلح بحسب العلاقة؛ المفتاح يحتاج تقييدًا إذا كان يقيس رابطًا بعينه.

التصحيح: Complete using while to contrast: __ the first option is cheaper, the second is faster. Accept whereas if task is unrestricted.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-016 — B12-31 — accepted_variants / medium
المصدر: `content/curriculum/b1-2.json` · `lessons[id=B12-31].practice[0]`

السؤال: Complete: I'm not sure __ the room is open.

المفتاح: whether

الملاحظة: if وwhether كلاهما صالحان بعد not sure.

التصحيح: Accept if / whether.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-017 — B21-13 — meaning_preservation / medium
المصدر: `content/curriculum/b2-1.json` · `lessons[id=B21-13].practice[3]`

السؤال: Rewrite using future perfect: We expect to finish before Monday.

المفتاح: By Monday, we will have finished.

الملاحظة: نموذج التحويل يحول توقعًا إلى تقرير مستقبلي جازم ويخفف قيد before إلى by.

التصحيح: Use: We expect to have finished before Monday. Or explicitly instruct learner to make a firm prediction and distinguish it from expectation.

القبول: لا يحذف التحويل درجة اليقين أو الحد الزمني دون تصريح.

### QA-08-018 — B21-29 — confirmed_unsupported_inference / high
المصدر: `content/curriculum/b2-1.json` · `lessons[id=B21-29].practice[1]`

السؤال: Add a limitation to: Twelve people liked the guide.

المفتاح: One limitation is that only twelve people were surveyed.

الملاحظة: إبداء اثني عشر شخصًا الإعجاب لا يثبت أن اثني عشر فقط شاركوا في الاستبيان؛ المفتاح يخترع حجم العينة.

التصحيح: Prompt: In a survey of only twelve people, all twelve liked the guide. Add one limitation. Key: The sample included only twelve people.

القبول: يذكر المحفز حجم العينة صراحة؛ لا يستنتج القيد من عدد المعجبين وحده.

### QA-08-019 — B21-30 — meaning_preservation / medium
المصدر: `content/curriculum/b2-1.json` · `lessons[id=B21-30].practice[0]`

السؤال: Rewrite plainly: Synchronization requires connectivity.

المفتاح: Sample: The information can be uploaded when a connection is available.

الملاحظة: المفتاح يحصر المزامنة في الرفع ويحول شرط الاتصال اللازم إلى احتمال عند توفر اتصال؛ المعنى التقني يحتاج تحديدًا.

التصحيح: Sample: The system needs a connection to keep copies of the data up to date. If the lesson means upload only, state that scope in the prompt.

القبول: يحفظ معنى requirement والآلية المعطاة دون اختراع خصائص النظام.

### QA-08-020 — B22-08 — confirmed_missing_stimulus / high
المصدر: `content/curriculum/b2-2.json` · `lessons[id=B22-08].practice[3]`

السؤال: Choose a faithful summary: Both sites improved / One site improved and one remained stable.

المفتاح: One site improved and one remained stable.

الملاحظة: الاختيار بين تحسن الموقعين وتحسن واحد فقط غير قابل للحسم دون بيانات في السؤال؛ لا يفترض الرجوع إلى نص غير مشار إليه.

التصحيح: Source: Site A improved; Site B remained stable. Choose the faithful summary: Both sites improved / One site improved and one remained stable.

القبول: يمكن الحل من المحفز المعروض وحده ولا يحتاج تخمينًا.

### QA-08-021 — C11-18 — missing_context / medium
المصدر: `content/curriculum/c1-1.json` · `lessons[id=C11-18].practice[3]`

السؤال: Choose the valid conclusion: completers were satisfied / all enrollees were satisfied.

المفتاح: Completers were satisfied.

الملاحظة: اختيار تعميم رضا المتمين يحتاج معلومة عن المشاركين والنتائج؛ النص المرتبط يجب أن يذكر بوضوح.

التصحيح: According to a survey of course completers, respondents were satisfied. Which conclusion is supported? The respondents were satisfied / All enrollees were satisfied.

القبول: يتجنب تعميم المجيبين على كل المتمين أو الملتحقين؛ يربط السؤال بالدليل.

### QA-08-022 — C11-20 — missing_context / medium
المصدر: `content/curriculum/c1-1.json` · `lessons[id=C11-20].practice[3]`

السؤال: Which conclusion is justified: adopt everywhere / pilot where support is available?

المفتاح: Pilot where support is available.

الملاحظة: اختيار التوسع أو التجربة يعتمد على أدلة وقيود غير معطاة في السؤال المستقل.

التصحيح: Given that support is confirmed at one site only and outcomes remain uncertain, choose: adopt everywhere / pilot where support is available.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-023 — C11-21 — missing_context / medium
المصدر: `content/curriculum/c1-1.json` · `lessons[id=C11-21].practice[3]`

السؤال: Which summary is accurate: both sites are full / demand differs by site?

المفتاح: Demand differs by site.

الملاحظة: المقارنة بين ملخصين لا يمكن تقييمها بلا بيانات أو إحالة واضحة إلى النص.

التصحيح: Source: Demand is high at one site and low at another. Choose the faithful summary: Both sites are full / Demand differs by site.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-024 — C11-24 — missing_context / medium
المصدر: `content/curriculum/c1-1.json` · `lessons[id=C11-24].practice[3]`

السؤال: Choose the responsible update: The provider caused it / The cause is still being investigated.

المفتاح: The cause is still being investigated.

الملاحظة: تحديد المسؤولية يتطلب سياقًا يقول إن السبب غير متحقق منه.

التصحيح: The cause has not yet been established. Choose the accurate update: The provider caused it / The cause is still being investigated.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-025 — C12-01 — missing_context / medium
المصدر: `content/curriculum/c1-2.json` · `lessons[id=C12-01].practice[3]`

السؤال: Identify the stronger criterion: number of posters or continued participation?

المفتاح: Continued participation.

الملاحظة: الأقوى يتحدد بحسب غرض القياس؛ الاستمرار أقوى إذا كان الهدف المشاركة المستدامة لا مجرد انتشار الإعلان.

التصحيح: To assess sustained participation, which is the more direct measure: number of posters or continued participation?

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-026 — C12-06 — meaning_preservation / medium
المصدر: `content/curriculum/c1-2.json` · `lessons[id=C12-06].practice[1]`

السؤال: Recast: Staff must be trained before the policy is implemented. Use implementation.

المفتاح: The implementation of the policy requires staff training.

الملاحظة: التحويل يحفظ ضرورة التدريب لكنه لا يصرح بترتيبه قبل التنفيذ كما في الأصل.

التصحيح: The implementation of the policy must be preceded by staff training.

القبول: يحفظ must والعلاقة الزمنية قبل التنفيذ.

### QA-08-027 — C12-11 — context_decision / medium
المصدر: `content/curriculum/c1-2.json` · `lessons[id=C12-11].practice[3]`

السؤال: Which version fits a public notice: Provide the identifier / Enter your account number?

المفتاح: Enter your account number.

الملاحظة: identifier قد لا يكون account number؛ تبسيط المصطلح بهذا المثال يحتاج تعريفًا سياقيًا.

التصحيح: Context: Here the identifier is the user's account number. Which public notice is clearer: Provide the identifier / Enter your account number?

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-028 — C12-14 — meaning_preservation / medium
المصدر: `content/curriculum/c1-2.json` · `lessons[id=C12-14].practice[3]`

السؤال: Translate for a contract: The dates are not set in stone.

المفتاح: The dates may be amended by agreement.

الملاحظة: النمط not set in stone يعني قابلًا للتعديل، ولا يثبت من تلقاء نفسه شرط اتفاق الطرفين؛ المفتاح يضيف شرطًا تعاقديًا.

التصحيح: Plain-language: The dates may be revised. If a contract requires agreement, state this condition in the source before asking for a contractual rewrite.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-029 — C21-04 — meaning_preservation / medium
المصدر: `content/curriculum/c2-1.json` · `lessons[id=C21-04].practice[3]`

السؤال: Replace the loaded phrase They finally gave in with a neutral one.

المفتاح: They agreed after discussion.

الملاحظة: القول إنهم وافقوا بعد النقاش يضيف حدوث نقاش غير مذكور في الأصل.

التصحيح: They eventually agreed. Accept a neutral equivalent without adding facts.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-030 — C21-07 — confirmed_unsupported_inference / high
المصدر: `content/curriculum/c2-1.json` · `lessons[id=C21-07].practice[3]`

السؤال: Rewrite The manager called the assistant of the director who had resigned to identify the director as the person who resigned.

المفتاح: The director had resigned, so the manager called the director's assistant.

الملاحظة: الإجابة تضيف so أي علاقة سببية بين الاستقالة والاتصال، بينما الأصل يحدد فقط مرجع who.

التصحيح: The director had resigned. The manager called the director’s assistant.

القبول: تحديد مرجع الموصول دون استنتاج سبب جديد.

### QA-08-031 — C21-23 — meaning_preservation / medium
المصدر: `content/curriculum/c2-1.json` · `lessons[id=C21-23].practice[3]`

السؤال: Rewrite Someone should review it when needed to specify an actor and trigger.

المفتاح: The supervisor must review the case if the required record cannot be verified.

الملاحظة: تحديد الفاعل والمحفز مطلوب، لكن تحويل should إلى must يرفع القوة الإلزامية بلا طلب.

التصحيح: Example: The supervisor should review the case if the required record cannot be verified. If mandatory policy is intended, supply must in the original.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-032 — C22-01 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-01].practice[3]`

السؤال: Explain the contrast: The sources agree on X. / They measure different aspects of X.

المفتاح: Converge on introduces a shared conclusion, while diverge in introduces an area of difference. A participial opener must refer logically to its subject.

الملاحظة: المفتاح يتحدث عن تراكيب تقارب وتباين ولا يوضح أن اتفاق المصادر لا يعني قياسها الشيء نفسه.

التصحيح: Agreement on a conclusion concerns what sources support; different measures concern what each source actually measures. Both may be true at once.

القبول: يربط الجواب مباشرة بكل عبارة ويبين الفرق؛ يمكن إضافة شرح التركيب بعد ذلك.

### QA-08-033 — C22-02 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-02].practice[3]`

السؤال: Explain the contrast: This may explain X. / This has been shown to explain X.

المفتاح: Were X the mechanism is a formal hypothetical conditional equivalent to If X were the mechanism. The main clause expresses a prediction, not an observation.

الملاحظة: المفتاح يشرح الشرط الافتراضي بدل المقارنة المطلوبة بين تفسير محتمل وتفسير ثبت بالدليل.

التصحيح: May explain expresses a possible mechanism; has been shown to explain claims evidential support. A hypothetical prediction is not itself proof.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-034 — C22-05 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-05].practice[3]`

السؤال: Explain the contrast: We will proceed. / We will proceed subject to approval.

المفتاح: Boil down to is idiomatic and relatively informal. In essence suits concise explanation. A without-clause expresses a constraint on the action.

الملاحظة: لا يوضح المفتاح فرق الالتزام غير المشروط عن المشروط بالموافقة بصورة مباشرة.

التصحيح: The first states an intention to proceed without a stated approval condition; the second makes proceeding conditional on approval. It does not confirm that approval has occurred.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-035 — C22-06 — clarification / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-06].practice[3]`

السؤال: Explain the contrast: We measured cost and proposed wider access. / We proved cost and access.

المفتاح: Coordinate items of comparable grammatical form. Parallelism is a rhetorical choice, not evidence of equivalent factual status.

الملاحظة: العبارة We proved cost and access غير طبيعية وغير واضحة ما الذي تم إثباته؛ القياس اللغوي ينبغي أن يقارن مضمونًا قابلًا للتفسير.

التصحيح: Contrast: We measured costs and examined access. / We established that costs fell and access improved. Explain measurement vs supported conclusion; do not assert either without evidence.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-036 — C22-09 — confirmed_missing_stimulus / high
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-09].practice[3]`

السؤال: Explain the contrast: Technical explanation. / Public explanation of the same rule.

المفتاح: Refer to defines a term in a specified context. In lay terms changes register, not truth conditions.

الملاحظة: المحفزان مجرد عنوانين بلا نصين يمكن مقارنة السجل أو المعنى فيهما.

التصحيح: Technical: Duplicate identifiers are flagged for verification. Public: We mark repeated account numbers for a check (only if identifier = account number). Ask what changes and what remains; flag does not mean deletion.

القبول: يعرض نسختين كاملتين وسياق المصطلح، ويقيس حفظ الإجراء والقيود.

### QA-08-037 — C22-11 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-11].practice[3]`

السؤال: Explain the contrast: She said the task was difficult. / She disliked the entire course.

المفتاح: Recall plus having plus past participle locates a remembered event before the act of recalling. Direct quotes require exact wording.

الملاحظة: المفتاح يشرح recall + having والاقتباس، لكنه لا يبين أن صعوبة المهمة لا تستلزم كراهية الدورة.

التصحيح: She reported difficulty with one task; this does not establish dislike of the entire course. Preserve scope and distinguish reported statement from inference.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-038 — C22-15 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-15].practice[3]`

السؤال: Explain the contrast: It was a joke. / It was an insult.

المفتاح: Intended as identifies the function of a remark. May have plus past participle expresses a possible past interpretation.

الملاحظة: المفتاح لا يميز بوضوح النية والأثر؛ المزاح قد يكون مؤذيًا رغم النية.

التصحيح: A joke is a characterization of intended humour; an insult may characterize the perceived or intended offense. Context matters; intention and effect may differ.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-039 — C22-20 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-20].practice[3]`

السؤال: Explain the contrast: The cheaper option is best. / Cost is one consideration among several.

المفتاح: At the expense of signals a cost to another interest. Would involve describes a hypothetical proposal, not a completed decision.

الملاحظة: المفتاح يشرح تراكيب أخرى ولا يوضح الفرق بين معيار وحيد وعدة معايير.

التصحيح: The first treats price as sufficient for choosing; the second says cost is one factor to weigh alongside other relevant criteria.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-040 — C22-21 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-21].practice[3]`

السؤال: Explain the contrast: We are preparing. / We have committed to launch.

المفتاح: Should plus subject plus base verb is a formal conditional. Pending plus noun means while awaiting something.

الملاحظة: المفتاح يشرح الشرط pending وshould، ولا يحدد الفرق المباشر بين التحضير والالتزام بالإطلاق.

التصحيح: Preparing is a current activity and does not establish a commitment to launch; a confirmed commitment is a distinct decision with specified conditions.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-041 — C22-25 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-25].practice[3]`

السؤال: Explain the contrast: I recognize the phrase. / I can use it independently.

المفتاح: Have yet to plus infinitive expresses an action not completed so far. Judge X by Y identifies an assessment criterion.

الملاحظة: المفتاح لا يجيب مباشرة عن الفرق بين التعرف والاستخدام المستقل.

التصحيح: Recognition means identifying an expression when presented. Independent use means retrieving and adapting it without the model in a suitable new context.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-042 — C22-26 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-26].practice[3]`

السؤال: Explain the contrast: I see your point. / I agree with your conclusion.

المفتاح: Interchangeable means substitutable in a specific context. Carry an implication describes meaning beyond the literal wording.

الملاحظة: لا يوضح المفتاح أن I see your point قد يسبق اعتراضًا وليس موافقة على النتيجة.

التصحيح: I see your point acknowledges understanding or merit; I agree with your conclusion expresses agreement with the conclusion. They are not interchangeable in every context.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-043 — C22-27 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-27].practice[3]`

السؤال: Explain the contrast: I corrected the paragraph. / I can avoid the issue in a new paragraph.

المفتاح: Address an issue by plus gerund explains the method. Appears to qualify the diagnosis rather than assert certainty.

الملاحظة: المفتاح يشرح address وappears ولا يقيس مباشرة انتقال التحسين من نسخة مصححة إلى مهمة جديدة.

التصحيح: Correcting one paragraph establishes a local revision; avoiding the error in a new independent paragraph provides evidence of transfer. Explain conditions and support.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-044 — C22-28 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-28].practice[3]`

السؤال: Explain the contrast: I must study for hours every day. / I will adapt my routine to maintain progress.

المفتاح: Without plus gerund expresses an avoided consequence. Whenever introduces a recurring circumstance. At intervals describes repeated occasions.

الملاحظة: المفتاح يشرح التراكيب دون بيان الفرق بين التزام زمني جامد وخطة مرنة.

التصحيح: The first imposes a fixed daily duration; the second allows adapting the routine while preserving progress. The comparison does not establish which routine is more effective without evidence.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-045 — C22-30 — answer_alignment / medium
المصدر: `content/curriculum/c2-2.json` · `lessons[id=C22-30].practice[3]`

السؤال: Explain the contrast: Three sources mention X. / Three independent observations support X.

المفتاح: Warrant takes a noun or gerund as object. Interpret in the context of specifies the relevant circumstances, not an excuse to ignore evidence.

الملاحظة: المفتاح يشرح warrant وcontext لكنه لا يفرق بين ثلاث إشارات متكررة وثلاث ملاحظات مستقلة.

التصحيح: Three mentions may trace back to a single source. Three independently collected observations provide distinct evidence, though their quality and relevance still require evaluation.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-046 — a2 — cross_phase_existing / medium
المصدر: `content/curriculum/learning-design.cjs` · `assessments.a2.listening[1]`

السؤال: What is still to do?

المفتاح: bought the tickets

الملاحظة: صيغة المفتاح ماضية بينما السؤال يسأل عن إجراء لم يتم. سبق رصده في استدراك QA-05؛ لا يعد إصلاحًا جديدًا مستقلًا.

التصحيح: Buy the tickets. Accept buying the tickets / the tickets still need to be bought.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-047 — b1-1 — confirmed_prompt_key_mismatch / medium
المصدر: `content/curriculum/b1-1.json` · `units[id=b1-1-u01].review`

السؤال: What had already happened before the speaker arrived?

المفتاح: The meeting had started.

الملاحظة: speaker قد يشير إلى المحاضر الذي توقف للترحيب في النص، لا الراوي الذي وصل متأخرًا.

التصحيح: What had already happened before the narrator arrived? Key: The meeting had already started.

القبول: يعرف مرجع الشخص دون التباس.

### QA-08-048 — b1-1 — clarification / medium
المصدر: `content/curriculum/b1-1.json` · `units[id=b1-1-u07].review`

السؤال: Why does the speaker want more information?

المفتاح: The survey is limited to fifteen students.

الملاحظة: السبب مستنتج من حجم العينة؛ صيغة السؤال توحي بسبب مصرح به. يجوز أكثر من تفسير متعلق بتمثيل العينة.

التصحيح: Why might the survey not be sufficient for a general decision? Sample: It included only fifteen students; their answers may not represent everyone.

القبول: يسمح باستنتاج معقول مسند للنص ويميزه عن التصريح.

### QA-08-049 — b1-1 — context_decision / low
المصدر: `content/curriculum/b1-1.json` · `assessment.language[6]`

السؤال: Complete: The book __ I borrowed was useful. (that/who)

المفتاح: that

الملاحظة: مع الخيارات المحددة that صحيح؛ لكن حذف الضمير أو which صحيح خارج قيد الاختيار. لا مشكلة إذا كانت الواجهة اختيارًا فقط.

التصحيح: Keep constrained choice; if converted to open cloze, accept that/which/zero relative marker.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-050 — b2-1 — context_decision / low
المصدر: `content/curriculum/b2-1.json` · `assessment.language[1]`

السؤال: Complete: We can extend the trial provided __ the budget allows it.

المفتاح: that

الملاحظة: that اختياري بعد provided، لكن وجود الفراغ يفرضه؛ إذا تحولت المهمة إلى إنتاج مستقل فلا ينبغي رفض provided بدون that.

التصحيح: Constrained fill: that. Free production: accept provided (that) the budget allows it.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

### QA-08-051 — c1-2 — accepted_variants / medium
المصدر: `content/curriculum/c1-2.json` · `assessment.language[8]`

السؤال: Complete: The recommendation is conditional __ further evaluation.

المفتاح: upon

الملاحظة: conditional on وconditional upon كلاهما سليم.

التصحيح: Accept on / upon as separate alternatives.

القبول: قبول الإجابات الصحيحة المكافئة بعد تحديد القيد المطلوب؛ إضافة اختبار إيجابي وسلبي مستقل.

## المتطلبات النظامية
### QA-08-SYS-01 — Blueprint and decision validity
لا يوجد في الحقول المفحوصة ربط كل بند بواصف ومخرج محدد مع أوزان وشروط دعم؛ rubric أسماء أربعة معايير فقط.

التطوير: إنشاء assessment blueprint: construct, outcomeId, descriptorCandidate, itemId, skill, function, difficulty, purpose, supportPolicy, scoringRule. فصل placement/formative/mastery/exit.

القبول: كل مخرج أساسي لديه دليل استقبال وإنتاج أو تفاعل مناسب، وكل قرار مستوى له أدلة مستقلة متعددة؛ لا اعتبار عدد الدروس أو النسبة الخام شهادة CEFR.

### QA-08-SYS-02 — C2.2 repetitive guided recall
جميع 96 تمرين Recall تعيد ملء جمل النماذج الثلاثة في كل درس؛ 10 بنود لغة التقييم الختامي كلها Complete. هذه أدلة استرجاع موجّه لا أداء مستقل.

التطوير: الإبقاء على الاسترجاع، وإضافة مهام جديدة لتمييز الدلالة والإنتاج والتصحيح والتفاعل، مع أمثلة متعددة وإعادة اختبار مؤجلة.

القبول: كل درس له مهمة مستقلة غير مطابقة للنموذج؛ C2.2 exit blueprint لا يقتصر على الإكمال؛ المهام المفتوحة تحكم بمعايير أداء.

### QA-08-SYS-03 — Answer schemas and equivalence
practice وreadingQuestions تستخدم أزواج سؤال/جواب فقط؛ بدائل صحيحة مخزنة أحيانًا بسلاسل مثل if / whether؛ نموذج مفتوح قد يُعامل كمفتاح حرفي.

التطوير: أنواع closed_choice, cloze, multi_answer, numeric_time, semantic_short, rewrite, open_performance; acceptedAnswers array, sampleAnswer, rubric, partialCredit, forbiddenContradictions; لا تقسيم slash آلي في كل السياقات.

القبول: اختبارات للتطبيع الآمن للفواصل والاقتباسات وحالة الأحرف، الأرقام والكلمات، British/US؛ لا قبول نفي معكوس أو تغيير زمن/شرط؛ المعنى المفتوح بمراجعة بشرية/آلية منضبطة.

### QA-08-SYS-04 — Construct-relevant prompts
بعض الأسئلة المتقدمة تختبر اتخاذ قرار إداري دون محفز أو تقيس معرفة مجال أكثر من اللغة.

التطوير: كل سؤال يحتاج مادة لازمة معروضة أو إحالة واضحة، ومهمة لغوية محددة. لا تمنح درجة لغة لمجرد موافقة المتعلم على الرأي النموذجي.

القبول: مراجع مستقل يستطيع الحل من المحفز، والبدائل المعقولة مقبولة؛ افصل فهم اللغة من المعرفة التخصصية.

### QA-08-SYS-05 — Rubric anchored levels
learning-design.cjs:182-187 أربعة عناوين عامة، بلا أوصاف مستويات أو أمثلة تقدير في ذلك المصدر.

التطوير: مقاييس منفصلة للمعنى، تحقيق المهمة، التحكم اللغوي، الطلاقة/الوضوح، التفاعل/الوساطة عند الانطباق، الاستقلال والاستجابة للتغيير. أوصاف سلوكية 0–4 محلية للتجربة لا حدود CEFR رسمية.

القبول: مراجعان يقدران عينة مشتركة ويبحثان الاختلاف؛ no-evidence منفصل عن 0، ولا تُجمع درجة النطق مع إتقان الأنماط على نحو يخفي الضعف.

### QA-08-SYS-06 — Unit checks and progression
64 وحدة B1–C2 لها سؤال استماع واحد وتطبيق؛ 22 وحدة Pre-A1/A1/A2 تعتمد تطبيق آخر درس بدل مراجعة استماع وحدة في المصدر. print.cjs:114-119 يعيد أول تدريب من كل درس.

التطوير: إضافة مراجعة تراكمية مستقلة لكل وحدة تتضمن مخرجات من كل درس، ولا تعتبر إعادة السؤال الأول اختبار نقل. دعم بصري ملائم للمبتدئ.

القبول: 86 وحدة لها مهام قصيرة متنوعة وتقييم تطبيق وعودة لمتطلبات سابقة؛ تمييز مراجعة الذاكرة عن تقييم الإتقان.

### QA-08-SYS-07 — Listening separation
print.cjs:103 يعرض رابط Open listening and script، والمصدر يصرح بالاستماع مع مدرس أو شريك؛ يجب فصل النص عند القياس المستقل.

التطوير: Assessment mode: audio before transcript, replay policy by task, alternate accessible accommodations, record reading vs listening evidence separately.

القبول: عدم تسريب النص أو الإجابة أثناء الاختبار، وتسجيل مرات الاستماع/المساعدة؛ راجع QA-05 واستدراكه. لا تدّع تشغيل الصوت قبل الاختبار الفعلي.

### QA-08-SYS-08 — Independent vs supported
capstone وactivities يحتويان بالفعل على changed situation وrecall؛ يلزم دليل محدد لطبيعة الدعم وتاريخ المهمة والجديد منها.

التطوير: سجل attempt: taskVersion, patternIds, learnerResponse, mode, cueCount, transcriptVisible, feedbackBeforeAnswer, assessor, evidence, confidence; لا تخزن التسجيل إلا بموافقة.

القبول: لا يصنف أداء موجه أو بعد عرض الحل كإتقان مستقل، وإعادة الاختبار بموقف مختلف محفوظ المصدر.

### QA-08-SYS-09 — Delayed mastery
جدول 1/3/7/14 ظاهر في print.cjs:110؛ لا يثبت أنه سجل نتائج مؤجلة على مستوى النمط.

التطوير: ربط كل نمط بمراجعات مؤجلة قابلة للتكيف، ومهمة انتقال جديدة، وإرجاع حالة يحتاج مراجعة عند تراجع الأداء.

القبول: تثبت اختبارات محلية للتعرف والفهم والاسترجاع والإنتاج والنقل والاحتفاظ دون ادعاء أن الفواصل معيار علمي ثابت لجميع المتعلمين؛ تكامل QA-09.

### QA-08-SYS-10 — Book exit coverage
Pre-A1/A1/A2 تسعة أسئلة ختامية مغلقة لكل كتاب؛ الثمانية الأخرى 20 لكل كتاب. المشاريع موجودة لكنها تحتاج مخطط قياس مستقل.

التطوير: عينات متعددة لكل مهارة حسب المستوى؛ forms A/B، بنود محفوظة للاختبار، مشروع وأداء غير محضر، تقييم وساطة متى انطبق.

القبول: لا يسمح بنجاح من بند واحد أو نسبة مجموع فقط؛ معايير قرار محلية تُعاير بالبيانات ومراجعة الخبراء.

### QA-08-SYS-11 — Duplicate/reuse governance
ثماني مجموعات أسئلة متطابقة في Guided (لا تعارض في المفاتيح بعد التطبيع)، وهو مقبول للتدوير لكنه قد يسرب بنود اختبار الخروج.

التطوير: وسم reactivation/reuse وإخراج بنود الامتحان من مخزون التدريب أو بناء نسخ موازية؛ trace item lineage.

القبول: تقرير تكرارات نصية ودلالية، وعدم استخدام السؤال المدرب نفسه دليلاً وحيدًا على النقل.

### QA-08-SYS-12 — Fairness, accessibility, privacy
المهام تحتوي سياقات رقمية ومهنية وتقييم صوتي؛ لا يتضح من المصادر المفحوصة بروتوكول موحد للتيسيرات والخصوصية والمراجعة.

التطوير: توفير بدائل مكافئة لا تغير المهارة المقاسة، وتفريق غياب الجهاز/الوقت/الإتاحة من ضعف اللغة؛ عدم مطالبة ببيانات شخصية؛ consent/retention/delete recording.

القبول: اختبارات قارئ الشاشة واتجاه العربية والتشغيل وإعادة المحاولة، ومراجعة انحياز السياقات واللهجات؛ حفظ الحد الأدنى من البيانات.

### QA-08-SYS-13 — Calibration and release gate
لا تتوافر هنا بيانات تجريبية عن صعوبة البنود أو ثبات التصحيح أو اتساق المقيمين؛ لا اعتماد أكاديمي نهائي.

التطوير: تجربة متعلمين من فئات مختلفة بإذنهم؛ تحليل أداء البنود ومعدلات البدائل والالتباس، اتفاق المقيمين، تعديل العتبات، تحقق CEFR بشواهد خارجية عند الحاجة.

القبول: حفظ النسخ والتعديلات ومبرراتها؛ إغلاق الأخطاء المثبتة، مراجعة كل مفتاح، فحص تجريبي فعلي، والإفصاح عن حدود الاستدلال قبل أي شهادة.

### QA-08-SYS-14 — Runtime answer handling verification
لم يُفحص محرك تصحيح التطبيق الفعلي في هذه المرحلة؛ لا يمكن استنتاج سلوك الواجهة من بنية البيانات وحدها.

التطوير: اختبر مسارات درس/ممارسة/استماع/محادثة واختبار ختامي، مع أمثلة إجابات صحيحة ومتنوعة وخاطئة جزئيًا، خاصة النص الحر والـ slash.

القبول: اختبارات end-to-end تثبت عدم تسريب الإجابات، عدم رفض جواب صحيح، وعدم قبول معنى مخالف؛ المراجع البشري يحسم الحالات غير الواضحة.

### QA-08-SYS-15 — Pattern assessment trace
model.cjs:101-108 يتحقق من cloze حرفي بكلمة واحدة فقط، و:136-138 يسند الاسترجاع والنقل على مستوى الدرس والمراجعة معلقة.

التطوير: مصفوفة patternId × evidenceType × assessmentItemId؛ كل نمط يربط بدليل مخصص أو علاقة تعليمية موثقة دون مساواة وجود الجملة بالإتقان.

القبول: حفظ كافة روابط الأرشيف QA-07؛ أي حالة unsupported تبقى مفتوحة، واختبار سلوك التغذية الراجعة والانتقال بعد تغيير النمط.

## التحقق والحدود
- لم تُشغّل التسجيلات ولا التطبيق ولا اختبارات E2E، ولم تراجع صفحات PDF الأصلية أو تُجرَ تجارب متعلمين أو معايرة. لا ادعاء خلو المنهج من الأخطاء. مراجعة دلالية كاملة لأسئلة القراءة والاستماع، مراجعة الإجابات المفتوحة، تدقيق مخزون المحادثات، وربط كل نمط ومخرج بدليل أداء: تبقى بوابات اعتماد مفتوحة.
- مصدر المقارنة: ملفات content/curriculum/*.json بالبصمات في Coverage، وlearning-design.cjs (63a01554d76cf5520b929e3744b13a020cec2948)، print.cjs (29e856b3abc65735f470d5c85888c305cca13321)، model.cjs (dd449474385f579cc1fddb3d8f146d2f41ad00e9). الفحص لا يغير المصادر؛ لا تستخدم هذا التقرير لفرض صياغة واحدة على سؤال مفتوح.
- مصادر الجودة: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors | https://www.cambridgeenglish.org/research/academic/quality/ | https://www.cambridgeenglish.org/english-research-group/validity-and-validation/testcycle.aspx | https://www.iltaonline.com/page/ILTAGuidelinesforPractice2024 | https://www.alte.org/Setting-Standards. إطار CEFR والجهات المختصة مراجع تصميم وتحقيق وليست اعتمادًا لهذه المادة.
