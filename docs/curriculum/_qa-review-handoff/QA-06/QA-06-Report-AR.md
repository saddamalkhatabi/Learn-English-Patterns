# QA-06 — مراجعة المحادثات والتفاعل اللغوي

تاريخ المراجعة: 2026-12-06. المصدر: مستودع Learn-English-Patterns؛ بصمات Git blob في Manifest. تمت قراءة الحوارات والأنشطة الشريكية للكتب الأحد عشر وفحص الحقول آلياً. لم تُعدّل الملفات.

## الحصر
344 حواراً نموذجياً و344 نشاطاً شريكياً؛ 1902 مداخلة، 12241 كلمة وفق الفصل بالمسافة (يشمل علامات قد تظهر منفصلة). لا نقص في الحقلين ولا تكرار حرفي داخل الكتاب ولا تعاقب لدور واحد مرتين متتاليتين. لا يعني ذلك ضمان جودة الحوار. 256 حواراً من B1.1 إلى C2.2 كل منها ست مداخلات. مختبر المحادثة المولد موجود بالفعل ويحتاج فحصاً مستقلاً.

|المستوى|الدروس|المداخلات|متوسط الكلمات|مدى المداخلات|
|---|---:|---:|---:|---|
|pre-a1|24|104|14.08|4–6|
|a1|32|134|18.53|4–6|
|a2|32|128|25.75|4–4|
|b1-1|32|192|38.41|6–6|
|b1-2|32|192|40.31|6–6|
|b2-1|32|192|42.84|6–6|
|b2-2|32|192|38.34|6–6|
|c1-1|32|192|44.12|6–6|
|c1-2|32|192|41.19|6–6|
|c2-1|32|192|43.72|6–6|
|c2-2|32|192|38.75|6–6|

## النتائج
39 ملاحظة موضعية: 4 خلل تداولي/تعليمات محدد، 31 تحسيناً، 4 قراراً سياقياً. 11 ملاحظة نظامية منفصلة؛ لا تجمعها مع الأخطاء المؤكدة. الخطورة الموضعية: {'Medium': 29, 'Low': 10}. الحالات المقترحة ليست اعتماداً نهائياً ولا كلها أخطاء لغوية.

### QA-06-001 — FND-02 — enhancement / Medium

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-02].dialogue`
- الحالي: Pen. | Say it again, please. | Pen. P-E-N. | Thank you.
- الملاحظة: التهجئة تحدث دون أن يطلبها المتعلم رغم أن Spell it, please. من الأنماط المستهدفة.
- المقترح: Teacher: Pen. / Learner: Say it again, please. / Teacher: Pen. / Learner: Spell it, please. / Teacher: P-E-N. / Learner: Thank you.
- القبول: يمارس المتعلم طلب الإعادة والتهجئة بصورة مستقلة؛ استعمل بطاقات جديدة لا النموذج فقط.

### QA-06-002 — FND-07 — enhancement / Low

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-07].dialogue`
- الحالي: Where are you from? | I’m from Yemen. | I’m from Egypt. | Nice to meet you.
- الملاحظة: المحاورة مفهومة، لكن السؤال المتبادل غائب.
- المقترح: A: Where are you from? / B: I’m from Yemen. And you? / A: I’m from Egypt. / B: Nice to meet you.
- القبول: يستطيع الطرفان المبادرة والسؤال والرد باستخدام بلد خيالي.

### QA-06-003 — FND-09 — requires_context_decision / Medium

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-09].pair`
- الحالي: يخفي كل شريك عدداً من الأقلام أو البطاقات ثم يظهرها؛ يسأل الآخر عن العدد ويجيب.
- الملاحظة: لا يتضح من يعرف العدد ومتى تُكشف البطاقات؛ كشفها قبل السؤال قد يلغي الحاجة إلى التواصل.
- المقترح: أ يبقي 1–10 بطاقات مخفية ويعرف عددها. ب يسأل How many pens? ويسجل الإجابة، ثم يكشف أ البطاقات للتحقق. بدلا الدور.
- القبول: لا يرى السائل العدد قبل الإجابة؛ يتحقق الطرفان بعد الحديث.

### QA-06-004 — FND-10 — enhancement / Medium

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-10].dialogue`
- الحالي: What’s your number? | It’s five, two, zero. | Five, two, zero? | Yes.
- الملاحظة: قد يوحي عنوان أرقام الهاتف أن ثلاثة أرقام تمثل هاتفاً حقيقياً. النشاط يستخدم أربع خانات خيالية؛ وحّد المرجع.
- المقترح: What’s your practice code? / It’s five, two, zero, six. / Five, two, zero, six? / Yes. (أو علّم phone number ببطاقة رقم خيالي موسوم صراحةً).
- القبول: لا يطلب رقم هاتف حقيقي؛ يقرأ المتعلم أربع خانات ويؤكدها.

### QA-06-005 — FND-17 — enhancement / Medium

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-17].dialogue`
- الحالي: What do you do? | I study. | Do you read? | Yes. I read.
- الملاحظة: السؤال المجرد يفهم كثيراً سؤالاً عن المهنة؛ درس الأفعال اليومية يحتاج سياق وقت.
- المقترح: What do you do every day? / I study. / Do you read? / Yes, I do. I read.
- القبول: يفصل المتعلم سؤال الروتين من سؤال المهنة وفق السياق؛ لا يعتبر السؤال الأصلي غير نحوي.

### QA-06-006 — FND-18 — confirmed_pragmatic_or_task_defect / Medium

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-18].pair`
- الحالي: اعرض ساعات مرسومة؛ يسأل شريكك عن الساعة ويجيب، ثم يربطها بفعل يومي واحد.
- الملاحظة: التعليمات تسند السؤال والإجابة إلى الشريك نفسه ولا توضح توزيع الدورين.
- المقترح: أ يعرض ساعة ويسأل What time is it? ب يجيب ثم يقول فعلاً يومياً مرتبطاً بالوقت. يتبادلان الأدوار.
- القبول: كل طرف يسأل ويجيب مرة على الأقل؛ لا يرى الإجابة المكتوبة مسبقاً.

### QA-06-007 — FND-23 — enhancement / Low

- الموضع: `content/curriculum/pre-a1.json` / `lessons[id=FND-23].pair`
- الحالي: رد بالموافقة أو Sorry, no. ثم بدّل الأدوار.
- الملاحظة: الرفض صحيح لكنه قد يبدو حاداً دون سياق.
- المقترح: Yes, of course. / Sorry, you can’t. / Sorry, not now. بحسب الإذن والموقف؛ ابدأ بصيغتين فقط.
- القبول: يميز قبول الإذن من الرفض ويختار صيغة قصيرة ملائمة.

### QA-06-008 — A1-15 — enhancement / Low

- الموضع: `content/curriculum/a1.json` / `lessons[id=A1-15].dialogue`
- الحالي: Do you often watch TV? | No, I sometimes watch TV.
- الملاحظة: صحيح لكنه يحتاج فصل النفي عن درجة التكرار؛ صياغة أكثر طبيعية في المثال.
- المقترح: No, not often. I sometimes watch TV.
- القبول: يستطيع المتعلم التعبير عن تكرار مختلف دون اعتبار sometimes نفياً مطلقاً.

### QA-06-009 — A1-20 — enhancement / Medium

- الموضع: `content/curriculum/a1.json` / `lessons[id=A1-20].dialogue`
- الحالي: Here you are. | Can I pay by card?
- الملاحظة: المحادثة تنتهي بسؤال الدفع دون رد؛ بينما النشاط يتطلب إتمام الدفع.
- المقترح: أضف Waiter: Yes, of course. / Customer: Thank you. وأدرج فرعاً Cash only, sorry.
- القبول: ينهي المتعلم معاملة الدفع ويستجيب لعدم توفر وسيلة الدفع.

### QA-06-010 — A1-29 — enhancement / Medium

- الموضع: `content/curriculum/a1.json` / `lessons[id=A1-29].dialogue`
- الحالي: I’d like two tickets to Aden, please. | Single or return? | Single, please. When does the bus leave? | At ten thirty.
- الملاحظة: النشاط يتطلب معرفة الرصيف/موقف الانطلاق وتدوين البيانات؛ النموذج لا يوضح السؤال عنه.
- المقترح: أضف Which platform does it leave from? / Platform two. أو Where does it leave from? / Stand two. بحسب نوع المحطة.
- القبول: البطاقة النهائية تحوي الوجهة والعدد والوقت وموقف الانطلاق؛ يتأكد المسافر منها.

### QA-06-011 — A1-32 — requires_context_decision / Low

- الموضع: `content/curriculum/a1.json` / `lessons[id=A1-32].dialogue`
- الحالي: Hello, I’m Rami. Where is the café? | It’s next to the library. | Thanks. I’d like to meet you there at three. | Good idea. See you then.
- الملاحظة: طلب مقابلة شخص بعد سؤال الطريق قد يكون طبيعياً بين زملاء لا بين غرباء؛ عيّن العلاقة.
- المقترح: ضع سياقاً: زميلان التقيا لأول مرة في نشاط تعليمي. أو افصل سؤال الطريق عن دعوة الزميل.
- القبول: معرفة دور كل مشارك؛ لا يفهم المتعلم أن دعوة أي عابر جزء لازم من سؤال الطريق.

### QA-06-012 — A2-06 — enhancement / Medium

- الموضع: `content/curriculum/a2.json` / `lessons[id=A2-06].pair`
- الحالي: بطاقات مواقف: حقيبة ثقيلة، قلم مفقود، باب مغلق. رد بعرض مساعدة فوري ثم قدّم توقعاً بسيطاً.
- الملاحظة: البطاقات تتيح عروضاً، لكنها لا تعطي قرينة واضحة للتوقع؛ قد يختلق المتعلم نتيجة.
- المقترح: لكل بطاقة قرينة: حقيبة ثقيلة + زميل متعب؛ باب مغلق + موعد قريب. اطلب عرضاً ثم توقعاً مبنياً على القرينة؛ اقبل الاحتمال.
- القبول: يميّز القرار الفوري عن التنبؤ، وينتج استجابة مناسبة للمعطيات.

### QA-06-013 — A2-09 — enhancement / Medium

- الموضع: `content/curriculum/a2.json` / `lessons[id=A2-09].dialogue`
- الحالي: Yes. Which is more important to you?
- الملاحظة: الحوار المقارن جيد لكنه ينتهي بسؤال بلا اختيار رغم أن النشاط يتطلب اتفاقاً.
- المقترح: أضف Price matters more to me. Let’s take the blue one. / OK, it’s within our budget.
- القبول: يستطيع المتعلم إتمام قرار مختلف عندما تتغير الميزانية أو الوزن.

### QA-06-014 — A2-17 — enhancement / Medium

- الموضع: `content/curriculum/a2.json` / `lessons[id=A2-17].dialogue`
- الحالي: How far is it? | It takes about ten minutes to walk there.
- الملاحظة: مدة المشي إجابة طبيعية تقريبية للمسافة، لكن الدرس ينبغي أن يوضح الفرق بين المسافة والمدة.
- المقترح: How far is it? / About half a kilometre. / How long does it take to walk there? / About ten minutes.
- القبول: يفهم السؤالين ويختار وحدة المسافة أو الزمن المناسبة؛ اقبل المدة كإجابة تقريبية عرفية للمسافة.

### QA-06-015 — A2-19 — enhancement / Low

- الموضع: `content/curriculum/a2.json` / `lessons[id=A2-19].dialogue`
- الحالي: Could you move your bag, please? | Certainly. Here you are.
- الملاحظة: Here you are غالباً عند تقديم شيء، لا عند إزاحة الحقيبة إلا إذا سلّمها للمتكلم؛ المشهد جلوس.
- المقترح: Certainly. I’ll move it. There you go.
- القبول: يميز الإذن من طلب فعل ويختار جواباً يطابق حركة المشهد؛ نسّق QA-02-023/034 دون تكرار الصور.

### QA-06-016 — B11-06 — enhancement / Medium

- الموضع: `content/curriculum/b1-1.json` / `lessons[id=B11-06].dialogue`
- الحالي: Do you practice with anyone? | I’ve known my study partner since school.
- الملاحظة: الجواب يدل ضمنياً على وجود شريك لكنه لا يجيب مباشرةً.
- المقترح: Yes, with a friend. I’ve known my study partner since school.
- القبول: يجيب مباشرة ثم يضيف حالة مستمرة باستخدام present perfect.

### QA-06-017 — B11-12 — enhancement / Medium

- الموضع: `content/curriculum/b1-1.json` / `lessons[id=B11-12].dialogue`
- الحالي: Would you like me to help you plan the next steps?
- الملاحظة: النموذج يتوقف عند العرض رغم هدف التحقق من رغبة الشخص في المساعدة.
- المقترح: أضف Yes, that would help. / Thanks, but I’d rather try it myself first. كفرعين مقبولين.
- القبول: يختار المتعلم الموافقة أو الرفض ويحترم قرار الشريك دون فرض المساعدة.

### QA-06-018 — B11-15 — enhancement / Medium

- الموضع: `content/curriculum/b1-1.json` / `lessons[id=B11-15].dialogue`
- الحالي: Did you send the application? | I remember writing the message. | Did you attach the file? | Oh, I forgot to attach it! | Remember to include your name too. | Thanks. I’ll send it again.
- الملاحظة: إعادة الإرسال تفترض أنه أرسلها أصلاً؛ كتابة الرسالة لا تثبت ذلك.
- المقترح: Yes, I did. I remember writing the message yesterday. ... Oh, I forgot to attach the file! ... I’ll send it again with the attachment.
- القبول: تتضح الحالة الزمنية أولاً، ثم التذكر والنسيان والإجراء التصحيحي.

### QA-06-019 — B11-20 — enhancement / Low

- الموضع: `content/curriculum/b1-1.json` / `lessons[id=B11-20].dialogue`
- الحالي: It might be better to ask about the quiet room first. | Agreed. I’ll call today.
- الملاحظة: النموذج جيد؛ أضف استجابة لاحقة غير متوقعة لاختبار الاقتراحات.
- المقترح: Private update: The quiet room is booked. Ask for another option; agree a time and responsible person.
- القبول: لا يكفي تكرار agreed؛ يتكيف مع معلومة جديدة دون نص جواب.

### QA-06-020 — B12-08 — requires_context_decision / Medium

- الموضع: `content/curriculum/b1-2.json` / `lessons[id=B12-08].dialogue`
- الحالي: According to the official notice, only today's session is canceled. | So the course continues tomorrow? | Yes, that's what the coordinator confirmed.
- الملاحظة: تأكيد المنسق يظهر فقط في الرد الأخير. ليس خطأ، لكن ينبغي أن تتضمن بطاقة الدليل تأكيداً مستقلاً لتجنب استنتاج الاستمرار من الإلغاء وحده.
- المقترح: بطاقة A: جلسة اليوم ملغاة. بطاقة B: المنسق يؤكد جلسة الغد في موعدها. انقل كل معلومة مع مصدرها.
- القبول: لا ينسب المتعلم استئناف الغد إلى الإعلان وحده؛ يوضح المصدر.

### QA-06-021 — B12-11 — enhancement / Medium

- الموضع: `content/curriculum/b1-2.json` / `lessons[id=B12-11].dialogue`
- الحالي: Have the chairs been delivered? | Yes, but the desks haven’t been assembled yet.
- الملاحظة: الرد صحيح؛ الفرق بين chairs وdesks ليس ظاهراً في بطاقة حالة المشروع.
- المقترح: استخدم جدولاً منفصلاً للكرسي والمكتب وجهاز العرض؛ أجِب Yes, they have. But the desks haven’t been assembled yet.
- القبول: يسأل المتعلم عن كل عنصر ويحدد المنجز والمعلق دون خلط.

### QA-06-022 — B12-25 — enhancement / Medium

- الموضع: `content/curriculum/b1-2.json` / `lessons[id=B12-25].dialogue`
- الحالي: I’d appreciate it if you could arrange the exchange today.
- الملاحظة: طلب الإجراء في النهاية بلا نتيجة، بينما المهمة تشترط اتفاقاً وتأكيداً.
- المقترح: Staff: I can exchange it today if the size is in stock. / Customer: Could you check, please? ثم بطاقة تأكيد أو بديل.
- القبول: يستكمل الشريكان حل الشكوى ويثبتان شرط التوفر دون وعد غير مؤكد.

### QA-06-023 — B21-20 — enhancement / Medium

- الموضع: `content/curriculum/b2-1.json` / `lessons[id=B21-20].pair`
- الحالي: رتبوا أربع أفكار لحجة متماسكة: غرض، إجراء، فائدة إضافية، نتيجة. اقرأوا نص بعضكم وحددوا الروابط المنطقية.
- الملاحظة: نشاط مفيد لكنه يركز على القراءة والتحليل؛ يحتاج اختباراً تفاعلياً مستقلاً للروابط.
- المقترح: أ يقدّم مقترحاً شفهياً، ب يطلب توضيح الغرض والنتيجة، ج يختبر رابطة منطقية؛ يعيد أ الصياغة.
- القبول: لا تقتصر المهمة على قراءة النص؛ يرد المتعلم على سؤال غير متوقع.

### QA-06-024 — B21-30 — enhancement / Low

- الموضع: `content/curriculum/b2-1.json` / `lessons[id=B21-30].dialogue`
- الحالي: So there will be no lost forms? | Not necessarily. The system still needs a final upload.
- الملاحظة: الرد مناسب؛ أضف تحققاً من فهم المتلقي للإجراء، لأن الهدف وساطة.
- المقترح: A: So I need to upload it when I reconnect? / B: Exactly. Wait for the confirmation.
- القبول: يحافظ المتعلم على شرط الرفع النهائي ويعيده بلغته دون ضمان غير مثبت.

### QA-06-025 — B22-06 — confirmed_pragmatic_or_task_defect / Medium

- الموضع: `content/curriculum/b2-2.json` / `lessons[id=B22-06].dialogue`
- الحالي: When will you discuss the figures? | After the overview: turning now to costs.
- الملاحظة: يجمع الرد تخطيط عرض مستقبلي مع إشارة انتقال تُستعمل في عرض جارٍ دون تمييز الاقتباس.
- المقترح: After the overview. I’ll say, “Turning now to costs, ...” ثم نموذج عرض قصير مستقل.
- القبول: يميز بين شرح خطة العرض وتنفيذ الانتقال أثناء العرض.

### QA-06-026 — B22-25 — enhancement / Medium

- الموضع: `content/curriculum/b2-2.json` / `lessons[id=B22-25].pair`
- الحالي: تبادلوا رسائل طلب وتأكيد حجز افتراضي، ثم راجعوا وضوح الغرض والموعد والمرجع والإجراء المطلوب.
- الملاحظة: ممارسة كتابية تفاعلية جيدة؛ أضف رسالة متابعة غير متوقعة بدلاً من تبادل رسالة واحدة.
- المقترح: أ يرسل طلباً ناقصاً، ب يستوضح المرجع والموعد، أ يصحح؛ ب يؤكد أو يطرح موعداً بديلاً.
- القبول: تتصل كل رسالة بما سبق وتكتمل المعاملة، مع حفظ النص لأغراض التقييم.

### QA-06-027 — C11-25 — enhancement / Medium

- الموضع: `content/curriculum/c1-1.json` / `lessons[id=C11-25].dialogue`
- الحالي: The second group has not spoken. | We have not yet heard from them.
- الملاحظة: الحديث يصف عدم مشاركة المجموعة دون إظهار مساهمتها فعلياً في النموذج.
- المقترح: أضف متحدث C من المجموعة الثانية يقدم تحفظاً، ثم يطلب الميسر من المجموعة تلخيصه بدقة.
- القبول: يمارس المتعلم تسليم الدور وضم مساهمة جديدة إلى الخلاصة؛ لا يُفسر الصمت كموافقة.

### QA-06-028 — C11-31 — enhancement / Low

- الموضع: `content/curriculum/c1-1.json` / `lessons[id=C11-31].dialogue`
- الحالي: Have you tested the offline option? | To return to your question, we have not yet tested it.
- الملاحظة: العودة للسؤال مناسبة بعد استطراد، لكن السؤال جاء مباشرة بلا استطراد في النموذج.
- المقترح: أضف سؤالاً جانبياً وإجابة قصيرة ثم To return to your earlier question, ...
- القبول: يستخدم النمط لاستعادة مسار سابق لا بوصفه حشواً آلياً.

### QA-06-029 — C12-12 — confirmed_pragmatic_or_task_defect / Medium

- الموضع: `content/curriculum/c1-2.json` / `lessons[id=C12-12].dialogue`
- الحالي: I needed a clearer explanation. | That was not my intention, but I understand your concern.
- الملاحظة: That قد يعود إلى حاجة المخاطب إلى شرح أوضح، في حين أن النية المقصودة هي عدم إظهار الاستخفاف.
- المقترح: I thought you were dismissing my concern. / That was not my intention. I should have explained the timing issue more clearly.
- القبول: تتضح الإحالة وتُصلح الدلالة دون إنكار أثر الرسالة.

### QA-06-030 — C12-17 — enhancement / Medium

- الموضع: `content/curriculum/c1-2.json` / `lessons[id=C12-17].dialogue`
- الحالي: Do the reports contradict each other? | Whereas one measures attendance, the other examines performance.
- الملاحظة: جواب يوضح اختلاف المقاييس، لكن لا يصرح بالنتيجة المطلوبة.
- المقترح: Not necessarily. Whereas one measures attendance, the other examines performance. We need to compare like with like.
- القبول: يجيب المتعلم عن التعارض دون مساواة اختلاف المقاييس بالتناقض.

### QA-06-031 — C12-27 — enhancement / Medium

- الموضع: `content/curriculum/c1-2.json` / `lessons[id=C12-27].dialogue`
- الحالي: Before we settle on a plan, let us hear from the affected teams.
- الملاحظة: النموذج يتوقف عند دعوة الفرق بينما النشاط متعدد الأدوار؛ أضف تحققاً من مشاركة الفرق.
- المقترح: C: Our team can provide support, but not before Tuesday. / Facilitator: So support is agreed in principle; timing remains open. Is that right?
- القبول: يسجل الميسر الاتفاق المشروط والخلاف ويطلب التأكيد من طرف ثالث.

### QA-06-032 — C21-11 — enhancement / Medium

- الموضع: `content/curriculum/c2-1.json` / `lessons[id=C21-11].dialogue`
- الحالي: Could we move the briefing? | The request is for a close colleague. | Any chance of moving it? | That suits an informal exchange. | What about the formal notice? | For the avoidance of doubt, the earlier deadline remains in force.
- الملاحظة: مقارنة أساليب مفيدة لكنها تبدل غرض الرسالة من نقل موعد إلى تأكيد موعد نهائي.
- المقترح: قدّم نفس طلب تغيير الموعد بصيغة زميل وصيغة رسمية؛ ثم اجعل تأكيد استمرار الموعد السابق مثالاً مستقلاً.
- القبول: يغير السجل دون تغيير المطلوب أو إضافة التزام؛ يفرق الطلب عن الإشعار.

### QA-06-033 — C21-12 — requires_context_decision / Medium

- الموضع: `content/curriculum/c2-1.json` / `lessons[id=C21-12].dialogue`
- الحالي: You suggested expanding the trial. | That was not quite what I had in mind. | By expansion, I mean one extra site. | If by expansion you mean one extra site, then we agree.
- الملاحظة: تبادل الأدوار قد يجعل صاحب تعريف expansion غير واضح؛ يحتاج تعيين أدوار ثابتة أو توضيح انتقال الملكية.
- المقترح: A: You want the service launched everywhere. / B: I may not have made myself clear. / A: You suggested expanding the trial. / B: By expansion, I mean one extra site. / A: If by expansion you mean one extra site, then we agree. / B: Exactly.
- القبول: يتتبع المتعلم صاحب المقترح وصاحب التأويل والتصحيح؛ لا يخلط بين التفسيرين.

### QA-06-034 — C21-18 — enhancement / Medium

- الموضع: `content/curriculum/c2-1.json` / `lessons[id=C21-18].dialogue`
- الحالي: The discrepancy may be accounted for by different reporting periods. | What do we need to check? | Once the denominator is taken into account, we can compare the rates.
- الملاحظة: يطرح فترة التقرير ثم يذكر المقام فقط؛ كلاهما محتمل ومهم.
- المقترح: We need to align the reporting periods and check both denominators before comparing the rates.
- القبول: يطلب المعلومات اللازمة قبل التوفيق بين النتائج؛ لا يعتبر تغيير المقام وحده كافياً.

### QA-06-035 — C21-20 — enhancement / Low

- الموضع: `content/curriculum/c2-1.json` / `lessons[id=C21-20].dialogue`
- الحالي: What if the new evidence disagrees? | Should further evidence emerge, we will revise the recommendation.
- الملاحظة: الرد يوحي بتغيير التوصية مع أي دليل جديد حتى لو أكدها.
- المقترح: Should further evidence emerge, we will review the recommendation and revise it if warranted.
- القبول: يفصل المراجعة عن تغيير القرار؛ يحافظ على الشرط.

### QA-06-036 — C22-02 — confirmed_pragmatic_or_task_defect / Medium

- الموضع: `content/curriculum/c2-2.json` / `lessons[id=C22-02].dialogue`
- الحالي: Learners completed tasks faster after the redesign. | It may operate through clearer feedback.
- الملاحظة: It قد يعود إلى redesign أو التحسن أو آلية غير مذكورة؛ النموذج ينبغي أن يحدد العامل المفترض.
- المقترح: The redesign may operate through clearer feedback. أو The improvement may be due to clearer feedback.
- القبول: يحدد المتعلم الفرضية بوضوح ولا يحولها إلى حقيقة.

### QA-06-037 — C22-16 — enhancement / Medium

- الموضع: `content/curriculum/c2-2.json` / `lessons[id=C22-16].dialogue`
- الحالي: Before we move on, may we hear from others? | Some prefer written feedback. | We’ll collect that too.
- الملاحظة: نموذج جيد لكن لا تظهر مساهمة فعلية من الآخرين ولا كيفية دمجها.
- المقترح: أضف مساهمة مكتوبة من C تحفظ قيداً؛ يقرأ الميسر المعنى بعد إذن C ويثبت الاعتراض.
- القبول: تتعدد طرائق المشاركة، ويحفظ المحضر الاتفاق والخلاف وعدم الرد دون فرض الإجماع.

### QA-06-038 — C22-22 — enhancement / Low

- الموضع: `content/curriculum/c2-2.json` / `lessons[id=C22-22].dialogue`
- الحالي: Escalate requests exceeding the spending limit.
- الملاحظة: الرد لا يبرز only if المستهدف ويترك احتمال وجوب التصعيد لأسباب أخرى غير واضح.
- المقترح: Escalate spending requests only if they exceed the approved limit; other escalation rules still apply. إذا كان المقصود معياراً حصرياً لهذا النوع فقط.
- القبول: يحدد نطاق الشرط الضروري ويفرقه عن القواعد الأخرى؛ ينسق مع QA-05 ولا يكرر شرح النطق.

### QA-06-039 — C22-32 — enhancement / Medium

- الموضع: `content/curriculum/c2-2.json` / `lessons[id=C22-32].pair`
- الحالي: اعرضوا ملفات الإنجاز في مجموعات، واطلبوا من زميل تطبيق دليل صغير من مشروعكم دون شرح إضافي، ثم حسّنوا الدليل بناء على تجربته.
- الملاحظة: اختبار النقل جيد؛ أضف محاورة مرتجلة مستقلة بعد التجربة لتمييز نقل المعرفة من أداء الشرح المعد مسبقاً.
- المقترح: بعد التطبيق، يطلب الزميل توضيح حالة جديدة غير متوقعة؛ يبرر صاحب الدليل قراره ويعدل القاعدة ويعيد اختبارها.
- القبول: يحفظ دليل على الأداء الأول المستقل ثم الأداء بعد التغذية الراجعة؛ لا يخلط بينهما.

## الملاحظات النظامية

### QA-06-SYS-001 — تدرج المحادثات النموذجية يتوقف عند ست مداخلات

- الحالة: enhancement / High
- الدليل: 256/256 من B1.1 إلى C2.2 ست مداخلات؛ متوسط C2.2 = 38.75 كلمة مقابل 42.84 في B2.1. توجد بالفعل أنشطة ومشاريع ومختبر محادثة.
- الإجراء: احتفظ بالحوار الموجز، وأضف امتدادات متدرجة تشمل الحوار متعدد الأدوار والتفاوض والعودة لمسار الحديث والمواقف الجديدة. لا تعتمد طول النص معياراً وحيداً.
- القبول: لكل وحدة متقدمة نموذج ممتد واحد على الأقل واختبار مستقل، مع توثيق الوظيفة وتعقيد المعطيات.
- التنسيق: QA-07, QA-08

### QA-06-SYS-002 — قوالب الاسترجاع والتفاعل عامة عبر الدروس

- الحالة: confirmed_design_gap / High
- الدليل: content/curriculum/learning-design.cjs:159–180: activities(lesson, level) لا تستخدم lesson داخل جسمها؛ group/transfer/recall/fluency تتفرع بحسب band فقط.
- الإجراء: احتفظ بالقوالب كخيار احتياطي. أضف task-specific overrides وحقول scenario/roleCards/hiddenFacts/goal/successCriteria/variants.
- القبول: لكل درس بطاقة مختلفة جوهرياً حسب الهدف، وتوليد أنشطة دون تكرار حرفي آلي؛ تحقق من توافق الكتب والتطبيق.
- التنسيق: QA-09, QA-11

### QA-06-SYS-003 — غياب بنية معيارية لبطاقات الأدوار وفجوات المعلومات في المصدر الخام

- الحالة: enhancement / High
- الدليل: جميع 344 pair نصوص عربية حرة؛ أمثلة A1-03 وA1-10 وB11-17 فجوات جيدة لكن التوزيع يعتمد على تحضير المعلم.
- الإجراء: حوّل المقترحات إلى مواد قابلة للتنفيذ؛ دور A/B/C، ما يعرفه كل دور، معلومة مخفية، نتيجة قابلة للتحقق. لا تستبدل النص الأصلي.
- القبول: يمكن لمتعلمين تنفيذ المهمة من بطاقتين دون ابتكار البيانات أو كشف إجابات بعضهما؛ بديل فردي.
- التنسيق: QA-11

### QA-06-SYS-004 — اختبار انتقال الأنماط ليس مثبتاً على مستوى كل نمط

- الحالة: requires_review / High
- الدليل: scripts/curriculum/model.cjs:138 retrieval وproductiveTransfer = lesson-level؛ assessment=review-pending. 1032 موضع نمط.
- الإجراء: خريطة evidence لكل نمط: التعرف، الاستعمال المقيد، الاسترجاع، الاستعمال في مهمة جديدة، إعادة اختبار متأخرة. اقبل بدائل طبيعية تحقق الغرض.
- القبول: 1032/1032 مواقع مصنفة ومربوطة بمهمة أو سبب موثق لعدم اختبارها؛ لا تستخدم التطابق الحرفي وحده.
- التنسيق: QA-03, QA-08, QA-09

### QA-06-SYS-005 — مختبر المحادثة المولد يحتاج تحققاً مستقلاً

- الحالة: requires_review / High
- الدليل: model.cjs:12,55,160–163,196 يربط public/pattern-conversations.json عبر الأنماط المرتبطة؛ print.cjs:37–42,81,126–131 يعرض محادثات إضافية.
- الإجراء: جرد public/pattern-conversations.json وconversationIndex وshortConversations وdialogueBridge؛ اختبر المعنى والروابط والصوت وتطابق مستوى الدرس.
- القبول: لكل رابط مطابقة وظيفية وسياقية لا مجرد تطابق نمط؛ تقرير تغطية و404/وسائط، وفحص PDF والتطبيق.
- التنسيق: QA-02, QA-03, QA-05, QA-11

### QA-06-SYS-006 — التفاعل الرقمي والوساطة عبر القنوات

- الحالة: enhancement / Medium
- الدليل: أمثلة رسائل A2-07 وB12-25 وB22-25 موجودة؛ الحوار النموذجي في المصادر الخام غالباً تبادل مباشر A/B؛ لا يثبت ذلك غياب التفاعل الرقمي في التطبيق.
- الإجراء: أضف سلسلة محادثات كتابية/صوتية متعددة المداخلات تشمل متابعة، توضيح، سوء فهم، إسناد، مواعيد وخصوصية حسب المستوى.
- القبول: رسائل مترابطة لا جمل معزولة؛ تقويم مستقل للأداء الرقمي والشفهي حيث يلائم الهدف.
- التنسيق: QA-07, QA-08, QA-10

### QA-06-SYS-007 — توزيع المبادرة وإدارة الأدوار

- الحالة: enhancement / Medium
- الدليل: الأدوار في جميع الكتب A/B أو Teacher/Learner؛ C1.1 يضم C أيضاً. توجد أنشطة مجموعات جيدة.
- الإجراء: أضف أدواراً محددة وظيفياً، بدء الحوار وإنهاؤه، مقاطعة مهذبة، طلب دور، إحالة السؤال، إصلاح الفهم؛ تبديل الأدوار.
- القبول: لكل وحدة مهام تقيس المبادرة والاستجابة والتعاون؛ في المتقدم طرف ثالث له معلومة أو اعتراض حقيقي.
- التنسيق: QA-07, QA-08

### QA-06-SYS-008 — السيناريوهات في المستويات المتقدمة تميل إلى العمل والتعليم والتقييم

- الحالة: enhancement / Medium
- الدليل: عينات C11–C22: تقارير ومشروعات وخدمات ومناقشة أدلة؛ يوجد سرد واستعارة ومقابلات.
- الإجراء: وسع المواقف اليومية والاجتماعية والسفر والحياة الرقمية والفنون والقصص والعلاقات العامة والأكاديمية، مع الحفاظ على العمق والتنوع العمري.
- القبول: مصفوفة مجالات CEFR عبر personal/public/educational/occupational وملاءمة العمر، وتكرار الوظائف عبر سياقات جديدة.
- التنسيق: QA-07, QA-10

### QA-06-SYS-009 — التقييم الحالي يذكر معايير عامة دون إثبات تطبيقها

- الحالة: requires_review / High
- الدليل: learning-design.cjs:182–187: task and meaning, target language, interaction or mediation, independent response to change؛ print.cjs:141–142 يطبعها.
- الإجراء: عرّف مؤشرات أداء قابلة للملاحظة وسلالم درجات مع أمثلة حدودية، وسجل مقدار المساعدة. فصل التقييم التكويني من اعتماد المستوى.
- القبول: تقويم تفاعلي مستقل ومراجعة بشرية وعينات معايرة؛ لا تمنح إتقاناً بمجرد إكمال حوار.
- التنسيق: QA-08, QA-12

### QA-06-SYS-010 — المحادثة الفردية والخصوصية وإتاحة الوصول

- الحالة: enhancement / Medium
- الدليل: أنشطة pair والمشاريع تفترض شريكاً؛ FND-07 وA1-03 وغيرهما تحفظ الخصوصية؛ C22-16 يتيح الامتناع أو الكتابة.
- الإجراء: وفّر شريكاً آلياً بخطوات قابلة للتحقق وبطاقات خيالية، اختيار كتابة أو كلام، موافقة قبل التسجيل، عدم إجبار على المعلومات الشخصية.
- القبول: بديل مكافئ هدفياً للمتعلمين منفردين، فصل دليل الأداء الشفهي عن النصي، وعدم تسجيل دون إذن.
- التنسيق: QA-05, QA-11

### QA-06-SYS-011 — إغلاق المعاملة وإصلاح سوء الفهم

- الحالة: enhancement / Medium
- الدليل: A1-20 وB12-25 وB11-12 تنتهي قبل الرد الأخير على الطلب/العرض؛ توجد نماذج إصلاح جيدة في B12-26 وC12-12.
- الإجراء: أضف نتيجتين بديلتين للمهام التي تحتاج إغلاقاً، وموقف تغيير مفاجئ وتأكيد فهم في المهام المناسبة؛ لا تطل كل تبادل قصير.
- القبول: ينهي المتعلم الهدف ويستجيب لرفض/بديل، ويطلب التوضيح عند الحاجة لا آلياً.
- التنسيق: QA-06, QA-08

## المراجع والحدود

- [Council of Europe, CEFR Companion volume (2020)](https://book.coe.int/en/education-and-modern-languages/8150-common-european-framework-of-reference-for-languages-learning-teaching-assessment-companion-volume.html) — مرجع التفاعل والوساطة والتدرج؛ ليس اعتماداً للمنهج.
- [Council of Europe, Mediation](https://www.coe.int/en/web/common-european-framework-reference-languages/mediation) — التفاعل الاجتماعي وبناء المعنى.
- [Council of Europe, Online interaction](https://www.coe.int/en/web/common-european-framework-reference-languages/online-interaction) — التفاعل الرقمي.
- [British Council, Information gap activity](https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/d-h/what-information-gap-activity?page=2) — ضرورة تبادل معلومات غير مشتركة لإتمام المهمة.
- [British Council, A task-based approach](https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/task-based-approach) — المهمة التواصلية واستعمال اللغة المستهدفة وما تعلم سابقاً.

- PDF page numbers not reverified; use exact lesson ID and source locator.
- No live application/audio/learner trial, generated short conversations not exhaustively read.
- Qualitative source screening does not certify every linguistic choice; all changes proposed, not applied.
- Word counts whitespace-token counts; length not a CEFR measure.
- Full 1032 pattern-to-task semantic alignment and CEFR descriptor matrix deferred to QA-07/08/09.
