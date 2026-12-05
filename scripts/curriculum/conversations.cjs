const fs = require('node:fs');
const path = require('node:path');
const series = require('../../content/curriculum/series.json');
const { normalize } = require('../../public/vocabulary-core.js');
const legacy = require('../../public/dialogues.json').dialogues;
const course = ['pilot','expansion-media'].map(name => require('../../public/'+name+'.json'));
const initialTranslations = require('../../content/curriculum/conversation-translations.json');
const illustrations = require('../../content/curriculum/illustrations.json');
const sentenceRows = course.flatMap(data => data.sentences);
const patterns = new Map(course.flatMap(data => data.patterns.map(pattern => [pattern.id, pattern.form])));
const ignore = new Set('the this that these those are you your and but with from for then they them there have what when where about before after would could says saying just really think more some know want need good time make have been does doing do not something going people person adult man woman young small large'.split(' '));

function key(text) {
 return normalize(text).replace(/[.!?]+$/, '').trim();
}

function keywords(text) {
 return new Set((key(text).match(/[a-z]{4,}/g)||[]).map(word=>word.replace(/s$/,'')).filter(word=>!ignore.has(word)));
}

function bestPhoto(lesson,photos){
 const title=keywords(lesson.title);
 const query=keywords(lesson.title+' '+lesson.dialogue.map(([,text])=>text).join(' '));
 let best=null;
 for(const photo of photos){
  const overlap=[...photo.words].filter(word=>query.has(word));
  const topical=overlap.filter(word=>title.has(word)).length;
  if(!topical||overlap.length<2)continue;
  const score=topical*3+overlap.length+Number(photo.reviewed)*.5;
  if(!best||score>best.score)best={id:photo.id,score};
 }
 return best?.id;
}

function conversations() {
 const exact = new Map();
 function add(line, ids) {
  const id = key(line.en);
  const previous = exact.get(id) || {patterns:new Set()};
  ids.forEach(pattern => previous.patterns.add(pattern));
  previous.ar ||= line.ar;
  if (line.image?.atlas) previous.scene ||= line.id;
  exact.set(id, previous);
 }
 for (const dialogue of legacy) for (const line of dialogue.lines) add(line, line.patterns);
 for (const dialogue of require('../../public/pattern-conversations.json').dialogues) for (const line of dialogue.lines) add(line,line.patterns);
 for (const sentence of require('../../public/supplement.json').sentences) add(sentence,[sentence.pattern_id]);
 for (const sentence of sentenceRows) add(sentence, [sentence.pattern_id]);
 const photos=sentenceRows.filter(row=>row.image?.atlas&&row.image.status!=='withheld').map(row=>({id:row.id,
  words:keywords(row.en+' '+row.scene_description),reviewed:['assistant-reviewed','visually_reviewed'].includes(row.image.status)}));
 const fixedForms=[...patterns].flatMap(([id,form])=>{
  const prefix=key(form.split(/\s+\+\s+/)[0]);
  return /^[a-z]+(?:['’][a-z]+)?(?: [a-z]+(?:['’][a-z]+)?){2,}$/.test(prefix) ? [[id,prefix]] : [];
 });
 const rows = [];
 for (const bookId of series.order) {
  const book = require('../../content/curriculum/'+bookId+'.json');
  const level = book.level.split('.')[0];
  const tier = ['Pre-A1','A1','A2'].includes(level) ? 1 : 3;
  for (const lesson of book.lessons) {
   const id = 'book-'+lesson.id.toLowerCase();
   const candidates = [...new Set(Object.values(series.patternBridges[lesson.id] || {}).filter(id => patterns.has(id)))];
   const prefixes = [...fixedForms,...candidates.flatMap(id => {
    const prefix = key(patterns.get(id).split(/\s+\+\s+/)[0]);
    return /^[a-z]+(?:['’][a-z]+)?(?: [a-z]+(?:['’][a-z]+)?)+$/.test(prefix) ? [[id,prefix]] : [];
   })];
   const speakers = [...new Set(lesson.dialogue.map(([speaker]) => speaker))];
   const translations = initialTranslations[lesson.id];
   if (translations && translations.length !== lesson.dialogue.length) throw Error('Translation count for '+lesson.id);
   let sceneId;
   const lines = lesson.dialogue.map(([speaker,en],index) => {
    const text = key(en);
    const sentence = exact.get(text);
    const segments = en.split(/[.!?]+\s*/).filter(Boolean).map(key);
    sceneId ||= sentence?.scene || segments.map(segment=>exact.get(segment)?.scene).find(Boolean);
    const ids = new Set([...sentence?.patterns || [], ...segments.flatMap(segment => [...exact.get(segment)?.patterns || []])]);
    for (const [pattern,prefix] of prefixes) if (segments.some(segment => segment===prefix || segment.startsWith(prefix+' '))) ids.add(pattern);
    return {speaker, voice:speakers.indexOf(speaker)%2 ? 'female' : 'male', en,
     ar:translations?.[index] || sentence?.ar || '', patterns:[...ids].filter(pattern => patterns.has(pattern))};
   });
   sceneId ||= bestPhoto(lesson,photos);
   const illustration=!sceneId&&illustrations[lesson.id]?.[0];
   const target = lines.findIndex(line => line.patterns.length);
   const audioTitle=lesson.title.split(/\s+/).some(word=>!/[a-z\d]/i.test(word)) ?
    lesson.title.replace(/\s+\/\s+/g,' or ').replace(/…/g,'').replace(/\s+\.{2,}$/,'') : null;
   rows.push({id,bookId,lessonId:lesson.id,level,tier,category:'daily',en:lesson.title,ar:lesson.titleAr,
    ...(audioTitle?{audioTitle}:{}),
    contextAr:lesson.outcomeAr,after:lines[target]?.patterns[0] || null,targetTurn:Math.max(target,0),
    ...(sceneId ? {sceneId,sceneReview:'pending-context-review'} : illustration ? {illustration} : {}),
    translationReview:lines.every(line => line.ar)?'pending':'partial',lines:lines.map(line => ({...line,...(sceneId?{scene:sceneId}:{})}))});
  }
 }
 return {schema:1,dialogues:rows};
}

module.exports = conversations;
if (require.main === module) {
 const data = conversations();
 fs.writeFileSync(path.resolve(__dirname,'../../public/curriculum-conversations.json'), JSON.stringify(data)+'\n');
 console.log(`${data.dialogues.length} textbook conversations`);
}
