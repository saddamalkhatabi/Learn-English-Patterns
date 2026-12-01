(function(root){
const nounRows=[
 ['coat','معطف','coats|overcoat','معطف|معاطف|كوت'],['jacket','سترة','jackets|blazer|windbreaker','ستره|جاكيت|سترات'],
 ['trousers','بنطال','pants','بنطال|بنطلون|سروال'],['jeans','بنطال جينز','denim jeans','جينز'],
 ['belt','حزام','belts','حزام|احزمه'],
 ['shirt','قميص','shirts|t-shirt','قميص|قمصان'],['blouse','بلوزة','blouses','بلوزه|بلوزات'],['sleeve','كُمّ','sleeves','اكمام|كمين'],
 ['collar','ياقة','collars|neckline','ياقه|ياقات'],['scarf','وشاح','scarves','وشاح|اوشحه'],
 ['sneakers','حذاء رياضي','trainers|running shoes','حذاء رياضي|احذيه رياضيه'],
 ['boots','حذاء طويل','boot|ankle boots','جزمه|حذاء طويل'],['glasses','نظّارة','eyeglasses|spectacles','نظاره|نظارات'],
 ['backpack','حقيبة ظهر','rucksack|backpacks','حقيبه ظهر|حقائب ظهر'],
 ['umbrella','مظلّة','umbrellas|parasol','مظله|مظلات'],['necktie','ربطة عنق','neckties|bow tie','ربطه عنق'],
 ['park bench','مقعد حديقة','garden bench|park benches','مقعد حديقه|مقعد الحديقه|مقاعد الحديقه'],
 ['bench','مقعد طويل','benches','مقعد طويل|مقاعد طويله'],['garden','حديقة','gardens','حديقه|حدائق'],
 ['flower bed','حوض أزهار','flowerbed|flower beds','حوض ازهار|حوض زهور'],['path','ممرّ','paths|pathway|footpath','ممر|ممرات|مسار'],
 ['lawn','مسطّح عشبي','lawns|grassy lawn','مسطح عشبي|عشب|نجيل'],
 ['fountain','نافورة','fountains','نافوره|نوافير'],['tree','شجرة','trees','شجره|اشجار'],
 ['branch','غصن','branches','غصن|اغصان'],['shade','ظلّ','shadow|shadows','ظل|ظلال'],
 ['railing','درابزين','railings|handrail','درابزين|سياج'],['crosswalk','ممرّ مشاة','pedestrian crossing|zebra crossing','ممر مشاه|معبر مشاه'],
 ['pavement','رصيف مشاة','sidewalk|footway','رصيف مشاه|رصيف شارع'],['streetlight','عمود إنارة','street lamp|street lamp post','عمود اناره|اعمده اناره'],
 ['canopy','مظلّة ثابتة','awning|awnings','سقيفه|مظله ثابته'],['curtain','ستارة','curtains|drapes','ستاره|ستائر'],
 ['stool','مقعد بلا مسند','stools|bar stool','كرسي بلا مسند|مقعد بلا مسند'],
 ['armchair','كرسي بذراعين','armchairs','كرسي بذراعين|كرسي بمساند'],
 ['cushion','وسادة جلوس','cushions|throw pillow','وساده جلوس|وساده زينه'],
 ['rug','بساط','rugs|mat','بساط|سجاده'],['shelf','رفّ','shelves|bookshelf','رف|رفوف'],
 ['drawer','درج','drawers','درج|ادراج'],['cabinet','خزانة','cabinets|cupboard','خزانه|خزائن'],
 ['picture frame','إطار صورة','framed picture|picture frames','اطار صوره|صوره مؤطره'],
 ['lamp','مصباح','lamps|lampshade','مصباح|مصابيح'],['window','نافذة','windows','نافذه|نوافذ'],
 ['counter','منضدة خدمة','checkout counter|service counter','منضده|طابله البيع'],
 ['tray','صينية','trays','صينيه|صوان'],['kettle','غلّاية','kettles','غلايه|غلايات'],
 ['jug','إبريق','jugs|pitcher','ابريق|اباريق'],['mug','كوب بمقبض','mugs','كوب بمقبض'],
 ['notebook','دفتر ملاحظات','notebooks','دفتر|دفاتر'],['clipboard','لوح تثبيت الأوراق','clipboards','لوح تثبيت الاوراق'],
 ['laptop','حاسوب محمول','laptops','حاسوب|حاسب محمول|لابتوب'],
 ['headphones','سمّاعات رأس','headset|earphones','سماعات راس|سماعات اذن'],
 ['whiteboard','سبّورة بيضاء','whiteboards','سبوره بيضاء|لوح ابيض'],
 ['noticeboard','لوحة إعلانات','bulletin board|notice board','لوحه اعلانات'],
 ['suitcase','حقيبة سفر','luggage|suitcases','حقيبه سفر|حقائب سفر'],
 ['platform','رصيف محطة','train platform|railway platform','رصيف محطه|رصيف القطار'],
 ['timetable','جدول مواعيد','schedule board|departure board','جدول مواعيد|لوحه المغادره'],
 ['ticket machine','آلة تذاكر','ticket kiosk|ticket machines','اله تذاكر|ماكينه تذاكر'],
 ['trolley','عربة دفع','shopping cart|shopping trolley|luggage cart','عربه تسوق|عربه دفع'],
 ['helmet','خوذة','helmets|hard hat','خوذه|خوذات'],['tools','أدوات','toolbox|tools','ادوات|صندوق الادوات'],
 ['paintbrush','فرشاة رسم','paint brush|paintbrushes','فرشاه رسم|فرشاه طلاء'],
 ['envelope','ظرف رسالة','envelopes','ظرف رساله|مغلف'],['receipt','إيصال','receipts','ايصال|ايصالات'],
 ['bookshelf','رفّ كتب','bookcase|bookcases','رف كتب|رفوف كتب|خزانه كتب'],
 ['shopping basket','سلّة تسوّق','shopping baskets','سله تسوق|سلال تسوق']
];
const adjectiveRows=[
 ['striped','مخطّط','stripes|pinstriped','مخطط|مخططه|خطوط'],['checked','مربّعات','checkered|plaid','كاروه|مربعات'],
 ['wooden','خشبيّ','made of wood','خشبي|خشبيه|من الخشب'],['metal','معدنيّ','metallic','معدني|معدنيه'],
 ['folded','مطويّ','folded up','مطوي|مطويه'],['crowded','مزدحم','crowded with|packed with','مزدحم|مزدحمه|ازدحام'],
 ['empty','فارغ','unoccupied','فارغ|فارغه|خالي|خاليه'],['shady','ظليل','shaded|in the shade','مظلل|مظلله|في الظل'],
 ['sunny','مشمس','sunshine|bright sun','مشمس|مشمسه|سطوع الشمس'],['rainy','ممطر','raining|rain','ممطر|ممطره|مطر|تهطل'],
 ['wet','مبتلّ','soaked|damp','مبتل|مبتله|مبلل|مبلله'],['quiet','هادئ','peaceful','هادئ|هادئه|هادء|هادءه'],
 ['bright','مضيء','brightly lit|well lit','مضيء|مضيئه|مضاء|مضاءه'],
 ['seated','جالس','sitting|sits|sitting down','جالس|جالسه|يجلس|تجلس'],
 ['open','مفتوح','wide open','مفتوح|مفتوحه'],['closed','مغلق','shut','مغلق|مغلقه'],
 ['neat','مرتّب','neatly arranged|tidy','مرتب|مرتبه|منظم|منظمه'],
 ['leafy','كثير الأوراق','lush|leafy trees','كثيف الاوراق|وارف|وارفه'],
 ['sleeveless','بلا أكمام','without sleeves','بلا اكمام|بدون اكمام'],
 ['buttoned','مزرّر','buttoned up','مزرر|مزرره'],['zipped','مغلق بسحّاب','zipped up','مغلق بسحاب|مغلقه بسحاب'],
 ['worn','مهترئ','worn-out|scuffed','مهترئ|مهترئه|بالي|باليه']
];
const plain=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ٰٟـ]/g,'');
const expression=(words,arabic=false)=>new RegExp('(?:^|[^\\p{L}])'+(arabic?'[وبفل]{0,2}(?:ال)?':'')+'(?:'+
 words.split('|').filter(Boolean).map(word=>plain(word).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')'+(arabic?'ا?':'')+'(?=$|[^\\p{L}])','u');
const lexicon=[...nounRows.map(row=>[row,'NOUN']),...adjectiveRows.map(row=>[row,'ADJ'])].map(([[en,ar,aliases,arabic],pos])=>({
 word:{en,ar,pos,visualKind:'detail'},english:expression(en+(aliases?'|'+aliases:'')),arabic:expression(arabic,true)
}));
const inferred=[
 ['outdoor','في الهواء الطلق','park bench|garden|lawn|fountain|crosswalk|footpath'],
 ['portable','قابل للحمل','backpack|suitcase|laptop|earphones'],
 ['formal','رسميّ','necktie|tie|blazer'],
 ['sheltered','محميّ من الطقس','canopy|awning'],
 ['reflective','عاكس للضوء','wet pavement|wet ground|puddle'],
 ['layered','مكوّن من طبقات','coat|jacket|scarf']
].map(([en,ar,clues])=>({word:{en,ar,pos:'ADJ',visualKind:'possible'},pattern:expression(clues)}));
// Points are percentages within the displayed photo or atlas crop.
const reviewed={
 'that-01':[['tiled roof','سقف من القرميد',72,21],['brick wall','جدار من الطوب',80,52]],
 'that-06':[['landscape painting','لوحة منظر طبيعي',59,31],['wooden bench','مقعد خشبي',54,67]],
 'am-07':[['headwrap','غطاء رأس ملفوف',56,21],['world map','خريطة العالم',76,16],['patterned','مزخرف']],
 'possess-08':[['floral dress','فستان مزهر',63,68],['button-down shirt','قميص بأزرار',42,50],['floral','مزيّن بالأزهار']],
 'pattern-9037-07':[['life ring','طوق نجاة',34,60],['pool tiles','بلاط المسبح',66,54]],
 'pattern-9055-06':[['headscarf','غطاء رأس',23,21],['notepad','مفكّرة',67,86]],
 'ref-0006':[['denim shirt','قميص من قماش الجينز',75,48],['smiling','مبتسم']],
 'ref-0187':[['handshake','مصافحة',51,68],['blazer','سترة رسمية',84,54]],
 'ref-0215':[['ice-cream cone','قمع مثلجات',48,48],['striped','مخطّط']],
 'ref-0241':[['screwdriver','مفكّ براغي',36,43],['wooden shelf','رف خشبي',24,70]],
 'ref-0253':[['knitted sweater','كنزة محبوكة',29,78],['thoughtful','متأمل']],
 'ref-0433':[['hillside','سفح تلّ',43,47],['kneeling','جاثٍ على ركبته']],
 'ref-0450':[['tissue','منديل ورقي',48,60],['table lamp','مصباح طاولة',16,30]],
 'ref-0475':[['hoodie','كنزة بقبّعة',69,62],['clasped hands','يدان متشابكتان',69,84]],
 'ref-0532':[['pink sweater','كنزة وردية',40,74],['clasped','متشابك']],
 'ref-0555':[['overshirt','قميص خارجي',29,67],['pointing','مشير بإصبعه']],
 'ref-0568':[['crew-neck sweater','كنزة بياقة دائرية',42,60],['curly','مجعّد']],
 'ref-0621':[['rust-colored sweater','كنزة بلون الصدأ',50,61],['raised palms','راحتا يدين مرفوعتان',41,74]],
 'ref-0641':[['backpack strap','حمّالة حقيبة ظهر',35,40],['jeans','بنطال جينز',55,83]],
 'ref-0659':[['serving bowl','وعاء تقديم',78,65],['outstretched','ممدود']],
 'ref-0684':[['lace dress','فستان من الدانتيل',44,71],['hair ornament','زينة للشعر',30,29]],
 'ref-0712':[['trench coat','معطف مطري طويل',20,64],['splash','تناثر سائل',49,41],['spilled','مسكوب']],
 'ref-0749':[['popcorn','فشار',54,78],['blanket','بطّانية',38,89]],
 'ref-0776':[['boulder','صخرة كبيرة',75,42],['moss','طحلب',64,91],['rocky','صخري']],
 'ref-0849':[['canyon','وادٍ عميق',82,66],['astonished','مندهش']],
 'ref-0861':[['sofa cushion','وسادة أريكة',75,68],['relaxed','مسترخٍ']],
 'ref-0890':[['denim jacket','سترة جينز',19,58],['interlaced fingers','أصابع متشابكة',46,65]],
 'ref-0921':[['crossed arms','ذراعان متقاطعتان',75,74],['buttoned','مزرّر']],
 'ref-0939':[['folded arms','ذراعان مطويتان أمام الصدر',25,61],['skeptical','متشكّك']],
 'ref-0962':[['ring box','علبة خاتم',52,64],['surprised','متفاجئ']],
 'ref-0969':[['price tag','بطاقة سعر',66,57],['clothes rack','حامل ملابس',84,25]],
 'ref-0977':[['coffee table','طاولة قهوة',51,89],['finger','إصبع',31,40]],
 'ref-0989':[['snack bowl','وعاء وجبات خفيفة',25,73],['slouched','منحنٍ في جلسته']],
 'want-01':[['pen','قلم حبر',42,58],['mug','كوب بمقبض',10,63]],
 'want-02':[['doorway','مدخل الباب',25,42],['backpack','حقيبة ظهر',14,72]],
 'want-03':[['display stand','حامل عرض',16,81],['handset','هاتف محمول',45,53]],
 'want-04':[['shirt collar','ياقة قميص',69,36],['handshake','مصافحة',57,70],['doorframe','إطار الباب',36,19]],
 'want-05':[['raised hand','يد مرفوعة',37,25],['classroom desk','طاولة صفّ',47,82]],
 'want-06':[['headphones','سمّاعات رأس',47,25],['headband','طوق السمّاعات',45,12]],
 'want-07':[['pencil','قلم رصاص',50,76],['glasses','نظّارة',64,40]],
 'want-08':[['brimmed hat','قبّعة بحافّة',77,67],['folded map','خريطة مطويّة',68,83]],
 'want-09':[['cardboard box','صندوق من الورق المقوّى',50,72],['water bottle','زجاجة ماء',22,87]],
 'want-10':[['full-length mirror','مرآة بطول الجسم',72,49],['trousers','بنطال',71,83]],
 'want-11':[['bicycle wheel','عجلة درّاجة',20,76],['paved path','ممرّ مرصوف',51,48]],
 'want-12':[['building blocks','مكعّبات تركيب',55,81],['woven rug','بساط منسوج',22,88]],
 'conv-life-new-neighbor-1':[['pavement','رصيف مشاة',60,86],['handshake','مصافحة',52,68]],
 'conv-life-new-neighbor-2':[['hanging flowers','أزهار معلّقة',70,18],['doorstep','عتبة الباب',84,75]],
 'conv-life-new-neighbor-3':[['shop window','واجهة متجر زجاجية',68,34],['potted shrub','شجيرة في أصيص',63,63]],
 'conv-life-new-neighbor-4':[['striped awning','مظلّة ثابتة مخطّطة',77,14],['bakery window','واجهة مخبز',68,34]],
 'conv-life-hotel-checkin-1':[['reception desk','مكتب استقبال',68,73],['vase','مزهرية',51,53]],
 'conv-life-hotel-checkin-2':[['passport','جواز سفر',44,52],['registration form','استمارة تسجيل',62,54]],
 'idea-home-01':[['flatbread','خبز مسطّح',54,73],['tablecloth','مفرش الطاولة',62,94]]
};
const interpretive=new Set(['thoughtful','astonished','relaxed','skeptical','surprised']);

function enrich(words,{id,en='',ar=''}={}){
 const result=words.slice();
 const indices=new Map(words.map((word,index)=>[plain(word.en),index]));
 const english=plain(en),arabic=plain(ar);
 const reserve=(word,replace=false)=>{
  const key=plain(word.en);
  if(!indices.has(key)){indices.set(key,result.length);result.push(word)}
  else if(replace){
   const index=indices.get(key);
   result[index]={...result[index],...word};
  }
 };
 for(const [en,ar,x,y] of reviewed[id]||[]){
  const word={en,ar,pos:x===undefined?'ADJ':'NOUN',visualKind:interpretive.has(en)?'possible':'reviewed'};
  reserve(x===undefined?word:{...word,x,y},true);
 }
 for(const item of lexicon)if(item.english.test(english)||item.arabic.test(arabic))reserve(item.word);
 const evidence=[english,...result.filter(word=>word.visualKind==='detail'||Number.isFinite(word.x)&&Number.isFinite(word.y)).map(word=>plain(word.en))].join(' · ');
 for(const item of inferred)if(item.pattern.test(evidence))reserve(item.word);
 return result;
}
const api={enrich};
if(typeof module==='object')module.exports=api;else root.EPSceneVisualTerms=api;
})(globalThis);
