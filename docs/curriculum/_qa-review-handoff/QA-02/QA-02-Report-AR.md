# QA-02 — مراجعة الصور والمشاهد

الإصدار: 2026.12-rc2 — مصدر المراجعة: الملفات الأصلية الأحد عشر المرفقة. أرقام الصفحات فعلية (1-based).

عدد الصفحات: 1005. الدروس: 344. العناصر المرئية المسجلة: 458. الملاحظات: 41؛ {'confirmed': 14, 'review_required': 23, 'enhancement': 4}.

## التغطية

| الكتاب | الصفحات | الدروس | بطاقات | مواقف نصية | خرائط | صور درس | أغلفة |
|---|---:|---:|---:|---:|---:|---:|---:|
| a1 | 99 | 32 | 128 | 0 | 0 | 0 | 1 |
| a2 | 103 | 32 | 0 | 128 | 0 | 9 | 1 |
| b1-1 | 92 | 32 | 0 | 0 | 0 | 10 | 1 |
| b1-2 | 92 | 32 | 0 | 0 | 0 | 3 | 1 |
| b2-1 | 89 | 32 | 0 | 0 | 0 | 2 | 1 |
| b2-2 | 88 | 32 | 0 | 0 | 0 | 2 | 1 |
| c1-1 | 94 | 32 | 0 | 0 | 16 | 1 | 1 |
| c1-2 | 94 | 32 | 0 | 0 | 16 | 1 | 1 |
| c2-1 | 94 | 32 | 0 | 0 | 16 | 1 | 1 |
| c2-2 | 94 | 32 | 0 | 0 | 16 | 1 | 1 |
| pre-a1 | 66 | 24 | 97 | 0 | 0 | 0 | 1 |

ملاحظات: الفحص الدلالي للمواد المرئية داخل الكتب المطبوعة وليس مراجعة كل مفردات المنهج أو جميع وسائط الموقع. لا يعتبر غياب صورة لكل درس خطأ تلقائيًا. حالات الصور العامة أو اختلاف سيناريو القراءة والحوار تحتاج قرارًا تعليميًا، لا استبدالًا عشوائيًا.

## سجل الملاحظات

### QA-02-001 — صورة الدبوس تمثل قلمًا
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** FND-03 (pre-a1، PDF ص 8)

**الحالي:** pin — دبوس; Is it a pin?

**الدليل:** الشكل ذو جسم أزرق وسن مثلث، وهو نفسه الرسم المعروض باسم pen في FND-02 وFND-04. لا يصور دبوسًا. درس أزواج صوتية يحتاج تمييزًا لا لبس فيه.

**التصحيح المقترح:** استبدل SVG الخاص بـ pin بدبوس معدني برأس واضح؛ لا تعِد استخدام الرسم لأي أداة كتابة.

**معيار القبول:** اعرض pin وpen بلا ملصقات: يتعرف المراجع على الدبوس والقلم مستقلين؛ طابق الترجمة والاختيار السمعي.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [pre-a1-p008.jpg](evidence/pre-a1-p008.jpg)

### QA-02-002 — صورة السلة تمثل صندوقًا
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** FND-03 (pre-a1، PDF ص 8)

**الحالي:** bin — سلة; Pin or bin?

**الدليل:** الرسم صندوق بغطاء/سطح مضلع، مطابق لرسم box في FND-02 وA1-07. لا يميز سلة المهملات.

**التصحيح المقترح:** ارسم سلة مهملات واضحة بفتحة أو غطاء وشكل متميز عن الصندوق.

**معيار القبول:** تمييز bin عن box وعن pin في اختبار بصري أعمى، مع بقاء كلمة bin وترجمتها.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [pre-a1-p008.jpg](evidence/pre-a1-p008.jpg)

### QA-02-003 — رسم القلم أقرب إلى قلم رصاص
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** A1-04 (a1، PDF ص 10)؛ A1-06 (a1، PDF ص 15)؛ A1-07 (a1، PDF ص 17)؛ FND-02 (pre-a1، PDF ص 6)؛ FND-04 (pre-a1، PDF ص 10)؛ FND-21 (pre-a1، PDF ص 49)؛ FND-23 (pre-a1، PDF ص 53)

**الحالي:** pen — قلم

**الدليل:** الصورة جسم أزرق وسن مثلث ذهبي مدبب، توحي بقلم رصاص مبري لا بقلم حبر. في درس الحروف FND-02 يربط المتعلم P-E-N بهذه الصورة.

**التصحيح المقترح:** اعتمد قلم حبر جاف واضح بسن معدني/كرة ومشبك أو غطاء. اجعل pencil أصلًا مستقلًا.

**معيار القبول:** اختبار تمييز pen/pencil/pin مع ثلاثة أشكال مختلفة؛ مراجعة جميع المواضع المرفقة.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p010.jpg](evidence/a1-p010.jpg), [a1-p015.jpg](evidence/a1-p015.jpg), [a1-p017.jpg](evidence/a1-p017.jpg), [pre-a1-p006.jpg](evidence/pre-a1-p006.jpg), [pre-a1-p010.jpg](evidence/pre-a1-p010.jpg), [pre-a1-p049.jpg](evidence/pre-a1-p049.jpg), [pre-a1-p053.jpg](evidence/pre-a1-p053.jpg)

### QA-02-004 — الشاي والحليب متطابقان بصريًا
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** A1-17 (a1، PDF ص 40)؛ A1-18 (a1، PDF ص 42)؛ FND-19 (pre-a1، PDF ص 44)

**الحالي:** milk — حليب; tea — شاي

**الدليل:** الكوب نفسه بسائل أصفر/بني في كلا الملصقين؛ في FND-19 وA1-17 الكلمتان متجاورتان، وفي A1-18 يتكرر حليب الرسم نفسه.

**التصحيح المقترح:** ارسم حليبًا أبيض في كوب شفاف أو عبوة حليب بجوار كوب، وشايًا بسائل كهرماني؛ لا تعتمد على لون النص.

**معيار القبول:** تمييز الكوبين عند حذف الملصقات، وتطابق الصور مع الحوار Do you like milk? وDo we have any milk?

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p040.jpg](evidence/a1-p040.jpg), [a1-p042.jpg](evidence/a1-p042.jpg), [pre-a1-p044.jpg](evidence/pre-a1-p044.jpg)

### QA-02-005 — الساندويتش مطابق لرسم الخبز
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** A1-20 (a1، PDF ص 46)؛ FND-22 (pre-a1، PDF ص 51)

**الحالي:** sandwich — شطيرة / سندويتش

**الدليل:** الرسم نفسه مثل bread في FND-19 وA1-17: كتلة خبز صفراء بلا حشو واضح. لا يمكن تمييز الخبز عن الساندويتش.

**التصحيح المقترح:** اعرض خبزًا منفردًا، وساندويتش بطبقتي خبز وحشوة مرئية.

**معيار القبول:** تمييز bread/sandwich بلا نص، ومطابقة طلب الطعام في FND-22 وA1-20.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p046.jpg](evidence/a1-p046.jpg), [pre-a1-p051.jpg](evidence/pre-a1-p051.jpg)

### QA-02-006 — حرف الجر on ممثل بوضع فوق السطح دون تماس
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** A1-10 (a1، PDF ص 24)؛ FND-16 (pre-a1، PDF ص 37)

**الحالي:** on — على; My book is on the table.

**الدليل:** في الرسم دائرة حمراء معلقة فوق المستطيل مع فراغ ظاهر؛ هذا أقرب إلى above/over وليس مثال on على سطح.

**التصحيح المقترح:** حرّك الكرة لتلامس السطح العلوي فعليًا، واحتفظ بمثال above منفصل إن أضيف.

**معيار القبول:** اختبار بصري يفرق on (تماس) وabove (فراغ)، وin/under/next to دون الاعتماد على الملصق.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p024.jpg](evidence/a1-p024.jpg), [pre-a1-p037.jpg](evidence/pre-a1-p037.jpg)

### QA-02-007 — غموض تمثيل فعل القراءة مقابل اسم الكتاب
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** A1-13 (a1، PDF ص 31)؛ A1-21 (a1، PDF ص 49)؛ A1-22 (a1، PDF ص 51)؛ A1-23 (a1، PDF ص 53)؛ A1-25 (a1، PDF ص 58)؛ A1-26 (a1، PDF ص 60)؛ FND-17 (pre-a1، PDF ص 40)؛ FND-20 (pre-a1، PDF ص 46)

**الحالي:** read — يقرأ; I can read.

**الدليل:** رسم كتاب مفتوح مطابق تمامًا للملصق book؛ ويظهر read وbook في الصف نفسه في A1-22 وA1-23. الرسم صالح لاسم الشيء لكنه لا يبيّن الفاعل أو الفعل.

**التصحيح المقترح:** أضف شخصًا ينظر إلى صفحات كتاب ويقرأ؛ أبقِ book كتابًا فقط.

**معيار القبول:** يمكن التعرف على فعل read وعلى book في اختبار بلا نص؛ في A1-25 يطابق فعل القراءة الجاري.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p031.jpg](evidence/a1-p031.jpg), [a1-p049.jpg](evidence/a1-p049.jpg), [a1-p051.jpg](evidence/a1-p051.jpg), [a1-p053.jpg](evidence/a1-p053.jpg), [a1-p058.jpg](evidence/a1-p058.jpg), [a1-p060.jpg](evidence/a1-p060.jpg), [pre-a1-p040.jpg](evidence/pre-a1-p040.jpg), [pre-a1-p046.jpg](evidence/pre-a1-p046.jpg)

### QA-02-008 — فعل الكتابة لا يظهر فاعلًا أو فعلًا
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** A1-21 (a1، PDF ص 49)؛ A1-25 (a1، PDF ص 58)؛ FND-20 (pre-a1، PDF ص 46)

**الحالي:** write — يكتب

**الدليل:** الرسم أداة كتابة فقط وهو نفسه المستخدم لـ pen (ويبدو قلم رصاص). لا تظهر يد أو ورقة أو أثر كتابة.

**التصحيح المقترح:** ارسم يدًا تمسك القلم وتكتب حروفًا على ورقة.

**معيار القبول:** تمييز write من pen/pencil؛ وجود فاعل وفعل وهدف بصري واضح.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p049.jpg](evidence/a1-p049.jpg), [a1-p058.jpg](evidence/a1-p058.jpg), [pre-a1-p046.jpg](evidence/pre-a1-p046.jpg)

### QA-02-009 — فعل الشرب ممثل بكوب ماء ساكن
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** FND-17 (pre-a1، PDF ص 40)

**الحالي:** drink — يشرب; I drink water.

**الدليل:** كوب ماء فقط، مطابق لرسم water في FND-22 وFND-24 وA1-31. لا يصور الشرب.

**التصحيح المقترح:** أظهر شخصًا يرفع الكوب إلى فمه؛ أبقِ water كوب ماء فقط.

**معيار القبول:** تمييز drink (الفعل) من water (الشيء) بلا ملصقات.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [pre-a1-p040.jpg](evidence/pre-a1-p040.jpg)

### QA-02-010 — الطاولة والمكتب يحتاجان إلى سياق وظيفي واضح
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A1-04 (a1، PDF ص 10)؛ FND-04 (pre-a1، PDF ص 10)؛ FND-15 (pre-a1، PDF ص 35)

**الحالي:** desk — مكتب; table — طاولة

**الدليل:** الرسم طاولة مستطيلة بسيطة في كلتا الكلمتين. قد يكون التمثيل عامًا مقبولًا؛ لا يوضح الاستعمال الدراسي/العملي للمكتب.

**التصحيح المقترح:** أظهر desk مع دفتر وأدوات عمل/أدراج، وtable مع استخدام مائدة أو سطح عام؛ لا تجعل الشكل وحده قاعدة للفرق.

**معيار القبول:** المراجع يستطيع شرح المقصود من السياق؛ لا يعد تطابق الرسم وحده دليلًا على خطأ الترجمة.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p010.jpg](evidence/a1-p010.jpg), [pre-a1-p010.jpg](evidence/pre-a1-p010.jpg), [pre-a1-p035.jpg](evidence/pre-a1-p035.jpg)

### QA-02-011 — العلاقات الأسرية مبينة بالجنس والحجم دون علاقة
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** FND-14 (pre-a1، PDF ص 33)؛ A1-05 (a1، PDF ص 13)

**الحالي:** mother, father, sister, brother

**الدليل:** رسوم أفراد منفصلين بأحجام مختلفة. لا يُستدل على علاقة الأخوة/الأبوة من الجنس أو العمر وحدهما؛ sister تبدو كأم أصغر، وbrother كأب أصغر.

**التصحيح المقترح:** شجرة عائلة بسيطة بمتكلم مرجعي (me) وروابط عائلية، ثم بطاقات الأفراد.

**معيار القبول:** تحديد العلاقة بالنسبة للمتكلم في صورة بلا كلمات؛ تجنب تعليم أن كل بالغ أب/أم وكل صغير أخ/أخت.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [pre-a1-p033.jpg](evidence/pre-a1-p033.jpg), [a1-p013.jpg](evidence/a1-p013.jpg)

### QA-02-012 — رمز help لا يوضح من يساعد من
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A1-08 (a1، PDF ص 19)؛ A1-31 (a1، PDF ص 71)؛ FND-23 (pre-a1، PDF ص 53)

**الحالي:** help — يساعد / مساعدة

**الدليل:** شخص واحد وذراع مرفوعة؛ يمكن تفسيرها كإشارة أو طلب لا كفعل مساعدة.

**التصحيح المقترح:** شخصان: أحدهما يساعد الآخر في حمل حقيبة أو الوصول لشيء، وتحديد دور الطلب مقابل العرض.

**معيار القبول:** تمييز Can you help me? عن Can I help you? في مشهدين واضحين.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p019.jpg](evidence/a1-p019.jpg), [a1-p071.jpg](evidence/a1-p071.jpg), [pre-a1-p053.jpg](evidence/pre-a1-p053.jpg)

### QA-02-013 — صورة مرجعية مفقودة في درس وصف الملابس
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** A1-27 (a1، PDF ص 62)؛ A1-27 (a1، PDF ص 63)

**الحالي:** In the picture, Sara is wearing a green coat. Ali is wearing a blue shirt and black trousers. Nabil is wearing a hat.

**الدليل:** الصفحة 62 تحتوي بطاقات نصية BLUE SHIRT / GREEN COAT / BLACK SHOES / HAT لا صورًا للملابس أو الأشخاص. صفحة 63 تقول In the picture ولا توجد صورة مرجعية لأصحاب الملابس. BLACK SHOES تخص الحوار بينما القراءة black trousers.

**التصحيح المقترح:** أنشئ مشهدًا بثلاث شخصيات: Sara بمعطف أخضر، Ali بقميص أزرق وبنطال أسود، Nabil بقبعة؛ سمِّ الأشخاص أو اربطهم بمفتاح، واجعل حذاء الحوار بطاقة مستقلة.

**معيار القبول:** يمكن إجابة سؤال Who is wearing a hat? من المشهد وحده؛ صحة الألوان والأشخاص والملابس؛ النص والقراءة والحوار يحدد كل منها مرجعه.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a1-p062.jpg](evidence/a1-p062.jpg), [a1-p063.jpg](evidence/a1-p063.jpg)

### QA-02-014 — بطاقة البريد الإلكتروني ناقصة وغير ممثلة للقيمة المرجعية
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** A1-03 (a1، PDF ص 8)؛ A1-03 (a1، PDF ص 9)

**الحالي:** Email: example

**الدليل:** بطاقة ص 8 تعرض example فقط بينما بطاقة القراءة ص 9 تقول Email: nabil@example.com. ليست قيمة بريد إلكتروني مكتملة.

**التصحيح المقترح:** اعرض nabil@example.com كما في القراءة، مع خط يكفي للمقروئية أو بطاقة معلومات واحدة حقيقية البنية.

**معيار القبول:** عرض عنوان البريد كاملًا بالترتيب الصحيح دون قص وباتجاه LTR.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`

**الأدلة:** [a1-p008.jpg](evidence/a1-p008.jpg), [a1-p009.jpg](evidence/a1-p009.jpg)

### QA-02-015 — صفحة الكتاب 12 في الحوار و10 في القراءة بلا تعيين للمرجع
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A1-04 (a1، PDF ص 10)؛ A1-04 (a1، PDF ص 11)

**الحالي:** Visual: page 12; dialogue: Page twelve.; reading: Open your book at page 10.

**الدليل:** البطاقة صحيحة للحوار؛ ليست خطأ عدديًا بذاتها. لكن قد يخلط المبتدئ بين البطاقات ونص القراءة إن لم يُعنون المرجع.

**التصحيح المقترح:** عنون البطاقة Model conversation cue أو ضع بطاقتين منفصلتين للقراءة والحوار.

**معيار القبول:** لا تغيير لرقم صحيح في سياق مستقل؛ يستطيع الطالب تحديد الإجابة 10 للقراءة و12 للحوار.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a1-p010.jpg](evidence/a1-p010.jpg), [a1-p011.jpg](evidence/a1-p011.jpg)

### QA-02-016 — الألوان في بطاقات المفقودات غير مطابقة للوصف إن استُخدمت كمشهد قراءة
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A1-06 (a1، PDF ص 15)؛ A1-06 (a1، PDF ص 16)

**الحالي:** Reading: A blue bag belongs to Sara. A black phone belongs to Omar.

**الدليل:** البطاقة bag خضراء مائلة للتركوازي وphone أزرق، بلا أسماء؛ الملصق العام صحيح لكنه لا يمثل مفقودات القراءة الدقيقة.

**التصحيح المقترح:** إما عنونة البطاقات كمفردات مستقلة أو عرض حقيبة زرقاء وهاتف أسود مع بطاقة المالك في مشهد القراءة.

**معيار القبول:** إذا كانت وسيلة قراءة فلابد من تطابق اللون والمالك؛ إذا كانت بطاقة مفردة فلا تربطها بمشهد القراءة ضمنيًا.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a1-p015.jpg](evidence/a1-p015.jpg), [a1-p016.jpg](evidence/a1-p016.jpg)

### QA-02-017 — عنوان Town map دون خريطة علاقات مكانية
**الحالة:** enhancement | **الخطورة:** medium

**المواضع:** A1-11 (a1، PDF ص 26)؛ A1-11 (a1، PDF ص 27)

**الحالي:** Town map: The school is next to the library. The park is opposite the bank. The hospital is near the station.

**الدليل:** أربع بطاقات نصية BANK/LIBRARY/SCHOOL/PARK لا تبين مواقعها النسبية، ولا تحتوي hospital/station. القراءة صحيحة نصيًا وليست خريطة حقيقية.

**التصحيح المقترح:** أنشئ خريطة مبسطة توضح next to وopposite وnear وفق العلاقات في القراءة؛ أضف المستشفى والمحطة.

**معيار القبول:** حل سؤال What is opposite the bank? من الخريطة، مع تحقق علاقات المكان من النص.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`

**الأدلة:** [a1-p026.jpg](evidence/a1-p026.jpg), [a1-p027.jpg](evidence/a1-p027.jpg)

### QA-02-018 — بطاقات الطقس مجرد كلمات لا تمثل الطقس بصريًا
**الحالة:** enhancement | **الخطورة:** medium

**المواضع:** A1-28 (a1، PDF ص 64)

**الحالي:** SUNNY / RAINY / CLOUDY / WINDY

**الدليل:** كل بطاقة إطار أبيض ونص مكرر. لا توجد شمس أو مطر أو سحب أو أثر رياح.

**التصحيح المقترح:** أضف رموزًا مميزة: شمس، قطرات مطر، سحب، رياح وأثرها على أوراق/علم.

**معيار القبول:** التعرف على الحالات الأربع بلا ملصق؛ لا تعتمد على لون خلفية البطاقة وحده.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p064.jpg](evidence/a1-p064.jpg)

### QA-02-019 — بطاقات eggs وcheese مجرد نصوص في درس الكمية
**الحالة:** enhancement | **الخطورة:** medium

**المواضع:** A1-18 (a1، PDF ص 42)

**الحالي:** eggs — بيض; cheese — جبن

**الدليل:** إطار نصي مكرر لا يصور البيض أو الجبن؛ لا يدعم المقارنة المرئية بين اسم معدود جمع واسم غير معدود في السياق.

**التصحيح المقترح:** اعرض عدة بيضات وقطعة جبن مع بطاقة مستقلة للحليب.

**معيار القبول:** يتعرف المبتدئ على المفردتين ويستطيع وصف some eggs / some cheese من الصورة.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`

**الأدلة:** [a1-p042.jpg](evidence/a1-p042.jpg)

### QA-02-020 — البطاقات تجمع بيانات غير منسوبة لمشهد بعينه
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A1-24 (a1، PDF ص 55)؛ A1-30 (a1، PDF ص 69)

**الحالي:** A1-24: TODAY / TOMORROW / 4:00 / LIBRARY. A1-30: ROOM 305 / FLOOR 3 / ID CARD / 7:00.

**الدليل:** في A1-24 لا يذكر نص القراءة أو الحوار الساعة 4. في A1-30 بطاقة 305/3 توافق القراءة، بينما الحوار 204/2. اختلاف السياق جائز لكن مرجع البطاقة غير مميز.

**التصحيح المقترح:** إزالة الوقت غير المسند أو وصفه كتمرين جديد؛ تسمية بطاقة الفندق Reading cue وإبقاء الحوار مستقلًا.

**معيار القبول:** تمييز بيانات كل مصدر قبل الإجابة؛ لا يعد اختلاف سيناريوهات مستقلة خطأ في الأرقام.

**مصادر التعديل المرشحة:** `content/curriculum/illustrations.json`, `content/curriculum/a1.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a1-p055.jpg](evidence/a1-p055.jpg), [a1-p069.jpg](evidence/a1-p069.jpg)

### QA-02-021 — مواعيد إضافية لا يسندها النص في بطاقات الماضي
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-02 (a2، PDF ص 6)؛ A2-02 (a2، PDF ص 7)

**الحالي:** 8:00 Market / 9:00 Buy fruit / 10:00 Meet cousin / 12:00 Prepare lunch

**الدليل:** نص القراءة ص 7 يذكر الذهاب للسوق في الثامنة ويذكر التسلسل دون توقيت 9 أو 10 أو 12.

**التصحيح المقترح:** احتفظ بالثامنة، واستخدم Next/Then/Later للأحداث التي لا وقت محدد لها، أو صرّح أن الجدول موقف إضافي.

**معيار القبول:** كل وقت معروض إما وارد في النص المرتبط أو موصوف بوضوح كمعطى لمهمة مستقلة.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p006.jpg](evidence/a2-p006.jpg), [a2-p007.jpg](evidence/a2-p007.jpg)

### QA-02-022 — بطاقة الاتجاهات تختصر نقطة البداية بطريقة غير دقيقة
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** A2-17 (a2، PDF ص 40)؛ A2-17 (a2، PDF ص 41)

**الحالي:** START: Museum; GO STRAIGHT: Crossing; TURN LEFT: Past café; ARRIVE: Station

**الدليل:** القراءة ص 41: نقطة البداية مكتب معلومات سياحية بجوار المتحف، وليست المتحف نفسه. المسار يسارًا عند المعبر ثم المرور بالمقهى مطابق للقراءة؛ الحوار مختلف يمينًا عند البنك.

**التصحيح المقترح:** START: Tourist information desk (next to the museum). TURN LEFT: At the crossing; ثم PASS: Café. ضع Reading route / Dialogue route كعنوانين منفصلين؛ حافظ على اختلاف الطريقين.

**معيار القبول:** تتبع المسار الصحيح دون استنتاج أن القراءة والحوار مسار واحد؛ صحة البداية والاتجاه والمعالم.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p040.jpg](evidence/a2-p040.jpg), [a2-p041.jpg](evidence/a2-p041.jpg)

### QA-02-023 — إشارة الموافقة على الإذن تحتاج إظهار السؤال كاملًا
**الحالة:** review_required | **الخطورة:** high

**المواضع:** A2-19 (a2، PDF ص 44)

**الحالي:** PERMISSION: Sit here / ACCEPT: Of course not.

**الدليل:** الجواب No, of course not. صحيح بعد Do you mind if I sit here? لكن البطاقة المختصرة ACCEPT: Of course not. دون السؤال الكامل قد تفسر على أنها رفض لـ Can I sit here?.

**التصحيح المقترح:** ضع السؤال كاملًا والرد No, of course not. (Go ahead.)، مع تمييز قبول Can I...? بـ Yes, of course.

**معيار القبول:** يتعرف المتعلم على قبول الإذن في الصيغتين دون عكس معنى Yes/No.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p044.jpg](evidence/a2-p044.jpg)

### QA-02-024 — تاريخ الزيارة في البطاقة أقل دقة من القراءة
**الحالة:** confirmed | **الخطورة:** medium

**المواضع:** A2-26 (a2، PDF ص 60)؛ A2-26 (a2، PDF ص 61)

**الحالي:** FIRST VISIT: Last March

**الدليل:** القراءة ص 61: She went there for the first time in March last year. في إصدار ديسمبر 2026، last March يشير عادة إلى مارس 2026، بينما March last year إلى مارس 2025.

**التصحيح المقترح:** استبدل Last March بـ March last year أو استخدم تاريخًا ثابتًا موحدًا.

**معيار القبول:** البطاقة والنص يعبران عن الشهر والسنة نفسيهما بغض النظر عن تاريخ الدراسة.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p060.jpg](evidence/a2-p060.jpg), [a2-p061.jpg](evidence/a2-p061.jpg)

### QA-02-025 — الجدول الإجرائي مختصر وقد يفهم كإجراء كامل
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-24 (a2، PDF ص 55)؛ A2-24 (a2، PDF ص 56)

**الحالي:** Open class page → Choose file → Check name → Press Upload

**الدليل:** القراءة ص 56 تشمل select the assignment ثم save the confirmation؛ البطاقة لا تعرضهما. لا يعد ذلك خطأ إن كانت ملخصًا جزئيًا.

**التصحيح المقترح:** إما أضف الخطوتين أو سمّ المخطط Key steps (summary).

**معيار القبول:** إذا كان مخطط إجراء كاملًا، يغطي كل خطوة في النص دون تغيير ترتيبها.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p055.jpg](evidence/a2-p055.jpg), [a2-p056.jpg](evidence/a2-p056.jpg)

### QA-02-026 — ربط since 2024 بمدة two years يعتمد على زمن مرجعي غير ظاهر
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-28 (a2، PDF ص 64)؛ A2-28 (a2، PDF ص 65)

**الحالي:** SINCE: 2024 / FOR: Two years / PAST: Moved here / NOW: Still lives here

**الدليل:** القراءة ص 65 تشير إلى الانتقال في 2024 بلا يوم أو شهر، وإلى الدراسة مع الجار لمدة ستة أشهر؛ نموذج الحوار يستخدم two years في سياق مستقل. قد يفهم الطالب أن الفرق دائمًا سنتان.

**التصحيح المقترح:** استخدم خطًا زمنيًا ثابتًا واضحًا (Moved here: Dec 2024; Now: Dec 2026) أو فصل الأمثلة عن قراءة Ahmed.

**معيار القبول:** المدة والنقطة الزمنية متسقتان حسابيًا؛ لا تتغير صحة المصدر بمرور الزمن.

**مصادر التعديل المرشحة:** `content/curriculum/a2.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [a2-p064.jpg](evidence/a2-p064.jpg), [a2-p065.jpg](evidence/a2-p065.jpg)

### QA-02-027 — صورة المحادثة مرتبطة بمثال/سياق آخر — B11-31
**الحالة:** review_required | **الخطورة:** high

**المواضع:** B11-31 (b1-1، PDF ص 71)

**الحالي:** I need to drink some water.

**الدليل:** رجل يشرب ماءً في موقع جبلي؛ الحوار عن إعلان ورشة والتسجيل والهوية والمفكرة، لا عن شرب الماء.

**التصحيح المقترح:** إعلان ورشة مع شخصين ينقل أحدهما وقت التسجيل والمتطلبات؛ يمكن إبقاء الصورة الحالية فقط كمثال مستقل لعبارة need to.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b1-1-p071.jpg](evidence/b1-1-p071.jpg)

### QA-02-028 — صورة المحادثة مرتبطة بمثال/سياق آخر — B12-04
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** B12-04 (b1-2، PDF ص 10)

**الحالي:** If we had called first

**الدليل:** شخصان أمام باب مغلق؛ الحوار عن فقد النسخة الأخيرة من عرض وتمني وجود نسخة احتياطية.

**التصحيح المقترح:** مستخدم يبحث عن ملف عرض مفقود مع زميل، ولقطة مسار بديل للنسخ الاحتياطي.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b1-2-p010.jpg](evidence/b1-2-p010.jpg)

### QA-02-029 — صورة المحادثة مرتبطة بمثال/سياق آخر — B12-19
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** B12-19 (b1-2، PDF ص 44)

**الحالي:** I managed to finish on time.

**الدليل:** رجل يحتفل أمام حاسوب؛ الحوار يختبر توصيل طابعة وإعادة تشغيلها وكابلًا بديلًا.

**التصحيح المقترح:** مشهد طابعة وتوصيل كابل وورقة مطبوعة بنجاح، أو تصنيف الصورة الحالية مثالًا عامًا لـ manage to.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b1-2-p044.jpg](evidence/b1-2-p044.jpg)

### QA-02-030 — صورة المحادثة مرتبطة بمثال/سياق آخر — B21-08
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** B21-08 (b2-1، PDF ص 19)

**الحالي:** Testing an assumption

**الدليل:** شخصان يفحصان طابعة؛ الحوار عن قائمة مدعوين وثلاث رسائل بريد فاشلة.

**التصحيح المقترح:** شخصان أمام سجل إرسال/استلام يظهر ثلاث رسائل فاشلة وعناوين قديمة.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b2-1-p019.jpg](evidence/b2-1-p019.jpg)

### QA-02-031 — صورة المحادثة مرتبطة بمثال/سياق آخر — C11-18
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** C11-18 (c1-1، PDF ص 42)

**الحالي:** Testing an assumption

**الدليل:** صورة فحص طابعة متكررة من B21-08؛ الحوار يقيّم منهجية دراسة أخذت عينة من مكملِي الدورة فقط.

**التصحيح المقترح:** مخطط عينة يبيّن completers وnon-completers ومحدودية التعميم؛ أو مشهد فريق بحث يراجع مخطط العينة.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [c1-1-p042.jpg](evidence/c1-1-p042.jpg)

### QA-02-032 — صورة المحادثة مرتبطة بمثال/سياق آخر — C21-19
**الحالة:** review_required | **الخطورة:** high

**المواضع:** C21-19 (c2-1، PDF ص 44)

**الحالي:** If we had called first

**الدليل:** الصورة نفسها أمام باب مغلق كما في B12-04؛ الحوار عن إعانة وارتفاع الحضور واحتمال أثر موسمي.

**التصحيح المقترح:** مخطط يقارن attendance قبل/بعد subsidy مع بديل seasonal increase، ويبين أن الفرض المضاد احتمال لا يقين.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [c2-1-p044.jpg](evidence/c2-1-p044.jpg)

### QA-02-033 — صورة المحادثة مرتبطة بمثال/سياق آخر — C22-17
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** C22-17 (c2-2، PDF ص 40)

**الحالي:** Supporting a claim with examples

**الدليل:** شخص يعرض قائمة مربعات اختيار؛ الحوار ينقل مبدأ iterative testing وfeedback control من الهندسة إلى التعليم.

**التصحيح المقترح:** رسم حلقتين: اختبار هندسي ↔ تقويم تعلم، مع تمييز human agency وحدود التشبيه.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [c2-2-p040.jpg](evidence/c2-2-p040.jpg)

### QA-02-034 — صورة المحادثة مرتبطة بمثال/سياق آخر — A2-19
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-19 (a2، PDF ص 44)

**الحالي:** Do you mind if I open the window?

**الدليل:** امرأة تشير إلى نافذة؛ الحوار المجاور عن الجلوس وتحريك الحقيبة.

**التصحيح المقترح:** صورة راكب يستأذن الجلوس قرب النافذة والراكب الآخر يزيح حقيبته؛ أو عنونة الصورة مثالًا إضافيًا لصيغة الإذن.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [a2-p044.jpg](evidence/a2-p044.jpg)

### QA-02-035 — صورة المحادثة مرتبطة بمثال/سياق آخر — A2-15
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-15 (a2، PDF ص 35)

**الحالي:** I have to finish my work.

**الدليل:** رجل يراجع أوراقًا أمام حاسوب؛ الحوار يوضح إلزام بطاقة الهوية وعدم ضرورة المفكرة.

**التصحيح المقترح:** لوحة قواعد واضحة مع بطاقة هوية ومفكرة اختيارية؛ أو فصل الصورة كـ extra example.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [a2-p035.jpg](evidence/a2-p035.jpg)

### QA-02-036 — صورة المحادثة مرتبطة بمثال/سياق آخر — B22-22
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** B22-22 (b2-2، PDF ص 51)

**الحالي:** Supporting a claim with examples

**الدليل:** صورة عرض قائمة تحقق واحدة؛ الحوار يقارن تقريرين يقيس أحدهما visits والآخر new users.

**التصحيح المقترح:** عرض مصدرين مختلفين بمقياسين منفصلين دون دمجهما.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b2-2-p051.jpg](evidence/b2-2-p051.jpg)

### QA-02-037 — صورة المحادثة مرتبطة بمثال/سياق آخر — B11-04
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** B11-04 (b1-1، PDF ص 10)

**الحالي:** I managed to finish on time.

**الدليل:** احتفال رجل بإتمام عمل مكتبي؛ الحوار يروي فعالية مجتمعية وحل نقص الكراسي.

**التصحيح المقترح:** مشهد متطوعين يجهزون كراسي الفعالية بعد عائق الوقت؛ أو عنونة الصورة مثالًا آخر للتركيب.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [b1-1-p010.jpg](evidence/b1-1-p010.jpg)

### QA-02-038 — صورة المحادثة مرتبطة بمثال/سياق آخر — A2-03
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** A2-03 (a2، PDF ص 8)

**الحالي:** After missing the bus

**الدليل:** أشخاص في موقف مطر وحافلة، ينسجم مع فوات الحافلة عمومًا. نص القراءة يتناول متحفًا ومكتبة بينما الحوار عن فوات الصف؛ لا يفهم اختلاف النصين من الصورة وحدها.

**التصحيح المقترح:** لا تستبدل صورة مناسبة بلا حاجة؛ عيّنها لحوار/تمرين محدد وأضف مشهدًا منفصلًا لقراءة المتحف إن لزم.

**معيار القبول:** يُطابق المشهد مفردات الحدث وأدوار الحوار والشيء والفعل؛ وإلا يعرض في قسم Additional example بعبارة مرجعية واضحة، لا تحت Model conversation بلا تمييز.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `content/curriculum/series.json`, `scripts/curriculum/print.cjs`, `public/conversation-scenes.json`

**الأدلة:** [a2-p008.jpg](evidence/a2-p008.jpg)

### QA-02-039 — سبب جذري: اختيار صورة معتمدة للمصدر دون ضمان تطابقها مع الحوار المطبوع
**الحالة:** confirmed | **الخطورة:** high

**المواضع:** B11-31 (b1-1، PDF ص 71)؛ B12-04 (b1-2، PDF ص 10)؛ B12-19 (b1-2، PDF ص 44)؛ B21-08 (b2-1، PDF ص 19)؛ C11-18 (c1-1، PDF ص 42)؛ C21-19 (c2-1، PDF ص 44)؛ C22-17 (c2-2، PDF ص 40)؛ A2-19 (a2، PDF ص 44)؛ A2-15 (a2، PDF ص 35)؛ B22-22 (b2-2، PDF ص 51)؛ B11-04 (b1-1، PDF ص 10)

**الحالي:** visuals.cjs: matches.find(row => row.image.crop && fs.existsSync(...)); fallback dialogueBridge cover; print.cjs: photoBlock in dialogue-layout

**الدليل:** الكود يختار أول أصل مرئي معتمد من shortConversations أو media، أو غلاف dialogueBridge. اعتماد الأصل لا يثبت توافقه مع lesson.dialogue، وfigure تظهر تحت Model conversation. تؤكد الصفحات حالات اختلاف السياق الموثقة أعلاه.

**التصحيح المقترح:** إضافة binding محدد contextRole (vocabulary/model_dialogue/reading/extra_example)، targetSentenceId أو dialogueId وreviewStatus وربط التحقق بالدرس والسياق. لا تستخدم fallback غير معتمد دلاليًا تحت الحوار.

**معيار القبول:** اختبار يرفض اختيار أصل لمراجعة جملة أخرى كصورة للحوار دون binding صالح؛ فراغ أفضل من صورة مضللة؛ لا تُحذف وسائط الموقع الصحيحة في موضعها الأصلي.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`, `scripts/curriculum/print.cjs`

**الأدلة:** [b1-1-p071.jpg](evidence/b1-1-p071.jpg), [b1-2-p010.jpg](evidence/b1-2-p010.jpg), [b1-2-p044.jpg](evidence/b1-2-p044.jpg), [b2-1-p019.jpg](evidence/b2-1-p019.jpg), [c1-1-p042.jpg](evidence/c1-1-p042.jpg), [c2-1-p044.jpg](evidence/c2-1-p044.jpg), [c2-2-p040.jpg](evidence/c2-2-p040.jpg), [a2-p044.jpg](evidence/a2-p044.jpg), [a2-p035.jpg](evidence/a2-p035.jpg), [b2-2-p051.jpg](evidence/b2-2-p051.jpg), [b1-1-p010.jpg](evidence/b1-1-p010.jpg)

### QA-02-040 — خرائط الوحدة معروضة في الدرس الأول بلا بيان أنها خريطة للوحدة
**الحالة:** review_required | **الخطورة:** medium

**المواضع:** C11-05 (c1-1، PDF ص 13)؛ C11-29 (c1-1، PDF ص 67)؛ C12-05 (c1-2، PDF ص 13)؛ C12-29 (c1-2، PDF ص 67)؛ C21-05 (c2-1، PDF ص 13)؛ C21-29 (c2-1، PDF ص 67)؛ C22-05 (c2-2، PDF ص 13)

**الحالي:** Meaning in context

**الدليل:** الخريطة نفسها للوحدة تظهر في الدرس الأول وفي مراجعة الوحدة. أمثلة C22-05 درس Rhetorical economy يعرض خريطة metaphor؛ C21-05 درس Information structure and focus يعرض modifier attachment؛ C21-29 يعرض خريطة اختيار عينة أداء. هذه موضوعات مرتبطة بالوحدة لا تمثيلًا مباشرًا بالضرورة لدرس البداية.

**التصحيح المقترح:** غيّر عنوان الخريطة عند ظهورها في أول درس إلى Unit roadmap / خريطة الوحدة، أو أنشئ مخططًا خاصًا بالدرس، وأبقِ خريطة الوحدة في المراجعة.

**معيار القبول:** الطالب يستطيع التمييز بين خريطة الوحدة ومخطط النمط الحالي؛ لا تعتبر كل إعادة للخريطة خطأ.

**مصادر التعديل المرشحة:** `content/curriculum/meaning-maps.json`, `scripts/curriculum/print.cjs`

**الأدلة:** [c1-1-p013.jpg](evidence/c1-1-p013.jpg), [c1-1-p067.jpg](evidence/c1-1-p067.jpg), [c1-2-p013.jpg](evidence/c1-2-p013.jpg), [c1-2-p067.jpg](evidence/c1-2-p067.jpg), [c2-1-p013.jpg](evidence/c2-1-p013.jpg), [c2-1-p067.jpg](evidence/c2-1-p067.jpg), [c2-2-p013.jpg](evidence/c2-2-p013.jpg)

### QA-02-041 — تكرار أغلفة في مستويات غير متقاربة
**الحالة:** enhancement | **الخطورة:** low

**المواضع:** A1-01 (a1، PDF ص 1)؛ A2-01 (a2، PDF ص 1)؛ B11-01 (b1-1، PDF ص 1)؛ C11-01 (c1-1، PDF ص 1)؛ C21-01 (c2-1، PDF ص 1)؛ C22-01 (c2-2، PDF ص 1)

**الحالي:** A1/C2.2, A2/C2.1, B1.1/C1.1 use identical cover photographs

**الدليل:** الصور الأساسية للأغلفة تتكرر حسب coverThemes: dialogues وscene-studio وreferences. العنوان واللون يميزان الكتب؛ التكرار ليس خطأ معرفيًا.

**التصحيح المقترح:** اختيار أغلفة موضوعية متميزة عند رغبة المنتج؛ لا يعيق الإصلاحات التعليمية الأساسية.

**معيار القبول:** اسم المستوى ظاهر دائمًا؛ يمكن تمييز الكتب بصريًا.

**مصادر التعديل المرشحة:** `scripts/curriculum/visuals.cjs`

**الأدلة:** [a1-p001.jpg](evidence/a1-p001.jpg), [a2-p001.jpg](evidence/a2-p001.jpg), [b1-1-p001.jpg](evidence/b1-1-p001.jpg), [c1-1-p001.jpg](evidence/c1-1-p001.jpg), [c2-1-p001.jpg](evidence/c2-1-p001.jpg), [c2-2-p001.jpg](evidence/c2-2-p001.jpg)

## حدود التدقيق

- All 344 main lesson pages indexed, plus 32 unit review maps; 120 lesson strips (including maps), 41 raster placements inspected via rendered contact sheets.
- 225 Pre-A1/A1 cards and 128 A2 textual cues inspected; cards containing text only are not photos.
- All PDFs scanned for images; QR codes, decorative backgrounds, ordinary layout boxes and typography excluded from semantic inventory.
- No review of all linked online scenes, audio, or complete 360 conversation scene library.
- No actual repository edits; source paths checked in current main, PDF hashes provided for version reconciliation.
- No claim that no issue remains: statuses describe this pass.
