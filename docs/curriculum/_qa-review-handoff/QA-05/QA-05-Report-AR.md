# QA-05 — مراجعة النطق والمهارات الصوتية والاستماع

التاريخ: 2026-12-06. المستودع: Learn-English-Patterns. تدقيق مصادر الكتب الأحد عشر دون تعديل المستودع.

## الحصر

344 حقلاً sound؛ 344 نشاط استماع مكتمل script/question/answer؛ 40 بنداً في التقييمات المنفصلة (5 لكل كتاب من ثمانية كتب). النصوص فريدة داخل كل كتاب.

فحص اكتمال الحقول وطول النص والمطابقة الحرفية المطبعة لجميع الأنشطة؛ فحص دلالي للحالات غير المطابقة حرفياً وتحديد ملاحظات موضعية من إرشادات النطق. المطابقة الحرفية ليست اختبار صحة؛ القراءة التفصيلية لكل جواب حرفي وإعادة تشغيل الصوت ما زالا مطلوبين.

| المستوى | الدروس | أدنى طول | أقصى طول | المتوسط | تقييم استماع منفصل |

|---|---:|---:|---:|---:|---:|

| pre-a1 | 24 | 2 | 8 | 4 | 0 |

| a1 | 32 | 5 | 11 | 7.9 | 0 |

| a2 | 32 | 10 | 22 | 14.8 | 0 |

| b1-1 | 32 | 19 | 34 | 24.7 | 5 |

| b1-2 | 32 | 17 | 29 | 23.4 | 5 |

| b2-1 | 32 | 18 | 32 | 25 | 5 |

| b2-2 | 32 | 11 | 26 | 18.9 | 5 |

| c1-1 | 32 | 15 | 28 | 20.9 | 5 |

| c1-2 | 32 | 14 | 26 | 19.1 | 5 |

| c2-1 | 32 | 17 | 28 | 22.2 | 5 |

| c2-2 | 32 | 13 | 24 | 17.9 | 5 |



## النتائج: 36 موضعية + 10 نظامية

{'lesson_findings': 36, 'system_findings': 10, 'statuses': {'enhancement': 26, 'confirmed_content_defect': 8, 'requires_context_decision': 2}, 'severity': {'Medium': 26, 'High': 4, 'Low': 6}, 'normalized_literal_answers': 186, 'nonliteral_answers': 158}

التراجع في متوسط طول المقاطع بعد B2.1 ليس بذاته مخالفة CEFR. المقترح أن تضاف تدريبات ممتدة مع إبقاء المقاطع القصيرة لاسترجاع الأنماط.

## الملاحظات الموضعية

### QA-05-001 — FND-02 — enhancement / Medium

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-02].sound`

الحالي: تدرب على /p/ في pen: هواء خفيف بعد إغلاق الشفتين، وقارنه بـ /b/ في book.

الملاحظة: التنفيس في /p/ يتغير بحسب الموقع؛ المثال صحيح ولا ينبغي تعميمه.

التصحيح المقترح: في pen يكون /p/ في بداية المقطع المشدد مصحوباً بنفثة هواء عادة؛ قارن pen وben (اسم شخص)، وبيّن لاحقاً أن /p/ في spin لا يحمل النفثة نفسها.

معيار القبول: تمييز /p/ و/b/ في كلمتين وفي مثال جديد؛ لا تشترط نفثة قوية في كل موقع.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-002 — FND-10 — enhancement / Medium

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-10].sound`

الحالي: شدد المقطع الأخير في thirteen وfourteen عند العد. انتبه إلى fifteen لا fiveteen.

الملاحظة: النبر المعجمي ونبر العبارة يختلفان؛ يلزم تمييز -teen و-ty دون قاعدة مطلقة.

التصحيح المقترح: قارن thirTEEN وTHIRty، fourTEEN وFORty في النطق المعزول؛ استمع إلى الأعداد في عبارة كاملة وقد يتحول النبر بسبب الإيقاع أو المقابلة.

معيار القبول: تمييز 13/30 و14/40 و15/50 في أرقام ومواعيد جديدة، مع السماح بالنبر السياقي.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-003 — FND-12 — confirmed_content_defect / High

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-12].sound`

الحالي: قارن طول الصوت في short و/ɪ/ في big. في old وcold لا تسقط /d/ الأخيرة.

الملاحظة: short وbig لا يختلفان بالطول فقط؛ يختلف الصائت والجودة والسياق الصوتي، ويختلف نطق short بحسب اللهجة.

التصحيح المقترح: قارن ship /ʃɪp/ وsheep /ʃiːp/ لتمييز جودة الصائت ومدته، ثم تدرب على short وbig في جملتين. احتفظ بتدريب /d/ في old وcold مع عدم فرض إطلاق قوي للساكن.

معيار القبول: تعرف سمعي وإنتاج للزوج الأدنى؛ قبول النطق الأمريكي والبريطاني الصحيح.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-004 — FND-17 — enhancement / Low

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-17].sound`

الحالي: قارن /iː/ في eat وread (المضارع)، مع /ɪ/ في drink. لا تخلط معنى go مع do.

الملاحظة: الأمثلة الأولى صحيحة؛ الجملة الأخيرة معجمية لا تقدم تدريباً صوتياً.

التصحيح المقترح: أضف زوج seat/sit، ثم قل I eat breakfast. / I sit here. وأبق الفرق المعجمي في خانة المفردات.

معيار القبول: مهمة تمييز سمعي ثم إنتاج جملة جديدة.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-005 — FND-21 — enhancement / Medium

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-21].sound`

الحالي: في الجمع: books ينتهي /s/، وpens ينتهي /z/. ركّز على سماع علامة الجمع.

الملاحظة: التدرج مقبول قبل A1، لكن يلزم ربط الفئة الثالثة /ɪz/ في A1 وعدم ترك القاعدة ناقصة.

التصحيح المقترح: أضف إعادة استرجاع لاحقة لثلاث فئات الجمع في A1-07؛ لا تثقل Pre-A1 بجميع القواعد في وقت واحد.

معيار القبول: وجود ربط FND-21 → A1-07 واختبار سمعي لاحق.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-006 — FND-23 — enhancement / Medium

المصدر: `content/curriculum/pre-a1.json` / `lessons[id=FND-23].sound`

الحالي: ميّز وظيفة Can I عن Can you؛ الأول يتعلق بفعل المتكلم والثاني بفعل المخاطب.

الملاحظة: التوجيه وظيفي لا يحدد هدفاً صوتياً.

التصحيح المقترح: استمع إلى Can I borrow a pen? وCan you help me? وحدد من سيقوم بالفعل. تدرب على can الضعيفة في الكلام المتصل ونبر الفعل الأساسي، مع قبول النطق الواضح.

معيار القبول: تمييز المتكلم والمخاطب سمعياً ثم طلب جديد دون نص.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-007 — A1-02 — enhancement / Medium

المصدر: `content/curriculum/a1.json` / `lessons[id=A1-02].sound`

الحالي: في الجواب المثبت المختصر نقول Yes, I am وليس Yes, I’m.

الملاحظة: التوجيه النحوي صحيح؛ ينقصه تفسير صوتي عملي.

التصحيح المقترح: تدرب على Yes, I AM. مقابل I’m ready.؛ لا تختصر am في نهاية الجواب المثبت القصير. استمع إلى الجوابين واختر المعنى.

معيار القبول: صحة الجواب القصير والنبر في سياق مناسب؛ لا يلزم نبر واحد في كل جواب.

المراجع العامة: https://dictionary.cambridge.org/grammar/british-grammar/pronunciation



### QA-05-008 — A1-19 — enhancement / Low

المصدر: `content/curriculum/a1.json` / `lessons[id=A1-19].sound`

الحالي: في how much /mʌtʃ/ وفي many /ˈmeni/. لا تجعل money اسماً جمعاً.

الملاحظة: العبارة الأولى تعرض نطق much فقط لا how much كاملاً؛ money مسألة نحوية.

التصحيح المقترح: اكتب much /mʌtʃ/ وmany /ˈmeni/ بوضوح، وأضف نطق how /haʊ/ ومقارنة many وmoney في الاستماع.

معيار القبول: تطابق IPA مع الكلمة المحددة ونجاح تمييز many/money.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-009 — A1-22 — enhancement / Medium

المصدر: `content/curriculum/a1.json` / `lessons[id=A1-22].sound`

الحالي: في reading وswimming النهاية /ɪŋ/؛ لا تضف صوت g قوياً.

الملاحظة: الصواب تجنب إضافة /g/ مستقل في النموذج القياسي لهذه الكلمات، لا وصفه بالقوة فقط.

التصحيح المقترح: انطق /ŋ/ في reading وswimming دون /g/ منفصل؛ قارن sin وsing لتحديد موضع اللسان. لا تعمم على جميع الكلمات المكتوبة ng أو كل اللهجات.

معيار القبول: تمييز /n/ و/ŋ/ ونطق الكلمات المستهدفة بوضوح.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-010 — A1-26 — enhancement / Medium

المصدر: `content/curriculum/a1.json` / `lessons[id=A1-26].sound`

الحالي: لاحظ موضع usually قبل الفعل العادي وبعد be. أفعال الحالة مثل know لا تستعمل عادة في المستمر بهذا المعنى.

الملاحظة: المحتوى قواعدي فقط، ولا توجد مهمة نبر أو استماع مميزة.

التصحيح المقترح: قارن I USUALLY walk to work. وI’m walking NOW. في سياق تصحيح الوقت، واستمع وحدد هل المتكلم يصف عادة أم حدثاً جارياً.

معيار القبول: تمييز المعنى دون رؤية النص ثم جملة من واقع المتعلم.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-011 — A2-06 — confirmed_content_defect / High

المصدر: `content/curriculum/a2.json` / `lessons[id=A2-06].sound`

الحالي: I’ll وwill يختلفان في الطول؛ won’t ليس want.

الملاحظة: I’ll /aɪl/ وwill /wɪl/ يختلفان في الصائت والبنية الصوتية، لا في الطول فقط؛ won’t وwant يحتاجان نموذجاً سمعياً محدداً.

التصحيح المقترح: قارن I’ll /aɪl/ مع I will /aɪ wɪl/، ثم won’t مع want باستخدام تسجيلين لنموذج اللهجة المعتمدة.

معيار القبول: تمييز I’ll/I will وwon’t/want في سياق جديد مع عدم اعتبار الاختصار خطأ.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-012 — A2-09 — enhancement / Medium

المصدر: `content/curriculum/a2.json` / `lessons[id=A2-09].sound`

الحالي: في cheaper وlighter ينبر المقطع الأول؛ لا تنس صوت th في than.

الملاحظة: th يمكن أن يمثل صوتين؛ المطلوب هنا /ð/، وthan قد تكون ضعيفة.

التصحيح المقترح: حدد /ð/ في than، وقارن than مع then ضمن عبارات مقارنة. درّب على than الضعيفة في الكلام المتصل.

معيار القبول: نطق /ð/ بوضوح في المقارنة وتمييز المعنى سمعياً.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-013 — A2-21 — enhancement / Medium

المصدر: `content/curriculum/a2.json` / `lessons[id=A2-21].sound`

الحالي: في need to وhave to لا تحذف to في الكتابة.

الملاحظة: توجيه إملائي لا يدرّب على النطق.

التصحيح المقترح: أضف استماعاً لنطق need to وhave to؛ لاحظ ضعف to في الكلام المتصل وظهور /f/ عادة في have to. ركز على وضوح الفعل المطلوب.

معيار القبول: تمييز الحاجة والإلزام في سياقين وإنتاج مثال مستقل.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech, https://dictionary.cambridge.org/pronunciation/



### QA-05-014 — B11-09 — confirmed_content_defect / Medium

المصدر: `content/curriculum/b1-1.json` / `lessons[id=B11-09].sound`

الحالي: لاحظ نبر المقطع الأول في worried وproud، وموضع النبر في disappointed.

الملاحظة: proud كلمة أحادية المقطع؛ وصف المقطع الأول يوهم بوجود مقاطع أخرى.

التصحيح المقترح: worried: نبر المقطع الأول؛ proud: مقطع واحد /praʊd/؛ disappointed: النبر الأساسي على المقطع الذي يتضمن point. ضع الكلمات في عبارات تعبر عن مشاعر مختلفة.

معيار القبول: تحديد عدد المقاطع وموضع النبر وفق نموذج معجمي ثم استعمالها في جمل.

المراجع العامة: https://dictionary.cambridge.org/pronunciation/



### QA-05-015 — B11-11 — enhancement / Medium

المصدر: `content/curriculum/b1-1.json` / `lessons[id=B11-11].sound`

الحالي: تدرب على الفرق في الإيقاع بين used to work وused to working؛ ركّز على نهاية الفعل.

الملاحظة: العبارتان قد تتشابهان في نطق used to؛ التمييز النحوي والدلالي يعتمد على be/get ونوع المتمم والسياق.

التصحيح المقترح: قارن I used to work late. وI’m used to working late. استمع إلى I’m ونهاية -ing والسياق، لا تدّع وجود فرق ثابت في نطق used to وحدها.

معيار القبول: تمييز العادة السابقة والاعتياد الحالي في أمثلة مسموعة جديدة.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech, https://dictionary.cambridge.org/pronunciation/



### QA-05-016 — B11-14 — confirmed_content_defect / Medium

المصدر: `content/curriculum/b1-1.json` / `lessons[id=B11-14].listening.answer`

الحالي: Repeats phrases and uses them in a different situation.

الملاحظة: النص يقول try to use them، ولا يثبت نجاح الاستخدام.

التصحيح المقترح: Repeats a few phrases and tries to use them in a different situation.

معيار القبول: قبول الصيغ المكافئة التي تحفظ معنى المحاولة وعدم استنتاج النجاح المؤكد.

المراجع العامة: النص الأصلي والسياق



### QA-05-017 — B12-14 — enhancement / Medium

المصدر: `content/curriculum/b1-2.json` / `lessons[id=B12-14].listening.answer`

الحالي: The learners are coming later or the room has changed.

الملاحظة: السؤال يطلب تفسيراً محتملاً واحداً، والإجابة المجردة قد توحي بتأكيد الواقع.

التصحيح المقترح: Accept either: The learners may be coming later; OR the room may have changed.

معيار القبول: قبول أي احتمال منفرد صحيح وعدم اشتراط الاثنين؛ الحفاظ على درجة اليقين.

المراجع العامة: النص الأصلي والسياق



### QA-05-018 — B12-16 — requires_context_decision / Medium

المصدر: `content/curriculum/b1-2.json` / `lessons[id=B12-16].listening.question/answer`

الحالي: What has not been officially confirmed? / The teacher's illness or a course change.

الملاحظة: النص يقول apparently عن مرض المعلم، ولم يتلق المتكلم رسالة رسمية. عبارة or a course change توسع الجواب إلى أمر غير مصرح به.

التصحيح المقترح: What reported information has the speaker not received official confirmation of? / That the teacher is ill. أو أعد صياغة النص لتوضيح ما لم يتأكد.

معيار القبول: سؤال واحد ذو مرجع محدد، وجواب مبرر من النص لا من الافتراض.

المراجع العامة: النص الأصلي والسياق



### QA-05-019 — B21-16 — enhancement / Medium

المصدر: `content/curriculum/b2-1.json` / `lessons[id=B21-16].sound`

الحالي: ميز used to عن get used to في النطق، وأبرز الفعل بعد كل منهما.

الملاحظة: لا توجد مقابلة صوتية ثابتة لازمة بين used to نفسها في التركيبين.

التصحيح المقترح: استمع إلى I used to work here. / I’m getting used to working here. وميّز getting و-ing والمعنى، لا تعتمد على اختلاف نبر مفترض في used to.

معيار القبول: تحديد المعنى من تسجيلات طبيعية متنوعة.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-020 — B21-17 — enhancement / Low

المصدر: `content/curriculum/b2-1.json` / `lessons[id=B21-17].listening.answer`

الحالي: Most participants completed their projects, and feedback was useful.

الملاحظة: السؤال Which positive outcome is mentioned? مفرد مع وجود نتيجتين إيجابيتين.

التصحيح المقترح: إما Name one positive outcome. مع قبول أي من النتيجتين، أو Which two positive outcomes are mentioned?

معيار القبول: تطابق عدد الإجابات المطلوبة مع صياغة السؤال ومعيار التصحيح.

المراجع العامة: النص الأصلي والسياق



### QA-05-021 — B21-20 — enhancement / Medium

المصدر: `content/curriculum/b2-1.json` / `lessons[id=B21-20].sound`

الحالي: انتبه للنبرة الصاعدة في not only ثم هبوطها في but also عند اكتمال الإضافة.

الملاحظة: مسار التنغيم مقترح سياقي وليس قاعدة ثابتة.

التصحيح المقترح: اعرض نموذجاً صاعداً ثم هابطاً عند اكتمال التعداد، وقارنه بنموذج يبرز العنصر الجديد فقط. وضح أن البؤرة والسياق يحددان التنغيم.

معيار القبول: قبول أكثر من تنغيم مفهوم في سياقه.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech, https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence



### QA-05-022 — B21-24 — confirmed_content_defect / High

المصدر: `content/curriculum/b2-1.json` / `lessons[id=B21-24].sound`

الحالي: شدد الكلمة التابعة في capable of وcommitted to، ولا تحول to هنا إلى علامة مصدر في النطق.

الملاحظة: حرف الجر to وعلامة المصدر قد يتطابقان صوتياً في الكلام؛ الفرق نحوي ودلالي وليس قاعدة نطق.

التصحيح المقترح: قارن committed to improving مع intend to improve. استمع إلى /tə/ في كلتا العبارتين عندما تكون غير مشددة، وميّز المتمم -ing مقابل الفعل الأساسي.

معيار القبول: لا تستخدم اختلاف نطق to معياراً نحوياً؛ التمييز من المتمم والسياق.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech, https://dictionary.cambridge.org/grammar/british-grammar/pronunciation



### QA-05-023 — B22-27 — enhancement / Medium

المصدر: `content/curriculum/b2-2.json` / `lessons[id=B22-27].sound`

الحالي: ميز بالنبر بين can commit وmay، حتى لا يتحول التوقع إلى وعد في أذن المستمع.

الملاحظة: النبر يدعم المعنى، لكنه لا يحول may إلى التزام أو العكس.

التصحيح المقترح: اعرض can commit to a draft وmay deliver the final report؛ أبرز الكلمات الدالة على الالتزام أو الاحتمال والشرط، واطلب تفسير الفرق دون الاعتماد على النبر وحده.

معيار القبول: تحديد الالتزام والاحتمال في تسجيلات بنبر مختلف.

المراجع العامة: https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-024 — C11-02 — enhancement / Medium

المصدر: `content/curriculum/c1-1.json` / `lessons[id=C11-02].sound`

الحالي: اخفض النبرة عند عرض الافتراض وارفعها في سؤال What if.

الملاحظة: التنغيم يتأثر بوظيفة السؤال وسياق الحوار؛ لا يصح فرض اتجاه واحد.

التصحيح المقترح: اعرض مثالين لسؤال What if بنبر مختلف في سياق استكشاف الاحتمال أو التحدي؛ درب على فهم المقصد من السياق والتنغيم مجتمعين.

معيار القبول: تفسير المقصد في تسجيلين دون اعتبار الصعود واجباً.

المراجع العامة: https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-025 — C11-05 — requires_context_decision / Medium

المصدر: `content/curriculum/c1-1.json` / `lessons[id=C11-05].sound`

الحالي: انبر العبارة النافية أولاً ثم حافظ على تتابع الفاعل والفعل المساعد.

الملاحظة: العبارة قد توهم بترتيب الفاعل قبل المساعد في القلب؛ يجب تحديد الترتيب بدقة دون مضاعفة QA-03.

التصحيح المقترح: بعد Not until + clause، اقرأ الجملة الرئيسة بترتيب auxiliary + subject + main verb. انبر المعلومة الزمنية التي تصحح توقع المستمع.

معيار القبول: تسجيل Not until we checked did we realize... مع تحقق الترتيب بالتنسيق مع QA-03.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-026 — C11-08 — enhancement / Medium

المصدر: `content/curriculum/c1-1.json` / `lessons[id=C11-08].sound`

الحالي: انبر الفعل المساعد في so did I لإظهار المطابقة.

الملاحظة: موضع النبر في so did I يتغير بحسب البؤرة؛ قد يكون على I.

التصحيح المقترح: اعرض So did I بنبر I عند إضافة متكلم إلى الفعل السابق، وبنبر مختلف عند تصحيح المعلومة؛ لا تجعل نبر did واجباً.

معيار القبول: قبول البؤرة السياقية الصحيحة وفهم معنى المشاركة.

المراجع العامة: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech, https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence



### QA-05-027 — C11-04 — enhancement / Medium

المصدر: `content/curriculum/c1-1.json` / `lessons[id=C11-04].listening.answer`

الحالي: Rescheduling the workshop using the alternative venue.

الملاحظة: إعادة الجدولة منصوص عليها؛ استعمال المكان البديل استنتاج محتمل من الجملة التالية، لا يجب اشتراطه.

التصحيح المقترح: Rescheduling the workshop earlier; optionally mention the alternative venue as a plausible opportunity.

معيار القبول: قبول إعادة الجدولة وحدها إذا لم يطلب السؤال تفسير دور المكان البديل.

المراجع العامة: النص الأصلي والسياق



### QA-05-028 — C12-17 — confirmed_content_defect / Medium

المصدر: `content/curriculum/c1-2.json` / `lessons[id=C12-17].sound`

الحالي: قف بين عبارتي whereas لإبراز اختلاف زاويتي المصدرين.

الملاحظة: النمط يعرض whereas مرة واحدة مع جملتين متقابلتين، لا عبارتي whereas.

التصحيح المقترح: قف عند الحد بين الجملتين المتقابلتين: Whereas source A emphasizes X, / source B focuses on Y.

معيار القبول: مطابقة النص المنطوق مع البنية الفعلية، مع وقفة طبيعية دون قطع الجملة.

المراجع العامة: النص الأصلي والسياق



### QA-05-029 — C12-31 — enhancement / Low

المصدر: `content/curriculum/c1-2.json` / `lessons[id=C12-31].sound`

الحالي: اقرأ انعكاسك الشخصي بنبرة تحليلية، وانبر على الإجراء الذي ستتخذه.

الملاحظة: انعكاسك ترجمة حرفية غير مناسبة لـ reflection في هذا السياق؛ ينسق مع QA-04.

التصحيح المقترح: اقرأ تأملك الشخصي بنبرة تحليلية، وأبرز الإجراء الذي ستتخذه.

معيار القبول: وضوح التعليمات العربية، وتسجيل مراجعة الأداء بصوت المتعلم.

المراجع العامة: النص الأصلي والسياق



### QA-05-030 — C21-02 — enhancement / Medium

المصدر: `content/curriculum/c2-1.json` / `lessons[id=C21-02].sound`

الحالي: لاحظ الفرق في موضع النبر بين NOT all وnot ALL؛ اجعل الاستثناء مسموعاً دون التباس.

الملاحظة: كلاهما قد يحفظ نفي الشمول؛ النبر وحده لا يبدل المنطق.

التصحيح المقترح: قارن Not ALL participants attended مع NONE of the participants attended. وضح أن الأول ينفي حضور الجميع ولا يثبت عدم حضور أي شخص. استخدم النبر لدعم المقابلة.

معيار القبول: فهم الفرق المنطقي من الكلام في سياق؛ عدم استنتاج عدد الحاضرين بدقة من not all وحده.

المراجع العامة: https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence



### QA-05-031 — C22-12 — enhancement / Low

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-12].sound`

الحالي: استخدم نبرة هادئة عند النقد وميز between required and optional revisions.

الملاحظة: المزج العربي الإنجليزي غير منظم في التعليمات؛ يمكن الإبقاء على المثال الإنجليزي منفصلاً.

التصحيح المقترح: استخدم نبرة هادئة عند النقد، وميّز التعديلات المطلوبة من الاختيارية: required vs optional revisions.

معيار القبول: وضوح التعليمات وإبراز التباين في نموذج صوتي.

المراجع العامة: النص الأصلي والسياق



### QA-05-032 — C22-19 — enhancement / Medium

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-19].sound`

الحالي: انطق النسب بوضوح، وافصل percentage عن percentage points.

الملاحظة: المقابلة الأنسب في الكلام العددي عادة percent مقابل percentage points؛ percentage اسم للنسبة لا وحدة نطق العدد غالباً.

التصحيح المقترح: قارن rose from 40 to 50 percent / rose by 10 percentage points / rose by 25 percent relative to the starting rate.

معيار القبول: نطق المقادير الثلاثة وفهم الفرق من الاستماع؛ لا خلط بين تغير نسبي ونقاط مئوية.

المراجع العامة: النص الأصلي والسياق



### QA-05-033 — C22-22 — confirmed_content_defect / High

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-22].sound`

الحالي: انبر على only if لتمييز الاستثناء عن القاعدة.

الملاحظة: only if يضع شرطاً ضرورياً، وليس بالضرورة استثناءً من قاعدة.

التصحيح المقترح: أبرز only if لتوضيح الشرط الضروري: Escalate only if the threshold is exceeded. لا تستنتج أن تحقق الشرط يكفي وحده إلا إذا ذكر الإجراء ذلك.

معيار القبول: تفسير الشرط الضروري من الكلام دون خلطه بالاستثناء؛ تنسيق QA-03/04.

المراجع العامة: النص الأصلي والسياق



### QA-05-034 — C22-26 — enhancement / Medium

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-26].sound`

الحالي: اقرأ بديلين متقاربين بنبرتين مختلفتين ثم اشرح الفرق في المعنى لا في الترجمة فقط.

الملاحظة: اختلاف النبر المصطنع قد يجعل الطالب يعتمد على قرينة غير لازمة بدلاً من فرق اللفظ والسياق.

التصحيح المقترح: اعرض البديلين في السياق نفسه بتنغيم طبيعي متقارب، ثم سياقين مختلفين، واطلب تفسير الاختلاف الدلالي والتداولي.

معيار القبول: تمييز المعنى حتى عندما لا يختلف التنغيم.

المراجع العامة: https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence, https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech



### QA-05-035 — C22-28 — confirmed_content_defect / Medium

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-28].listening.answer`

الحالي: The length and intensity of practice.

الملاحظة: النص يدعم تغير طول المهمة أو إضافة مهمة أطول عند توفر الوقت، ولا يثبت تغير شدة التدريب.

التصحيح المقترح: The length or amount of practice; the short daily minimum stays in place.

معيار القبول: لا تُشترط intensity؛ قبول إجابات تحفظ الحد الأدنى اليومي.

المراجع العامة: النص الأصلي والسياق



### QA-05-036 — C22-01 — enhancement / Low

المصدر: `content/curriculum/c2-2.json` / `lessons[id=C22-01].listening.question`

الحالي: What do interviews add rather than measure?

الملاحظة: سؤال غير سلس ويخلط بين ما تضيفه المقابلات وما لا تقيسه.

التصحيح المقترح: What do the interviews help explain? / Why some visitors prefer the new space. سؤال إضافي: What do they not measure? / Overall satisfaction.

معيار القبول: كل سؤال يقيس معنى محدداً ومفتاحه واضح.

المراجع العامة: النص الأصلي والسياق



## الملاحظات النظامية

### QA-05-SYS-001 — تدرج الاستماع الممتد — enhancement / High

الدليل والحدود: نصوص الدروس القصيرة موجودة في كل المستويات؛ C2.2 متوسط 17.9 كلمة مقابل B1.1 24.7. لا يكفي طول النص وحده للحكم على المستوى.

المقترح: أبق الأنشطة القصيرة كاسترجاع؛ أضف مقاطع ممتدة متعددة الأسئلة والأصوات وتفاوت كثافة المعلومات والضمنية، واجعل التدرج على مستوى الوحدة والكتاب.

القبول: مصفوفة تربط الطول والسرعة ونوع الخطاب وعدد المتكلمين وكثافة المعلومات ودرجة الدعم بأهداف المستوى؛ عينة أداء مستقل لكل وحدة؛ لا تستخدم حدود الكلمات كمعيار CEFR رسمي.

التنسيق: QA-05/07/08



### QA-05-SYS-002 — عقد بيانات الاستماع غير كافٍ لإدارة الصوت — confirmed_schema_gap / High

الدليل والحدود: كل 344 listening object تحتوي script/question/answer فقط؛ لا يثبت ذلك غياب ملفات صوتية في أجزاء أخرى من التطبيق. print.cjs يتيح رابط الاستماع عند توفر تسجيل مطابق ويجيز قراءة معلم/شريك.

المقترح: أضف حقولاً اختيارية أو manifest منفصل: stableId, sourceHash, audioId, voice/accent, duration, segments, speakers, question variants, accepted answers, evidence span, replay policy. تحقق من بنية التطبيق قبل التغيير.

القبول: لكل نشاط صوت مطابق للنص أو fallback معلن؛ لا تعرض نصاً مكتوباً على أنه اختبار سمعي؛ تحقق من الروابط والملفات بعد البناء.

التنسيق: QA-05/11



### QA-05-SYS-003 — تسلسل التدريب الصوتي للأصوات والنبر والإيقاع — enhancement / High

الدليل والحدود: إرشادات sound موجودة لكنها نص حر؛ لا يوجد داخلها تصنيف منظم أو سجل إتقان تراكمي.

المقترح: وسوم sound articulation, word stress, sentence focus, rhythm, linking, reductions, intonation, intelligibility؛ مصفوفة introduction → discrimination → production → retrieval → transfer لكل هدف.

القبول: لا يُفقد هدف صوتي عند الانتقال بين الكتب، وتوجد أمثلة جديدة وقياس مؤجل، مع السماح بتنوع اللهجات المقبولة.

التنسيق: QA-05/07/09



### QA-05-SYS-004 — ربط الصوت بالأنماط لا بالجمل المنعزلة فقط — enhancement / High

الدليل والحدود: يوجد 3 أنماط لكل درس وفق الحصر السابق؛ لا يثبت حقل listening وحده تسجيل كل مثال أو صوت كل نمط.

المقترح: اربط كل patternId بنموذج مسموع في سياق، ثم تمييز وظيفة النمط، استدعاء، تغيير خانة أو أكثر، محادثة جديدة، وتسجيل المتعلم. اربط الحقول بمعرفات ثابتة دون تغيير الأرشيف.

القبول: اختبار نمط في جملة غير محفوظة مع هدف صوتي ومعنى صحيح؛ لا يكفي تكرار التسجيل حرفياً.

التنسيق: QA-03/05/06/09



### QA-05-SYS-005 — الاستماع المستقل ومنع تسريب الإجابات — requires_runtime_verification / High

الدليل والحدود: print.cjs يضع question في صفحة الدرس وscript/answer في المفتاح ويتيح فتح listening and script؛ لم يختبر UI.

المقترح: افصل وضع التعلم (النص بعد الاستماع مع تمييز الكلمات) عن الاختبار (صوت أولاً، إخفاء النص والمفتاح، إعادة تشغيل وفق السياسة). دعم احتياجات الإتاحة دون خلط أدلة القراءة بالاستماع.

القبول: اختبار UI في الموبايل والكمبيوتر؛ نتيجة قراءة منفصلة عندما يكون النص ظاهراً؛ سجل عدد مرات الاستماع والدعم.

التنسيق: QA-05/08/11



### QA-05-SYS-006 — التصحيح المرن للإجابات السمعية — enhancement / High

الدليل والحدود: الجواب الحالي نص واحد؛ مطابقة حرفية غير كافية. 186 من 344 جواباً يطابق مقطعاً مطبعاً من النص، و158 لا يطابق حرفياً؛ عدم التطابق ليس خطأ بحد ذاته.

المقترح: استخدم acceptedAnswers + semantic rubric مع numeric/time normalization، مع تحديد أدلة الجواب وسياقه. لا تقبل جواباً يعكس النفي أو درجة اليقين.

القبول: اختبارات موجبة وسالبة لأوقات وأرقام وأسماء ونفي ومرادفات؛ مراجعة بشرية للحالات الغامضة.

التنسيق: QA-05/08



### QA-05-SYS-007 — تنوع الأصوات واللهجات ومواقف الاستماع — requires_audio_verification / Medium

الدليل والحدود: الأنشطة ممثلة في نصوص قصيرة؛ الصوت الحقيقي واللهجات وعدد المتحدثين غير محقق.

المقترح: صوت مرجعي متسق للتعلم، وتعريض تدريجي لأصوات متنوعة مفهومة، بدءاً من صوت واضح ثم محادثات متعددة ومواقف طبيعية. لا تقيّم تشابه اللهجة مع الناطق الأصلي.

القبول: سجل لهجة وسرعة ومتحدثين وتنوع؛ اختبار فهم مع متحدث جديد.

التنسيق: QA-05/06/07



### QA-05-SYS-008 — تغذية راجعة صوتية عادلة — requires_runtime_verification / High

الدليل والحدود: لم يتم اختبار التعرف الصوتي أو تقييم النطق الفعلي في التطبيق.

المقترح: افصل فهم المعنى، وضوح الكلام، دقة الصوت المستهدف، النبر السياقي، الطلاقة والتفاعل. لا تجعل ASR أو درجة تقليد النبرة حكماً منفرداً؛ قدم مثالاً مصححاً وفرصة إعادة التسجيل.

القبول: اختبار مع متعلمين عرب بلهجات مختلفة؛ عدم رفض اللهجات المفهومة؛ قياس التقدم بأمثلة جديدة ومراجعة بشرية لعينة.

التنسيق: QA-05/08/09/11



### QA-05-SYS-009 — تقييمات الاستماع المبكرة والختامية — confirmed_schema_gap / Medium

الدليل والحدود: لا يوجد assessment مستقل في JSON الخاص بـ Pre-A1/A1/A2، بينما توجد 5 بنود listening في كل كتاب من الكتب الثمانية الأخرى. قد توجد مراجعات وحدات أو تقييمات خارج الحقل.

المقترح: تحقق من مراجعات الوحدات والتقييمات الأخرى، ثم أضف عينات قياس مستقلة مناسبة للمستويات المبكرة، وأغن التقييمات المتقدمة بمقاطع أطول وأسئلة متعددة.

القبول: مصفوفة اختبار لكل مستوى تقيس فهم المعنى والتفاصيل والاستنتاج بحسب المستوى؛ لا تعتمد على المحفوظات وحدها.

التنسيق: QA-05/07/08



### QA-05-SYS-010 — دورة اختبار جودة الصوت قبل النشر — requires_audio_verification / High

الدليل والحدود: لم تُسترجع ملفات التسجيلات الفعلية؛ لا يمكن اعتماد جودة TTS أو التسجيل أو التزامن.

المقترح: توليد الصوت بعد استقرار النصوص المصححة فقط؛ إعادة توليد الملفات المتأثرة وفق hash؛ فحص ملفات صالحة، غياب القص والضوضاء أو صمت زائد، نطق الاختصارات والأرقام والأسماء، التوقيت والتمييز كلمة بكلمة، offline/cache invalidation.

القبول: 100% مطابقة hash للمواد المطلوبة؛ اختبار استماع بشري لكل تسجيل حرج وعينة طبقية، مع توسيع العينة عند أي خلل؛ منع نشر الملفات المفقودة أو القديمة.

التنسيق: QA-05/11/12



## حدود المراجعة

لا يمكن اعتبار هذه مراجعة نهائية للصوت. لا تتوفر في هذه الجلسة ملفات التسجيلات للتشغيل، ولم تُفحص كل صفحة PDF بصرياً. لا توجد دعوى أن جميع الأخطاء اكتشفت أو أن كل اقتراح خطأ مثبت. لم يتم تعديل GitHub. تحقق من المصدر ونتائج QA-01..04 قبل الدمج.

## المراجع العامة

- CEFR: https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence

- British Council: https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/c/connected-speech

- Cambridge pronunciation: https://dictionary.cambridge.org/pronunciation/

- Cambridge grammar: https://dictionary.cambridge.org/grammar/british-grammar/pronunciation

المراجع تدعم المبادئ العامة؛ لا تعني إجراء تحقق معجمي مستقل لكل كلمة أو كل لهجة في هذه الجولة.
