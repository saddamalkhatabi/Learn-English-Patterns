const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const input = path.resolve(process.argv[2] || '.local/curriculum-handoff');
const dest = path.resolve('content/curriculum');
const read = file => JSON.parse(fs.readFileSync(path.join(input, file), 'utf8'));
const write = (name, data) => fs.writeFileSync(path.join(dest, name), JSON.stringify(data, null, 2) + '\n');
const digest = file => createHash('sha256').update(fs.readFileSync(path.join(input, file))).digest('hex');
const foundationReading = [
 ['Which word starts with B?', 'book'], ['Which letter is in “box” at the end?', 'X'],
 ['Which word starts with b?', 'bin'], ['What do you open?', 'your book'],
 ['Who is greeted?', 'Sara'], ['What is the last name?', 'Ali'],
 ['Where is Huda from?', 'Sana’a'], ['What is the speaker’s name?', 'Noor'],
 ['How many keys?', 'three'], ['What is the room number?', '12'],
 ['What color is the square?', 'blue'], ['What is small?', 'a bag'],
 ['What is “that”?', 'my bag'], ['Who is in the family?', 'the speaker’s mother and father'],
 ['Where is the book?', 'on the table'], ['Where is the key?', 'in the box'],
 ['What does the speaker drink?', 'water'], ['When does the speaker study?', 'in the morning'],
 ['What doesn’t the speaker like?', 'milk'], ['What can’t the speaker do?', 'swim'],
 ['How many books does the speaker have?', 'two'], ['What drink would the speaker like?', 'tea'],
 ['What does the speaker ask to do first?', 'sit here'], ['What language does Omar like?', 'English']
];
const titles = [
 ['Foundations', 'الأساسيات'], ['Everyday English', 'الإنجليزية اليومية'],
 ['Everyday Exchanges', 'التواصل في الحياة اليومية'], ['Connecting Experiences', 'ربط الخبرات والأحداث'],
 ['Making Plans and Decisions', 'التخطيط واتخاذ القرار'], ['Reasoning and Discussion', 'الاستدلال والنقاش'],
 ['Perspectives and Evidence', 'وجهات النظر والأدلة'], ['Language for Complex Ideas', 'لغة الأفكار المركبة'],
 ['Register and Rhetoric', 'السجل اللغوي والبلاغة'], ['Precision and Interpretation', 'الدقة والتأويل'],
 ['Synthesis and Adaptation', 'التركيب وتكييف الخطاب']
];
const manifest = read('manifest.json');
const folders = fs.readdirSync(path.join(input, 'editable_sources'));
for (const reference of manifest) {
 const {book, level, pdf, source, pdf_sha256, source_sha256} = reference;
 if (digest('books/' + pdf) !== pdf_sha256 || digest('sources/' + source) !== source_sha256) throw Error(pdf);
 const folder = folders.find(name => name.endsWith('_' + level));
 const pilot = read('editable_sources/' + folder + '/lessons.json');
 const slug = level.toLowerCase().replace('.', '-');
 const [title, titleAr] = titles[book];
 const lessons = pilot.lessons.map(({ar, goal, refs, readq, listen, ...lesson}, index) => ({
  ...lesson, titleAr: ar, outcomeAr: goal, candidateRefs: refs,
  readingQuestions: !readq ? [foundationReading[index]] : Array.isArray(readq[0]) ? readq : [readq],
  listening: {script: listen[0], question: listen[1], answer: listen[2]}
 }));
 const units = pilot.units.map(([title, titleAr, outcome], index) => ({
  id: slug + '-u' + String(index + 1).padStart(2, '0'), title, titleAr, outcome,
  ...(pilot.reviews ? {review: pilot.reviews[index]} : {})
 }));
 write(slug + '.json', {schema: 1, id: slug, level, title, titleAr, units, lessons,
  ...(pilot.assessment ? {assessment: pilot.assessment} : {}),
  ...(pilot.extended_readings ? {extendedReadings: pilot.extended_readings} : {})
 });
}
const referenceFolder = path.join(input, 'reference');
const raw = fs.readFileSync(path.join(referenceFolder, fs.readdirSync(referenceFolder).find(file => file.endsWith('.txt'))), 'utf8');
const entries = Array.from(raw.matchAll(/^\s*\*?(\d+)\.\*?[ \t]*\*(.*?)\*\s*\r?\n\s*- Rule:[ \t]*(.*?)\s*$/gm),
 ([, id, text, rule]) => ({id: Number(id), text, rule}));
if (entries.length !== 1034 || new Set(entries.map(row => row.id)).size !== 1034) throw Error('Original reference format changed: ' + entries.length);
const published = new Map(require('../../public/source.json').map(row=>[row.id,row]));
if (published.size !== entries.length || entries.some(row=>
 published.get(row.id)?.text!==row.text || published.get(row.id)?.rule!==row.rule)) {
 throw Error('The attached corpus differs from the published source.');
}
