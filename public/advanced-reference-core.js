(function(root){
'use strict';

const categories={
 verbs:{
  title:['الأفعال وتصاريفها','Verbs and their forms'],
  description:['الصيغة الأساسية والمضارع والماضي والتصريف الثالث وصيغة ing.','Base, present, past, past participle and -ing forms.'],
  photo:'life-a-new-routine-1',
  groups:{irregular:['أفعال غير منتظمة','Irregular verbs'],regular:['أفعال منتظمة','Regular verbs']}
 },
 adjectives:{
  title:['الصفات','Adjectives'],
  description:['وصف الأشياء والمشاعر، ومقارنة الصفات واختيار الكلمة الأدق.','Describe things and feelings, compare qualities and choose precise words.'],
  photo:'life-shared-grocery-list-1',
  groups:{description:['الوصف','Description'],feelings:['المشاعر','Feelings'],comparison:['المقارنة والتفضيل','Comparison'],precision:['الدقّة','Precision']}
 },
 adverbs:{
  title:['الظروف','Adverbs'],
  description:['التكرار والوقت والطريقة والدرجة وموقف المتكلّم.','Frequency, time, manner, degree and speaker stance.'],
  photo:'life-appointment-reminder-1',
  groups:{frequency:['التكرار','Frequency'],time:['الزمن','Time'],manner:['الطريقة','Manner'],degree:['الدرجة','Degree'],stance:['موقف المتكلّم','Speaker stance']}
 },
 prepositions:{
  title:['حروف الجر','Prepositions'],
  description:['الزمان والمكان والحركة والعلاقات بين الكلمات.','Time, place, movement and relations between words.'],
  photo:'life-bag-at-station-1',
  groups:{time:['الزمن','Time'],place:['المكان','Place'],movement:['الحركة','Movement'],relations:['العلاقات','Other relations']}
 },
 pronouns:{
  title:['الضمائر والملكية','Pronouns and possession'],
  description:['الفاعل والمفعول والمِلكية والانعكاس والإشارة والموصول.','Subjects, objects, possessives, reflexives, demonstratives and relatives.'],
  photo:'life-a1-good-to-see-you-1',
  groups:{personal:['الضمائر الشخصية وصيغها','Personal pronouns and forms'],reference:['الإشارة والإحالة والموصول','Reference and relatives'],questions:['الاستفهام','Questions']}
 },
 nouns:{
  title:['الأسماء وأدوات التحديد','Nouns and determiners'],
  description:['التعريف والتنكير، المعدود وغير المعدود، الجمع والكميات.','Articles, countability, plurals and quantities.'],
  photo:'life-a1-ask-for-the-check-1',
  groups:{determiners:['أدوات التحديد','Determiners'],nouns:['الأسماء والملكية والجمع','Nouns, possession and plurals'],quantifiers:['الكميات','Quantifiers']}
 },
 auxiliaries:{
  title:['الأفعال الناقصة والأفعال المركّبة','Modal and phrasal verbs'],
  description:['القدرة والوجوب والاحتمال، وأفعال مثل turn off وrun out of.','Ability, obligation, possibility and verbs such as turn off and run out of.'],
  photo:'life-asking-for-a-short-extension-1',
  groups:{modals:['الأفعال الناقصة وشبه الناقصة','Modal and semi-modal verbs'],phrasal:['الأفعال المركّبة','Phrasal verbs']}
 },
 structures:{
  title:['الأزمنة وبناء الجمل','Tenses and sentence structure'],
  description:['ترتيب الكلمات والأزمنة والشرط والمبني للمجهول وتراكيب التوكيد.','Word order, tenses, conditionals, the passive and emphasis.'],
  photo:'life-a-note-for-the-neighbour-1',
  groups:{time:['الأزمنة والصيغ الزمنية','Tenses and time'],clauses:['بناء الجمل والجمل التابعة','Sentence and clause structure']}
 },
 connectors:{
  title:['أدوات الربط','Connectors'],
  description:['اربط الأفكار بالسبب والنتيجة والشرط والتباين والأمثلة.','Connect ideas through cause, result, conditions, contrast and examples.'],
  photo:'life-shared-table-1',
  groups:{coordination:['العطف','Coordination'],subordination:['ربط الجمل التابعة','Subordination'],discourse:['الربط بين الجمل والأفكار','Discourse markers']}
 },
 regions:{
  title:['الأمريكية والبريطانية','American and British English'],
  description:['قارن المفردات والإملاء والتراكيب والنطق جنبًا إلى جنب.','Compare vocabulary, spelling, grammar and pronunciation side by side.'],
  photo:'life-a1-find-the-restroom-1',
  groups:{vocabulary:['المفردات','Vocabulary'],spelling:['الإملاء','Spelling'],usage:['القواعد والاستعمال','Grammar and usage'],conventions:['الأعراف الكتابية','Writing conventions'],pronunciation:['النطق','Pronunciation']}
 }
};

const levels=['A1','A2','B1','B2','C1','C2'];
const pathTitle=['المسار المنهجي للإنجليزية','Structured English course'];
const levelTopics={
 A1:[['الجملة الأولى','Your first sentences'],['الأسماء والضمائر وفعل الكينونة والمضارع البسيط.','Nouns, pronouns, be and the present simple.']],
 A2:[['الوقت والخطط والمقارنة','Time, plans and comparison'],['الماضي والمستقبل، والتفضيل والتعبير عن الوجوب.','Past and future forms, comparison and obligation.']],
 B1:[['ربط الأحداث والأفكار','Connecting events and ideas'],['الأزمنة التامّة، والشرط، والمبني للمجهول، والأسئلة غير المباشرة.','Perfect tenses, conditionals, the passive and indirect questions.']],
 B2:[['التعبير بدقة','Expressing ideas precisely'],['الشرط المتقدم وصيغ الاحتمال والتراكيب المختصرة.','Advanced conditionals, modal forms and reduced clauses.']],
 C1:[['الأسلوب والتوكيد','Style and emphasis'],['ترتيب الكلمات للتوكيد وصياغة الطلب والربط في اللغة الرسمية.','Word order for emphasis, formal requests and discourse links.']],
 C2:[['دقّة المعنى في السياق','Precision in context'],['الإحالة والحذف ورفع اللبس في الجمل المركّبة.','Reference, ellipsis and resolving ambiguity in complex sentences.']]
};
const allTitle=['استكشف جميع القوائم','Explore all lists'];
function matchesEvidence(row,relation){
 const lesson=row.evidence.some(item=>item.kind==='lesson');
 switch(relation){
  case 'lesson':return lesson;
  case 'no-lesson':return !lesson;
  case 'archive':return row.evidence.some(item=>item.kind==='archive');
  case 'fresh':return row.evidence.length===0;
  default:return true;
 }
}
const api={categories,levels,pathTitle,levelTopics,allTitle,matchesEvidence};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.EPAdvancedReference=api;
})(globalThis);
