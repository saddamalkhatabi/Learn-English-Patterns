const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const {series, collect, bookRoute, hash} = require('../scripts/curriculum/model.cjs');
const manifest = require('../public/course-books.json');
const offline = require('../public/offline-manifest.json');
const notebook = require('../docs/curriculum/notebooklm-index.json');
const release = require('../docs/curriculum/release-manifest.json');

test('books expose every original lesson and their exact versioned download bytes', () => {
 const {books} = collect();
 assert.deepEqual(manifest.books.map(book=>book.id),series.order);
 const identifiers = new Set();
 for (const [index, book] of manifest.books.entries()) {
  const canonical = books[index];
  const data = require('../public/'+book.data);
  assert.deepEqual(data.lessons.map(lesson=>lesson.id),canonical.lessons.map(lesson=>lesson.id));
  assert.ok(data.lessons.every(lesson=>!Object.hasOwn(lesson,'candidateRefs')&&!Object.hasOwn(lesson,'corpusCandidates')));
  for (const [lessonIndex, digital] of data.lessons.entries()) {
   const original = canonical.lessons[lessonIndex];
   for (const field of ['targetPatterns','vocab','grammar_en','grammar_ar','learningNoteAr','dialogue',
    'reading','readingQuestions','listening','practice','pair','write','sound']) {
    assert.deepEqual(digital[field],original[field],`${digital.id}/${field}`);
   }
  }
  for (const lesson of book.units.flatMap(unit=>unit.lessons)) {
   assert.ok(!identifiers.has(lesson.id),lesson.id);
   assert.equal(lesson.practicePage,lesson.page+1);
   assert.ok(lesson.page>3 && lesson.practicePage<book.keysPage,lesson.id);
   assert.equal(bookRoute(lesson.id), '#advanced/books/'+lesson.id);
   identifiers.add(lesson.id);
  }
  const bytes = fs.readFileSync(require.resolve('../public/'+book.pdf));
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  assert.equal(hash(bytes),book.sha256);
  assert.equal(bytes.length,book.bytes);
  assert.ok(book.pdf.includes(book.sha256.slice(0,12)));
  for (const file of [book.pdf,book.data,book.cover]) {
   assert.ok(!offline.shell.includes(file));
   const entry = offline.media.find(row=>row.path===file);
   assert.equal(entry.book,book.id);
   assert.deepEqual(entry.groups,[]);
   assert.equal(hash(fs.readFileSync(require.resolve('../public/'+file))),entry.sha256);
  }
 }
 assert.equal(identifiers.size,344);
});

test('NotebookLM index and release manifest agree with versioned PDF downloads', () => {
 assert.equal(notebook.edition,manifest.edition);
 assert.equal(release.edition,manifest.edition);
 assert.equal(release.sourceCommit,notebook.sourceCommit);
 assert.equal(release.bookCount,11);
 assert.equal(release.unitCount,86);
 assert.equal(release.lessonCount,344);
 assert.equal(release.pageCount,manifest.books.reduce((pages,book)=>pages+book.pages,0));
 assert.equal(hash(fs.readFileSync(require.resolve('../docs/curriculum/notebooklm-index.json'))),release.notebookIndex.sha256);
 for (const [index, book] of manifest.books.entries()) {
  const entry = notebook.books[index];
  const file = release.files[index];
  assert.equal(entry.id,book.id);
  assert.equal(entry.pdf,'public/'+book.pdf);
  assert.equal(file.path,entry.pdf);
  assert.equal(entry.sha256,book.sha256);
  assert.equal(file.sha256,entry.sha256);
  assert.equal(entry.assessmentPage,book.assessmentPage);
  assert.deepEqual(entry.extendedReadings,book.extendedReadings);
  for (const [unitIndex, unit] of book.units.entries()) {
   const indexedUnit = entry.units[unitIndex];
   assert.equal(indexedUnit.reviewPage,unit.reviewPage);
   assert.deepEqual(indexedUnit.lessons.map(l=>[l.id,l.startPage,l.endPage]),unit.lessons.map(l=>[l.id,l.page,l.practicePage]));
  }
 }
});

test('coverage records preserve entries and distinguish citation from observed material', () => {
 const {books,corpus,patterns} = collect();
 assert.equal(corpus.length,1034);
 assert.equal(new Set(corpus.map(row=>row.canonicalSentenceId)).size,1000);
 assert.equal(corpus.filter(row=>row.duplicateOf).length,34);
 assert.ok(corpus.some(row=>row.pilotCandidateLessonIds.length && !row.exact.length));
 assert.ok(corpus.some(row=>row.exact.some(evidence=>evidence.role==='model')));
 const lessons = books.flatMap(book=>book.lessons);
 const known = new Set();
 const forms = new Set(patterns.map(pattern=>pattern.id));
 for (const lesson of lessons) {
  assert.ok(lesson.prerequisites.every(id=>known.has(id)),lesson.id);
  assert.ok(lesson.recycle.every(id=>known.has(id)),lesson.id);
  assert.ok(lesson.targetPatterns.every(pattern=>forms.has(pattern.id)),lesson.id);
  assert.ok(lesson.listening.script && lesson.listening.answer,lesson.id);
  assert.ok(lesson.readingQuestions.every(([question,answer])=>question&&answer),lesson.id);
  const prompts = [...lesson.practice,...lesson.readingQuestions,[lesson.listening.question,lesson.listening.answer]];
  assert.ok(prompts.every(([question,answer])=>question.trim()&&answer.trim()&&question.trim()!==answer.trim()),lesson.id);
  assert.equal(new Set([...lesson.practice,...lesson.readingQuestions].map(([question])=>question)).size,
   lesson.practice.length+lesson.readingQuestions.length,lesson.id);
  assert.equal(new Set(lesson.activityIds).size,9);
  known.add(lesson.id);
 }
});
