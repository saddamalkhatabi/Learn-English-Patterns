// Each verb has its own object, inflections and context. Never infer forms by adding a suffix.
const EPFields=(()=>{
 const fields=[
  ['الذكاء الاصطناعي','AI','refine','refined','refining','the prompt','تحسين صياغة الطلب','AI trainer','training room','Nour','prompt'],
  ['البرمجة','Programming','debug','debugged','debugging','the app','تنقيح التطبيق من الأخطاء','developer','computer lab','Omar','app'],
  ['الإعلام','Media','edit','edited','editing','the interview','تحرير المقابلة','journalist','newsroom','Salma','interview'],
  ['الهندسة','Engineering','inspect','inspected','inspecting','the bridge','فحص الجسر','engineer','site office','Khalid','bridge'],
  ['تعلّم اللغات','Languages','translate','translated','translating','the dialogue','ترجمة الحوار','language teacher','classroom','Maha','dialogue'],
  ['الطب','Medicine','review','reviewed','reviewing','the medical report','مراجعة التقرير الطبي','doctor','clinic','Ali','medical report'],
  ['السياسة والشأن العام','Public affairs','analyze','analyzed','analyzing','the election results','تحليل نتائج الانتخابات','political analyst','press room','Huda','election report'],
  ['التجارة','Business','compare','compared','comparing','the offers','مقارنة العروض','sales manager','shop','Faisal','offer'],
  ['التعليم','Education','prepare','prepared','preparing','the lesson','إعداد الدرس','teacher','school','Laila','lesson'],
  ['السفر والسياحة','Travel','confirm','confirmed','confirming','the reservation','تأكيد الحجز','travel agent','hotel','Rami','reservation'],
  ['التوظيف','Careers','update','updated','updating','my résumé','تحديث السيرة الذاتية','recruiter','careers office','Yasmin','résumé'],
  ['الزراعة','Agriculture','check','checked','checking','the irrigation system','فحص نظام الري','farmer','farm','Hasan','irrigation system']
 ];
 // V base, P past/participle, G gerund, O object, J role, L place, N name, R singular noun.
 const templates=`This is|the R|we discussed.
That is|the R|I mentioned.
I'm|a trainee|at the L.
It's|time|to V O.
I have|a question|about the R.
I've got|an idea|for the J.
I want|more information|about the R.
I want to|V|O.
I'd like|a copy|of the notes on the R.
I'd like to|V|O.
I like|G|O.
I don't like|G|O alone.
My name is|N.|I work at the L.
What's|your|name? I'm N.
These are|the notes|on the R.
There is|a meeting|at the L.
There are|two questions|about the R.
I wake up|early|to V O.
I get up|at six|to go to the L.
In the morning,|I V|O.
I brush my teeth|before leaving|for the L.
I have breakfast|with the J|on Fridays.
I go to|the L|every morning.
I usually|V|O.
I always|V|O carefully.
I often|V|O with N.
I sometimes|V|O at night.
I never|V|O in a hurry.
I eat|lunch|near the L.
Before I|V O,|I read the instructions.
After I|V O,|I take notes.
I|V O|every day.
At night,|I read|about the R.
I go to bed|after|G O.
On weekends,|I help N|V O.
I can|V|O.
I can't|V|O today.
Can you|V|O?
Can I|V|O?
Is it okay if|I V|O?
You may|V|O now.
I need|more time|to V O.
I need to|V|O.
I have to|V|O.
I don't have to|V|O today.
I must|V|O.
I should|V|O.
You should|V|O.
Let's|V|O.
Let me|V|O.
Please|V|O.
Would you like|more details|about the R?
Would you like to|V|O?
What is|the purpose|of the R?
Where is|the nearest entrance|to the L?
Who is|the J|in charge?
When is|the meeting|at the L?
Why is|the L|closed?
How is|the new J|doing?
What do you|think|of the R?
Where do you|usually V|O?
When do you|V|O?
Why do you|V|O?
How do you|V|O?
Do you|V|O yourself?
Does she|V|O?
Is there|a problem|with the R?
Are there|any questions|about the R?
How many|people|work at the L?
How much|time|do we need to V O?
Which one|should we show|the J?
I was|at the L|yesterday.
I wasn't|ready|to V O.
Were you|at the L|yesterday?
I went|to the L|with N.
I didn't|V|O.
Did you|V|O?
I had|a meeting|with the J.
I saw|the J|at the L.
I met|the J|yesterday.
I bought|a notebook|for my visit to the L.
I made|a list of questions|for the J.
I forgot to|V|O.
I decided to|V|O.
I started|G|O.
I used to|V|O alone.
I was|G|O.
While I was|G O,|N called.
When I|P O,|I noticed a problem.
I'll|V|O.
I won't|V|O without permission.
Will you|V|O?
I'm going to|V|O.
I'm not going to|V|O today.
Are you going to|V|O?
I'm planning to|V|O.
I'm meeting|the J|tomorrow.
The meeting at the L|starts at|nine.
I hope to|V|O.
I expect to|V|O soon.
I might|V|O.
I may|V|O.
I'll probably|V|O tomorrow.
I'm about to|V|O.
If I have time,|I'll V|O.
When I arrive,|I'll V|O.
As soon as I can,|I'll V|O.
I feel|ready|to V O.
I'm happy with|the feedback|from the J.
I'm worried about|G|O alone.
I'm proud of|my work|at the L.
I'm surprised that|N already P|O.
I'm disappointed that|we couldn't V|O.
I'm grateful for|the advice|from the J.
I'm interested in|G|O.
I feel like|G|O.
I don't feel like|G|O now.
I think|we should V|O.
In my opinion,|we should V|O.
I believe|N can V|O.
I prefer|working with the J|to working alone.
I agree with|the J|on this point.
I don't agree with|the J|about the R.
It seems like|we need to V|O.
It sounds like|N wants to V|O.
Excuse me,|where is|the L?
Could you please|V|O?
Would you mind|G|O?
Do you mind if I|V|O?
May I|V|O?
I'd love to|V|O.
I'm afraid I can't|V|O today.
How about|G|O together?
Thank you for|G|O.
I appreciate|your help|with the R.
You're welcome.|I'm glad I could help|with the R.
I'm sorry for|G|O without asking.
That's all right.|We can V|O tomorrow.
Could you clarify|what you mean|by “R”?
Let me know if|you can V|O.
I P O|because|N asked me to.
We postponed the meeting|because of|a problem at the L.
N was busy,|so|I P O.
We needed an update.|That's why|I P O.
Send me the notes|so that|I can V O.
I stayed late|to|V O.
Although|I was busy,|I P O.
Even though|it was late,|I P O.
I can V O,|but|I need help.
I P O.|However,|I still have questions.
While|N takes notes,|I V O.
Instead of|G O alone,|I asked for help.
In addition to|G O,|I took notes.
I|not only P O|but also explained the process.
I help the team.|For example,|I V O.
We visited places|such as|the L.
I won't V O|unless|N agrees.
I'll V O|even if|it takes hours.
What I mean is|we need to V|O.
What matters is|that we V|O carefully.
The reason is that|we need to V|O.
I wonder if|N can V|O.
I wonder how|you V|O.
Could you tell me whether|I should V|O?
The person who|P O|is here.
This is the book that|the J|recommended.
This is the place where|we P|O.
I remember the day when|I first P|O.
I wish I could|V|O.
If I were|in charge,|I would V O.
If I had|P O,|I would have noticed the problem.
I should have|P|O.
I could have|P|O.
I had already|P O|before N arrived.
By the time|N arrived,|I had P O.
The more|I learn about the R,|the more questions I have.
I managed to|V|O.
It takes|an hour|to V O.
It's worth|G|O.
Do you know where|the L|is?`.split(/\r?\n/);
 const ids=[5,102,103,104,105,106,107,1,109,3,111,112,113,114,116,117,118,...Array.from({length:159},(_,i)=>9017+i),9,10,11,12];
 for(const [i,id] of [[38,4],[42,13],[43,2],[48,6],[85,8],[115,7]])ids[i]=id;
 const everyday=[
  ['التعلّم مع المساعد','AI practice','repeat','repeated','repeating','the question','تكرار السؤال','tutor','language lab','Sami','question'],
  ['شرح الفكرة','Explain','explain','explained','explaining','the main idea','شرح الفكرة الأساسية','teacher','classroom','Adel','key point'],
  ['تحسين النطق','Pronunciation','practice','practiced','practicing','the difficult sounds','التدرّب على الأصوات الصعبة','coach','studio','Bilal','sound'],
  ['تصحيح الأخطاء','Correction','correct','corrected','correcting','the mistakes','تصحيح الأخطاء','tutor','library','Zaid','mistake'],
  ['طلب المساعدة','Help','ask','asked','asking','for help','طلب المساعدة','assistant','information desk','Fadi','request'],
  ['فهم الإجابة','Understanding','simplify','simplified','simplifying','the answer','تبسيط الإجابة','instructor','classroom','Kareem','answer'],
  ['تثبيت المفردات','Vocabulary','use','used','using','the new words','استخدام الكلمات الجديدة','teacher','library','Tariq','new word'],
  ['استمرار الحوار','Conversation','continue','continued','continuing','the conversation','مواصلة الحوار','host','café','Majed','conversation'],
  ['المراجعة','Recall','remember','remembered','remembering','the key details','تذكّر التفاصيل الأساسية','coach','training center','Yousef','detail'],
  ['وصف الصور','Pictures','describe','described','describing','the picture','وصف الصورة','guide','museum','Anas','picture'],
  ['حل المشكلات','Problem solving','solve','solved','solving','the problem','حل المشكلة','instructor','workshop','Samir','problem'],
  ['الحياة اليومية','Everyday','make','made','making','a quick call','إجراء مكالمة سريعة','manager','office','Ahmed','call'],
  ['المواعيد','Plans','change','changed','changing','the date','تغيير الموعد','organizer','office','Amir','date'],
  ['تبادل الآراء','Opinions','share','shared','sharing','an opinion','مشاركة الرأي','speaker','hall','Bassam','topic'],
  ['الشراء','Shopping','choose','chose','choosing','a different size','اختيار مقاس مختلف','sales assistant','store','Hani','size'],
  ['الاستماع','Listening','play','played','playing','the short recording','تشغيل التسجيل القصير','tutor','studio','Osama','recording']
 ];
 // Present, past, second person, imperative, profession, place, name and reference noun.
 const arabic={
  repeat:'أكرر|كرّرت|تكرّر|كرّر|المعلّم|مختبر اللغات|سامي|السؤال|السؤال',
  explain:'أشرح|شرحت|تشرح|اشرح|المعلّم|الفصل|عادل|المحور الأساسي|الفكرة الأساسية',
  practice:'أتدرّب على|تدرّبت على|تتدرّب على|تدرّب على|المدرّب|الاستوديو|بلال|الصوت|الأصوات الصعبة',
  correct:'أصحّح|صحّحت|تصحّح|صحّح|المعلّم|المكتبة|زيد|الخطأ|الأخطاء',
  ask:'أطلب|طلبت|تطلب|اطلب|المساعد|مكتب الاستعلامات|فادي|الطلب|المساعدة',
  simplify:'أبسّط|بسّطت|تبسّط|بسّط|المدرّب|الفصل|كريم|الجواب|الإجابة',
  use:'أستخدم|استخدمت|تستخدم|استخدم|المعلّم|المكتبة|طارق|المفردة الجديدة|الكلمات الجديدة',
  continue:'أواصل|واصلت|تواصل|واصل|المضيف|المقهى|ماجد|الحوار|الحوار',
  remember:'أتذكّر|تذكّرت|تتذكّر|تذكّر|المدرّب|مركز التدريب|يوسف|التفصيل|التفاصيل الأساسية',
  describe:'أصف|وصفت|تصف|صِف|المرشد|المتحف|أنس|الصورة|الصورة',
  solve:'أحلّ|حللت|تحلّ|حلّ|المدرّب|الورشة|سمير|المشكلة|المشكلة',
  make:'أجري|أجريت|تجري|أجرِ|المدير|المكتب|أحمد|الاتصال|مكالمة سريعة',
  change:'أغيّر|غيّرت|تغيّر|غيّر|المنظّم|المكتب|أمير|الموعد|الموعد',
  share:'أشارك|شاركت|تشارك|شارك|المتحدّث|القاعة|بسام|الموضوع|رأيًا',
  choose:'أختار|اخترت|تختار|اختر|البائع|المتجر|هاني|المقاس|مقاسًا مختلفًا',
  play:'أشغّل|شغّلت|تشغّل|شغّل|المعلّم|الاستوديو|أسامة|التسجيل|التسجيل القصير',
  refine:'أحسّن|حسّنت|تحسّن|حسّن|مدرّب الذكاء الاصطناعي|قاعة التدريب|نور|الطلب|صياغة الطلب',
  debug:'أنقّح|نقّحت|تنقّح|نقّح|المطوّر|مختبر الحاسوب|عمر|التطبيق|التطبيق من الأخطاء',
  edit:'أحرّر|حرّرت|تحرّر|حرّر|الصحفي|غرفة الأخبار|سلمى|المقابلة|المقابلة',
  inspect:'أفحص|فحصت|تفحص|افحص|المهندس|مكتب الموقع|خالد|الجسر|الجسر',
  translate:'أترجم|ترجمت|تترجم|ترجم|معلّم اللغة|الفصل|مها|الحوار|الحوار',
  review:'أراجع|راجعت|تراجع|راجع|الطبيب|العيادة|علي|التقرير الطبي|التقرير الطبي',
  analyze:'أحلّل|حلّلت|تحلّل|حلّل|المحلّل السياسي|قاعة الصحافة|هدى|التقرير الانتخابي|نتائج الانتخابات',
  compare:'أقارن|قارنت|تقارن|قارن|مدير المبيعات|المتجر|فيصل|العرض|العروض',
  prepare:'أحضّر|حضّرت|تحضّر|حضّر|المعلّم|المدرسة|ليلى|الدرس|الدرس',
  confirm:'أؤكّد|أكّدت|تؤكّد|أكّد|وكيل السفر|الفندق|رامي|الحجز|الحجز',
  update:'أحدّث|حدّثت|تحدّث|حدّث|مسؤول التوظيف|مكتب التوظيف|ياسمين|ملف السيرة الذاتية|السيرة الذاتية',
  check:'أفحص|فحصت|تفحص|افحص|المزارع|المزرعة|حسن|نظام الري|نظام الري'
 };

 const bilingual=`هذا أول طلب صوتي أوجّهه للمساعد.|هذا هو R الذي ناقشناه.
ذلك هو المصدر الذي قصدته.|ذلك هو R الذي ذكرته.
أنا مستعد لاختبار المحادثة.|أتدرّب في L.
يصعب سماع الكلمة الأخيرة.|حان وقت M.
لدي سؤال عن إجابتك.|لدي سؤال عن R.
لدي تسجيل لتراجعه.|لدي فكرة أود طرحها على J.
أريد ملاحظات على نطقي.|أريد مزيدًا من المعلومات عن R.
أريد مقارنة إجابتين.|أريد أن V.
أود تلميحًا قبل الإجابة.|أود نسخة من الملاحظات حول R.
أود التدرب على طرح أسئلة أوضح.|أود أن V.
أحب التعلم بالصور.|أحب M.
لا أحب قراءة الشروح الطويلة.|لا أحب M بمفردي.
اسمي لينا. نادني لينا أثناء تمثيل الأدوار.|اسمي N. أعمل في L.
ما اسم معلّمك؟|ما اسمك؟ أنا N.
هذه الكلمات التي أنساها باستمرار.|هذه ملاحظات عن R.
هناك خطأ في السطر الثاني.|هناك اجتماع في L.
هناك طريقتان لطرح هذا السؤال.|هناك سؤالان عن R.
أستيقظ مبكرًا لأتدرّب مع معلّمي الذكي.|أستيقظ مبكرًا كي V.
أنهض في السادسة لدرس صوتي.|أنهض في السادسة للذهاب إلى L.
في الصباح أراجع طلباتي المحفوظة.|في الصباح V.
أنظّف أسناني وأنا أستمع إلى حوار مولّد.|أنظّف أسناني قبل التوجّه إلى L.
أتناول الفطور قبل اختباري اليومي مع المساعد.|أتناول الفطور مع J أيام الجمعة.
أذهب إلى المكتبة للتحقق من مصادرك.|أذهب إلى L كل صباح.
عادةً أطرح سؤالًا واحدًا في كل مرة.|عادةً V.
أتحقق دائمًا من التواريخ التي تعطيني إياها.|دائمًا V بعناية.
كثيرًا ما أسجّل ردودي.|غالبًا V مع N.
أستخدم الوضع الصوتي أحيانًا.|أحيانًا V ليلًا.
لا أشارك الملفات الخاصة أبدًا.|لا V على عجل أبدًا.
أتناول الغداء وأنا أستمع إلى حوارنا.|أتناول الغداء بالقرب من L.
أعطني تلميحًا قبل أن أجيب.|قبل أن V، أقرأ التعليمات.
بعد أن أتحدّث، صحّح لي خطأ واحدًا.|بعد أن V، أدوّن ملاحظات.
أتدرّب مع روبوت محادثة كل يوم.|كل يوم V.
أراجع محادثتنا ليلًا.|أقرأ عن R ليلًا.
أخلد إلى النوم بعد آخر تمرين صوتي.|أخلد إلى النوم بعد M.
أعيد صياغة طلباتي في عطلة نهاية الأسبوع.|في عطلة نهاية الأسبوع أساعد N في M.
أستطيع وصف الصورة بنفسي.|أستطيع أن V.
لا أستطيع قراءة السطر الأخير.|لا أستطيع أن V اليوم.
هل يمكنك توضيح الفرق؟|هل يمكنك M؟
هل يمكنني تجربة مثال آخر؟|هل يمكنني أن V؟
هل من المقبول أن أجيب بالإنجليزية؟|هل من المقبول أن V؟
يمكنك تصحيح القواعد في كلامي.|يمكنك M الآن.
أحتاج إلى ملخّص لهذه المحادثة.|أحتاج إلى وقت أطول من أجل M.
أحتاج إلى التحقق من مصادرك.|أحتاج إلى M.
عليّ مراجعة سؤالي.|عليّ أن V.
لست مضطرًا لكتابة الطلب كله.|لست مضطرًا إلى M اليوم.
يجب أن أزيل التفاصيل الشخصية.|يجب أن V.
ينبغي أن أختبر اقتراحك.|ينبغي أن V.
ينبغي أن تسأل قبل تغيير الملف.|ينبغي أن T.
لنراجع إجابتي الأخيرة.|ما رأيك أن نقوم معًا بمهمة M؟
دعني أنهي جملتي.|دعني V.
من فضلك كرّر السؤال ببطء.|من فضلك I.
هل تود لقطة شاشة للخطأ؟|هل تريد تفاصيل أكثر عن R؟
هل تود رؤية مسودتي؟|هل تود أن T؟
ما الغرض من هذه الخطوة؟|ما الغرض من R؟
أين الدليل على هذا الادعاء؟|أين أقرب مدخل إلى L؟
من مؤلف هذا التقرير؟|من هو J المسؤول؟
متى جلسة المراجعة التالية؟|متى الاجتماع في L؟
لماذا هذه الإجابة ناقصة؟|ما سبب إغلاق L؟
كيف نطقي اليوم؟|كيف تسير الأمور مع J الجديد؟
ماذا تلاحظ في الصورة؟|ما رأيك في R؟
أين ترى تناقضًا؟|أين T عادةً؟
متى تستخدم هذا التعبير؟|متى T؟
لماذا توصي بهذه الطريقة؟|لماذا T؟
كيف تتحقق من اقتباس؟|كيف T؟
هل تتذكّر سؤالي الأول؟|هل T بنفسك؟
هل تبدو مهذبة في هذا الحوار؟|هل هي T؟
هل هناك طريقة أبسط لقول هذا؟|هل هناك مشكلة في R؟
هل لهذه العبارة تفسيرات أخرى؟|هل هناك أسئلة عن R؟
كم مثالًا تحقّقت منه؟|كم شخصًا يعمل في L؟
ما مقدار السياق الذي تحتاجه؟|كم من الوقت نحتاج من أجل M؟
أيهما يبدو طبيعيًا أكثر؟|أيهما نعرض على J؟
حيّرني مثالك.|كنت في L أمس.
لم أكن مستعدًا للسؤال التالي.|لم أكن مستعدًا لمهمة M.
هل استطعت قراءة الرسم البياني؟|هل كنت في L أمس؟
عدت إلى اقتراحك الأول.|ذهبت إلى L مع N.
لم أفهم نقطتك الأخيرة.|لم V.
هل تحقّقت من الموقع الفعلي؟|هل قمت بمهمة M؟
واجهت مشكلة في الوضع الصوتي.|كان لدي اجتماع مع J.
رأيت خطأ مطبعيًا في ملخصك.|رأيت J في L.
قابلت معلّمًا يستخدم الذكاء الاصطناعي.|قابلت J أمس.
اشتريت ميكروفونًا للمحادثات الصوتية.|اشتريت دفترًا لزيارتي إلى L.
أعددت قائمة بطلبات مفيدة.|أعددت قائمة أسئلة لطرحها على J.
نسيت إرفاق الصورة.|نسيت أن V.
قررت اختبار الردّين.|قررت أن V.
بدأت أسجّل أسئلتي.|بدأت في M.
كنت أقبل كل إجابة في السابق.|كنت V بمفردي في السابق.
كنت أختبر مثالك.|كنت V.
أُغلقت المحادثة بينما كنت أتحدّث.|بينما كنت V، تلقّيت اتصالًا من N.
حين غيّرت الطلب تحسّنت الإجابة.|عندما P، لاحظت مشكلة.
سأرسل مثالًا أقصر.|سوف V.
لن أشارك كلمة مروري.|لن V دون إذن.
هل ستنتظر إجابتي؟|هل ستقوم بمهمة M؟
سأعيد صياغة طلبي.|أنوي أن V.
لا أنوي نشر هذه المسودة.|لا أنوي أن V اليوم.
هل ستشرح كل تصحيح؟|هل تنوي أن T؟
أخطط لإعداد اختبار مفردات.|أخطط لمهمة M.
سأقابل معلّمي لمناقشة ملاحظاتك.|سأقابل J غدًا.
يبدأ في التاسعة. ساعدني في التدرّب.|يبدأ الاجتماع في L الساعة التاسعة.
آمل أن أحسّن لغتي الإنجليزية المنطوقة.|آمل أن V.
أتوقّع ملاحظات مفصّلة.|أتوقّع أن V قريبًا.
ربما أنتقل إلى الوضع الصوتي.|ربما V.
قد أحتاج إلى تلميح آخر.|قد V.
سأستخدم على الأرجح مثالك الثاني.|على الأرجح سوف V غدًا.
أنا على وشك رفع رسم توضيحي.|أنا على وشك M.
إذا توقفت قليلًا فسأحتاج إلى تلميح.|إذا وجدت وقتًا فسوف V.
عندما أنتهي سأطلب ملاحظاتك.|عندما أصل سوف V.
بمجرّد أن تردّ سأختبر الكود.|سوف V بمجرد أن أستطيع.
أشعر بثقة أكبر بعد تدريبنا.|أشعر بأنني مستعد لمهمة M.
أنا راضٍ عن نبرة ردّك.|أنا راضٍ عن ملاحظات J.
أقلق من مشاركة بيانات خاصة.|أشعر بالقلق من M بمفردي.
أفتخر بكتابة طلبي الأول.|أفتخر بعملي في L.
فوجئت بأنك وجدت ذلك الخطأ.|فوجئت بإنجاز N لمهمة M بالفعل.
خاب أملي لأنك أغفلت النقطة الأساسية.|خاب أملي لأننا لم نتمكن من M.
أقدّر مساعدتك في هذه المسودّة.|أقدّر نصيحة J.
أهتم باستخدام الذكاء الاصطناعي في التعليم.|أنا مهتم بمهمة M.
أرغب في تجربة تمثيل الأدوار.|أشعر برغبة في M.
لا أرغب في اختبار آخر.|لا أرغب في M الآن.
أظن أننا نحتاج إلى أدلة أكثر.|أعتقد أن علينا M.
برأيي، الرد الثاني أكثر ودًّا.|برأيي، علينا M.
أعتقد أن هذا الاقتباس يحتاج إلى مصدر.|أعتقد أن بإمكان N القيام بمهمة M.
أفضّل إجابات قصيرة مع أمثلة.|أفضّل العمل مع J على العمل بمفردي.
أتفق مع شرحك للقاعدة.|أتفق مع J في هذه النقطة.
لا أتفق مع تفسيرك للرسم البياني.|لا أتفق مع J بشأن R.
يبدو أنك تجاوزت خطوة.|يبدو أننا بحاجة إلى M.
يبدو أنك تقصد شيئًا آخر.|يبدو أن لدى N رغبة في M.
عذرًا، هل يمكنك تكرار الكلمة الأخيرة؟|عذرًا، أين L؟
هل تتكرم بتبسيط هذه الفقرة؟|هل يمكنك M من فضلك؟
هل تمانع مراجعة الإملاء لديّ؟|هل تمانع M؟
هل تمانع أن أحاول مرة أخرى؟|هل تمانع أن V؟
هل لي أن أطرح سؤال متابعة؟|هل لي أن V؟
يسعدني التدرب على مقابلة عمل.|يسعدني أن V.
للأسف لا أستطيع فتح ذلك الرابط.|للأسف لا أستطيع أن V اليوم.
ما رأيك في مقارنة النسختين؟|ما رأيك في M معًا؟
شكرًا لتصحيح سؤالي.|شكرًا لك على M.
أقدّر الأمثلة التي أعطيتني إياها.|أقدّر مساعدتك بشأن R.
على الرحب والسعة. لنتابع تمثيل الأدوار.|على الرحب والسعة. سررت بمساعدتك بشأن R.
أعتذر عن مقاطعة شرحك.|أعتذر عن M دون استئذان.
لا بأس. جرّب إجابة أقصر من فضلك.|لا بأس. بإمكاننا M غدًا.
هل يمكنك توضيح ما تقصده بالسياق؟|هل يمكنك توضيح ما تقصده بعبارة «R»؟
أخبرني إن احتجت إلى موافقتي.|أخبرني إن كان بإمكانك M.
سألت مجددًا لأن الإجابة كانت غامضة.|P بناءً على طلب N.
فشل الاختبار بسبب ملف مفقود.|أجّلنا الاجتماع بسبب مشكلة في L.
كان النص صغيرًا جدًا فأرسلت صورة مقرّبة.|بسبب انشغال N، P.
أحتاج إلى التدريب، ولذلك أستخدم الوضع الصوتي.|احتجنا إلى تحديث، ولهذا P.
تحدّث ببطء حتى أتمكن من تكرار كل كلمة.|أرسل لي الملاحظات حتى أتمكن من M.
أستخدم الذكاء الاصطناعي للتدرّب على طرح الأسئلة.|بقيت حتى وقت متأخر كي V.
مع أن الردّ يبدو صحيحًا، تحقّق من المصدر.|رغم انشغالي، P.
رغم أنني أعطيت مثالًا، أساء المساعد فهمي.|رغم تأخر الوقت، P.
الإجابة واضحة لكنها تفتقر إلى الدليل.|أستطيع أن V لكنني بحاجة إلى مساعدة.
تبدو المسودّة جيدة، لكن هناك تاريخًا خاطئًا.|P. ومع ذلك ما زالت لدي أسئلة.
بينما يشرح أحد النموذجين القاعدة، يعطي الآخر أمثلة.|أثناء تدوين N للملاحظات، V.
بدلًا من إعطائي الإجابة، اطرح سؤالًا.|بدلًا من M بمفردي، طلبت المساعدة.
إضافة إلى تصحيح القواعد، اشرح لي القاعدة.|بالإضافة إلى M، دوّنت ملاحظات.
من فضلك صحّح إجابتي واشرح السبب أيضًا.|لم أكتفِ بمهمة M بل شرحت الخطوات أيضًا.
استخدم كلمات بسيطة. مثلًا قل help بدلًا من assist.|أساعد الفريق. مثلًا V.
جرّب وسائل بصرية مثل الخرائط والصور.|زرنا أماكن مثل L.
لا تغيّر المسودّة إلا بموافقتي.|لن V إلا بموافقة N.
تحقّق من المصدر حتى لو بدت الإجابة مقنعة.|سوف V حتى لو استغرق الأمر ساعات.
أقصد أنني أحتاج إلى مثال منطوق.|أقصد أننا بحاجة إلى M.
المهم أن نتحقق من النتيجة.|المهم أن نحرص على M بعناية.
السبب أنني أتعلّم بشكل أفضل عبر الحوار.|السبب أننا بحاجة إلى M.
أتساءل إن كانت الإجابة دقيقة.|أتساءل إن كان بإمكان N القيام بمهمة M.
أتساءل كيف اخترت هذه الأمثلة.|أتساءل كيف T.
هل يمكنك إخباري إن كانت هذه العبارة رسمية؟|هل يمكنك إخباري إن كان عليّ أن V؟
صِف الشخص الواقف بجانب الباب.|الشخص الذي تولّى مهمة M هنا.
اعثر على الكتاب الذي ذكرته سابقًا.|هذا هو الكتاب الذي أوصى به J.
أرني أين يحدث الخطأ.|هذا هو المكان الذي قمنا فيه بمهمة M.
أتذكّر اليوم الذي جرّبت فيه الوضع الصوتي.|أتذكّر اليوم الذي P فيه لأول مرة.
ليتني أستطيع طرح أسئلة أفضل.|ليتني أستطيع أن V.
لو كنت أجري المقابلة لطلبت تفاصيل.|لو كنت المسؤول لقرّرت أن V.
لو تحقّقت من المصدر لاكتشفت الخطأ.|لو أنني P للاحظت المشكلة.
كان ينبغي أن أضيف سياقًا أكثر.|كان ينبغي أن V.
كان بإمكاني استخدام طلب أبسط.|كان بإمكاني أن V.
كنت قد اختبرت الكود قبل أن تردّ.|كنت قد أنهيت M قبل وصول N.
بحلول وقت ردّك كنت قد حللت المشكلة.|بحلول وقت وصول N، كنت قد أنهيت M.
كلما تدرّبت أكثر أصبحت أسئلتي أوضح.|كلما تعلّمت أكثر عن R، ازدادت أسئلتي.
تمكّنت من اكتشاف ادعاء خاطئ.|تمكّنت من M.
يستغرق التحقق من الاقتباس دقيقة.|تستغرق عملية M ساعة.
تستحق الإجابتان المقارنة.|من المفيد M.
هل تعلم أين التقرير الأصلي؟|هل تعرف مكان L؟`.split(/\r?\n/).map(line=>line.split("|"));
 const patterns=new Map(ids.map((id,i)=>[id,{form:templates[i],ai:bilingual[i][0],translation:bilingual[i][1]}]));
 function rows(id,list=fields){
  const entry=patterns.get(+id);
  if(!entry)return [];
  const {form,translation}=entry;
  return list.map(([ar,en,V,P,G,O,meaning,J,L,N,R])=>{
   const participle=/have\||already\||had\||I had P/.test(form);
   const words={V,P:V==='choose'&&participle?'chosen':P,G,O,J,L,N,R};
   const parts=form.replace(/\b[VPGOJLNR]\b/g,key=>words[key]).split('|');
   const [present,past,second,imperative,role,place,name,noun,object]=arabic[V].split('|');
   const slots={M:meaning,V:present+' '+object,P:past+' '+object,T:second+' '+object,I:imperative+' '+object,J:role,L:place,N:name,R:noun};
   const text=translation.replace(/[MVPTIJLNR]/g,letter=>slots[letter]);
   const translated=[5,102].includes(+id)&&/^(?:المفردة الجديدة|الصورة|المشكلة|المقابلة)$/.test(noun)?
    text.replace('هذا هو ','هذه هي ').replace('ذلك هو ','تلك هي ').replace('الذي ناقشناه','التي ناقشناها').replace('الذي ذكرته','التي ذكرتها'):text;
   return [ar+' · '+en,...parts,translated];
  });
 }
 const corrections={
 "1": [
  "I want learn English.",
  "I want to learn English.",
  "أضف to قبل الفعل الذي ترغب في القيام به."
 ],
 "2": [
  "I have to leaving now.",
  "I have to leave now.",
  "بعد have to استخدم الفعل بصيغته الأساسية."
 ],
 "3": [
  "I'd like order tea.",
  "I'd like to order tea.",
  "إذا جاء فعل بعد would like فضع to قبله."
 ],
 "4": [
  "Can I to ask a question?",
  "Can I ask a question?",
  "بعد Can I يأتي الفعل من دون to."
 ],
 "5": [
  "This are my book.",
  "This is my book.",
  "مع المفرد القريب نستخدم This is."
 ],
 "6": [
  "Let's to try again.",
  "Let's try again.",
  "بعد Let's نستخدم الفعل الأساسي مباشرة."
 ],
 "7": [
  "I feel like to read.",
  "I feel like reading.",
  "للتعبير عن الرغبة استخدم صيغة ing بعد feel like."
 ],
 "8": [
  "I used to played football.",
  "I used to play football.",
  "تدل used to على عادة ماضية، فلا تحوّل الفعل التالي إلى الماضي."
 ],
 "9": [
  "I managed finish the task.",
  "I managed to finish the task.",
  "قبل الفعل الذي نجحت في إنجازه نضع to."
 ],
 "10": [
  "It take an hour to get there.",
  "It takes an hour to get there.",
  "في المضارع البسيط مع It نضيف s إلى take."
 ],
 "11": [
  "It's worth to try.",
  "It's worth trying.",
  "بعد worth يأتي الفعل بصيغة ing."
 ],
 "12": [
  "Do you know where is the station?",
  "Do you know where the station is?",
  "في السؤال غير المباشر يأتي الفاعل قبل الفعل."
 ],
 "13": [
  "I need to checking the date.",
  "I need to check the date.",
  "استخدم الفعل الأساسي بعد need to."
 ],
 "102": [
  "That are my bag.",
  "That is my bag.",
  "استخدم is مع That للمفرد البعيد."
 ],
 "103": [
  "I is ready.",
  "I am ready.",
  "استخدم am مع I."
 ],
 "104": [
  "It are cold.",
  "It is cold.",
  "مع It نستخدم is في المضارع."
 ],
 "105": [
  "I has a question.",
  "I have a question.",
  "مع I نستخدم have."
 ],
 "106": [
  "I've got to a ticket.",
  "I've got a ticket.",
  "عند التعبير عن الملكية ضع الاسم بعد got مباشرة."
 ],
 "107": [
  "I want to a break.",
  "I want a break.",
  "مع الاسم لا تضف to بعد want."
 ],
 "109": [
  "I'd like to some tea.",
  "I'd like some tea.",
  "يأتي الاسم بعد would like مباشرة."
 ],
 "111": [
  "I like read books.",
  "I like reading books.",
  "يمكن استخدام reading أو to read بعد like."
 ],
 "112": [
  "I don't likes waiting.",
  "I don't like waiting.",
  "بعد don't يأتي الفعل الأساسي."
 ],
 "113": [
  "My name are Ali.",
  "My name is Ali.",
  "كلمة name مفردة، لذا نستخدم is."
 ],
 "114": [
  "What your name is?",
  "What is your name?",
  "في السؤال المباشر نقدّم is على your name."
 ],
 "116": [
  "These is my notes.",
  "These are my notes.",
  "مع These والجمع استخدم are."
 ],
 "117": [
  "There are a meeting today.",
  "There is a meeting today.",
  "استخدم is قبل الاسم المفرد."
 ],
 "118": [
  "There is three chairs.",
  "There are three chairs.",
  "استخدم are مع الاسم الجمع في الإنجليزية المعيارية."
 ],
 "9017": [
  "I wake up on six.",
  "I wake up at six.",
  "نستخدم wake up للحظة الاستيقاظ، ولا يعني بالضرورة مغادرة السرير؛ نقول at six عند الساعة السادسة."
 ],
 "9018": [
  "I gets up at six thirty.",
  "I get up at six thirty.",
  "Get up يصف النهوض فعليًا من السرير. يمكن أن تستيقظ أولًا ثم تنهض بعد دقائق."
 ],
 "9019": [
  "On the morning, I drink water.",
  "In the morning, I drink water.",
  "تستخدم In the morning لفترة الصباح عمومًا، لا لوقت ساعة محدد. ويمكن وضعها في بداية الجملة أو آخرها."
 ],
 "9020": [
  "I brush my tooths every morning.",
  "I brush my teeth every morning.",
  "نقول brush my teeth لا wash my teeth. ويمكن ربط العادة بوقت محدد مثل after breakfast."
 ],
 "9021": [
  "I has breakfast at seven.",
  "I have breakfast at seven.",
  "في الوجبات نقول have breakfast أو eat breakfast، وغالبًا لا نضع a قبل breakfast."
 ],
 "9022": [
  "I go at school five days a week.",
  "I go to school five days a week.",
  "نستخدم المضارع البسيط لوصف الذهاب المتكرر. نقول go to school أو go to work، لكن go home دون to."
 ],
 "9023": [
  "I usually wakes up at six.",
  "I usually wake up at six.",
  "Usually تعني حدوث الفعل في معظم الأوقات، وليس في كل مرة. تأتي قبل الفعل الأساسي، ولكن بعد am/is/are."
 ],
 "9024": [
  "I always washes my hands before eating.",
  "I always wash my hands before eating.",
  "Always تعني دائمًا أو في كل مرة، وقد تُستخدم للمبالغة بحسب السياق. تأتي عادةً قبل الفعل الرئيسي وبعد be."
 ],
 "9025": [
  "I often visits my grandparents.",
  "I often visit my grandparents.",
  "Often تعني أن الفعل يتكرر كثيرًا، ولكن ليس بالضرورة معظم الأيام. وهي عادةً أقل قوة من usually."
 ],
 "9026": [
  "I sometimes watches TV after dinner.",
  "I sometimes watch TV after dinner.",
  "Sometimes لشيء يقع من حين إلى آخر. يمكن وضعها قبل الفعل أو في أول الجملة، مع مراعاة الفاصلة."
 ],
 "9027": [
  "I don't never skip breakfast.",
  "I never skip breakfast.",
  "Never تحمل النفي بنفسها، لذلك لا نضيف don't معها في الإنجليزية القياسية. نقول I never skip breakfast."
 ],
 "9028": [
  "I eats lunch at one.",
  "I eat lunch at one.",
  "Eat يتحدث عن تناول الطعام، ويمكن تحديد ما نأكله أو وقت الوجبة. لا نستخدم eat مع المشروبات بل drink."
 ],
 "9029": [
  "Before I leaves, I check my bag.",
  "Before I leave, I check my bag.",
  "تربط Before I بين حدثين، وتحدد ما يحدث أولًا. يمكن تقديم before أو وضعها بعد الجملة الرئيسية."
 ],
 "9030": [
  "After I wakes up, I drink water.",
  "After I wake up, I drink water.",
  "After I ترتب حدثًا يقع بعد حدث آخر. يمكن استخدام After + verb-ing حين لا نذكر الفاعل من جديد."
 ],
 "9031": [
  "I practice English everyday.",
  "I practice English every day.",
  "Every day كلمتان تعنيان كل يوم وتصفان التكرار. أما Everyday كلمة واحدة فهي صفة قبل الاسم مثل everyday routine."
 ],
 "9032": [
  "On night, I read a short story.",
  "At night, I read a short story.",
  "At night تصف فترة الليل عند الحديث عن عادة عامة؛ نقول in the morning مقابل at night. ويمكن استخدام in the night عند الإشارة إلى حدث خلال ليلة معينة."
 ],
 "9033": [
  "I go bed at nine.",
  "I go to bed at nine.",
  "Go to bed تعني الذهاب للفراش استعدادًا للنوم، وهي تختلف عن fall asleep التي تعني الدخول الفعلي في النوم."
 ],
 "9034": [
  "In weekends, I visit my grandparents.",
  "On weekends, I visit my grandparents.",
  "On weekends شائعة في الإنجليزية الأمريكية؛ at weekends شائعة في البريطانية. كلاهما يصف العادة في أيام العطلة."
 ],
 "9035": [
  "I can to speak English.",
  "I can speak English.",
  "نستخدم can للتعبير عن القدرة الحالية أو الإمكانية، ويتبعها الفعل في صورته الأساسية دون to."
 ],
 "9036": [
  "I can't to come today.",
  "I can't come today.",
  "Can't تعني عدم القدرة أو عدم الإمكانية، وقد تعني أن الظروف لا تسمح بالفعل، وليس بالضرورة أن المهارة غير موجودة."
 ],
 "9037": [
  "Can you to help me with this bag?",
  "Can you help me with this bag?",
  "Can you يُستعمل للسؤال عن القدرة، ويُستخدم كثيرًا أيضًا لطلب المساعدة بطريقة مهذبة نسبيًا."
 ],
 "9039": [
  "Is it okay if I opens the window?",
  "Is it okay if I open the window?",
  "صيغة لطيفة لطلب الإذن. يبقى الفعل بعد الفاعل في صورته المناسبة ولا نضع do إضافية داخل العبارة."
 ],
 "9040": [
  "You may to enter the room now.",
  "You may enter the room now.",
  "تستعمل May للإذن الرسمي أو المهذب، وفي الاستعمال اليومي كثيرًا ما نستخدم can للإذن."
 ],
 "9041": [
  "I need to some water.",
  "I need some water.",
  "Need يتبعها اسم عند طلب شيء أو بيان الحاجة إليه. أما الفعل فنتبع need بكلمة to."
 ],
 "9044": [
  "I don't has to wake up early tomorrow.",
  "I don't have to wake up early tomorrow.",
  "Don't have to تعني عدم وجود إلزام، ولا تعني المنع. فرق مهم للغاية بين don't have to و mustn't."
 ],
 "9045": [
  "I must to finish my work today.",
  "I must finish my work today.",
  "Must تدل على ضرورة قوية أو التزام يؤكده المتحدث، دون to قبل الفعل. وقد تعبر عن قاعدة أو تعليمات."
 ],
 "9046": [
  "I should to sleep earlier.",
  "I should sleep earlier.",
  "Should تستخدم للنصيحة أو الخيار الجيد، وعادة أقل إلزامًا من must أو have to."
 ],
 "9047": [
  "You should asks the teacher.",
  "You should ask the teacher.",
  "صيغة مباشرة ولطيفة نسبيًا لتقديم نصيحة لشخص آخر، وليست أمرًا ملزمًا في كل الأحوال."
 ],
 "9049": [
  "Let me to help you.",
  "Let me help you.",
  "Let me تستخدم لعرض قيام المتحدث بفعل، أو طلب السماح له بالقيام به. لا نضع to بعدها."
 ],
 "9050": [
  "Close to the door, please.",
  "Close the door, please.",
  "Please تجعل الطلب المباشر أكثر تهذيبًا. يمكن وضعها في البداية أو النهاية؛ السياق والنبرة مهمان."
 ],
 "9051": [
  "Would you likes some tea?",
  "Would you like some tea?",
  "تستخدم لتقديم شيء بطريقة مهذبة، مثل مشروب أو طعام أو مساعدة. وهي تختلف عن Do you like التي تسأل عن التفضيل العام."
 ],
 "9052": [
  "Would you like join us?",
  "Would you like to join us?",
  "تستخدم لدعوة شخص للقيام بفعل بطريقة مهذبة، ويتبعها الفعل الأساسي مباشرة بعد to."
 ],
 "9053": [
  "What are this word?",
  "What is this word?",
  "للسؤال عن تعريف شيء واحد. يمكن اختصار What is إلى What's."
 ],
 "9054": [
  "Where are my phone?",
  "Where is my phone?",
  "لمعرفة مكان شخص أو شيء مفرد، نضع is قبل الفاعل."
 ],
 "9055": [
  "Who are that teacher?",
  "Who is that teacher?",
  "نسأل عن هوية شخص باستخدام Who is، وليس What is عندما نريد التعرف إلى شخص."
 ],
 "9056": [
  "When are the English test?",
  "When is the English test?",
  "لمعرفة موعد حدث أو وقت شيء، ونستخدم at للساعة وon لليوم."
 ],
 "9057": [
  "Why are the door open?",
  "Why is the door open?",
  "للسؤال عن سبب حالة أو وضع، وغالبًا نجيب باستخدام Because."
 ],
 "9058": [
  "How are your mother?",
  "How is your mother?",
  "للسؤال عن حالة شخص أو أمر، وليس عن هويته."
 ],
 "9059": [
  "What does you do after school?",
  "What do you do after school?",
  "نسأل عن فعل أو اختيار في المضارع البسيط باستخدام do ثم you والفعل الأساسي."
 ],
 "9060": [
  "Where does you live?",
  "Where do you live?",
  "للسؤال عن مكان نشاط معتاد أو وجهته، نستخدم do مع you والفعل الأساسي."
 ],
 "9061": [
  "When does you wake up?",
  "When do you wake up?",
  "للسؤال عن وقت فعل معتاد، نستخدم do you مع الفعل الأساسي."
 ],
 "9062": [
  "Why does you study English?",
  "Why do you study English?",
  "للسؤال عن سبب فعل معتاد أو قرار، وغالبًا نجيب باستخدام because."
 ],
 "9063": [
  "How does you get to school?",
  "How do you get to school?",
  "للسؤال عن الطريقة أو الوسيلة أو الخطوات اللازمة للفعل."
 ],
 "9064": [
  "Does you like apples?",
  "Do you like apples?",
  "لصياغة سؤال نعم/لا عن عادة أو رأي أو امتلاك في المضارع البسيط؛ بعد do يأتي الفعل الأساسي."
 ],
 "9065": [
  "Does she speaks English?",
  "Does she speak English?",
  "مع he أو she نستخدم does، ويأتي الفعل بعدها بصيغته الأساسية دون -s."
 ],
 "9066": [
  "Are there a bank nearby?",
  "Is there a bank nearby?",
  "Is there للاستفسار عن وجود شيء مفرد أو كمية غير معدودة، أما الجمع فنستخدم Are there."
 ],
 "9067": [
  "Is there any seats available?",
  "Are there any seats available?",
  "Are there للاستفسار عن وجود أشياء أو أشخاص بصيغة الجمع، وغالبًا نستخدم any في السؤال."
 ],
 "9068": [
  "How much books do you have?",
  "How many books do you have?",
  "How many للسؤال عن عدد الأشياء القابلة للعد، ثم يأتي الاسم في صيغة الجمع."
 ],
 "9069": [
  "How many water do you need?",
  "How much water do you need?",
  "How much للسؤال عن مقدار شيء غير معدود أو سعر شيء."
 ],
 "9070": [
  "Which one do you prefers?",
  "Which one do you prefer?",
  "Which one لاختيار شيء بين بدائل محددة معروفة، وليس سؤالًا مفتوحًا بالكامل."
 ],
 "9071": [
  "I were at home yesterday.",
  "I was at home yesterday.",
  "I was في الماضي، بينما I am للحاضر."
 ],
 "9072": [
  "I didn't was tired yesterday.",
  "I wasn't tired yesterday.",
  "I wasn't tired صحيحة؛ I didn't was tired غير صحيحة."
 ],
 "9073": [
  "Was you at school yesterday?",
  "Were you at school yesterday?",
  "Were you happy? للسؤال الماضي؛ Are you happy? للحاضر."
 ],
 "9074": [
  "I goed to the market yesterday.",
  "I went to the market yesterday.",
  "I went yesterday للماضي؛ I go every day للعادة."
 ],
 "9075": [
  "I didn't went to work yesterday.",
  "I didn't go to work yesterday.",
  "I didn't go وليس I didn't went."
 ],
 "9076": [
  "Did you saw the film yesterday?",
  "Did you see the film yesterday?",
  "Did you see? وليس Did you saw?"
 ],
 "9077": [
  "I haved a red bicycle as a child.",
  "I had a red bicycle as a child.",
  "I had a bike للماضي؛ I have a bike للحاضر."
 ],
 "9078": [
  "I seed a beautiful bird yesterday.",
  "I saw a beautiful bird yesterday.",
  "I saw her yesterday مقابل I see her now."
 ],
 "9079": [
  "I meeted my new teacher yesterday.",
  "I met my new teacher yesterday.",
  "I met my teacher yesterday؛ meet صيغة الحاضر."
 ],
 "9080": [
  "I buyed a new notebook yesterday.",
  "I bought a new notebook yesterday.",
  "I bought a book yesterday؛ I buy books regularly."
 ],
 "9081": [
  "I maked breakfast for my family.",
  "I made breakfast for my family.",
  "I made dinner للماضي؛ I make dinner every day للعادة."
 ],
 "9082": [
  "I forgot bringing my book.",
  "I forgot to bring my book.",
  "I forgot to call = لم أتصل؛ I remembered calling = أتذكر أنني اتصلت."
 ],
 "9083": [
  "I decided learning English.",
  "I decided to learn English.",
  "I decided to study يشير لقرار سابق؛ I plan to study لخطة حالية."
 ],
 "9084": [
  "I started to reading a story.",
  "I started reading a story.",
  "I started reading وI started to read كلاهما صحيح غالبًا."
 ],
 "9086": [
  "I was read at eight o'clock.",
  "I was reading at eight o'clock.",
  "I was reading عند لحظة ماضية؛ I read the book حدث مكتمل."
 ],
 "9087": [
  "While I was read, the phone rang.",
  "While I was reading, the phone rang.",
  "While I was reading, the phone rang؛ الفعل الطويل مستمر والقصير وقع."
 ],
 "9088": [
  "When I arrive yesterday, my family smiled.",
  "When I arrived yesterday, my family smiled.",
  "When I arrived, she smiled حدثان؛ When I arrived, she was reading حدث جارٍ."
 ],
 "9089": [
  "I'll to call you after class.",
  "I'll call you after class.",
  "I'll help قرار اتخذته الآن؛ I'm going to help نية مقررة مسبقًا."
 ],
 "9090": [
  "I won't to be late tomorrow.",
  "I won't be late tomorrow.",
  "I won't go للمستقبل؛ I didn't go للماضي."
 ],
 "9091": [
  "Will you to join us tomorrow?",
  "Will you join us tomorrow?",
  "Will you help? قد تكون طلبًا؛ Are you going to help? تسأل غالبًا عن النية."
 ],
 "9092": [
  "I'm going to studied tonight.",
  "I'm going to study tonight.",
  "I'm going to study خطة مسبقة؛ I'll study قد يكون قرارًا آنيًا."
 ],
 "9093": [
  "I not going to drive tonight.",
  "I'm not going to drive tonight.",
  "I'm not going to travel قرار مسبق؛ I won't travel قد يدل على وعد أو رفض."
 ],
 "9094": [
  "Do you going to study tonight?",
  "Are you going to study tonight?",
  "Are you going to call? سؤال عن النية؛ Will you call? سؤال عام أو طلب."
 ],
 "9095": [
  "I'm planning buying a new book.",
  "I'm planning to buy a new book.",
  "I'm planning to move تبرز عملية التخطيط؛ I'm going to move تبرز النية."
 ],
 "9096": [
  "I meeting my teacher tomorrow.",
  "I'm meeting my teacher tomorrow.",
  "I'm meeting Ali tomorrow ترتيب مؤكد؛ I might meet Ali احتمال فقط."
 ],
 "9097": [
  "The class start at nine tomorrow.",
  "The class starts at nine tomorrow.",
  "The train leaves at eight جدول رسمي؛ I'm leaving at eight ترتيبي الشخصي."
 ],
 "9098": [
  "I hope visiting my cousins soon.",
  "I hope to visit my cousins soon.",
  "I hope to pass أمل؛ I expect to pass توقع مبني على ما نعرفه."
 ],
 "9099": [
  "I expect finishing the report on Friday.",
  "I expect to finish the report on Friday.",
  "I expect to finish توقع؛ I hope to finish أمنية."
 ],
 "9100": [
  "I might to call you this evening.",
  "I might call you this evening.",
  "I might come احتمال؛ I'm going to come نية؛ I'll definitely come تأكيد."
 ],
 "9101": [
  "I may to arrive a little late.",
  "I may arrive a little late.",
  "It may rain احتمال؛ May I leave? طلب إذن، وهذا معنى مختلف."
 ],
 "9102": [
  "I'll probably to study after dinner.",
  "I'll probably study after dinner.",
  "I'll probably go مرجح؛ I might go أقل حسمًا."
 ],
 "9103": [
  "I'm about to leaving the house.",
  "I'm about to leave the house.",
  "I'm about to leave الآن تقريبًا؛ I'm going to leave tomorrow خطة غد."
 ],
 "9104": [
  "If it will rain, I'll stay at home.",
  "If it rains, I'll stay at home.",
  "If it rains, I'll stay home شرط؛ When it rains, I'll ... يتعامل مع حدوثه بوصفه متوقعًا."
 ],
 "9105": [
  "When I will get home, I'll call my mother.",
  "When I get home, I'll call my mother.",
  "When I get home, I'll call = عند الوصول المتوقع؛ If I get home early = شرط."
 ],
 "9106": [
  "As soon as I will finish, I'll help you.",
  "As soon as I finish, I'll help you.",
  "As soon as I arrive أقوى في الفورية من When I arrive."
 ],
 "9107": [
  "I feel nervously before an exam.",
  "I feel nervous before an exam.",
  "I feel tired تصف الحالة؛ I feel like resting تعبر عن الرغبة في فعل شيء."
 ],
 "9108": [
  "I'm happy my test result.",
  "I'm happy with my test result.",
  "I'm happy with my work رضا بالنتيجة؛ I feel happy شعور بالسعادة عمومًا."
 ],
 "9109": [
  "I'm worried about miss the bus.",
  "I'm worried about missing the bus.",
  "I'm worried about the test قلق؛ I'm excited about the test حماس."
 ],
 "9110": [
  "I'm proud for our team.",
  "I'm proud of our team.",
  "I'm proud of you فخر بإنجاز؛ I'm happy with you تعبير مختلف بحسب السياق."
 ],
 "9111": [
  "I'm surprised that she speak three languages.",
  "I'm surprised that she speaks three languages.",
  "I'm surprised that she won تعجب من خبر؛ I'm surprised by the gift تعجب من شيء."
 ],
 "9112": [
  "I'm disappointed that we lose the match yesterday.",
  "I'm disappointed that we lost the match yesterday.",
  "I'm disappointed that it was canceled خيبة أمل؛ I'm surprised that it was canceled دهشة."
 ],
 "9113": [
  "I'm grateful to your kindness.",
  "I'm grateful for your kindness.",
  "I'm grateful for your help مساعدة؛ I'm grateful to you شخص ساعدني."
 ],
 "9114": [
  "I'm interested in learn new languages.",
  "I'm interested in learning new languages.",
  "I'm interested in painting اهتمام؛ I'm good at painting مهارة."
 ],
 "9116": [
  "I don't feel like to go out tonight.",
  "I don't feel like going out tonight.",
  "I don't feel like going out رغبة الآن؛ I won't go قرار أو رفض للمستقبل."
 ],
 "9117": [
  "I think this lesson useful.",
  "I think this lesson is useful.",
  "I think it's useful رأي؛ I know it's useful معرفة أو تأكد."
 ],
 "9118": [
  "In my opinion reading every day help.",
  "In my opinion, reading every day helps.",
  "In my opinion رأي واضح؛ In fact تستخدم لتقديم حقيقة أو تصحيح."
 ],
 "9119": [
  "I believe everyone can learns.",
  "I believe everyone can learn.",
  "I believe we can succeed قناعة؛ I think we can succeed رأي أو تقدير."
 ],
 "9120": [
  "I prefer tea than coffee.",
  "I prefer tea to coffee.",
  "I prefer tea to coffee اختيار مفضل؛ I'd rather drink tea تفضيل لفعل بصيغة مختلفة."
 ],
 "9121": [
  "I am agree with your suggestion.",
  "I agree with your suggestion.",
  "نستخدم agree with للشخص أو الرأي: I agree with you. ونستخدم agree on للاتفاق على موضوع مثل موعد: We agree on a date."
 ],
 "9122": [
  "I don't am agree with that idea.",
  "I don't agree with that idea.",
  "I don't agree with the plan خلاف في الرأي؛ I don't understand the plan عدم فهم."
 ],
 "9123": [
  "It seem like the shop is closed.",
  "It seems like the shop is closed.",
  "It seems like she's tired استنتاج؛ She is tired تقرير أقوى عن حالتها."
 ],
 "9124": [
  "It sounds like someone are at the door.",
  "It sounds like someone is at the door.",
  "It sounds like rain صوت؛ It looks like rain منظر؛ It seems like rain انطباع عام."
 ],
 "9125": [
  "Excuse I, may I get past?",
  "Excuse me, may I get past?",
  "نستخدم Excuse me لجذب الانتباه أو المرور أو المقاطعة بأدب. وقد تعتذر أيضًا عن إزعاج بسيط؛ أما sorry فشائعة للاعتذار عن خطأ أو ضرر."
 ],
 "9126": [
  "Could you please to check the date?",
  "Could you please check the date?",
  "صيغة مهذبة لطلب فعل من شخص؛ يأتي بعدها الفعل في المصدر دون to، وهي ألطف غالبًا من الأمر المباشر."
 ],
 "9127": [
  "Would you mind open the door?",
  "Would you mind opening the door?",
  "للطلب المؤدب بصيغة السؤال عن الانزعاج؛ عند الموافقة على الطلب يمكن الرد No, not at all."
 ],
 "9128": [
  "Do you mind if I borrowing this chair?",
  "Do you mind if I borrow this chair?",
  "نستأذن للقيام بفعل من جانبنا؛ الرد No, go ahead يعني لا مانع، بينما Yes, I do يعني وجود مانع."
 ],
 "9129": [
  "May I to borrow your ruler?",
  "May I borrow your ruler?",
  "صيغة استئذان أكثر رسمية غالبًا، تأتي بعدها صيغة الفعل الأساسية، ومناسبة للمواقف الرسمية أو الصفية."
 ],
 "9130": [
  "I'd love to learning to swim.",
  "I'd love to learn to swim.",
  "نقبل دعوة بحماس؛ قد تأتي وحدها إذا كان النشاط مفهومًا من السياق."
 ],
 "9131": [
  "I'm afraid I can't to stay tonight.",
  "I'm afraid I can't stay tonight.",
  "رفض لطيف أو إبلاغ غير سار؛ لا تعني afraid هنا بالضرورة الخوف الحقيقي."
 ],
 "9132": [
  "How about walk to the station?",
  "How about walking to the station?",
  "نقترح خيارًا أو نشاطًا، وبعد about يأتي اسم أو فعل بصيغة ing لا صيغة الفعل المجرد وحدها."
 ],
 "9133": [
  "Thank you for help me.",
  "Thank you for helping me.",
  "نعبر عن الامتنان لفعل محدد، وبعد for يأتي اسم أو فعل بصيغة ing."
 ],
 "9134": [
  "I appreciate to your help.",
  "I appreciate your help.",
  "نعبّر عن تقدير عميق لمساعدة أو جهد، ويمكن أن يأتي بعدها اسم أو فعل بصيغة ing."
 ],
 "9135": [
  "Your welcome.",
  "You're welcome.",
  "رد مهذب على الشكر؛ يمكن أن تأتي العبارة وحدها، وليست بمعنى الترحيب بضيف فقط."
 ],
 "9136": [
  "I'm sorry for to interrupting you.",
  "I'm sorry for interrupting you.",
  "اعتذار عن خطأ أو فعل حدث، وبعد for يأتي اسم أو فعل بصيغة ing."
 ],
 "9137": [
  "That's all right are we haven't started yet.",
  "That's all right. We haven't started yet.",
  "للرد على اعتذار أو طمأنة شخص بأن الأمر مقبول؛ يختلف عن قبول المسؤولية عن المشكلة."
 ],
 "9138": [
  "Could you clarify what do you mean?",
  "Could you clarify what you mean?",
  "للاستفسار بأدب عند عدم فهم المقصود؛ يمكن إضافة please، ولا تعني الاعتراض."
 ],
 "9139": [
  "Let me knowing if the plan changes.",
  "Let me know if the plan changes.",
  "عرض متابعة أو طلب إبلاغ عند تحقق شرط؛ يلي if جملة كاملة تصف الحالة."
 ],
 "9140": [
  "We stayed home because of it rained.",
  "We stayed home because it rained.",
  "نربط النتيجة بسببها؛ تأتي بعد because جملة تحتوي فاعلًا وفعلًا، ويمكن أن تأتي جملة السبب أولًا."
 ],
 "9141": [
  "The flight was delayed because of it was foggy.",
  "The flight was delayed because of the fog.",
  "تأتي because of قبل اسم أو ضمير أو فعل بصيغة ing، ولا تتبعها جملة فعلية مباشرة."
 ],
 "9142": [
  "The shop was closed, so went home we.",
  "The shop was closed, so we went home.",
  "نربط سببًا واضحًا بالنتيجة؛ تأتي بعد so النتيجة، بخلاف because التي تقدم السبب."
 ],
 "9143": [
  "I missed the bus. That's why am I late.",
  "I missed the bus. That's why I'm late.",
  "تربط عبارة That's why سببًا ذكرناه بالفعل بنتيجة جديدة؛ تشير that إلى السبب السابق."
 ],
 "9144": [
  "I moved closer so that to hear.",
  "I moved closer so that I could hear.",
  "توضح so that الهدف المقصود من فعل، وغالبًا يليها فاعل وفعل مثل can أو could أو will، لا اسم مجرد."
 ],
 "9145": [
  "I went to the shop for buy bread.",
  "I went to the shop to buy bread.",
  "نستخدم to مع الفعل بالمصدر للدلالة على الهدف، خصوصًا عندما يكون فاعل الفعلين واحدًا؛ بينما so that تسمح بذكر فاعل جديد."
 ],
 "9146": [
  "Although it was cold, but we went outside.",
  "Although it was cold, we went outside.",
  "نستخدم although لتقديم أمر مخالف للتوقع، ولا نضيف but في الجملة الرئيسية نفسها لإكمال التركيب."
 ],
 "9147": [
  "Even though she was nervous, but she spoke clearly.",
  "Even though she was nervous, she spoke clearly.",
  "تؤكد even though تعارضًا واضحًا أو مفاجئًا أقوى غالبًا من although، ويليها فاعل وفعل."
 ],
 "9148": [
  "I wanted to walk, but was it raining.",
  "I wanted to walk, but it was raining.",
  "نصل بين فكرتين مختلفتين أو متعارضتين بحرف but، وغالبًا لا نحتاج however معه."
 ],
 "9149": [
  "It was late, however we continued.",
  "It was late. However, we continued.",
  "تربط however جملتين مستقلتين في سياق أهدأ أو أكثر رسمية؛ يمكن أن تأتي بعد فاصلة منقوطة ولا نربط جملتين مستقلتين بفاصلة وحدها قبلها. عند وصل جملتين مستقلتين نضع نقطة أو فاصلة منقوطة قبل however، لا فاصلة وحدها في الكتابة القياسية المدروسة."
 ],
 "9150": [
  "While I prefer tea, but my brother likes coffee.",
  "While I prefer tea, my brother likes coffee.",
  "نستخدم while للمقارنة بين حالتين في الوقت نفسه أو بين خيارين متباينين؛ وقد تعني أيضًا أثناء حسب السياق."
 ],
 "9151": [
  "Instead of to drive, we took the train.",
  "Instead of driving, we took the train.",
  "نستخدم instead of عندما نستبدل فعلًا أو خيارًا بآخر، وبعد of يأتي اسم أو فعل بصيغة ing."
 ],
 "9152": [
  "In addition to read, I practice speaking.",
  "In addition to reading, I practice speaking.",
  "لإضافة عنصر جديد إلى عنصر موجود، ويأتي بعد to هنا اسم أو فعل بصيغة ing لأن to حرف جر."
 ],
 "9153": [
  "She is not only kind but also patiently.",
  "She is not only kind but also patient.",
  "نؤكد أهمية عنصرين مع الحفاظ على تماثل الصياغة قدر الإمكان. وإذا بدأنا الجملة بـ Not only قد نحتاج إلى قلب ترتيب الفاعل والفعل المساعد."
 ],
 "9154": [
  "We reuse containers. For example this jar pencils holds.",
  "We reuse containers. For example, this jar holds pencils.",
  "نقدم مثالًا محددًا يوضح كلامًا عامًا سبق ذكره. يمكن أن تبدأ العبارة جملة جديدة مع فاصلة بعدها."
 ],
 "9155": [
  "I like fruit such as are apples and pears.",
  "I like fruit such as apples and pears.",
  "نذكر أمثلة لأشياء من فئة عامة؛ يلي such as عادةً أسماء أو عبارات اسمية، لا جملة مستقلة كاملة."
 ],
 "9156": [
  "We'll walk unless it will rains.",
  "We'll walk unless it rains.",
  "تعني unless غالبًا if not. في الشرط المستقبلي تأتي بعدها صيغة المضارع البسيط عادةً، لا will."
 ],
 "9157": [
  "Even if it raining, I'll go.",
  "Even if it rains, I'll go.",
  "نستخدم even if عندما نستمر في النتيجة رغم احتمال تحقق الشرط أو عدم تحققه، بخلاف even though التي تشير عادةً إلى حقيقة قائمة."
 ],
 "9158": [
  "What I mean is do we need more time.",
  "What I mean is that we need more time.",
  "نستعمل هذا النمط لتوضيح فكرة سابقة أو تصحيح سوء فهم، ثم نذكر ما نعنيه بجملة واضحة."
 ],
 "9159": [
  "What matters are that we keep trying.",
  "What matters is that we keep trying.",
  "نركّز على الشيء الأهم في موقف معقد، وقد يتبعه اسم أو جملة كاملة."
 ],
 "9160": [
  "The reason that is was the bus late.",
  "The reason is that the bus was late.",
  "نقدّم سببًا واضحًا ومحددًا، وتأتي بعد that جملة كاملة، بخلاف because of التي يليها اسم."
 ],
 "9161": [
  "I wonder if is she ready.",
  "I wonder if she is ready.",
  "نستخدمه لطرح تساؤل غير مباشر أو مهذب، وترتيب الكلمات بعد if يكون ترتيب جملة خبرية لا سؤال مباشر."
 ],
 "9162": [
  "I wonder how does this machine work.",
  "I wonder how this machine works.",
  "نستخدمه للتساؤل عن الطريقة بصورة غير مباشرة، فلا نعكس الفاعل والفعل المساعد بعد how."
 ],
 "9163": [
  "Could you tell me whether does the office open is?",
  "Could you tell me whether the office is open?",
  "طلب معلومات مهذب يتبعه سؤال غير مباشر بترتيب خبري؛ ويمكن استعمال if غالبًا بدل whether في الأسئلة الثنائية."
 ],
 "9164": [
  "The person who called are my neighbor.",
  "The person who called is my neighbor.",
  "نربط اسم شخص بمعلومة تصفه باستخدام who، بدل كتابة جملتين منفصلتين عنه."
 ],
 "9165": [
  "The book that I borrowed it is interesting.",
  "The book that I borrowed is interesting.",
  "نستخدم that لإضافة معلومة عن شيء، وقد يكون مفعولًا في جملة الوصل ويمكن حذفه أحيانًا، بخلاف who للأشخاص عادة."
 ],
 "9166": [
  "This is the place where did we meet.",
  "This is the place where we met.",
  "نصف مكانًا وقع فيه حدث بواسطة where؛ لا نضيف in بعده عادة إذا أدى where معنى المكان بالفعل."
 ],
 "9167": [
  "I remember the day when did we meet.",
  "I remember the day when we met.",
  "نحدد زمن حدث باستخدام when في جملة وصل؛ يمكن أحيانًا حذف when بعد كلمات الزمن مثل day."
 ],
 "9168": [
  "I wish I could to play the piano.",
  "I wish I could play the piano.",
  "نعبر عن رغبة في قدرة أو إمكانية غير متاحة الآن أو يصعب تحقيقها، ولا تعني أننا سنفعل ذلك فعلًا."
 ],
 "9169": [
  "If I would be you, I would wait.",
  "If I were you, I would wait.",
  "نستخدم الشرط الافتراضي للتخيل غير الواقعي أو غير المرجح في الحاضر؛ يجوز were مع I في الأسلوب القياسي الافتراضي."
 ],
 "9170": [
  "If I would have left earlier, I would have caught the train.",
  "If I had left earlier, I would have caught the train.",
  "الشرط الثالث نتخيل به ماضيًا لم يحدث ونتيجة مختلفة لم تقع؛ نستخدم had مع التصريف الثالث في الشرط."
 ],
 "9171": [
  "I should have bring my coat.",
  "I should have brought my coat.",
  "نراجع فعلًا في الماضي ونرى أن خيارًا آخر كان أفضل؛ غالبًا للتعبير عن الندم أو النقد البنّاء."
 ],
 "9172": [
  "I could had asked for help.",
  "I could have asked for help.",
  "نصف إمكانية كانت متاحة في الماضي ولم تتحقق بالضرورة؛ قد تأتي مع إحساس بالفرصة الضائعة. لا تعني العبارة وحدها أن الفعل لم يقع دائمًا؛ وقد تدل على احتمال ماضٍ في سياقات أخرى. نركّز هنا على الفرص التي كانت متاحة."
 ],
 "9173": [
  "I had already ate when she called.",
  "I had already eaten when she called.",
  "يصف الماضي التام فعلًا انتهى قبل نقطة ماضية أخرى، وتساعد already على توضيح أن الفعل سبق تلك النقطة."
 ],
 "9174": [
  "By the time we arrived, the film had start.",
  "By the time we arrived, the film had started.",
  "يوضح ترتيب حدثين ماضيين: وقع حدث واكتمل الآخر قبله. ويشيع الماضي التام للحدث الأسبق."
 ],
 "9175": [
  "More I practice, the better I become.",
  "The more I practice, the better I become.",
  "نعبّر عن ارتباط متدرج بين تغيرين: كلما ازداد الأول ازداد الثاني أو نقص وفق صيغة المقارنة."
 ]
};
 return {rows,corrections,common:id=>rows(id,everyday),ai:id=>patterns.get(+id)?.ai};
})();
if(typeof module==='object'&&module.exports)module.exports=EPFields;
