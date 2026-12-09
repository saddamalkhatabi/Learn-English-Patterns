const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {asset, sha, webpSize} = require('../media-validation.cjs');

const directory = path.resolve(__dirname, '../../content/curriculum/photo-practice');
const text = value => typeof value === 'string' && value.trim();
const wordKinds = ['object', 'action', 'description', 'phrase'];
const questionKinds = ['locate', 'choice', 'repeat', 'pattern', 'role', 'recall'];

module.exports = function curriculumPhotoScenes(topics, patternIds, existingIds) {
 const ids = new Set(existingIds);
 return fs.readdirSync(directory).filter(file => file.endsWith('.json')).sort().flatMap(file => {
  const bookId = path.basename(file, '.json');
  const book = require('../../content/curriculum/' + file);
  const {schema, scenes} = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
  assert(schema === 1 && Array.isArray(scenes), file);
  const bookSceneIds = new Set(scenes.map(scene => scene.id));
  return scenes.map(scene => {
   const {id, curriculum: practice, words, patterns} = scene;
   assert(/^curriculum-[a-z0-9-]+$/.test(id) && !ids.has(id), id);
   ids.add(id);
   assert(practice?.bookId === bookId && ['lesson', 'review'].includes(practice.type), id);
   const unitIndex = book.units.findIndex(unit => unit.id === practice.unitId);
   const unit = book.units[unitIndex];
   assert(unit && Array.isArray(practice.lessonIds) && practice.lessonIds.length, id);
   assert.equal(new Set(practice.lessonIds).size, practice.lessonIds.length, id);
   const lessons = practice.lessonIds.map(lessonId => {
    const lesson = book.lessons.find(row => row.id === lessonId);
    assert(lesson && (practice.type === 'review' || lesson.unit === unitIndex + 1), id + ' · ' + lessonId);
    return {id:lesson.id, en:lesson.title, ar:lesson.titleAr};
   });
   assert(topics.some(topic => topic.id === scene.topic), id + ' · ' + scene.topic);
   assert(['en','ar','sentenceEn','sentenceAr','taskEn','taskAr'].every(key => text(scene[key])), id);
   assert(scene.path.startsWith(`assets/scenes/curriculum/${bookId}/${unit.id}/`) &&
    /^[a-z0-9-]+\.webp$/.test(path.posix.basename(scene.path)) &&
    path.posix.dirname(scene.path) === `assets/scenes/curriculum/${bookId}/${unit.id}`, id);
   const image = asset(path.resolve(__dirname, '../..'), scene.path);
   assert.deepEqual(webpSize(fs.readFileSync(image)), [scene.width, scene.height], id);
   assert.equal(sha(image), scene.sha256, id);
   assert(Array.isArray(words) && words.some(word => Number.isFinite(word.x)), id);
   const wordNames = new Set(words.map(word => word.en));
   assert.equal(wordNames.size, words.length, id);
   for (const word of words) {
    assert(text(word.en) && text(word.ar) && wordKinds.includes(word.kind), id);
    assert(word.x === undefined && word.y === undefined ||
     [word.x, word.y].every(number => Number.isFinite(number) && number >= 0 && number <= 100), id + ' · ' + word.en);
   }
   const knownWords = names => Array.isArray(names) && names.every(name => wordNames.has(name));
   assert(knownWords(practice.focusWords) && practice.focusWords.length >= 1 && practice.focusWords.length <= 3, id);
   assert(Array.isArray(practice.questions) && practice.questions.length >= 1, id);
   const reviews = practice.reviewQuestions ?? [];
   assert(Array.isArray(reviews) && reviews.every(question => text(question.goalEn) && text(question.goalAr)), id);
   for (const question of [...practice.questions, ...reviews]) {
    assert(questionKinds.includes(question.kind) && knownWords(question.focusWords) &&
     ['en','ar','answerEn','answerAr'].every(key => text(question[key])), id);
   }
   const related = practice.relatedPhotoIds ?? [];
   assert(Array.isArray(related) && new Set(related).size === related.length &&
    related.every(other => other !== id && bookSceneIds.has(other)), id);
   assert(Array.isArray(patterns) && new Set(patterns.map(pattern => pattern.id)).size === patterns.length, id);
   assert(patterns.every(pattern => patternIds.has(pattern.id) && text(pattern.en) && text(pattern.ar)), id);
   return {...scene, curriculum:{...practice, level:book.level,
    book:{en:book.title, ar:book.titleAr}, unit:{en:unit.title, ar:unit.titleAr}, lessons}};
  });
 });
};
