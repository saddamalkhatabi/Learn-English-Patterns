# QA-07 — تصميم التدرج ومصفوفة القبول

هذه توصيات تصميم محلية مبنية على عائلات CEFR، وليست نقلًا حرفيًا للواصفات أو إثبات اعتماد. CEFR يصف الأداء التواصلي ولا يفرض قائمة قواعد ثابتة. التقسيمات .1/.2 محلية. افحص الواصفات الأصلية المختارة لكل مستوى ومهمة، واترك غير المنطبق مع سبب. لا تستخدم نسبًا مصطنعة للتوافق.

| المستوى | الاستقبال | الإنتاج | التفاعل والوساطة | طبيعة الدعم والاختبار |
|---|---|---|---|---|
|Pre-A1|أصوات وكلمات وإشارات مألوفة|عبارات معزولة وبيانات شخصية خيالية|طلب بسيط واستجابة وإشارة للمقصود|بطاقات وصور، إعادة مسموحة؛ اختبار قصير غير مطابق للمثال|
|A1|إعلانات وجداول ورسائل قصيرة|وصف ونموذج ورسالة بسيطة|أسئلة مألوفة وتبادل بيانات|كلام واضح ودعم محدود، تبديل أسماء وأماكن وأرقام|
|A2|نصوص عملية ومحادثات قصيرة|سرد ووصف وخطة ورسالة|خدمة وحجز وتعاون ومشكلات مألوفة|معلومات جديدة وبطاقات متفاوتة؛ طلب توضيح|
|B1.1|سرد ومعلومات مألوفة مترابطة|نص وعرض بأسباب وأمثلة|أسئلة متابعة ونقل معلومة|تقليل التلميحات وتغيير التفاصيل|
|B1.2|أخبار وإجراءات وآراء واضحة|تقرير واقتراح وشرح عملية|مفاوضة بسيطة وإصلاح سوء الفهم|موقف مفاجئ ومصدر مختلف؛ تقييم مستقل|
|B2.1|خطاب وحجج أكثر تعقيداً|مقارنة وتحليل وعرض مفصل|نقاش وتفاوض وتوضيح قيود|أدوار متعارضة ومصادر متعددة|
|B2.2|تلميح ومواقف وسجلات متنوعة|حجة متماسكة ومراسلات|تفاعل ممتد ووساطة لجمهور جديد|اختبار غير محضّر، كلام طبيعي وكتابة تفاعلية|
|C1.1|نصوص وخطاب ممتد ومعنى ضمني|تركيب وتحليل منظم ونقد|مرونة وتيسير وشرح تخصصي|دعم أقل، جمهور متنوع، أدلة وقيود|
|C1.2|مصادر متعارضة وأنواع خطاب|تحرير متقدم وتكييف|تفاوض وتيسير اختلاف وتواصل رقمي|مفاجأة وتغذية راجعة ثم مهمة جديدة|
|C2.1|لغة دقيقة ومجاز وأدب ومصادر كثيفة|إبداع وتحليل وتحرير دقيق|تفاعل مرن وإصلاح دقيق ووساطة متعددة السياقات|تقييم مستقل عبر مجالات غير مألوفة مع سياق كافٍ|
|C2.2|دمج مصادر متعددة وفهم التفاصيل الدقيقة|خطاب ممتد متكيف ونصوص من أنواع مختلفة|دفاع ووساطة وتعاون وشرح لجمهور متنوع|ملف أداء متعدد الأدلة ومهام جديدة وتأخير؛ لا شهادة آلية|

## النموذج المقترح لشبكة الأنماط
كل نمط له معرف ثابت، الصيغة، المعنى/الوظيفة، القيود النحوية، السجل، الاستعمال، أمثلة صحيحة ومضادة، بدائل، علاقات contrast/prerequisite/recycle/transfer. استخدم الحقول الموجودة ولا تنشئ نظاماً موازياً. لكل علاقة سبب ومصدر ومرحلة عمق (recognition, guided, independent, transfer). اجعل قياس الاسترجاع والتطبيق مفصولاً عن رؤية المثال. لا تغيّر معرف النمط عند تحرير المعنى؛ هاجر المعرفات الحالية بإسناد موثق.

## مصفوفة الدرس والواصف
حقول مقترحة: lessonId, descriptorFamily, localDescriptorId, referenceUrl, cefrBand, internalStage, taskId, modality, inputGenre, domain, supportAllowed, observableOutcome, rubricId, relatedPatternIds, reviewStatus, evidenceRef, reviewer. لا تستورد نصوصاً محمية أو تجمع قاعدة English Profile دون إذن؛ استخدم مراجع وروابط وملاحظات محررة. وسوم الحالة candidate / verified-content / evidence-sampled / validated-performance / not-applicable مع سبب.

## بوابات القبول
1. لا مرجع أرشيف بلا قرار تحريري موثق؛ كل alias يحتفظ بأصله، وكل قرار covered له دليل دلالي وتدريسي.
2. لا مرجع نمط أو قاعدة أو درس مكسور؛ لا فقد تقدم عند تغيير نص. افصل المتطلب المعرفي عن ترتيب الدروس.
3. كل وحدة لها هدف ومهمة جديدة ومقياس واضح؛ كل مستوى يضم عينة استقبال وإنتاج وتفاعل ووساطة ملائمة ومهام متعددة المجالات.
4. لا يُعد امتلاك القواعد أو طول النص أو نسبة إكمال الدروس دليلاً على مستوى CEFR. تقييم بشري وتجربة أداء مستقلة متعددة المهارات.
5. لا تستبدل الأنشطة القوية السابقة؛ أضف جسور التدرج والمعايير. اعمل بالتنسيق مع QA-05/06/08/09/10/11/12.

## المراجع
- Council of Europe, CEFR Companion Volume (2020): https://book.coe.int/en/education-and-modern-languages/8150-common-european-framework-of-reference-for-languages-learning-teaching-assessment-companion-volume.html
- Official descriptor resources: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors
- CEFR framework (limits of validation): https://www.coe.int/en/web/common-european-framework-reference-languages/introduction-and-context
- Online interaction: https://www.coe.int/en/web/common-european-framework-reference-languages/online-interaction
- Mediation: https://www.coe.int/en/web/common-european-framework-reference-languages/mediation
- English-specific reference level descriptions: https://www.coe.int/en/web/common-european-framework-reference-languages/reference-level-descriptions
- English Grammar Profile (reference for human checking, not licensed data ingestion or claim of endorsement): https://englishprofile.org/?menu=english-grammar-profile
