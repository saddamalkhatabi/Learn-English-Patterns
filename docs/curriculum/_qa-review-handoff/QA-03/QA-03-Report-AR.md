# QA-03 — القواعد والأنماط

الإصدار: 2026.12-rc2. مراجعة مستقلة عن QA-01 وQA-02. لا تعد الملاحظات غير المسجلة اعتمادًا نهائيًا.

## نتائج الحصر

11 كتابًا، 1005 صفحة، 344 درسًا، 1032 موضعًا، 320 فقرة Build and compare. 90 ملاحظة على الكتب و8 على الأرشيف.

التطابق الحرفي بين مثال النمط ومثال الأرشيف: 7 موضعًا، 5 معرف أرشيف. لا يدل غياب التطابق على عدم التغطية الدلالية. عدد الأمثلة المميزة بعد التطبيع 1000.

## المنهجية

استخراج نصوص PDF الأصلية بمواقع الصفحات وتقسيم البطاقات حسب الخط العريض وعناوين المعنى. قراءة قوائم الأنماط وفحص القواعد الموضعية؛ فصل خلل القالب عن الجملة غير النحوية وعن تحسين التوسعة. مقارنة الأرشيف عبر مطابقة المثال بعد تطبيع الترقيم والحالة؛ المقارنات الدلالية المختارة في PATTERN-FAMILIES. النص العربي الخام قد يتأثر باتجاه الكتابة؛ تحقق من JSON الأصلي قبل التعديل.

## الملاحظات

### QA-03-001 — FND-01 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-01].patterns[2] — PDF 4

الحالي: It’s a + word.

المثال: It’s a book.

الملاحظة: word يسمح بصفة أو فعل؛ مثال صحيح لكن خانة التوليد غير صحيحة. اشرح a/an تدريجيًا بحسب الصوت.

التصحيح المقترح: It’s a/an + singular countable noun.

معيار القبول: It’s a book. / It’s an egg. / reject It’s a water. (mass sense)

الدليل: evidence/pre-a1-p004.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-002 — FND-03 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-03].patterns[0] — PDF 8

الحالي: Is it + a word?

المثال: Is it a pin?

الملاحظة: صيغة Is it + a word لا تحدد الفئة، وتوحي بأن السؤال عن كلمة. المطلوب تعريف الشيء.

التصحيح المقترح: Is it a/an + singular countable noun?

معيار القبول: Is it a pin? / Is it an apple?

الدليل: evidence/pre-a1-p008.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-003 — FND-03 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-03].patterns[2] — PDF 8

الحالي: It’s a + word.

المثال: It’s a fan.

الملاحظة: نفس تعميم FND-01؛ أصلح كل ظهور دون تغيير المثال.

التصحيح المقترح: It’s a/an + singular countable noun.

معيار القبول: It’s a fan. / It’s an umbrella.

الدليل: evidence/pre-a1-p008.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-004 — FND-05 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-05].patterns[0] — PDF 13

الحالي: Good + time.

المثال: Good morning.

الملاحظة: خانة time غير مقيدة؛ Good night غالبًا وداع لا تحية عند اللقاء؛ لا تولّد Good Monday.

التصحيح المقترح: Good morning / Good afternoon / Good evening.

معيار القبول: Good morning! / Good night! (farewell)

الدليل: evidence/pre-a1-p013.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-005 — FND-07 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-07].patterns[2] — PDF 17

الحالي: I’m a + noun.

المثال: I’m a student.

الملاحظة: الاسم قد يكون غير معدود أو جمعًا؛ a/an بحسب الصوت.

التصحيح المقترح: I’m a/an + singular countable noun (role/job).

معيار القبول: I’m a student. / I’m an engineer.

الدليل: evidence/pre-a1-p017.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-006 — FND-09 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-09].patterns[1] — PDF 22

الحالي: I have + number + noun.

المثال: I have two books.

الملاحظة: الصيغة لا تضبط الاتفاق بين العدد والاسم.

التصحيح المقترح: I have + whole number + countable noun (one + singular; zero or two and above + plural).

معيار القبول: I have one book. / I have two books. / reject two book.

الدليل: evidence/pre-a1-p022.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-007 — FND-10 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-10].patterns[1] — PDF 24

الحالي: It’s + digits.

المثال: It’s five, two, zero.

الملاحظة: الأرقام هنا معرّف يُقرأ رقمًا رقمًا، لا كمية عددية.

التصحيح المقترح: It’s + spoken sequence of digits (number identifier).

معيار القبول: It’s five, two, zero. vs five hundred and twenty.

الدليل: evidence/pre-a1-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-008 — FND-11 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-11].patterns[1] — PDF 26

الحالي: It’s a + color + noun.

المثال: It’s a red circle.

الملاحظة: الأداة تُختار حسب صوت الصفة التالية؛ لا حسب الاسم فقط.

التصحيح المقترح: It’s a/an + color adjective + singular countable noun.

معيار القبول: It’s a red circle. / It’s an orange circle.

الدليل: evidence/pre-a1-p026.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-009 — FND-12 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-12].patterns[1] — PDF 28

الحالي: This is a + adjective + noun.

المثال: This is a big bag.

الملاحظة: تعميم a دون an يخطئ مع صفة تبدأ بصوت علة.

التصحيح المقترح: This is a/an + adjective + singular countable noun.

معيار القبول: This is an old book. / This is a big bag.

الدليل: evidence/pre-a1-p028.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-010 — FND-13 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-13].patterns[0] — PDF 31

الحالي: This is + noun.

المثال: This is my bag.

الملاحظة: المثال يحوي محددًا possessive؛ توضيح خانة العبارة الاسمية يمنع حذف المحدد.

التصحيح المقترح: This is + noun phrase (e.g., my bag / a bag).

معيار القبول: This is my bag. / This is a bag.

الدليل: evidence/pre-a1-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-011 — FND-13 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-13].patterns[1] — PDF 31

الحالي: That is + noun.

المثال: That is my house.

الملاحظة: المثال my house عبارة اسمية لا اسم مجرد.

التصحيح المقترح: That is + noun phrase.

معيار القبول: That is my house. / That is a house.

الدليل: evidence/pre-a1-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-012 — FND-13 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-13].patterns[2] — PDF 31

الحالي: It’s a/an + noun.

المثال: It’s an apple.

الملاحظة: القيد المعدود المفرد مفقود في الصيغة.

التصحيح المقترح: It’s a/an + singular countable noun.

معيار القبول: It’s an apple. / reject It’s an advice.

الدليل: evidence/pre-a1-p031.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-013 — FND-14 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-14].patterns[1] — PDF 33

الحالي: He’s + noun/adjective.

المثال: He’s my brother.

الملاحظة: my brother عبارة اسمية؛ لا He’s brother في المعنى المقصود.

التصحيح المقترح: He’s + noun phrase / adjective.

معيار القبول: He’s my brother. / He’s tired.

الدليل: evidence/pre-a1-p033.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-014 — FND-14 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-14].patterns[2] — PDF 33

الحالي: She’s + noun/adjective.

المثال: She’s my mother.

الملاحظة: my mother عبارة اسمية؛ وضح المحدد.

التصحيح المقترح: She’s + noun phrase / adjective.

معيار القبول: She’s my mother. / She’s ready.

الدليل: evidence/pre-a1-p033.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-015 — FND-15 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-15].patterns[1] — PDF 35

الحالي: Where is + noun?

المثال: Where is the book?

الملاحظة: Where is يتطلب فاعلًا مفردًا هنا، لا جمعًا.

التصحيح المقترح: Where is + singular noun phrase?

معيار القبول: Where is the book? / Where are the books?

الدليل: evidence/pre-a1-p035.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-016 — FND-16 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-16].patterns[2] — PDF 37

الحالي: There is + noun.

المثال: There is a book on the table.

الملاحظة: تمييز there are للجمع وthere is للمفرد وغير المعدود.

التصحيح المقترح: There is + singular noun phrase or uncountable noun phrase.

معيار القبول: There is a book. / There is some water. / There are books.

الدليل: evidence/pre-a1-p037.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-017 — FND-17 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-17].patterns[0] — PDF 40

الحالي: I + verb.

المثال: I study.

الملاحظة: verb غير محدد؛ يجب تمييز الصيغة الأساسية عن الماضي وصيغة -ing.

التصحيح المقترح: I + base-form lexical verb (present simple affirmative).

معيار القبول: I study. / reject I studies.

الدليل: evidence/pre-a1-p040.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-018 — FND-18 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-18].patterns[1] — PDF 42

الحالي: At + time.

المثال: I wake up at six.

الملاحظة: الصيغة عبارة ظرفية والمثال جملة كاملة؛ فصل المثال المقصود عن قالب الجملة.

التصحيح المقترح: At + clock time (time phrase); I + base verb + at + time (sentence).

معيار القبول: at six / I wake up at six.

الدليل: evidence/pre-a1-p042.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-019 — FND-20 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-20].patterns[0] — PDF 46

الحالي: I can + verb.

المثال: I can read.

الملاحظة: تحديد bare infinitive بلا to أو -s.

التصحيح المقترح: I can + base verb.

معيار القبول: I can read. / reject I can to read.

الدليل: evidence/pre-a1-p046.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-020 — FND-20 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-20].patterns[1] — PDF 46

الحالي: I can’t + verb.

المثال: I can’t swim.

الملاحظة: نفس قيد الفعل بعد modal.

التصحيح المقترح: I can’t + base verb.

معيار القبول: I can’t swim. / reject I can’t swimming.

الدليل: evidence/pre-a1-p046.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-021 — FND-20 (enhancement, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-20].patterns[2] — PDF 46

الحالي: Can you + verb?

المثال: Can you write?

الملاحظة: قيد الفعل الأساسي مع السؤال.

التصحيح المقترح: Can you + base verb?

معيار القبول: Can you write? / reject Can you writes?

الدليل: evidence/pre-a1-p046.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-022 — FND-21 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/pre-a1.json — lessons[id=FND-21].patterns[1] — PDF 49

الحالي: I have + number + plural.

المثال: I have two books.

الملاحظة: القالب لا يحدد أن one لا يأتي مع الجمع.

التصحيح المقترح: I have + number (zero or two or more) + plural countable noun; one + singular noun.

معيار القبول: I have two books. / I have one book.

الدليل: evidence/pre-a1-p049.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-023 — A1-01 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-01].patterns[0] — PDF 4

الحالي: I am / I’m + noun.

المثال: I’m a student.

الملاحظة: المثال a student؛ اشرح أن الاسم المعدود المفرد يحتاج محددًا.

التصحيح المقترح: I am / I’m + noun phrase (identity).

معيار القبول: I’m a student. / I’m Omar.

الدليل: evidence/a1-p004.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-024 — A1-02 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-02].patterns[0] — PDF 6

الحالي: Are you + adjective/noun?

المثال: Are you ready?

الملاحظة: في سؤال الهوية لا يحذف محدد الاسم المعدود.

التصحيح المقترح: Are you + adjective / noun phrase?

معيار القبول: Are you ready? / Are you a student?

الدليل: evidence/a1-p006.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-025 — A1-03 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-03].grammar_en/grammar_ar/contrast — PDF 8

الحالي: Question words come first. With be, invert the subject and verb.
. يتقدم الفعل على الفاعلbe أداة السؤال في البداية. مع
You are from Yemen. → Where are you from?

المثال: 

الملاحظة: القاعدة الحالية عامة أكثر من اللازم. لا تُثقل A1؛ ضع قيد these questions وأحل للدرس المتقدم.

التصحيح المقترح: In these non-subject wh-questions, the question phrase comes first and be precedes the subject; subject questions do not require inversion.

معيار القبول: Where are you from? / Who is ready?

الدليل: evidence/a1-p008.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/questions-wh



### QA-03-026 — A1-09 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-09].patterns[0] — PDF 22

الحالي: There is + singular noun.

المثال: There is a kitchen.

الملاحظة: القاعدة تقصد المفرد؛ غير المعدود له نفس الاتفاق.

التصحيح المقترح: There is + singular noun phrase (or uncountable noun phrase).

معيار القبول: There is a chair. / There is some rice.

الدليل: evidence/a1-p022.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-027 — A1-10 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/a1.json — lessons[id=A1-10].patterns[1] — PDF 24

الحالي: It’s/They’re + preposition.

المثال: They’re on the table.

الملاحظة: المثال on the table ليس preposition وحده؛ الخانة ناقصة.

التصحيح المقترح: It’s / They’re + prepositional phrase of place.

معيار القبول: They’re on the table. / reject They’re on. (as location answer without context)

الدليل: evidence/a1-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-028 — A1-11 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/a1.json — lessons[id=A1-11].patterns[0] — PDF 26

الحالي: Is there a + place + nearby?

المثال: Is there a bank nearby?

الملاحظة: bank مثال صحيح لكن a airport غير صحيح.

التصحيح المقترح: Is there a/an + singular countable place noun + nearby?

معيار القبول: Is there a bank nearby? / Is there an airport nearby?

الدليل: evidence/a1-p026.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-029 — A1-16 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-16].patterns[2] — PDF 37

الحالي: On + day / In + period.

المثال: On Monday, in the morning.

الملاحظة: period أوسع من الشرح؛ وضح الاستثناءات المناسبة دون تعميم.

التصحيح المقترح: On + day/date; in + part of the day (but at night, on Monday morning).

معيار القبول: in the morning / at night / on Monday morning.

الدليل: evidence/a1-p037.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-030 — A1-18 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-18].patterns[0] — PDF 42

الحالي: We have some + noun.

المثال: We have some eggs.

الملاحظة: لا تستخدم some + singular countable للإشارة لكمية عادية؛ some person معنى مختلف.

التصحيح المقترح: We have some + plural countable noun / uncountable noun (quantity).

معيار القبول: We have some eggs. / We have some milk.

الدليل: evidence/a1-p042.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-031 — A1-18 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-18].grammar_en/grammar_ar/contrast — PDF 42

الحالي: Some is common in positive statements; any in neutral questions and negatives.
. في السؤال المحايد والنفي، مع استثناءات كالطلبات والعروضany في اإلثبات وsome تشيع
We have some eggs. / Do you have any eggs?

المثال: 

الملاحظة: الشرح الحالي صحيح لكنه يحتاج ربطًا بـ A1-20 حتى لا يصحح Would you like some tea? خطأً.

التصحيح المقترح: Some is common in affirmatives and offers/requests expecting agreement; any is common in neutral questions and negatives.

معيار القبول: Would you like some tea? / Do you have any tea?

الدليل: evidence/a1-p042.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-032 — A1-22 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-22].grammar_en/grammar_ar/contrast — PDF 51

الحالي: Like can take a noun or -ing form; enjoy normally takes a noun or -ing form.
.ing  اسم أو فعل بصيغةenjoy ، وبعدing  اسم أو صيغةlike يمكن أن يأتي بعد
I like books. / I like reading. / I enjoy reading.

المثال: 

الملاحظة: الشرح الحالي لا يزعم الحصر لكن المقارنة المفيدة مفقودة.

التصحيح المقترح: Like accepts noun phrases, -ing and to-infinitive; enjoy accepts noun phrases or -ing, not ordinary to-infinitive complements.

معيار القبول: I like to read. / I like reading. / I enjoy reading. / reject I enjoy to read.

الدليل: evidence/a1-p051.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/infinitive-verbs



### QA-03-033 — A1-26 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-26].patterns[2] — PDF 60

الحالي: He doesn’t / isn’t ...

المثال: He isn’t working now.

الملاحظة: لا تترك ... دون تحديد الفرق في نوع المكمل.

التصحيح المقترح: He doesn’t + base verb / He isn’t + verb-ing (contrast habits vs current activity).

معيار القبول: He doesn’t work on Fridays. / He isn’t working now.

الدليل: evidence/a1-p060.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-034 — A1-28 (enhancement, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-28].patterns[1] — PDF 64

الحالي: It’s + verb-ing.

المثال: It’s raining.

الملاحظة: الدرس خاص بـ it الصوري للطقس وليس أي فعل.

التصحيح المقترح: It’s + weather verb-ing (raining/snowing etc.).

معيار القبول: It’s raining. / It’s snowing.

الدليل: evidence/a1-p064.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-035 — A1-30 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/a1.json — lessons[id=A1-30].patterns[0] — PDF 69

الحالي: I have a + noun.

المثال: I have a reservation.

الملاحظة: الصيغة تحتاج an قبل صوت علة.

التصحيح المقترح: I have a/an + singular countable noun.

معيار القبول: I have a reservation. / I have an appointment.

الدليل: evidence/a1-p069.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-036 — A2-02 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/a2.json — lessons[id=A2-02].patterns[0] — PDF 6

الحالي: I visited + place.

المثال: I visited my aunt.

الملاحظة: المثال my aunt شخص بينما القالب يقصره على مكان.

التصحيح المقترح: I visited + person/place (noun phrase).

معيار القبول: I visited my aunt. / I visited the museum.

الدليل: evidence/a2-p006.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-037 — A2-07 (enhancement, Medium)

الموضع: content/curriculum/a2.json — lessons[id=A2-07].patterns[0] — PDF 17

الحالي: I’m meeting + person + time.

المثال: I’m meeting Sara at five.

الملاحظة: time ليست كلمة معزولة؛ المثال at five؛ توضيح القصد بالترتيب المستقبلي.

التصحيح المقترح: I’m meeting + person + future time expression.

معيار القبول: I’m meeting Sara at five / tomorrow.

الدليل: evidence/a2-p017.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-038 — A2-10 (enhancement, High)

الموضع: content/curriculum/a2.json — lessons[id=A2-10].patterns[0] — PDF 24

الحالي: ... is the + adjective-est.

المثال: This is the cheapest café.

الملاحظة: المثال cheapest café يحتوي اسمًا إضافيًا خارج الصيغة. لا تلصق est آليًا دون spelling rules.

التصحيح المقترح: ... is the + superlative adjective (-est) + (noun / understood noun).

معيار القبول: This is the cheapest café. / This one is the cheapest.

الدليل: evidence/a2-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-039 — A2-10 (enhancement, High)

الموضع: content/curriculum/a2.json — lessons[id=A2-10].patterns[1] — PDF 24

الحالي: ... is the most + adjective.

المثال: It’s the most popular park.

الملاحظة: المثال most popular park يتجاوز حدود القالب؛ أضف موضع الاسم الاختياري.

التصحيح المقترح: ... is the most + adjective + (noun / understood noun).

معيار القبول: It’s the most popular park. / This is the most popular.

الدليل: evidence/a2-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-040 — A2-13 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/a2.json — lessons[id=A2-13].patterns[0] — PDF 31

الحالي: I have a + symptom.

المثال: I have a headache.

الملاحظة: a لا يصلح لكل الأعراض: an earache أو nausea.

التصحيح المقترح: I have a/an + singular countable symptom noun; I have + other appropriate symptom noun phrase.

معيار القبول: I have a headache. / I have an earache. / I have nausea.

الدليل: evidence/a2-p031.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/a-an



### QA-03-041 — A2-19 (enhancement, Medium)

الموضع: content/curriculum/a2.json — lessons[id=A2-19].grammar_en/grammar_ar/contrast — PDF 44

الحالي: Mind + -ing asks someone to act; mind if I + present asks permission.
. لطلب اإلذنmind if I لطلب فعل من اآلخر؛ وing  ثمmind
Would you mind opening it? / Do you mind if I open it?

المثال: 

الملاحظة: الموجود صحيح؛ يلزم مقارنة الاستئذان والطلب وإجابة النفي الموافق. اربط بأرشيف 502.

التصحيح المقترح: Would you mind + -ing? requests action; Do you mind if I + present? / Would you mind if I + past? request permission. No, not at all = permission.

معيار القبول: Would you mind if I sat here? / No, not at all.

الدليل: evidence/a2-p044.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/mind



### QA-03-042 — A2-23 (enhancement, Medium)

الموضع: content/curriculum/a2.json — lessons[id=A2-23].grammar_en/grammar_ar/contrast — PDF 53

الحالي: Try to and decide to take an infinitive. Find it hard to is a frame for difficulty.
. للتعبير عن الصعوبةfind it hard to  ثم فعل أساسي؛decide to وtry to
I try to speak. / I find it hard to speak.

المثال: 

الملاحظة: لا تعمم على كل استعمالات try؛ إحالة لاحقة بدل تقديم قاعدة حصرية.

التصحيح المقترح: Try to + base verb = attempt; try + -ing = test a method (later B12-19).

معيار القبول: Try to open it. / Try opening it with another app.

الدليل: evidence/a2-p053.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/infinitive-verbs



### QA-03-043 — A2-25 (enhancement, Medium)

الموضع: content/curriculum/a2.json — lessons[id=A2-25].grammar_en/grammar_ar/contrast — PDF 58

الحالي: Use have/has + past participle for life experience without a finished past time.
.هٍ ثم التصريف الثالث للخبرة دون تحديد وقت ماض منتhave/has نستخدم
I have visited. / She has visited.

المثال: 

الملاحظة: الشرح الحالي مناسب؛ إضافة حد زمني للمقارنة مع الماضي البسيط، لا تغيير القاعدة الصحيحة.

التصحيح المقترح: Use present perfect for life experience up to now, without a finished past-time expression; a finished past experience is also possible with past simple.

معيار القبول: Have you ever visited Aden? / Did you visit Aden last year?

الدليل: evidence/a2-p058.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-044 — A2-32 (enhancement, Medium)

الموضع: content/curriculum/a2.json — lessons[id=A2-32].patterns[0] — PDF 73

الحالي: Have you ever + participle?

المثال: Have you ever been there?

الملاحظة: participle وحده قد يعني present participle؛ وحد المصطلح مع A2-25.

التصحيح المقترح: Have you ever + past participle?

معيار القبول: Have you ever been there? / reject Have you ever going there?

الدليل: evidence/a2-p073.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-045 — B11-15 (enhancement, Medium)

الموضع: content/curriculum/b1-1.json — lessons[id=B11-15].grammar_en/grammar_ar/contrast — PDF 35

الحالي: Remember/forget + to-infinitive refers to an action to do; remember + -ing recalls a past experience.
. السترجاع حدث سابقremember + ing لمهمة ينبغي القيام بها، وto المصدر مع
Remember to call. / I remember calling.

المثال: 

الملاحظة: الشرح الحالي صحيح في النطاق لكنه لا يقدم الفرع الرابع في شبكة المقارنة.

التصحيح المقترح: Remember to do = remember an obligation; remember doing = recall. Forget to do = fail to do; forget doing = fail to recall an experience (often negative with never forget).

معيار القبول: I forgot to call. / I’ll never forget meeting her.

الدليل: evidence/b1-1-p035.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/infinitive-verbs



### QA-03-046 — B11-21 (enhancement, Medium)

الموضع: content/curriculum/b1-1.json — lessons[id=B11-21].patterns[0] — PDF 49

الحالي: The person who + verb

المثال: The person who helped me was a volunteer.

الملاحظة: وضح أن who هنا هو فاعل الجملة الموصولة؛ لا تضف فاعلًا ثانيًا.

التصحيح المقترح: The person who + finite verb phrase (subject relative).

معيار القبول: The person who helped me. / reject The person who he helped me (intended subject relative).

الدليل: evidence/b1-1-p049.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-047 — B11-21 (enhancement, Medium)

الموضع: content/curriculum/b1-1.json — lessons[id=B11-21].patterns[1] — PDF 49

الحالي: The thing that/which + verb

المثال: The device that stopped working is new.

الملاحظة: حدد نمط subject relative مع الربط بـ B11-23 للاسم الموصول المفعولي.

التصحيح المقترح: The thing that/which + finite verb phrase (subject relative).

معيار القبول: The device that stopped working. / The device (that) I bought.

الدليل: evidence/b1-1-p049.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-048 — B12-04 (enhancement, High)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-04].patterns[0] — PDF 10

الحالي: If I had ..., I would have ...

المثال: If I had left earlier, I would have caught the bus.

الملاحظة: الصيغة المختصرة had ... / would have ... لا تبين التصريف الثالث في كلا الطرفين.

التصحيح المقترح: If + subject + had + past participle, subject + would have + past participle.

معيار القبول: If I had left earlier, I would have caught the bus.

الدليل: evidence/b1-2-p010.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/conditionals-if



### QA-03-049 — B12-04 (enhancement, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-04].patterns[1] — PDF 10

الحالي: I should have + participle

المثال: I should have checked the address.

الملاحظة: وحد مصطلح past participle كي لا يختلط -ing أو past simple.

التصحيح المقترح: I should have + past participle.

معيار القبول: I should have checked.

الدليل: evidence/b1-2-p010.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/conditionals-if



### QA-03-050 — B12-04 (enhancement, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-04].patterns[2] — PDF 10

الحالي: I wish I had + participle

المثال: I wish I had saved the file.

الملاحظة: حدد past participle مع wish للماضي.

التصحيح المقترح: I wish I had + past participle.

معيار القبول: I wish I had saved it.

الدليل: evidence/b1-2-p010.jpg

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/conditionals-if



### QA-03-051 — B12-09 (confirmed_template_example_mismatch, High)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-09].patterns[0] — PDF 22

الحالي: It is + past participle

المثال: Paper is made from wood pulp.

الملاحظة: القالب It is والمثال Paper is؛ استبدل الضمير الثابت بخانة فاعل قابلة للتعميم.

التصحيح المقترح: Singular subject + is + past participle (present passive); I + am / plural + are as appropriate.

معيار القبول: Paper is made from wood pulp. / It is made from wood pulp.

الدليل: evidence/b1-2-p022.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-052 — B12-09 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-09].patterns[1] — PDF 22

الحالي: They are + past participle

المثال: The boxes are checked before delivery.

الملاحظة: المثال The boxes وليس They؛ القاعدة تسمح بالعبارة الاسمية.

التصحيح المقترح: Plural subject + are + past participle.

معيار القبول: The boxes are checked. / They are checked.

الدليل: evidence/b1-2-p022.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-053 — B12-10 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-10].patterns[0] — PDF 24

الحالي: It was + past participle

المثال: The door was repaired yesterday.

الملاحظة: المثال The door لا It؛ توحيد الخانة مع المثال.

التصحيح المقترح: Singular subject + was + past participle.

معيار القبول: The door was repaired. / It was repaired.

الدليل: evidence/b1-2-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-054 — B12-10 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-10].patterns[1] — PDF 24

الحالي: They were + past participle

المثال: The lights were replaced last week.

الملاحظة: المثال The lights وليس They؛ أضف إمكانية you بحسب الاتفاق.

التصحيح المقترح: Plural subject + were + past participle.

معيار القبول: The lights were replaced. / They were replaced.

الدليل: evidence/b1-2-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-055 — B12-11 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-11].patterns[0] — PDF 26

الحالي: It has been + past participle

المثال: The report has been approved.

الملاحظة: المثال The report وليس It؛ قالب فاعل عام.

التصحيح المقترح: Third-person singular subject + has been + past participle.

معيار القبول: The report has been approved.

الدليل: evidence/b1-2-p026.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-056 — B12-11 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-11].patterns[1] — PDF 26

الحالي: They have been + past participle

المثال: The files have been uploaded.

الملاحظة: المثال The files وليس They؛ قالب فاعل عام.

التصحيح المقترح: Plural subject + have been + past participle.

معيار القبول: The files have been uploaded.

الدليل: evidence/b1-2-p026.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-057 — B12-12 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-12].patterns[0] — PDF 28

الحالي: It must be + past participle

المثال: The form must be signed.

الملاحظة: المثال The form وليس It؛ modal لا يتغير بحسب الفاعل.

التصحيح المقترح: Subject + must be + past participle.

معيار القبول: The form must be signed. / They must be signed.

الدليل: evidence/b1-2-p028.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-058 — B12-12 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-12].patterns[1] — PDF 28

الحالي: It should be + past participle

المثال: The equipment should be checked.

الملاحظة: المثال The equipment وليس It؛ قالب فاعل عام.

التصحيح المقترح: Subject + should be + past participle.

معيار القبول: The equipment should be checked.

الدليل: evidence/b1-2-p028.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-059 — B12-12 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-12].patterns[2] — PDF 28

الحالي: It can be + past participle

المثال: The form can be completed online.

الملاحظة: المثال The form وليس It؛ قالب فاعل عام.

التصحيح المقترح: Subject + can be + past participle.

معيار القبول: The form can be completed online.

الدليل: evidence/b1-2-p028.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-060 — B12-13 (confirmed_template_example_mismatch, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-13].patterns[0] — PDF 31

الحالي: It may/might + verb

المثال: The bus might arrive late.

الملاحظة: المثال The bus، لا It؛ صيغة قابلة للاستبدال.

التصحيح المقترح: Subject + may/might + base verb.

معيار القبول: The bus might arrive late. / It may rain.

الدليل: evidence/b1-2-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-061 — B12-18 (enhancement, Medium)

الموضع: content/curriculum/b1-2.json — lessons[id=B12-18].grammar_en/grammar_ar/contrast — PDF 42

الحالي: Encourage/allow + object + to-infinitive; let/make + object + bare infinitive in active sentences.
.to  في المبني للمعلوم يتبعهما الفعل األصلي دونmake وlet ، بينماto  يتبعان الشخص ثمallow وencourage
She allowed me to leave. / She let me leave.

المثال: 

الملاحظة: النص يحدد active بصورة صحيحة؛ اقترح الربط بالمبني للمجهول في المستويات التالية.

التصحيح المقترح: Active make + object + bare infinitive; passive be made + to-infinitive. Let usually has no ordinary passive of this permission construction; use be allowed to.

معيار القبول: They made him wait. / He was made to wait.

الدليل: evidence/b1-2-p042.jpg

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/infinitive-verbs



### QA-03-062 — B21-09 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-09].patterns[1] — PDF 22

الحالي: Subject + is thought to + verb

المثال: The fault is thought to be temporary.

الملاحظة: القالب subject + is بلا قيد المفرد. صحح الاتفاق مع الفاعل.

التصحيح المقترح: Subject + am/is/are + thought to + base verb.

معيار القبول: The fault is thought to be temporary. / The faults are thought to be temporary.

الدليل: evidence/b2-1-p022.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-063 — B21-09 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-09].patterns[2] — PDF 22

الحالي: Subject + is reported to have + participle

المثال: The team is reported to have solved the problem.

الملاحظة: الاتفاق مع الفاعل وتحديد past participle.

التصحيح المقترح: Subject + am/is/are + reported to have + past participle.

معيار القبول: The team is reported to have solved it. / They are reported to have solved it.

الدليل: evidence/b2-1-p022.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-064 — B21-10 (enhancement, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-10].patterns[0] — PDF 24

الحالي: Have + object + participle

المثال: We had the printer repaired.

الملاحظة: participle مبهم. الشرح الحالي يحدد past participle؛ وائم العنوان معه.

التصحيح المقترح: Have + object + past participle (arranged service; other meanings exist).

معيار القبول: We had the printer repaired.

الدليل: evidence/b2-1-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-065 — B21-10 (enhancement, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-10].patterns[1] — PDF 24

الحالي: Get + object + participle

المثال: I'll get the windows cleaned.

الملاحظة: نفس التحديد للمكمل.

التصحيح المقترح: Get + object + past participle (arranged service).

معيار القبول: I’ll get the windows cleaned.

الدليل: evidence/b2-1-p024.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-066 — B21-14 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-14].patterns[2] — PDF 33

الحالي: Have known + for/since

المثال: I've known the coordinator for years.

الملاحظة: القالب Have known + for/since يسقط المفعول والزمن رغم ظهورهما في المثال.

التصحيح المقترح: Subject + have/has known + object + for/since + time expression.

معيار القبول: I’ve known the coordinator for years.

الدليل: evidence/b2-1-p033.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-067 — B21-17 (enhancement, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-17].patterns[1] — PDF 40

الحالي: Despite + noun/-ing

المثال: Despite the cost, the upgrade may be worthwhile.

الملاحظة: الشرح يتضمن الاستثناء الصحيح؛ وائم بطاقة النمط معه أو ضع إحالة.

التصحيح المقترح: Despite + noun phrase / -ing phrase / the fact that + clause.

معيار القبول: Despite the fact that it rained, we went out.

الدليل: evidence/b2-1-p040.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-068 — B21-24 (enhancement, Medium)

الموضع: content/curriculum/b2-1.json — lessons[id=B21-24].grammar_en/grammar_ar/contrast — PDF 55

الحالي: Of and prepositional to take nouns or -ing forms. Worth normally takes a noun or -ing form, not a to-infinitive.
. عادةworth ، وكذلكing  حرف الجر اسم أو فعلto وof يتبع
Committed to improving. / Intend to improve.

المثال: 

الملاحظة: لا تخلط worth وworthwhile؛ الأول لا يتبعه to-infinitive مباشرة.

التصحيح المقترح: Worth + noun phrase or -ing; note worthwhile to do / worthwhile doing separately.

معيار القبول: It’s worth reading. / It’s worthwhile to read it.

الدليل: evidence/b2-1-p055.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-069 — B22-13 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/b2-2.json — lessons[id=B22-13].patterns[0] — PDF 31

الحالي: Only after + phrase, auxiliary + subject

المثال: Only after the trial did we understand the problem.

الملاحظة: الصيغة تسقط الفعل الرئيسي رغم وجوده في المثال. لا انعكاس في جملة after نفسها.

التصحيح المقترح: Only after + time phrase/clause + auxiliary + subject + main verb (+ complements).

معيار القبول: Only after the trial did we understand the problem.

الدليل: evidence/b2-2-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-070 — B22-13 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/b2-2.json — lessons[id=B22-13].patterns[1] — PDF 31

الحالي: Rarely + auxiliary + subject

المثال: Rarely do we receive such detailed feedback.

الملاحظة: القالب غير مكتمل وقد يولد Rarely do we فقط دون سياق حذف.

التصحيح المقترح: Rarely + auxiliary + subject + main verb (+ complements).

معيار القبول: Rarely do we receive such feedback.

الدليل: evidence/b2-2-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-071 — B22-13 (confirmed_template_or_rule_issue, High)

الموضع: content/curriculum/b2-2.json — lessons[id=B22-13].patterns[2] — PDF 31

الحالي: Under no circumstances + auxiliary + subject

المثال: Under no circumstances should files be shared without permission.

الملاحظة: القالب يسقط be shared في المثال.

التصحيح المقترح: Under no circumstances + auxiliary/modal + subject + main verb (+ complements).

معيار القبول: Under no circumstances should files be shared.

الدليل: evidence/b2-2-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-072 — B22-15 (enhancement, Medium)

الموضع: content/curriculum/b2-2.json — lessons[id=B22-15].patterns[0] — PDF 35

الحالي: Noun + noun

المثال: We revised the visitor registration procedure.

الملاحظة: المثال visitor registration procedure ثلاثة أسماء. لا يقصر على اثنين ولا يخلط ترتيب الرأس.

التصحيح المقترح: Noun modifier(s) + head noun (noun phrase).

معيار القبول: visitor registration procedure / course evaluation form.

الدليل: evidence/b2-2-p035.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-073 — B22-18 (enhancement, Medium)

الموضع: content/curriculum/b2-2.json — lessons[id=B22-18].grammar_en/grammar_ar/contrast — PDF 42

الحالي: Separable phrasal verbs place object pronouns before the particle. Look into is not separable.
. فال يفصلlook into في األفعال المركبة القابلة للفصل يوضع الضمير قبل الجسيم، أما
Put it off. / Look into it.

المثال: 

الملاحظة: الشرح الحالي صحيح؛ أضف أمثلة قبول ورفض صريحة مرتبطة بالتمارين.

التصحيح المقترح: For separable transitive phrasal verbs, personal object pronouns occur between verb and particle; nouns can often occur in either position. Inseparable look into stays together.

معيار القبول: Put it off. / Put off the launch. / reject Look it into.

الدليل: evidence/b2-2-p042.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-074 — C11-01 (enhancement, Medium)

الموضع: content/curriculum/c1-1.json — lessons[id=C11-01].patterns[2] — PDF 4

الحالي: The evidence warrants + noun

المثال: The evidence warrants further investigation.

الملاحظة: الشرح نفسه يذكر gerund؛ بطاقة النمط أضيق. حافظ على warrants further investigation.

التصحيح المقترح: The evidence warrants + noun phrase / -ing phrase.

معيار القبول: The evidence warrants further investigation / warrants investigating the claim.

الدليل: evidence/c1-1-p004.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-075 — C11-05 (enhancement, Medium)

الموضع: content/curriculum/c1-1.json — lessons[id=C11-05].patterns[0] — PDF 13

الحالي: Not until + clause + auxiliary + subject + verb

المثال: Not until the audit ended did we understand the scale of the problem.

الملاحظة: أضف time phrase ولا توحِ بأن قلب الترتيب في الجملة التابعة.

التصحيح المقترح: Not until + time phrase/clause + auxiliary + subject + main verb.

معيار القبول: Not until Monday did we understand. / Not until the audit ended did we understand.

الدليل: evidence/c1-1-p013.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-076 — C11-08 (enhancement, Medium)

الموضع: content/curriculum/c1-1.json — lessons[id=C11-08].patterns[0] — PDF 19

الحالي: Do so + complement

المثال: Those who wish to appeal may do so in writing.

الملاحظة: in writing في المثال ظرف اختياري لا مكمل إجباري؛ so يقوم مقام الفعل السابق.

التصحيح المقترح: Do so (+ optional adjunct).

معيار القبول: Those who wish to appeal may do so. / may do so in writing.

الدليل: evidence/c1-1-p019.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-077 — C11-08 (enhancement, Medium)

الموضع: content/curriculum/c1-1.json — lessons[id=C11-08].grammar_en/grammar_ar/contrast — PDF 19

الحالي: Do so substitutes for an action; if so substitutes for a proposition. So + auxiliary + subject expresses positive agreement,
matching the tense.
.اختصر عندما يمكن استرجاع المعنى بسهولة، وال تختصر على حساب الوضوح
She applied, and I applied. / She applied, and so did I.

المثال: 

الملاحظة: matching the tense وحدها غير كافية للاتفاق والمودال.

التصحيح المقترح: So + auxiliary + subject expresses affirmative agreement; match auxiliary, tense and subject person/number. Neither/nor + auxiliary + subject for negative agreement.

معيار القبول: She is ready, and so am I. / She can swim, and so can I.

الدليل: evidence/c1-1-p019.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-078 — C11-13 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/c1-1.json — lessons[id=C11-13].patterns[0] — PDF 31

الحالي: Subject + come under scrutiny

المثال: The allocation of resources came under scrutiny.

الملاحظة: المثال came والقالب come بلا علامة تصريف؛ أضف تغير الزمن والاتفاق.

التصحيح المقترح: Subject + come(s)/came/has come under scrutiny.

معيار القبول: The allocation came under scrutiny. / The plan comes under scrutiny.

الدليل: evidence/c1-1-p031.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-079 — C12-17 (enhancement, Medium)

الموضع: content/curriculum/c1-2.json — lessons[id=C12-17].patterns[1] — PDF 40

الحالي: The sources converge on + noun

المثال: The sources converge on the need for flexibility.

الملاحظة: الخانة noun في المثال عبارة اسمية؛ ليس خطأ في الجملة بل توضيح نطاق.

التصحيح المقترح: The sources converge on + noun phrase / -ing phrase (as appropriate).

معيار القبول: The sources converge on the need for flexibility.

الدليل: evidence/c1-2-p040.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-080 — C12-22 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/c1-2.json — lessons[id=C12-22].patterns[1] — PDF 51

الحالي: X is accountable for + noun

المثال: The coordinator is accountable for verifying the records.

الملاحظة: المثال verifying the records صيغة -ing لا اسم مفرد. عيّنها صراحة.

التصحيح المقترح: X is accountable for + noun phrase / -ing phrase.

معيار القبول: The coordinator is accountable for verifying the records.

الدليل: evidence/c1-2-p051.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-081 — C12-26 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/c1-2.json — lessons[id=C12-26].patterns[0] — PDF 60

الحالي: In practical terms, this amounts to + noun

المثال: In practical terms, this amounts to checking the data before release.

الملاحظة: المثال checking the data يوضح أن to هنا حرف جر وليس علامة infinitive.

التصحيح المقترح: In practical terms, this amounts to + noun phrase / -ing phrase.

معيار القبول: This amounts to checking the data. / reject amounts to check the data.

الدليل: evidence/c1-2-p060.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-082 — C12-31 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/c1-2.json — lessons[id=C12-31].patterns[1] — PDF 71

الحالي: What I struggled with was + noun

المثال: What I struggled with was responding to objections.

الملاحظة: المثال responding to objections ليس noun منفردًا؛ وضح الخانة.

التصحيح المقترح: What I struggled with was + noun phrase / -ing phrase.

معيار القبول: What I struggled with was responding to objections.

الدليل: evidence/c1-2-p071.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-083 — C21-06 (confirmed_template_or_rule_issue, Medium)

الموضع: content/curriculum/c2-1.json — lessons[id=C21-06].patterns[1] — PDF 15

الحالي: Not until X did + subject + verb

المثال: Not until the records arrived did we understand the discrepancy.

الملاحظة: X وverb غير مقيدان؛ did يتطلب base verb.

التصحيح المقترح: Not until + time phrase/clause + did + subject + base verb (past simple model).

معيار القبول: Not until the records arrived did we understand. / reject did we understood.

الدليل: evidence/c2-1-p015.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-084 — C21-19 (enhancement, Medium)

الموضع: content/curriculum/c2-1.json — lessons[id=C21-19].patterns[0] — PDF 44

الحالي: Had X not occurred, Y might have + participle

المثال: Had the subsidy not been introduced, attendance might have fallen.

الملاحظة: القالب X not occurred أضيق من مثال المبني للمجهول؛ أظهر الصيغة الفعلية العامة.

التصحيح المقترح: Had + subject + not + past participle, subject + might have + past participle (including passive had not been + participle).

معيار القبول: Had the subsidy not been introduced, attendance might have fallen.

الدليل: evidence/c2-1-p044.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-085 — C21-28 (enhancement, Medium)

الموضع: content/curriculum/c2-1.json — lessons[id=C21-28].patterns[0] — PDF 64

الحالي: The question before us is not whether X, but how Y

المثال: The question before us is not whether to improve access, but how to do so sustainably.

الملاحظة: X/Y يحتاجان فئة واضحة والتوازي في المثال.

التصحيح المقترح: The question before us is not whether + finite clause/to-infinitive, but how + finite clause/to-infinitive.

معيار القبول: The question is not whether to improve access, but how to do so sustainably.

الدليل: evidence/c2-1-p064.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-086 — C22-01 (enhancement, Medium)

الموضع: content/curriculum/c2-2.json — lessons[id=C22-01].patterns[0] — PDF 4

الحالي: The accounts converge on + noun

المثال: The accounts converge on the need for better access.

الملاحظة: المثال the need for better access عبارة اسمية؛ توضيح موحد مع C12-17.

التصحيح المقترح: The accounts converge on + noun phrase.

معيار القبول: The accounts converge on the need for better access.

الدليل: evidence/c2-2-p004.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-087 — C22-01 (enhancement, Medium)

الموضع: content/curriculum/c2-2.json — lessons[id=C22-01].patterns[2] — PDF 4

الحالي: Read in conjunction with + noun

المثال: Read in conjunction with the survey, the interviews qualify the conclusion.

الملاحظة: القالب مجرد افتتاحية والمثال كامل؛ يجب منع dangling participial opener.

التصحيح المقترح: Read in conjunction with + noun phrase, subject + predicate (subject = text/data read).

معيار القبول: Read in conjunction with the survey, the interviews qualify the conclusion.

الدليل: evidence/c2-2-p004.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-088 — C22-06 (enhancement, Medium)

الموضع: content/curriculum/c2-2.json — lessons[id=C22-06].patterns[1] — PDF 15

الحالي: X, Y and Z

المثال: We need to identify, test and revise our assumptions.

الملاحظة: X/Y/Z وحدها لا تعلّم التوازي النحوي. لا تحذف القاعدة من سياقها.

التصحيح المقترح: Parallel series X, Y and Z (same syntactic role; here base verb phrases under to).

معيار القبول: We need to identify, test and revise our assumptions.

الدليل: evidence/c2-2-p015.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-089 — C22-19 (enhancement, Medium)

الموضع: content/curriculum/c2-2.json — lessons[id=C22-19].patterns[0] — PDF 44

الحالي: Expressed as a proportion of X, Y

المثال: Expressed as a proportion of registrations, completions declined.

الملاحظة: الصيغة والجملة مقبولتان إذا كان المقصود النسبة؛ تسمية completion rate أوضح وتمنع قراءة العدد المطلق.

التصحيح المقترح: Expressed as a proportion of X, the rate/share of Y + predicate.

معيار القبول: Expressed as a proportion of registrations, the completion rate declined.

الدليل: evidence/c2-2-p044.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-090 — C22-24 (enhancement, Low)

الموضع: content/curriculum/c2-2.json — lessons[id=C22-24].patterns[2] — PDF 55

الحالي: To minimize the impact, we are X- ing

المثال: To minimize the impact, we are offering an alternative session.

الملاحظة: توحيد ترميز X-ing وصيغة الفعل بعد be؛ التف السطر في PDF لا يعني خطأً في المصدر.

التصحيح المقترح: To minimize the impact, we are + verb-ing.

معيار القبول: To minimize the impact, we are offering an alternative session.

الدليل: evidence/c2-2-p055.jpg

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-0006 — Archive 6 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 6

الحالي: Use the past simple tense to describe completed actions in the past.

المثال: It was a joke.

الملاحظة: الشرح يحصر الماضي البسيط في الأفعال المكتملة، بينما المثال حالة أو وصف ماضٍ.

التصحيح المقترح: Past simple describes a past state or event; was is the past of be here.

معيار القبول: It was a joke. / She was tired.

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-0085 — Archive 85 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 85

الحالي: Use 'let's' + base verb to suggest an action; use 'who' in relative clauses to identify people.

المثال: Let's find out who stole our money.

الملاحظة: who stole our money سؤال مضمن لا جملة موصولة تصف اسمًا سابقًا.

التصحيح المقترح: Find out + embedded wh-question; who is the subject of stole. Let’s + base verb suggests joint action.

معيار القبول: Let’s find out who stole it. / The person who stole it left.

الدليل: ARCHIVE-INVENTORY.json

المراجع: https://dictionary.cambridge.org/grammar/british-grammar/indirect-speech-reporting-questions



### QA-03-ARC-0087 — Archive 87 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 87

الحالي: Use 'by the time' + past simple, 'had' + past participle for actions completed before another past action.

المثال: By the time we got there, it was already too late.

الملاحظة: لا يوجد past perfect في المثال؛ القاعدة تشرح قالبًا آخر دون شرح was.

التصحيح المقترح: By the time + past clause sets a past reference point; the main clause may use past simple for a state or past perfect for an earlier event.

معيار القبول: By the time we arrived, it was too late. / By the time we arrived, the shop had closed.

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-0253 — Archive 253 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 253

الحالي: Use 'was surprised to' + base verb to express reactions; past perfect 'had' + past participle for earlier past events.

المثال: I was surprised to find out that Tom had children.

الملاحظة: had children ليس past perfect؛ children اسم لا تصريف ثالث.

التصحيح المقترح: Had is the simple past of have (possession/family relationship); past perfect requires had + past participle.

معيار القبول: Tom had children. / Tom had left.

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-0278 — Archive 278 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 278

الحالي: Use 'was up all night' to indicate staying awake; 'verb-ing' after 'was' for past continuous actions.

المثال: I was up all night reading a book.

الملاحظة: was up ليس was reading؛ لا تصنف الجملة كلها past continuous اعتمادًا على قراءة لاحقة.

التصحيح المقترح: Was up means was awake; reading a book is a participial adjunct describing what the person was doing.

معيار القبول: I was up all night reading. / I was reading all night.

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-0502 — Archive 502 (confirmed_pedagogical_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 502

الحالي: Use 'would you mind if' + subject + present tense verb to make polite requests.

المثال: Would you mind if I change subjects?

الملاحظة: صيغة الأرشيف ليست النموذج القياسي الموصى به للتدريس؛ المقارنة مع #615 و#651 مهمة.

التصحيح المقترح: Teach Would you mind if I + past simple? as the standard polite permission frame; Do you mind if I + present simple? is another common form. Present after would you mind is attested; do not label all real-world variants impossible.

معيار القبول: Would you mind if I changed subjects? / Do you mind if I change subjects?

الدليل: ARCHIVE-INVENTORY.json

المراجع: https://dictionary.cambridge.org/us/grammar/british-grammar/mind



### QA-03-ARC-0818 — Archive 818 (enhancement, Medium)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 818

الحالي: Use present simple for habitual actions; 'as I do' for comparison.

المثال: Tom goes to the same school as I do.

الملاحظة: الشرح مقبول لكنه لا يبرز النمط القابل لإعادة الاستخدام the same ... as.

التصحيح المقترح: The same + noun + as + noun phrase/clause; do substitutes for goes to the same school.

معيار القبول: Tom goes to the same school as I do. / We have the same problem as you.

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



### QA-03-ARC-1034 — Archive 1034 (confirmed_rule_issue, High)

الموضع: انماط اللغة الإنجليزية.txt / public/source.json (verify exact mapping before edit) — archive entry 1034

الحالي: Use 'there are' with plural nouns; 'to think about' is an infinitive phrase expressing purpose.

المثال: There are a lot of things for us to think about.

الملاحظة: ليس ظرف غرض للجملة بأكملها؛ يحدد الأشياء التي يمكن/ينبغي التفكير فيها.

التصحيح المقترح: Things for us to think about: for + expressed subject + to-infinitive postmodifies things; about relates to things.

معيار القبول: There are things for us to think about. / We came to think about the plan (purpose).

الدليل: ARCHIVE-INVENTORY.json

الدليل المباشر: مقارنة النص والمثال في المصدر.



## ضوابط عامة

- لا تعالج اسمًا أو ترجمة أو رسمًا سبق تخصيصه QA-01/QA-02 إلا إذا كان هناك خلل بنيوي مستقل.

- تمثيل الخانات صراحةً: NP, countable singular, base verb, past participle, finite clause, -ing phrase, optional slots, agreement, tense, register, fixed chunk.

- اعتمد اختبارات أمثلة صحيحة ومضادة؛ لا تستخدم regex وحده للحكم على صحة اللغة. اختبر المخرجات في السياق.

- لا تعتبر تطابق مثال الأرشيف دليلًا على تطابق قاعدته؛ اربط المداخل بمعرفات ثابتة وأدلة تعليمية ثم صنف semantic coverage / recognition / controlled production / transfer.

- لا تُغلق المراجعة قبل فحص بدائل القواعد والأمثلة الجديدة ومفاتيح الإجابات والملحقات والصوت المتأثر.
