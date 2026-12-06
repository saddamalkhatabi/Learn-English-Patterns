const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const EPShare = require('../../public/share-model.js');
const series = require('../../content/curriculum/series.json');
const design = require('../../content/curriculum/learning-design.cjs');
const source = require('../../public/source.json');
const {sentences: archive} = require('../../public/source-corpus.json');
const {patterns: catalog} = require('../../public/pattern-catalog.json');
const {units: rules} = require('../../public/grammar-study.json');
const {dialogues} = require('../../public/dialogues.json');
const {dialogues: shortConversations} = require('../../public/pattern-conversations.json');
const illustrations = require('../../content/curriculum/illustrations.json');
const archiveCoverage = require('../../content/curriculum/archive-coverage.json');
const flags = new Map(['egypt', 'yemen'].map(country => {
 const file = path.resolve(__dirname, '../../content/curriculum/flags', country + '.svg');
 const image = fs.readFileSync(file).toString('base64');
 return [country, '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="61" viewBox="0 0 100 74">'+
  '<image x="5" y="7" width="90" height="60" href="data:image/svg+xml;base64,'+image+'"/></svg>'];
}));
const dialogueAudio = require('../../public/dialogue-audio.json');
const publicDir = path.resolve(__dirname, '../../public');
const core = ['pilot', 'supplement', 'expansion-media'].flatMap(name => require('../../public/' + name + '.json').sentences);
const normalize = value => value.normalize('NFC').toLowerCase().trim().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
const sentenceKey = value => normalize(value).replace(/[.!?]+$/, '');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const group = (rows, key) => {
 const groups = new Map();
 for (const row of rows) {
  const id = key(row);
  if (!groups.has(id)) groups.set(id, []);
  groups.get(id).push(row);
 }
 return groups;
};
const sentenceMatches = group([...core, ...archive], row => sentenceKey(row.en));
const livePatterns = ['pilot', 'expansion-media'].flatMap(name =>
 require('../../public/' + name + '.json').patterns).filter(row => Number.isInteger(row.id));
const sitePatterns = group(livePatterns, row => normalize(row.form));
const livePatternById = new Map(livePatterns.map(row => [row.id,row]));
const turns = group(dialogues.flatMap(dialogue => dialogue.lines.map((line, turn) => ({dialogue, line, turn}))), row => sentenceKey(row.line.en));
const fileHashes = new Map();
function existsWithHash(uri, sha) {
 if (!uri || !sha || !uri.startsWith('assets/')) return false;
 if (!fileHashes.has(uri)) {
  const file = path.join(publicDir, uri);
  fileHashes.set(uri, fs.existsSync(file) ? hash(fs.readFileSync(file)) : null);
 }
 return fileHashes.get(uri) === sha;
}
function share(kind, settings) {
 const descriptor = EPShare.normalize(kind, settings);
 if (!descriptor) throw Error('Invalid share target: ' + JSON.stringify(settings));
 const url = EPShare.link(new URL(series.origin), descriptor);
 return './' + url.search + url.hash;
}
function shortDialogueLinks(dialogue) {
 return {...dialogue,
  href:share('service',{target:'dialogues',action:'dialogue',item:dialogue.id}),
  practiceHref:share('service',{target:'dialogues',action:'recall',item:dialogue.id})};
}
const shortByPattern = group(shortConversations.map(shortDialogueLinks), row=>row.after);
const bookRoute = (id, subsection = '') => '#advanced/books' + (id ? '/' + id : '') + (subsection ? '/' + subsection : '');
function mediaMatches(text, role, index) {
 return (sentenceMatches.get(sentenceKey(text)) || []).map(row => {
  const audio = Object.entries(row.recordings || {}).filter(([, track]) =>
   typeof track.text === 'string' && normalize(track.text) === normalize(row.en) && track.words?.length &&
   existsWithHash(track.path, track.sha256)).map(([voice, track]) => ({
    voice, path: track.path, sha256: track.sha256, auditoryReview: track.auditory_review || 'pending'
   }));
  const image = row.image;
  let scene;
  if (image && ['assistant-reviewed', 'visually_reviewed'].includes(image.status) && existsWithHash(image.atlas, image.sha256)) {
   scene = {id: image.id, path: image.atlas, cell: image.cell, columns: image.columns, rows: image.rows, review: image.status};
  }
  return {role, index, id: row.id, en: row.en, ar: row.ar, audio, ...(scene ? {scene} : {})};
 });
}
function matchTurns(dialogue) {
 return dialogue.flatMap(([, text], index) => (turns.get(sentenceKey(text)) || []).map(({dialogue, line, turn}) => {
  const clip = dialogueAudio[dialogue.id];
  const exactSignature = clip && JSON.stringify(clip.signature) === JSON.stringify(dialogue.lines.map(item => [item.en, item.voice]));
  return {index, dialogueId: dialogue.id, turn, en: line.en,
   href: share('service', {target: 'dialogues', action: 'dialogue', item: dialogue.id}),
   timingVerified: Boolean(exactSignature && clip.turns?.[turn] && existsWithHash(clip.path, clip.sha256))};
 }));
}
function bridge(lessonId) {
 const item = series.dialogueBridges[lessonId];
 if (!item) return null;
 const [id, task, taskAr] = item;
 const dialogue = dialogues.find(row => row.id === id);
 if (!dialogue) throw Error('Missing companion conversation ' + id);
 const recording = dialogueAudio[id];
 const signature = JSON.stringify(dialogue.lines.map(item => [item.en, item.voice]));
 const audio = recording && JSON.stringify(recording.signature) === signature &&
  existsWithHash(recording.path, recording.sha256) ? {path:recording.path, sha256:recording.sha256} : null;
 return {id, en:dialogue.en, ar:dialogue.ar, task, taskAr, audio,
  href:share('service', {target:'dialogues', action:'dialogue', item:id}),
  practiceHref:share('service', {target:'dialogues', action:'practice', item:id})};
}
function classify(sourceId, lessonEvidence) {
 if (lessonEvidence.some(row => row.role === 'model')) return 'modeled-exact-sentence';
 if (lessonEvidence.length) return 'encountered-exact-sentence';
 if (series.sourceCorrections[sourceId]) return 'original-rule-needs-correction';
 return 'semantic-mapping-pending';
}
function practiceEvidence(lesson, example) {
 const model = sentenceKey(example);
 return lesson.practice.flatMap(([question, answer], index) => {
  const cloze = /^(?:Complete|Recall):\s*(.+?)(?:\s+\([^)]*\))?$/i.exec(question);
  if (!cloze || !/_{2,}/.test(cloze[1]) || !/^[\w’'-]+$/.test(answer)) return [];
  const completed = cloze[1].replace(/\s*\(.+?\)\s*/g, ' ').replace(/_{2,}/, answer);
  return sentenceKey(completed) === model ? [lesson.id + '/guided/' + (index + 1)] : [];
 });
}
function collect() {
 const books = series.order.map(id => structuredClone(require('../../content/curriculum/' + id + '.json')));
 const allLessons = books.flatMap(book => book.lessons);
 const lessonIds = new Set();
 const evidenceByText = new Map();
 const references = new Map();
 const patternDefinitions = new Map();
 for (const [position, lesson] of allLessons.entries()) {
  if (!/^[A-Z\d]+-\d{2}$/.test(lesson.id) || lessonIds.has(lesson.id)) throw Error('Invalid lesson ID ' + lesson.id);
  const prerequisiteLinks = series.prerequisiteLinks?.[lesson.id] || [];
  if (prerequisiteLinks.some(id => !lessonIds.has(id))) throw Error('Prerequisite must precede ' + lesson.id);
  lessonIds.add(lesson.id);
  lesson.prerequisites = [...new Set([...prerequisiteLinks, ...(position ? [allLessons[position - 1].id] : [])])];
  lesson.recycle = [1, 3, 7, 14].map(offset => allLessons[position - offset]?.id).filter(Boolean);
  lesson.grammar = (series.grammar[lesson.id] || []).map(id => {
   if (!Object.hasOwn(rules, id)) throw Error('Unknown grammar rule ' + id);
   return {id, title: rules[id].form, href: share('advanced-item', {section: 'grammar', target: id})};
  });
  lesson.corpusCandidates = Array.from(lesson.candidateRefs.matchAll(/\bCorpus\s+(\d+(?:\s*[,،]\s*\d+)*)/gi),
   ([, batch]) => (batch.match(/\d+/g) || []).map(Number)).flat();
  for (const id of new Set(lesson.corpusCandidates)) {
   if (!references.has(id)) references.set(id, []);
   references.get(id).push(lesson.id);
  }
  const texts = [];
  lesson.targetPatterns = lesson.patterns.map(([form, meaningAr, example], index) => {
   const signature = normalize(form) + '\n' + normalize(meaningAr);
   const retainedId = series.formIds?.[lesson.id]?.[index];
   if (retainedId && !/^lep-form-[a-f0-9]{16}$/.test(retainedId)) throw Error('Invalid retained form ID: ' + retainedId);
   const id = retainedId || 'lep-form-' + hash(signature).slice(0, 16);
   if (!patternDefinitions.has(id)) patternDefinitions.set(id, {id, form, meaningAr, lessons: []});
   const definition = patternDefinitions.get(id);
   if (normalize(definition.form) + '\n' + normalize(definition.meaningAr) !== signature) {
    throw Error('Form ID identifies different definitions: ' + id);
   }
   patternDefinitions.get(id).lessons.push({id: lesson.id, model: index + 1,
    gloss: Boolean(meaningAr), exactGuidedItems: practiceEvidence(lesson, example),
    retrieval: 'lesson-level', productiveTransfer: 'lesson-level', assessment: 'review-pending'});
   texts.push({role: 'model', index, text: example, pattern: id});
   const matching = new Map((sitePatterns.get(normalize(form)) || []).map(row => [row.id, {row, match:'form-exact'}]));
   const mapped = series.patternBridges[lesson.id]?.[index];
   if (mapped && !matching.has(mapped)) {
    if (!livePatternById.has(mapped)) throw Error('Pattern bridge is unavailable: ' + mapped);
    matching.set(mapped, {row:livePatternById.get(mapped),match:'related-construction'});
   }
   const related = [...matching.values()].map(({row, match}) => ({
    id:row.id, title:row.title || row.form, match, href:share('pattern', {target:row.id})
   }));
   return {id, form, meaningAr, example, related};
  });
  lesson.dialogue.forEach(([, text], index) => texts.push({role: 'dialogue', index, text}));
  texts.push({role: 'listening', index: 0, text: lesson.listening.script});
  for (const [index, text] of (lesson.reading.match(/[^.!?]+(?:[.!?]+|$)/g) || []).entries()) texts.push({role: 'reading', index, text: text.trim()});
  for (const {text, role, index, pattern} of texts) {
   const key = sentenceKey(text);
   if (!evidenceByText.has(key)) evidenceByText.set(key, []);
   evidenceByText.get(key).push({lessonId: lesson.id, role, index, ...(pattern ? {pattern} : {})});
  }
  lesson.media = texts.flatMap(({text, role, index}) => mediaMatches(text, role, index));
  lesson.dialogueEvidence = matchTurns(lesson.dialogue);
  lesson.dialogueBridge = bridge(lesson.id);
  const links = [...new Set(lesson.targetPatterns.flatMap(row => row.related.map(link=>link.id)))];
  lesson.shortConversations = links.flatMap(id=>shortByPattern.get(id)||[]);
  lesson.visualCards = (illustrations[lesson.id] || []).map(card => {
   if (!card.flag) return card;
   const svg = flags.get(card.flag);
   if (!svg) throw Error('Unknown flag in ' + lesson.id + ': ' + card.flag);
   return {label:card.label, svg};
  });
  lesson.coachHref = links.length ? share('coach-plan', {action:'route',
   plan:{version:1, patternIds:links, mode:'interactive', dialogueTier:'graded', autoNextPattern:false}}) : null;
  lesson.scaleCandidates = Object.keys(series.scales);
  lesson.reviewStatus = 'awaiting_human_review';
 }
 const archiveById = new Map(archive.flatMap(row => row.source_ids.map(id => [id, row])));
 const catalogById = new Map(catalog.map(row => [row.id,row]));
 const lessonsById = new Map(allLessons.map(lesson => [lesson.id,lesson]));
 const coverageStates = new Set(['direct','equivalent','related','needs_content','needs_decision']);
 for (const [id, decision] of Object.entries(archiveCoverage)) {
  const lesson = lessonsById.get(decision.lessonId);
  if (!archiveById.has(Number(id)) || !lesson || !coverageStates.has(decision.status) || !decision.reason?.trim() ||
   (decision.slot !== undefined && !lesson.targetPatterns[decision.slot-1])) throw Error('Invalid archive coverage decision: ' + id);
 }
 const corpus = source.map(({id, text, rule}) => {
  const ref = archiveById.get(id);
  if (!ref || normalize(text) !== normalize(ref.en) || !ref.original_rules.includes(rule)) throw Error('Original source mismatch ' + id);
  const exact = evidenceByText.get(sentenceKey(text)) || [];
  const decision = archiveCoverage[id];
  const teachingEvidence = decision?.slot ? lessonsById.get(decision.lessonId).targetPatterns[decision.slot-1] : null;
  if (decision?.status === 'direct' && !exact.some(row => row.lessonId === decision.lessonId &&
   (!teachingEvidence || row.pattern === teachingEvidence.id))) throw Error('Archive direct coverage evidence changed: ' + id);
  return {
   sourceEntryId: id, canonicalSentenceId: ref.id, duplicateOf: ref.source_ids[0] === id ? null : ref.source_ids[0],
   originalRule: rule, proposedCorrection: series.sourceCorrections[id] || null, text,
   dataFacets: {construction: ref.construction, grammar:ref.grammar, band:ref.level, purposes:ref.purposes},
   duplicateRuleVariants: ref.original_rules.length,
   repositoryPatternCandidates: ref.pattern_ids.map(id => ({id, form:catalogById.get(id)?.form || null})),
   coverage: classify(id, exact), exact,
   semanticCoverage: decision ? {...decision, ...(teachingEvidence ? {patternId:teachingEvidence.id} : {})} :
    {status:'unreviewed', ...(ref.source_ids[0] !== id ? {aliasCandidate:ref.source_ids[0]} : {})},
   pilotCandidateLessonIds: references.get(id) || [],
   editorialReview: series.sourceCorrections[id] ? 'correction-proposed' : 'pending',
   nextReview: ref.source_ids[0] !== id ? 'retain-alias-and-compare-rule' :
    exact.length ? 'verify-form-function-and-assessment' : 'check-sense-and-find-teaching-evidence'
  };
 });
 if ([...references.keys()].some(id => !archiveById.has(id))) throw Error('Unknown source reference');
 const bands={'a1':'A1','a2':'A2','b1-1':'B1','b1-2':'B1','b2-1':'B2','b2-2':'B2'};
 const assigned = new Map();
 for (const [index, book] of books.entries()) {
  const level=bands[book.id];
  const ids=[...shortByPattern.keys()].filter(id=>shortByPattern.get(id)[0].level===level);
  const split=books[index+1]&&bands[books[index+1].id]===level;
  book.conversationIndex=ids.filter((id,i)=>!assigned.has(id)&&(!split||i<Math.ceil(ids.length/2))).map(id=>{
   assigned.set(id,book.id);
   return {patternId:id,form:livePatternById.get(id).form,dialogues:shortByPattern.get(id)};
  });
  book.capstone = design.capstones[book.id];
  book.assessment ||= design.assessments[book.id];
  if (book.units.length * 4 !== book.lessons.length) throw Error('Unit length changed: ' + book.id);
  for (const [index, lesson] of book.lessons.entries()) {
   if (lesson.unit !== 1 + Math.floor(index / 4) || !lesson.readingQuestions.length || lesson.practice.some(pair => pair.length !== 2 || !pair.every(Boolean))) throw Error('Incomplete content: ' + lesson.id);
   lesson.activities = design.activities(lesson, book.level);
   lesson.activityIds = ['reading','listening','guided','recall','pair','group','writing','fluency','transfer']
    .map(kind => lesson.id + '/' + kind);
  }
 }
 if (assigned.size!==shortByPattern.size) throw Error('A platform pattern is missing from the books');
 return {books, corpus, patterns: [...patternDefinitions.values()]};
}
module.exports = {collect, series, hash, bookRoute};
