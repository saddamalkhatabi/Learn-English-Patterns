const fs=require('node:fs');
const path=require('node:path');
const goals=require('../public/goal-library.js');
const sets=['pilot','expansion-media'].map(k=>require('../public/'+k+'.json'));
const patterns=sets.flatMap(d=>d.patterns),course=sets.flatMap(d=>d.sentences);
const refs=require('../public/source-corpus.json').sentences;
const rows=goals.collect(course,refs);
const out=path.resolve(__dirname,'../docs/sentence-goals');
fs.mkdirSync(out,{recursive:true});
const write=(file,text)=>fs.writeFileSync(path.join(out,file),text+'\n');
write('English-Patterns.mind-api30',JSON.stringify(goals.mindMap(rows,patterns),null,2));
const personal=Object.keys(goals.steps).flatMap(task=>rows.filter(r=>r.task===task));
write('My-AI-English-100.mind-api30',JSON.stringify(goals.mindMap(personal,patterns,'a'),null,2));
const learn=rows.filter(r=>r.goals==='l');
write('Learn-Anything-Through-AI.mind-api30',JSON.stringify(goals.mindMap(learn,patterns,'l'),null,2));
write('Learn-Anything-Through-AI.md',['# '+goals.topics.l,'',...learn.flatMap((r,i)=>[
 '## '+(i+1)+'. '+r.en,'',r.ar,'','**هدف التدريب** · '+r.practicePurpose.ar,'',
 '**صيغة السؤال** · '+r.structure+(r.pid?'':' (ضمن القواعد، خارج فهرس 180)'),'',
 '**جرّب في موقف جديد**','',r.goalRecall.en,'',r.goalRecall.ar,''
])].join('\n'));
const audio=require('../public/goal-audio.json');
const fresh=rows.filter(r=>r.fresh);
const unique=field=>new Set(fresh.map(field)).size;
const format=r=>patterns.find(p=>p.id===r.pid)?.form||'خارج الأنماط';
const counts=list=>[list.filter(r=>!r.fresh).length,list.filter(r=>r.fresh).length,list.length].join(' | ');
const table=['| الغرض | سابق | جديد | المجموع | أنماط مختلفة | خارج الأنماط |','|---|---:|---:|---:|---:|---:|'];
function coverage(list){
 return counts(list)+' | '+new Set(list.filter(r=>r.pid).map(r=>r.pid)).size+' | '+list.filter(r=>!r.pid).length;
}
for(const [topic,label] of Object.entries(goals.topics))table.push('| '+label.replaceAll('|','·')+' | '+coverage(rows.filter(r=>goals.matches(r,{topic})))+' |');
table.push('| الإجمالي الفريد | '+coverage(rows)+' |');
const both=rows.filter(r=>r.ref&&r.pid).length;
const info=[
 '# جمل حسب الغرض','',
 'افتح «الاستماع والتدريب» ثم «جمل حسب الغرض». اختر موقفًا ونوعًا ومصدرًا، ثم جرّب خمس جمل عشوائية أو تدرّب على كل النتائج. للاسترجاع دون مساعدة اختر إخفاء النص كله في التدريب. اختر «تنزيل خريطة النتائج» لنقل اختيارك إلى خريطة دراسية محلية.','',
 ...table,'',
 'تتكرر '+rows.filter(r=>r.goals.length>1).length+' جملة بين الأغراض. كل سطر في الإجمالي له معرّف واحد. تجمع الخريطة النتائج حسب الغرض ثم النوع، وتكرر العقدة في الفروع الملائمة مع حفظ معرّف الجملة في الملاحظات.','',
 'يغطي الاختيار '+new Set(rows.filter(r=>r.pid).map(r=>r.pid)).size+' نمطًا. في فهرس المصدر 27 نمطًا منشورًا و153 نمط توسعة. يصف الارتباط هنا تركيب الجملة ولا يغيّر حالة الدرس. من بين النتائج '+rows.filter(r=>r.ref).length+' جملة في مكتبة الألف، منها '+both+' مرتبطة بنمط. توجد '+rows.filter(r=>!r.pid&&!r.ref).length+' عبارات خارج الاثنين. يقوم الربط على النص الأصلي قبل عرض البدائل الإقليمية.','',
 '## أمثلة للتدريب','',
 '- الصور — تحقّق من وصول الصورة، ثم اطلب وصفًا بسيطًا ودليلًا. إن تعذرت الرؤية، صف المشهد بنفسك. بعد ذلك بدّل دور المتحدث وجرّب مشهدًا مختلفًا.',
 '- العمل — اختر «طلب» ثم تدرّب على مراجعة مسودة، أو «رد أو تصحيح» لتوضيح أسباب تأخّر الموافقة.',
 '- التقنية — اطلب المصدر الأصلي، ثم اسأل عن اختبار النموذج على بيانات جديدة. جرّب شرح الخطوات لزميل.',
 '- المعلّم — اطلب تصحيح أهم خطأ فقط. كرر السؤال في درس آخر دون عرض النموذج.','',
 '## التسجيلات','',
 'تتضمن الجمل السابقة في النص الأصلي مسارات للجملة والتثبيت بصوتين ومسارًا للغرض. يفحص الاختبار وجود الملفات والتوقيتات المتاحة. هذا فحص برمجي ولا يثبت جودة النطق. تعرض الواجهة المتاح عند تغيير الصياغة الإقليمية. يمكن للتدريب استخدام صوت الجهاز مع تنبيه.','',
 'سُجّلت '+fresh.length+' جملة و'+unique(r=>r.practicePurpose.en)+' محفّزًا و'+unique(r=>r.goalRecall.en)+' سؤال تثبيت بصوتَي آدم وبيلا باستخدام Kokoro محليًا. استُخرج توقيت الكلمات من الصوت لمحاذاة التظليل مع النطق. يبدأ الاستكمال من أول الجملة المحفوظة لكل اختيار.','',
 '## تغطية الأنماط','',
 'مرتّبة حسب عدد الجمل المختارة. الصفر يعني أن النمط غير مستخدم في هذه المجموعة. المستوى تقديري للنمط، ولا يقيّم الجملة منفردة.','',
 '| النمط | المستوى | سابق | جديد | المجموع |','|---|---|---:|---:|---:|'
];
for(const {p,list} of patterns.map(p=>({p,list:rows.filter(r=>r.pid===p.id)})).sort((a,b)=>b.list.length-a.list.length)){
 info.push('| '+p.form.replaceAll('|',' / ')+' | '+(p.level||course.find(r=>r.pattern_id===p.id)?.difficulty?.cefr||'—')+' | '+counts(list)+' |');
}
info.push('| خارج الأنماط | — | '+counts(rows.filter(r=>!r.pid))+' |');
write('README.md',info.join('\n'));
write('recording-queue.json',JSON.stringify(fresh.filter(r=>['sentence','purpose','recall'].some(role=>['male','female'].some(v=>!audio[r.id]?.[role]?.[v]?.path))).map(r=>r.id)));
const guide=['# '+goals.topics.a,'','استمع إلى الغرض، ثم قل الجملة قبل كشفها. بعد سماع النموذج أجب عن سؤال التثبيت في موقف جديد. في الملف الصوتي تتناوب الجمل بين آدم وبيلا مع فاصل للترديد.',''];
let i=0;
for(const [task,title] of Object.entries(goals.steps)){
 guide.push('## '+title,'');
 for(const r of personal.filter(x=>x.task===task)){
  guide.push('**'+(++i)+'. '+r.en+'**','',r.ar+'  ','النمط · '+format(r),'');
  if(r.practicePurpose)guide.push('الموقف · '+r.practicePurpose.ar,'','جرّب الآن · '+r.goalRecall.en+'  ',r.goalRecall.ar,'');
 }
}
write('My-AI-English-100.md',guide.join('\n'));
if(process.argv.includes('--mp3')){
 const {execFileSync}=require('node:child_process');
 function compile(filename,parts){
  const args=parts.flatMap(([track])=>{
   if(!track?.path||track.start_ms)throw Error('Full sentence recording required');
   return ['-i',path.resolve(__dirname,'../public',track.path)];
  });
  const filters=parts.map(([,gap],i)=>'['+i+':a]aresample=24000,aformat=channel_layouts=mono,apad=pad_dur='+gap+'[a'+i+']').join(';')+';'+parts.map((_,i)=>'[a'+i+']').join('')+'concat=n='+parts.length+':v=0:a=1[out]';
  execFileSync('ffmpeg',['-y','-v','error',...args,'-filter_complex',filters,'-map','[out]','-c:a','libmp3lame','-b:a','64k',path.join(out,filename)]);
 }
 compile('Learn-Anything-Through-AI.mp3',learn.flatMap((r,i)=>{
  const clip=audio[r.id],voice=i%2?'female':'male',other=i%2?'male':'female';
  return [[clip.purpose[other],4],[clip.sentence[voice],1],[clip.recall[other],5]];
 }));
 compile('My-AI-English-100.mp3',personal.map((r,i)=>[(audio[r.id]?.sentence||r.recordings)[i%2?'female':'male'],2]));
 compile('Screen-Practice-11.mp3',personal.filter(r=>r.task==='screen').flatMap(r=>{
  const clip=audio[r.id];
  return [[clip.purpose.female,5],[clip.sentence.male,1],[clip.recall.female,6]];
 }));
}
