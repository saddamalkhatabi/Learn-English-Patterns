const details=[
 [/\bbecause\b/i,"What reason did the speaker give?","ما السبب الذي ذكره المتحدث؟"],
 [/\bbut\b/i,"What two ideas did the speaker contrast?","بين أيّ فكرتين قارن المتحدث؟"],
 [/\binstead of\b/i,"What was the alternative?","ما البديل الذي ذُكر؟"],
 [/\bevery (day|week|morning|night|weekend|month)\b/i,"What happens again and again?","ما الذي يتكرر بانتظام؟"],
 [/\b(always|never|sometimes|often|usually|rarely)\b/i,"How often does it happen?","كم مرة يحدث ذلك؟"],
 [/\b(yesterday|last night|last week)\b/i,"What happened, and when?","ماذا حدث ومتى؟"],
 [/\b(tomorrow|next week|next year)\b/i,"What's coming up, and when?","ما الذي سيحدث ومتى؟"],
 [/\b(at \d|o'clock|a\.m\.|p\.m\.)/i,"What time did you hear?","ما الوقت الذي سمعته؟"],
 [/\b(mother|father|sister|brother|uncle|aunt|daughter|son|parents|cousin)\b/i,"Who in the family did you hear about?","عن مَن من أفراد العائلة سمعت؟"],
 [/\b(two|three|four|five|six|seven|eight|nine|ten)\b/i,"What number did you hear, and what did it describe?","ما العدد الذي سمعته وإلى ماذا يشير؟"],
 [/\b(red|blue|yellow|green|purple|pink)\b/i,"Which colour was mentioned?","ما اللون الذي ذُكر؟"],
 [/^I (can't|cannot|couldn't) /i,"What was the speaker unable to do?","ما الذي لم يستطع المتحدث فعله؟"],
 [/^I (need to|have to|must) /i,"What needs to get done?","ما الذي يجب إنجازه؟"],
 [/^I (would like to|want to|'d like to) /i,"What does the speaker want to do?","ماذا يرغب المتحدث في فعله؟"],
 [/^Let's /i,"What did the speaker suggest doing together?","ما الذي اقترح المتحدث أن تفعلوه معًا؟"],
 [/^(Could|Can|Would) you .*\?$/i,"How did the speaker address the other person?","كيف خاطب المتحدث الشخص الآخر؟"],
 [/^Where .*\?$/i,"How did the speaker ask about the place?","كيف سأل المتحدث عن المكان؟"],
 [/^Why .*\?$/i,"How did the speaker ask for a reason?","كيف طلب المتحدث معرفة السبب؟"],
 [/^When .*\?$/i,"How did the speaker ask about timing?","كيف سأل المتحدث عن التوقيت؟"]
];
function detailQuestion(row){
 const choice=details.find(([pattern,en])=>pattern.test(row.en)&&row.en!==en);
 if(choice)return {en:choice[1],ar:choice[2]};
}
const contrasts=[
 ['lunch','dinner','Was it lunch or dinner?','هل ذُكر الغداء أم العشاء؟'],
 ['morning','evening','Was it in the evening or in the morning?','هل كان ذلك في المساء أم في الصباح؟'],
 ['early','late','Which did you hear, early or late?','هل سمعت ما يدلّ على التبكير أم التأخّر؟'],
 ['phone','computer','Did the speaker mention a computer or a phone?','هل ذكر المتحدث حاسوبًا أم هاتفًا؟'],
 ['today','tomorrow','Was the speaker talking about today or tomorrow?','هل كان الحديث عن اليوم أم عن الغد؟'],
 ['library','school','Did you hear about a school or a library?','هل سمعت عن مدرسة أم مكتبة؟'],
 ['breakfast','lunch','Which meal came up, breakfast or lunch?','أيّ وجبة ذُكرت، الفطور أم الغداء؟'],
 ['water','coffee','Was it coffee or water?','هل ذُكرت القهوة أم الماء؟'],
 ['english','french','Which language came up, English or French?','أيّ لغة ذُكرت، الإنجليزية أم الفرنسية؟'],
 ['ticket','passport','Was it a passport or a ticket?','هل ذُكر جواز سفر أم تذكرة؟'],
 ['night','day','Did the speaker say night or day?','هل قال المتحدث ليلًا أم نهارًا؟'],
 ['meeting','party','Was it a party or a meeting?','هل كان الحديث عن حفلة أم اجتماع؟'],
 ['team','family','Did you hear about a team or a family?','هل سمعت عن فريق أم عائلة؟'],
 ['lesson','exam','Did the speaker mention an exam or a lesson?','هل ذكر المتحدث اختبارًا أم درسًا؟'],
 ['before','after','Which word tells you the order, before or after?','ما الكلمة التي توضّح الترتيب، قبل أم بعد؟'],
 ['window','door','Was it the door or the window?','هل ذُكر الباب أم النافذة؟'],
 ['brother','sister','Was it a brother or a sister?','هل ذُكر أخ أم أخت؟'],
 ['car','bus','Did you hear about a bus or a car?','هل سمعت عن حافلة أم سيارة؟'],
 ['train','bus','Which word did you hear, train or bus?','أيّ كلمة سمعت، قطار أم حافلة؟'],
 ['always','never','Did you hear never or always?','هل سمعت ما يعني أبدًا أم دائمًا؟'],
 ['first','last','Did the speaker say first or last?','هل قال المتحدث الأول أم الأخير؟'],
 ['open','close','Which word came up, close or open?','أيّ كلمة وردت، إغلاق أم فتح؟'],
 ['name','address','Was it a name or an address?','هل ذُكر اسم أم عنوان؟'],
 ['tea','coffee','Was it tea or coffee?','هل ذُكر الشاي أم القهوة؟'],
 ['room','kitchen','Did you hear kitchen or room?','هل سمعت مطبخًا أم غرفة؟'],
 ['book','story','Which word did you hear, book or story?','أيّ كلمة سمعت، كتاب أم قصة؟'],
 ['home','office','Did you hear office or home?','هل سمعت مكتبًا أم منزلًا؟'],
 ['quiet','noisy','Was it quiet or noisy?','هل كان الجو هادئًا أم صاخبًا؟'],
 ['week','month','Did you hear month or week?','هل سمعت شهرًا أم أسبوعًا؟'],
 ['question','answer','Did you hear the word question or answer?','هل سمعت كلمة سؤال أم إجابة؟']
];
function chooseDetail(row,usage){
 const words=new Set(row.en.toLowerCase().match(/[a-z]+/g));
 const candidates=contrasts.filter(([a,b])=>words.has(a)!==words.has(b)).map(([a,b,en,ar])=>({en,ar}));
 const detail=detailQuestion(row);
 if(detail)candidates.push(detail);
 const count=q=>usage.get(q.en)||0;
 const q=candidates.sort((a,b)=>count(a)-count(b)).find(q=>count(q)<10&&!usage.has(row.pattern_id+'|'+q.en));
 if(q){
  usage.set(q.en,count(q)+1);
  usage.set(row.pattern_id+'|'+q.en,true);
 }
 return q;
}
module.exports={chooseDetail};

