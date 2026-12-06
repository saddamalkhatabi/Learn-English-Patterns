# استدراك QA-05 ظهر أثناء QA-06

المصدر: content/curriculum/learning-design.cjs:121–157 (blob 63a01554d76cf5520b929e3744b13a020cec2948)، وscripts/curriculum/model.cjs:201 يستخدم book.assessment ||= design.assessments[book.id].

الحصر السابق 40 بند تقييم للاستماع في 8 ملفات JSON صحيح ضمن ذلك النطاق فقط. يضيف البناء 3 بنود لكل من Pre-A1 وA1 وA2، أي 9 بنود إضافية؛ الإجمالي البنيوي المتوقع قبل إعادة بناء وفحص المخرجات: 49 بند تقييم، و344 نشاط استماع في الدروس (393 بنداً إجمالاً؛ لا يشمل أي نشاط إضافي آخر مولد أو صوت المنصة).

| المستوى | النصوص الثلاثة | حالة التحقق |
|---|---|---|
|Pre-A1|Room fifteen / I’m from Egypt / I’d like some tea|مفتاح 15/Egypt/tea ملائم في المصدر|
|A1|Library opens at nine on Friday / two tickets / orange juice|nine/two/orange juice ملائم|
|A2|Train at ten past four / haven’t bought the tickets yet / bike had a flat tire|4:10 وسبب المشي ملائمان؛ مفتاح النشاط الثاني يحتاج تحريراً|

QA-05-ADD-001: design.assessments.a2.listening[1] — السؤال What is still to do? المفتاح الحالي “bought the tickets”. المقترح “Buy the tickets / buying the tickets / purchase the tickets”. السبب: السؤال يطلب الإجراء المتبقي، لا التصريف الماضي. اقبل إعادة الصياغة الصحيحة. اختبر العرض ومفتاح الإجابة والتقييم. لم تُراجع التسجيلات أو المخرجات الفعلية. لا تغير تقرير QA-05 السابق؛ أرفق الاستدراك به في التسليم النهائي.
