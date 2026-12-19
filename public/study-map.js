/* Shared by the API and the browser's offline export. Input is data, never HTML. */
(function(scope){
 const origin='https://learn-english.yem1.com/';
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function asset(path,audio){
  if(typeof path!=='string'||path.length>400||!/^assets\/(?:[a-z\d_-]+\/)*[a-z\d_.-]+\.(?:webp|png|jpe?g|mp3|m4a|ogg|wav)$/i.test(path)||
   audio!==/\.(mp3|m4a|ogg|wav)$/i.test(path))return '';
  return origin+path;
 }
 const goals={
  creative:['تطوير الفكرة','اسألني عن موقف عملي ثم حوّل فكرتي إلى ثلاث جمل متدرجة من أمثلة الخريطة.'],
  questions:['متابعة الجواب','اقترح سؤالًا مفتوحًا ثم تابع الإجابة بسؤال عن الدليل وآخر عن التطبيق.'],
  pattern:['بدائل النمط','حدّد الجزء الثابت وأعط خمسة بدائل للجزء المتغير في جدول مع الترجمة. حافظ على الزمن وحروف الجر.'],
  sentence:['تفكيك الجملة','قسّم الجملة إلى وحدات معنى. غيّر وحدة واحدة في كل مرة وفسّر أثر التغيير.'],
  dialogue:['تبادل الأدوار','مثّل الطرف الآخر في هذا الحوار. انتظر ردي بعد كل سؤال ثم صحح عبارتي واقترح ردًا طبيعيًا.'],
  song:['التدرب على الإيقاع','حدّد النبر ومجموعات التنفس في السطر المحدد ثم درّبني على قول جملة يومية بالإيقاع نفسه.'],
  vocabulary:['تثبيت المفردات','اقترح لكل كلمة متلازمتين شائعتين وسؤال استرجاع مع الحل في النهاية.'],
  coach:['الإملاء السمعي','أنشئ تمرين إملاء متدرجًا من جمل المسار واحذف كلمة محورية من كل جملة ثم ضع مفتاح الحل.'],
  purposes:['تغيير الموقف','استخرج غرض الكلام ثم حققه بصياغة رسمية وأخرى ودية. اشرح الفرق بالعربية.'],
  route:['خطة تطبيق','رتب أنماط المسار من الأسهل إلى الأصعب واربط كل نمط بمهمة محادثة واختبار قصير.'],
  review:['اختبار استرجاع','اعرض تلميحًا عربيًا واحدًا وانتظر الجملة الإنجليزية قبل كشف الحل. أعد اختبار أخطائي.'],
  comparisons:['تمييز التراكيب','قارن التركيبين في السياق نفسه ثم اختبرني باختيار التركيب الأنسب مع التعليل.'],
  catalog:['وصف المشهد','اسألني عن تفاصيل المشهد المتاحة. ميّز ما يمكن ملاحظته عما أستنتجه ولا تفترض تفاصيل لا تراها.'],
  advanced:['دقة التعبير','قارن بدائل التعبير من حيث الدلالة والسجل اللغوي والقيود النحوية.'],
  study:['من السؤال إلى المعرفة','ابدأ بما يمكن ملاحظته، ثم اسأل كيف ولماذا وما الدليل وما القرار الممكن. اختم ببطاقة استرجاع.']
 };
 const types={questionsWorkshop:'questions',search:'study',comparisons:'comparisons',patterns:'pattern',library:'pattern',curriculum:'pattern',path:'pattern',references:'sentence',dialogues:'dialogue',songs:'song',routes:'route',goals:'purposes','lesson-goals':'purposes',purpose:'purposes','scene-studio':'catalog'};
 function purposes(kind){
  const goal=goals[Object.hasOwn(types,kind)?types[kind]:kind];
  return [Array.isArray(goal)?goal:goals.study,
   ['تخصّصي وهدفي','اسألني أولًا عن مجالي ومستواي وهدف المحادثة وانتظر جوابي. طبّق محتوى الفرع على خمس جمل طبيعية في مجالي وترجمها ثم ابدأ حوارًا معي.'],
   ['الأخطاء الشائعة','بيّن خطأين محتملين في هذا التركيب، وصحح كل خطأ مع السبب بالعربية. ميّز الخطأ من اختلاف الأسلوب.'],
   ['محادثة لتعلّم اللغة','اختر جملة من الحوار. درّبني على رد قصير، ثم غيّر الفعل أو الصفة، وترجم الجمل كاملة. اسألني سؤالًا واحدًا في كل مرة وانتظر الرد.'],
   ['حوار مع المساعد','حوّل محتوى الفرع إلى طلب إنجليزي يحدد الهدف والسياق والقيود. أضف سؤال متابعة للتحقق من الدليل ثم اطلب مني تحسين الطلب.']
  ].map(([label,prompt])=>({label,prompt}));
 }
 function nodePurposes(data){
  const list=purposes(data.kind);
  if(data.kind==='pattern'&&/^(?:\d+(?::[a-z0-9-]+)?|ref-\d+)$/.test(data.lesson)){
   list.unshift({label:'توليد عبارات حسب اهتمامي واستيرادها',prompt:'اسألني عن مجال اهتمامي وانتظر إجابتي. أنشئ ست عبارات متنوعة تناسب النمط والجدول وتدرّب معي على تغيير الفعل أو الاسم. اعرض ترجمة كل عبارة ثم كتلة JSON مستقلة بهذه البنية مع استبدال الصف التوضيحي بالصفوف الستة. كل مقطع إنجليزي غير فارغ، وكل خلية بحد أقصى 200 حرف. '+JSON.stringify({lesson:String(data.lesson),rows:[['المجال','English opening','middle','ending.','المعنى']]})});
  }
  return list;
 }
 function grid(data){
  if(!Array.isArray(data.table)||data.table.length>100)throw Error('Invalid table');
  const headings=(typeof module==='object'&&module.exports?require('./pattern-lab.js'):EPLab).headings;
  const rows=data.table.map(row=>{
   if(!Array.isArray(row)||row.length!==headings.length)throw Error('Invalid row');
   return '<tr>'+row.map(value=>{
    if(typeof value!=='string'||value.length>1000)throw Error('Invalid cell');
    return '<td dir="auto">'+escape(value)+'</td>';
   }).join('')+'</tr>';
  });
  return '<h3 dir="auto">توسيع الجملة · '+escape(data.text)+'</h3><table border="1"><thead><tr>'+headings.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
 }

 function note(data){
  const details=data.details||[];
  if(!Array.isArray(details)||details.length>100)throw Error('Invalid details');
  const lines=details.map(line=>{
   if(typeof line!=='string'||line.length>5000)throw Error('Invalid note');
   return '<p dir="auto">'+escape(line)+'</p>';
  });
  const image=typeof data.scene==='string'&&/^[a-z\d_-]{1,100}$/i.test(data.scene)?
   origin+'api/map-scene/'+data.scene+'.webp':asset(data.image,false);
  // Adapters put the translation first. Keep captions and other details below the picture.
  if(image)lines.splice(data.translation===false?0:1,0,'<p><a href="'+image+'"><img width="360" src="'+image+'" alt="'+escape(data.text)+'"></a></p>');
  if(data.audio){
   if(!Array.isArray(data.audio)||data.audio.length>6)throw Error('Invalid audio');
   for(const clip of data.audio){
    const url=asset(clip.path,true);
    if(!url)continue;
    const span=Number.isFinite(clip.start_ms)&&clip.start_ms>=0&&Number.isFinite(clip.end_ms)&&clip.end_ms>clip.start_ms?
     '#t='+clip.start_ms/1000+','+clip.end_ms/1000:'';
    const label=escape(String(clip.label||'Listen').slice(0,90));
    lines.push('<p dir="ltr"><a href="'+url+span+'">'+label+'</a></p>',
     '<audio controls preload="none" src="'+url+span+'"></audio>');
   }
  }
  if(data.table)lines.push(grid(data));
  if(data.correction?.length){
   if(!Array.isArray(data.correction)||data.correction.length!==5||!data.correction.every(v=>typeof v==='string'&&v.length<2000))throw Error('Invalid correction');
   const [label,wrong,target,right,why]=data.correction.map(escape);
   lines.push('<h3>'+label+'</h3><p dir="ltr"><del>'+wrong+'</del></p><p>'+target+'</p><p dir="ltr"><strong>'+right+'</strong></p><p dir="auto">'+why+'</p>');
  }
  return lines.join('');
 }
 function build(root){
  let count=0;
  function convert(data,depth,index){
   if(!data||depth>6||++count>1000||typeof data.text!=='string'||!data.text.trim()||data.text.length>2500)throw Error('Invalid study node');
   const node={id:'ep'+count,text:escape(data.text)};
   const html=note(data);
   if(html){node.notes={html};node.noteEditors=['html']}
   if(!depth||(data.kind&&data.kind!==root.kind&&data.kind!=='sentence')){
    node.notes=node.notes||{};
    node.notes.aiPurposes=nodePurposes(data);
   }
   if(!depth)node.layout='map';
   if(depth===1){node.side=index%2?'left':'right';node.color=['#13685e','#365a97','#87477d','#99552c'][index%4]}
   if(data.children?.length){
    if(!Array.isArray(data.children))throw Error('Invalid children');
    let list=data.children;
    if(list.length>24&&list.every(child=>!child.children?.length)){
     list=Array.from({length:Math.ceil(list.length/12)},(_,i)=>({
      text:(12*i+1)+' – '+Math.min(list.length,12*(i+1)),children:list.slice(12*i,12*i+12)
     }));
    }
    node.children=list.map((child,i)=>convert(child,depth+1,i));
    if(depth===1&&root.children.length>5)node.collapsed=true;
   }
   return node;
  }
  return {schemaVersion:1,theme:'circuit',purpose:'study',noteProfile:{mode:'study',primary:'html',editors:['html'],preview:['html']},root:convert(root,0,0),relations:[]};
 }
 // Keep each lesson or conversation together unless it alone exceeds the budget.
 function parts(root,budget=180){
  const size=node=>1+(node.children||[]).reduce((n,child)=>n+size(child),0);
  if(size(root)<=budget)return [root];
  const groups=[];
  let used=1;
  for(const node of root.children){
   for(const piece of parts(node,budget-1)){
    const weight=size(piece);
    if(!groups.length||used+weight>budget){groups.push([]);used=1}
    groups.at(-1).push(piece);used+=weight;
   }
  }
  return groups.map((children,i)=>({...root,text:root.text+' · '+(i+1)+' / '+groups.length,children}));
 }
 const api={build,parts,purposes,nodePurposes};
 if(typeof module==='object'&&module.exports)module.exports=api;else scope.EPStudyMap=api;
})(globalThis);
