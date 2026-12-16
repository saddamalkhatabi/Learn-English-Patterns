// One speaking task per section. IDs within each section are stable across exports.
const speakingTasks={
 screen:['١ · شارك الشاشة وتحقّق مما يراه المساعد',`view|pt|q|9037|Can you see my screen right now?|هل ترى شاشتي الآن؟|Check whether screen sharing is working.|How would you check whether I can see your phone screen?
scope|pt|q|9070|Which one can you see, the whole screen or just this window?|أيّهما تراه، الشاشة كلها أم هذه النافذة فقط؟|Check how much of the screen is visible.|How would you check which of two windows I can see?
still|pt|q|9064|Do you see the page moving when I scroll?|هل ترى الصفحة تتحرك حين أمرّرها؟|Check whether the view is live.|How can you check whether I see your latest changes?
crop|pt|q|9039|Is it okay if I share just the error message?|هل يمكنني مشاركة رسالة الخطأ وحدها؟|Offer to share only the relevant detail.|How would you offer to share just one part of a page?
focus|p|r|9050|Please focus on the button below the picture.|ركّز من فضلك على الزر أسفل الصورة.|Direct attention to a button under a picture.|How would you direct attention to a menu on the right?
locate|pt|q|9054|Where is the setting I need to change?|أين الإعداد الذي عليّ تغييره؟|Ask where to find the right setting.|How would you ask where to find the volume control?
lost|pt|a|9036|I can't see that option on my phone.|لا أرى ذلك الخيار على هاتفي.|Explain that an option is missing on mobile.|What would you say if a tab were missing on your tablet?
next|pt|q|0|What should I click next?|على ماذا أنقر بعد ذلك؟|Ask for the next click.|How would you ask for the next step on a phone?`],
 scene:['٢ · حوّل الصورة إلى حوار',`visible|p|r|9037|Can you describe only what is visible?|هل يمكنك وصف ما يظهر فقط؟|Ask for observations without guesses.|How would you ask for facts about another photo?
evidence|p|q|9067|Are there any signs that the bus is about to leave?|هل هناك ما يدل على أن الحافلة على وشك المغادرة؟|Look for evidence of a departure.|How would you ask for clues that a shop is about to close?
detail|p|q|9057|Why is the man pointing at the clock?|لماذا يشير الرجل إلى الساعة؟|Ask about a gesture in the scene.|How would you ask why someone is waving?
guessing|pt|q|0|Is that a guess or a fact?|هل هذا تخمين أم حقيقة؟|Challenge an uncertain claim.|How could you check whether a number is an estimate?
person|p|s|9164|The person who is holding the ticket looks worried.|الشخص الذي يحمل التذكرة يبدو قلقًا.|Describe one person by what they are holding.|How would you identify the person carrying a bag?
driver|p|i|6|Let's act out a conversation between the driver and a passenger.|لنمثّل حوارًا بين السائق وراكب.|Start a role play at a bus stop.|How would you start a conversation between a seller and a customer?
part|pe|s|9089|I'll be the passenger. You be the driver.|سأكون الراكب وأنت السائق.|Assign the two speaking roles.|How would you divide the roles at a ticket office?
turn|pe|a|0|Your turn.|دورك الآن.|Invite your partner to speak.|How would you hand the conversation back to me?`],
 pattern:['٣ · اسأل عن النمط وغيّر الأمثلة',`pick|e|q|0|Which pattern fits what I'm trying to say?|أي نمط يناسب ما أحاول قوله؟|Ask for a structure that fits your idea.|How would you ask for a pattern for a polite refusal?
form|e|q|9063|How do you turn this statement into a question?|كيف تحوّل هذه العبارة إلى سؤال؟|Ask how to form a question.|How would you ask how to make a sentence negative?
swap|pe|r|9037|Can you keep the pattern and change the situation?|هل يمكنك إبقاء النمط وتغيير الموقف؟|Ask for a new context with the same structure.|How would you request the same structure in a work setting?
slot|e|q|9053|What is the part I can replace?|ما الجزء الذي يمكنني استبداله؟|Find the variable part of a pattern.|How would you ask which words must stay the same?
levels|e|r|9126|Could you please give me an easier version first?|هل تتكرم بإعطائي صيغة أسهل أولًا؟|Ask to start at a lower level.|How would you request a harder example next?
translate|e|s|3|I'd like to answer without looking at the translation.|أودّ الإجابة دون النظر إلى الترجمة.|Choose to work without translation.|How would you ask to try without subtitles?
natural|e|q|9138|Could you clarify whether this is a mistake or just a style choice?|هل توضح إن كان هذا خطأ أم مجرد اختيار أسلوبي؟|Check whether a correction is necessary.|How would you check whether two versions are both acceptable?
formal|ew|r|9139|Let me know if my sentence is correct but sounds too formal.|أخبرني إذا كانت جملتي صحيحة لكنها تبدو رسمية أكثر من اللازم.|Ask for feedback on tone as well as grammar.|How would you ask whether your reply is too casual?
tomorrow|e|i|9132|How about we end with one question to revisit tomorrow?|ما رأيك أن نختم بسؤال نعود إليه غدًا؟|Plan a short review for tomorrow.|How would you suggest a review at the start of the next lesson?`],
 talk:['٤ · تكلّم بثقة واطلب تصحيحًا',`aim|e|s|1|I want to ask better questions in English.|أريد أن أطرح أسئلة أفضل بالإنجليزية.|State your goal for speaking practice.|How would you state a goal for your pronunciation?
speak|e|s|13|I need to speak more, even if I make mistakes.|أحتاج إلى التحدث أكثر حتى لو أخطأت.|Explain why you want more speaking time.|What would you say if you felt nervous about making mistakes?
listen|e|r|9127|Would you mind saving the explanation until after my second try?|هل تمانع تأجيل الشرح إلى ما بعد محاولتي الثانية؟|Ask to try twice before hearing an explanation.|How would you ask for one more attempt before feedback?
word|e|q|4|Can I ask about a word I didn't understand?|هل يمكنني السؤال عن كلمة لم أفهمها؟|Interrupt politely to ask about a word.|How would you ask permission to interrupt about a phrase?
stuck|e|q|9039|Is it okay if I mix Arabic and English when I get stuck?|هل يمكنني المزج بين العربية والإنجليزية عندما أتعثر؟|Ask to switch languages briefly.|How would you ask permission to explain one idea in Arabic?
stress|e|r|9127|Would you mind pointing out the words I stressed incorrectly?|هل تمانع تحديد الكلمات التي أخطأت في نبرها؟|Ask for pronunciation feedback on stress.|How would you request feedback on the rhythm of your answer?
meaning|e|a|9158|What I mean is that I want feedback after I finish speaking.|أقصد أنني أريد الملاحظات بعد أن أنتهي من الكلام.|Correct a misunderstanding about timing.|How would you clarify when you want a hint?
ready|e|a|0|One more try, please.|محاولة أخرى من فضلك.|Ask briefly for another chance.|How would you ask for one last attempt?
progress|e|s|9159|What matters is that I can ask the question without reading it.|المهم أن أستطيع طرح السؤال دون قراءته.|Define success in spontaneous speaking.|How would you describe success without using a script?`],
 code:['٥ · افهم الكود وشخّص المشكلة',`walk|t|r|9037|Can you walk me through this function one step at a time?|هل يمكنك شرح هذه الدالة لي خطوة خطوة؟|Ask for a guided explanation of a function.|How would you ask for a walkthrough of a whole file?
input|t|q|9060|Where do you get the input for this function?|من أين تحصل على مدخلات هذه الدالة؟|Trace the source of the input.|How would you ask where the data comes from?
local|t|s|9086|I was testing the filter when the page went blank.|كنت أختبر الفلتر عندما أصبحت الصفحة فارغة.|Describe what you were doing when the page failed.|How would you explain what you were doing when the sound stopped?
trigger|t|s|9087|While I was switching voices, the same sentence played twice.|بينما كنت أبدّل الصوت، اشتغلت الجملة نفسها مرتين.|Report a playback issue during a voice change.|How would you report a problem while changing lessons?
expectation|t|s|9099|I expect to see only the sentences I selected.|أتوقع أن أرى الجمل التي اخترتها فقط.|Describe the intended filter behavior.|How would you explain what you expect after saving?
diff|t|q|9062|Why do you think it works on a laptop but fails on a phone?|لماذا تظن أنه يعمل على الحاسوب المحمول ويفشل على الهاتف؟|Ask for an explanation of a device difference.|How would you ask why two browsers give different results?
minimal|t|r|9050|Please show me the smallest change that would fix this.|أرني من فضلك أصغر تعديل يحل المشكلة.|Request a minimal fix.|How would you request a fix limited to one file?
wait|tw|r|0|Hold off on making changes for now.|تمهّل في إجراء التغييرات حاليًا.|Pause implementation during a review.|How would you pause the work until you approve the plan?`],
 check:['٦ · تحقّق من التنفيذ قبل التوسّع',`goal|tw|q|9138|Could you clarify what you mean by ready?|هل يمكنك توضيح ما تقصده بكلمة جاهز؟|Define what counts as ready.|How would you ask what counts as complete?
where|t|q|9076|Did you check the live site or only the repository?|هل تحققت من الموقع الفعلي أم من المستودع فقط؟|Check where a change was verified.|How would you check whether a test ran locally or online?
voices|t|q|9076|Did you test both voices on a phone?|هل اختبرت الصوتين على هاتف؟|Confirm mobile audio testing.|How would you check whether both voices work offline?
left|tw|q|0|What's still missing?|ما الذي لا يزال ناقصًا؟|Ask for a short list of gaps.|How would you ask what remains before launch?
reuse|tw|q|9070|Which one can we reuse without editing?|أيّها يمكننا إعادة استخدامه دون تعديل؟|Look for material that is already suitable.|How would you ask which recording can be reused?
private|tw|s|9120|I prefer a private draft to a public link.|أفضل مسودة خاصة على رابط عام.|Choose a private way to review the work.|How would you express a preference for a local preview?
cost|t|s|1|I want to know what we can test without spending more credits.|أريد معرفة ما يمكن اختباره دون استهلاك رصيد إضافي.|Ask about the cost of another test.|How would you ask what can be tried for free?
approval|tw|s|9090|I won't publish anything until we check the results.|لن أنشر شيئًا حتى نتحقق من النتائج.|Make verification a condition of release.|How would you promise to wait for approval?
expand|tw|s|9159|What matters is that we confirm the result before expanding the test.|المهم أن نتأكد من النتيجة قبل توسيع الاختبار.|Explain why a small trial comes first.|How would you explain your priority before a larger rollout?`]
};
if(typeof module==='object')module.exports=speakingTasks;
