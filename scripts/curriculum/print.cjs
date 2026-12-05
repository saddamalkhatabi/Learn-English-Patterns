const {series, bookRoute} = require('./model.cjs');
const {rubric} = require('../../content/curriculum/learning-design.cjs');

const escape = value => String(value).replace(/[&<>"']/g, c => ({
 '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const ar = value => '<span lang="ar" dir="rtl">' + escape(value) + '</span>';
const p = value => '<p>' + escape(value) + '</p>';
const heading = (en, arabic) => '<h2>' + escape(en) + ' <small>' + ar(arabic) + '</small></h2>';
const link = (url, caption) => '<a href="' + escape(url) + '">' + escape(caption) + '</a>';
const route = (id, stage) => new URL(bookRoute(id, stage), series.origin).href;
const numbered = items => '<ol>' + items.map(item => '<li>' + escape(item) + '</li>').join('') + '</ol>';
const answers = items => '<ol>' + items.map(([, answer]) => '<li>' + escape(answer) + '</li>').join('') + '</ol>';
const lines = count => '<div class="write-lines" aria-hidden="true">' + '<div></div>'.repeat(count) + '</div>';
const checklist = '<p>2 = independent and clear · 1 = partial or supported · 0 = evidence still needed.</p>';
const color = ['#21464e','#305f59','#39616c','#294b60','#415b56','#384b6b','#3b4e63','#544660','#4f4767','#444f55','#39485d'];

function qrSvg(rows) {
 const width = rows.length + 8;
 const cells = rows.flatMap((row, y) => Array.from(row, (bit, x) => bit === '1' ? 'M'+(x+4)+' '+(y+4)+'h1v1h-1z' : '')).join('');
 return '<svg aria-hidden="true" viewBox="0 0 '+width+' '+width+'" shape-rendering="crispEdges"><rect width="'+width+'" height="'+width+'" fill="white"/><path d="'+cells+'"/></svg>';
}
function cover(book, index) {
 const shade = color[index];
 const block = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850" aria-hidden="true">' +
 '<rect width="600" height="850" fill="'+shade+'"/><path d="M0 590H600M0 710H600M200 480V850M400 480V850" stroke="#cce2d0" opacity=".48" stroke-width="2"/>' +
 '<circle cx="'+(100+index*40)+'" cy="660" r="105" fill="#d9b77d"/><path d="M0 810C220 680 402 790 600 610V850H0Z" fill="#f8f1df"/></svg>';
 return {block, shade};
}
function pagesFor(book, qrs, index) {
 const pages = [];
 const put = (title, content, css = '', id = '') => {
  pages.push({title, content, css, id});
  return pages.length;
 };
 const palette = cover(book, index);
 put(book.title, '<div class="cover-art">' + palette.block + '</div><div class="cover-copy"><p>LEARN ENGLISH PATTERNS</p>' +
  '<div class="level">' + escape(book.level) + '</div><h1>' + escape(book.title) + '</h1><h2>' + ar(book.titleAr) + '</h2>' +
  '<p>' + escape(series.edition) + ' · Internal review copy</p><p>' + ar('نسخة للمراجعة الداخلية') + '</p></div>', 'cover');
 const toc = put('Contents', '');
 put('How to study', heading('Learn, recall, use', 'افهم واسترجع وطبّق') +
  p('Read or listen for meaning first. Notice the bold patterns and test what they do in the model. Complete the practice before looking at the key.') +
  p('Recall without the page at intervals of 1, 3, 7 and 14 days. Change the situation, audience or purpose to see whether you can use the pattern independently. Repeat familiar messages with fewer prompts for fluency.') +
  heading('Listening and teacher notes', 'الاستماع ودليل المعلم') +
  p('When a matching recording is available, use the Listening link. Otherwise a teacher or partner reads the script in the key twice. Use the first pass for meaning and the second for details. In solo work, read the script as a transcript and record reading evidence separately.') +
  p('For open tasks, look for a clear response that fits the situation. Record the support given. Accept different answers that preserve the meaning. Give feedback before asking the learner to repeat with a new cue.') +
  heading('Level reference', 'مرجع المستوى') +
  p('These books use Council of Europe descriptor families as curriculum references. The local subdivisions and the performance checks are designed for this project. This edition awaits human language review and learner trials.') +
  link('https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search', 'Council of Europe descriptor search'));
 for (const [unitIndex, unit] of book.units.entries()) {
  const members = book.lessons.filter(lesson => lesson.unit === unitIndex+1);
  for (const lesson of members) {
   const qr = (stage, title) => {
    const url = route(lesson.id, stage);
    return '<a class="qr" href="'+escape(url)+'">'+qrSvg(qrs.get(url))+'<span>'+escape(title)+'</span></a>';
   };
   lesson.page = put(lesson.title,
    '<p class="outcome">' + ar(lesson.outcomeAr) + '</p>' +
    heading('Words in this lesson', 'مفردات الدرس') +
    '<div class="vocab">' + lesson.vocab.map(([en, arabic]) => '<div><b>'+escape(en)+'</b> '+ar(arabic)+'</div>').join('') + '</div>' +
    heading('Target patterns', 'الأنماط المستهدفة') +
    '<div class="patterns">' + lesson.targetPatterns.map(({form, meaningAr, example}) =>
     '<div><strong>'+escape(form)+'</strong> '+ar(meaningAr)+' <p>'+escape(example)+'</p></div>').join('') + '</div>' +
    (lesson.grammar_en ? heading('Build and compare', 'التركيب والمقارنة') + p(lesson.grammar_en) + '<p>'+ar(lesson.grammar_ar)+'</p>' + p(lesson.contrast) : '') +
    heading('Model conversation', 'محادثة نموذجية') +
    '<dl class="dialogue">' + lesson.dialogue.map(([speaker, text]) => '<dt>'+escape(speaker)+'</dt><dd>'+escape(text)+'</dd>').join('') + '</dl>' +
    '<p class="sound">'+ar(lesson.sound)+'</p>' + '<div class="qrrow">'+qr('', 'Interactive lesson')+ qr('practice', 'Practice')+qr('listen', 'Listening')+'</div>',
    'compact lesson-model', lesson.id);
   lesson.practicePage = put(lesson.title,
    heading('Read for meaning', 'اقرأ للفهم') + '<div class="text">'+p(lesson.reading)+'</div>' + numbered(lesson.readingQuestions.map(([question]) => question)) +
    heading('Listen', 'استمع') + p(lesson.listening.question) +
    '<p>' + link(route(lesson.id,'listen'), 'Open listening and script') + '</p>' +
    (lesson.dialogueBridge ? '<p><b>Platform conversation</b> '+link(new URL(lesson.dialogueBridge.href,series.origin).href,lesson.dialogueBridge.en)+' · '+escape(lesson.dialogueBridge.task)+'</p>' : '') +
    heading('Guided practice', 'تدريب موجّه') + numbered(lesson.practice.map(([question]) => question)) +
    heading('Speak and write', 'تحدث واكتب') + '<p>'+ar(lesson.pair)+'</p>' + p(lesson.write) + lines(2) +
    heading('Recall and transfer', 'الاسترجاع والتطبيق') +
    Object.entries({Recall:'recall', Fluency:'fluency', Group:'group', Transfer:'transfer'}).map(([label, key]) =>
     '<p><b>'+label+'</b> '+escape(lesson.activities[key][0])+'</p>').join('') +
    '<p class="meta">1 · 3 · 7 · 14 days' +
    (lesson.recycle.length ? ' · Earlier lessons: '+lesson.recycle.map(id => link(route(id), id)).join(' · ') : '') + '</p>',
    'compact', lesson.id+'-practice');
  }
  unit.reviewPage = put(unit.title,
   '<p class="outcome">'+escape(unit.outcome)+'</p>' + heading('Review from memory', 'راجع من الذاكرة') +
   '<ol>'+members.map(lesson => '<li>'+link('#'+lesson.id, lesson.id)+' · '+escape(lesson.practice[0][0])+'</li>').join('')+'</ol>' +
   (unit.review ? heading('Listen for meaning', 'استمع للفهم') + p(unit.review[1]) + heading('Apply', 'طبّق') + p(unit.review[3]) :
    heading('Apply', 'طبّق') + '<p>'+ar(members.at(-1).pair)+'</p>') +
   p('Choose a new place, time or audience. Complete the task again with fewer prompts; explain the change to a partner.') +
   lines(6), 'review', unit.id);
 }
 for (const [index, item] of (book.extendedReadings || []).entries()) {
  put(item.title, '<p>'+ar(item.ar)+'</p>'+p(item.type)+p(item.text)+heading('Read and respond', 'اقرأ وأجب')+
   numbered(item.questions.map(question => Array.isArray(question) ? question[0] : question))+p(item.task), 'extended', 'reading-'+(index+1));
 }
 const assessment = book.assessment;
 const finish = book.capstone;
 put('Performance check', heading('Reading', 'القراءة')+p(assessment.reading)+numbered(assessment.reading_questions.map(item => item[0]))+
  heading('Language in context', 'اللغة في سياق')+numbered(assessment.language.map(item => item[0]))+
  heading('Listening', 'الاستماع')+numbered(assessment.listening.map(item => item[2] || 'Listen to extract the key detail in clip '+(assessment.listening.indexOf(item)+1)+'.'))+
  p('A teacher or partner reads the scripts in the assessment key. Take this check without the models. Record reading, listening and language results separately.'), 'compact', 'assessment');
 put(finish.en, '<p>'+ar(finish.ar)+'</p>'+heading('Independent performance', 'أداء مستقل')+numbered(finish.tasks)+
  heading('Situation cards', 'بطاقات الموقف')+numbered(finish.stimuli)+
  heading('Changed situation', 'موقف جديد')+p(finish.transfer)+lines(5)+heading('Scoring criteria', 'معايير الأداء')+
  checklist+numbered(rubric.map(([en]) => en)), 'capstone', 'capstone');
 book.keysPage = pages.length+1;
 for (const unit of book.units) {
  const members = book.lessons.filter(lesson => book.units[lesson.unit-1].id === unit.id);
  put('Keys and scripts · '+unit.title,
   members.map(lesson => '<section class="key"><h2>'+escape(lesson.id+' · '+lesson.title)+'</h2>'+
    '<p><b>Listening script</b> '+escape(lesson.listening.script)+'</p>'+
    '<p><b>Listening answer</b> '+escape(lesson.listening.answer)+'</p>'+
    '<p><b>Reading</b> '+lesson.readingQuestions.map((item,i) => escape((i+1)+'. '+item[1])).join(' · ')+'</p>'+
    '<p><b>Guided practice</b> '+lesson.practice.map((item,i) => escape((i+1)+'. '+item[1])).join(' · ')+'</p></section>').join('')+
    (unit.review ? '<p><b>Unit review script and answer</b> '+escape(unit.review[0]+' → '+unit.review[2])+'</p>' : ''), 'compact');
 }
 for (const item of book.extendedReadings || []) {
  put('Reading key · '+item.title, '<p>'+ar(item.ar)+'</p>'+answers(item.questions), 'compact');
 }
 put('Performance check keys', heading('Reading', 'القراءة')+answers(assessment.reading_questions)+
  heading('Language', 'اللغة')+answers(assessment.language)+
  heading('Listening scripts and answers', 'نصوص الاستماع وإجاباته')+
  numbered(assessment.listening.map(([script, answer]) => script+' → '+answer))+
  p('For the closed questions, give one point for each correct idea. Accept meaningful variants in comprehension questions. Report subtotals by skill.')+
  p('Open performance example: '+finish.model) + checklist, 'compact', 'assessment-keys');
 pages[toc-1].content = '<p>'+ar('الفهرس')+'</p><div class="contents">' + book.units.map((unit,i) =>
  '<section><h2>'+link('#'+unit.id,unit.title)+' <small>'+ar(unit.titleAr)+'</small></h2><ul>'+
  book.lessons.filter(lesson => lesson.unit === i+1).map(lesson => '<li>'+link('#'+lesson.id,lesson.title)+' <span>'+lesson.page+'</span></li>').join('')+
  '<li>'+link('#'+unit.id,'Unit review')+' <span>'+unit.reviewPage+'</span></li></ul></section>').join('')+
  '</div><p>'+link('#assessment','Performance check')+' · '+link('#capstone','Independent performance')+' · '+
  link('#assessment-keys','Assessment key')+' · Lesson keys start on page '+book.keysPage+'.</p>';
 return {pages, palette};
}
const css = `
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;color:#172825;font:10.8pt/1.42 Arial,"DejaVu Sans",sans-serif}
[lang=ar]{font-family:Tahoma,"DejaVu Sans",sans-serif;unicode-bidi:isolate}
p,dl,ol,ul{margin:1.8mm 0}
ol,ul{padding-inline-start:6mm}
li{margin:.7mm 0}
a{color:#204f50;text-decoration:underline;text-underline-offset:2px}
.page{width:210mm;height:297mm;break-after:page;padding:15mm 16mm 13mm;display:flex;flex-direction:column}
.page:last-of-type{break-after:auto}
.content{flex:1;min-height:0}
header,footer{font-size:8.5pt;color:#405a55;display:flex;justify-content:space-between;gap:2mm}
header{border-bottom:.3mm solid #abbdb2;padding-bottom:2mm;margin-bottom:4mm}
footer{border-top:.3mm solid #abbdb2;padding-top:2mm;margin-top:4mm}
h1{font-size:25pt;line-height:1.12;margin:0 0 3mm}
h2{font-size:13pt;line-height:1.23;margin:3mm 0 1mm;color:#234b45}
h2 small{font-size:9.8pt;font-weight:normal;margin-inline-start:2mm}
.outcome,.text{background:#edf4ef;padding:2mm 3mm}
.compact{font-size:9.5pt;line-height:1.33}
.compact h1{font-size:22pt}
.compact h2{font-size:11.5pt;margin:2.8mm 0 .8mm}
.compact p,.compact dl,.compact ol{margin:1.4mm 0}
.vocab{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2mm 3mm}
.patterns{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}
.patterns div{padding:2mm;border:.25mm solid #9bb1a9;background:#f5f7f2}
.patterns strong{display:block}
.dialogue{display:grid;grid-template-columns:auto 1fr;gap:.85mm 3mm}
.dialogue dt{font-weight:bold}
.dialogue dd{margin:0}
.write-lines div{height:5.5mm;border-bottom:.25mm solid #aebbb1}
.qrrow{display:flex;gap:4mm;margin-top:3mm}
.qr{display:grid;text-align:center;justify-items:center;font-size:8pt}
.qr svg{width:22mm;height:22mm;fill:#152621}
.contents{columns:2;column-gap:8mm}
.contents section{break-inside:avoid;margin-bottom:3mm}
.contents h2{font-size:11pt}
.contents ul{padding:0;list-style:none}
.contents li{display:flex;justify-content:space-between;gap:2mm;font-size:9pt}
.key{border-bottom:.25mm solid #c1ccc5;padding-bottom:2mm;margin-bottom:3mm}
.meta,.sound{color:#35544e}
.cover{padding:0;position:relative;color:white}
.cover-art,.cover-art svg{position:absolute;inset:0;width:100%;height:100%}
.cover-copy{position:relative;padding:27mm 19mm}
.cover-copy h1{font-size:40pt;max-width:145mm;margin:4mm 0}
.cover-copy h2{color:#e2eee6;font-size:24pt}
.level{font-size:66pt;line-height:1.2;font-weight:bold;color:#f0d297}
`;
function render(book, qrs, index) {
 const {pages, palette} = pagesFor(book, qrs, index);
 const markup = pages.map(({title, content, css, id}, index) =>
  '<article class="page '+css+'" data-page="'+(index+1)+'"'+(id ? ' id="'+escape(id)+'"' : '')+'>'+
   (css==='cover' ? content : '<header><span>LEARN ENGLISH PATTERNS · '+escape(book.level)+'</span><span>'+escape(id || book.title)+'</span></header>'+
    '<div class="content"><h1>'+escape(title)+'</h1>'+content+'</div><footer><span>'+escape(series.edition)+' · '+ar('نسخة للمراجعة')+'</span><span>'+(index+1)+'</span></footer>')+
  '</article>').join('');
 return {html:'<!doctype html><html lang="en"><meta charset="utf-8"><title>'+escape(book.title)+' | Learn English Patterns</title><style>'+css+'</style><body>'+markup+'</body></html>',
  pageCount: pages.length, palette};
}
module.exports = {render, route, escape};
