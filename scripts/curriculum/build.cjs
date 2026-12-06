const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { bookRoute, collect, hash, series } = require('./model.cjs');
const { escape, render, route } = require('./print.cjs');
const { bookVisuals } = require('./visuals.cjs');

const top = path.resolve(__dirname, '../..');
const work = path.join(top, '.local/curriculum-build');
const output = path.join(top, 'public/course-books');
const reports = path.join(work, 'reports');
const scratch = path.join(work, 'stage');
const docs = path.join(top, 'docs/curriculum');
for (const dir of [scratch, reports, output]) fs.mkdirSync(dir, {recursive: true});
const python = process.env.LEP_PYTHON || 'python';
const chrome = process.env.LEP_CHROME || 'chromium';
const pdfTools = path.join(__dirname, 'pdf-tools.py');
const args = process.argv.slice(2);
const sample = args.includes('--sample');
const selected = sample ? ['pre-a1','c2-2'] : series.order;
function run(command, arguments_, options = {}) {
 const result = spawnSync(command, arguments_, {encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...options});
 if (result.error) throw result.error;
 if (result.status !== 0) throw Error(command + ' failed: ' + result.stderr);
 return result.stdout;
}
function writeJson(file, body) {
 fs.writeFileSync(file, JSON.stringify(body) + '\n');
}
function currentSourceCommit() {
 const sources = ['content/curriculum','scripts/curriculum','public/source.json','public/source-corpus.json',
  'public/pattern-catalog.json','public/grammar-study.json','public/pattern-conversations.json','public/dialogues.json',
  'public/dialogue-audio.json','public/conversation-scenes.json','public/pilot.json','public/expansion-media.json',
  'public/supplement.json','public/share-model.js','public/assets',':(exclude)scripts/curriculum/browser-qa.cjs'];
 const status = spawnSync('git',['status','--porcelain','--',...sources],{cwd:top,encoding:'utf8'});
 if (status.status !== 0 || status.stdout.trim()) return null;
 const revision = spawnSync('git',['rev-parse','HEAD'],{cwd:top,encoding:'utf8'});
 return revision.status === 0 ? revision.stdout.trim() : null;
}
const {books, corpus, patterns} = collect();
const chosen = books.filter(book => selected.includes(book.id));
const stages = ['', 'practice', 'listen', 'talk'];
async function build() {
 const startedAt = !sample ? currentSourceCommit() : null;
 const urls = chosen.flatMap(book => book.lessons.flatMap(lesson => stages.map(stage => route(lesson.id, stage))));
 const qrs = new Map(JSON.parse(run(python, [pdfTools, 'qr'], {input: JSON.stringify(urls)})).map((row, index) => [urls[index], row]));
 const manifest = {schema: 1, edition: series.edition, editionDate: series.editionDate, review: series.status, books: []};
 const notebookBooks = [];
 const progression = [];
 for (const book of chosen) {
  console.log('Rendering ' + book.id);
  const index = series.order.indexOf(book.id);
  const visuals = await bookVisuals(book,index);
  const {html, pageCount, palette} = render(book, qrs, index, visuals);
  const htmlPath = path.join(scratch, book.id+'.html');
  const pdf = path.join(scratch, book.id+'.pdf');
  fs.writeFileSync(htmlPath, html);
  run(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking',
   '--user-data-dir='+path.join(work, 'chrome-print'), '--no-pdf-header-footer', '--print-to-pdf='+pdf,
   pathToFileURL(htmlPath).href], {timeout: 90000});
  // Keep byte offsets intact while making Chromium's volatile date fields edition-stable.
  const printed = fs.readFileSync(pdf).toString('latin1').replace(
   /(\/(?:CreationDate|ModDate) \(D:)\d{14}(\+00'00'\))/g, (_, prefix, suffix) =>
    prefix + series.editionDate.replace(/-/g, '') + '000000' + suffix);
  fs.writeFileSync(pdf, Buffer.from(printed, 'latin1'));
  const pageReport = JSON.parse(run(python, [pdfTools, 'inspect', pdf]))[pdf];
  const anchorPages = new Map(pageReport.flatMap((page, index) => page.anchors.map(id => [id, index + 1])));
  const pageOf = (id, expected) => {
   const actual = anchorPages.get(id);
   if (!actual || (expected !== undefined && expected !== actual)) throw Error(`Invalid PDF destination ${book.id}/${id}`);
   return actual;
  };
  const actualLinks = new Set(pageReport.flatMap(row => row.uris));
  const expectedLinks = book.lessons.flatMap(lesson => stages.map(stage => route(lesson.id, stage)));
  if (pageReport.length !== pageCount || pageReport.some(page => !page.chars || page.replacement > 0) ||
      expectedLinks.some(url => !actualLinks.has(url))) {
   throw Error(book.id + ' page, text or link verification failed. Expected '+pageCount+' pages, got '+pageReport.length+
    '; blank '+pageReport.filter(page=>!page.chars).length+'; replacement '+pageReport.reduce((n,p)=>n+p.replacement,0)+
    '; missing '+expectedLinks.filter(url=>!actualLinks.has(url)).length);
  }
  const bytes = fs.readFileSync(pdf);
  const sha256 = hash(bytes);
  const pdfName = book.id + '-' + sha256.slice(0, 12) + '.pdf';
  const coverSvg = palette.block.replace('</svg>',
   '<g fill="white" font-family="Arial,sans-serif"><text x="46" y="86" font-size="21">LEARN ENGLISH PATTERNS</text>'+
   '<text x="46" y="237" font-size="97" font-weight="bold">'+escape(book.level)+'</text>'+
   '<text x="46" y="314" font-size="26">'+escape(book.title)+'</text></g></svg>');
  const coverName = book.id + '-' + hash(coverSvg).slice(0,12) + '.svg';
  const detailBody = JSON.stringify({
   id:book.id, capstone:book.capstone, conversationIndex:book.conversationIndex.map(({form,patternId,dialogues})=>({
    form,patternId,dialogues:dialogues.map(({id,tier,href,practiceHref})=>({id,tier,href,practiceHref}))
   })),
   lessons:book.lessons.map(({id,title,titleAr,outcomeAr,vocab,targetPatterns,grammar_en,grammar_ar,learningNoteAr,contrast,grammar,
    dialogue,dialogueEvidence,dialogueBridge,shortConversations,reading,readingQuestions,listening,practice,pair,write,sound,activities,recycle,media,coachHref}) => ({
    id,title,titleAr,outcomeAr,vocab,targetPatterns,grammar_en,grammar_ar,learningNoteAr,contrast,grammar,dialogue,dialogueEvidence,dialogueBridge,
    reading,readingQuestions,listening,practice,pair,write,sound,activities,recycle,coachHref,shortConversations,
    media:media.filter(row=>row.role==='model'||row.role==='listening')
   }))
  })+'\n';
  const detailName = book.id+'-'+hash(detailBody).slice(0,12)+'.json';
  const units = book.units.map(({id, title, titleAr, outcome, reviewPage}, index) => ({
   id, title, titleAr, outcome, reviewPage, lessons: book.lessons.filter(lesson => lesson.unit === index+1).map(({
    id, title, titleAr, page, practicePage, grammar, targetPatterns
   }) => ({id, title, titleAr, page, practicePage, grammar: grammar.map(rule => rule.id),
    patternIds: [...new Set(targetPatterns.flatMap(pattern => pattern.related.map(link => link.id)))]}))
  }));
  for (const lesson of book.lessons) progression.push({
   bookId: book.id, unitId: book.units[lesson.unit-1].id, lessonId: lesson.id, level: book.level, outcomeAr: lesson.outcomeAr,
   scaleCandidates: lesson.scaleCandidates, prerequisites: lesson.prerequisites, targetPatternIds: lesson.targetPatterns.map(row => row.id),
   repositoryPatterns: lesson.targetPatterns.flatMap(row=>row.related.map(({id,match})=>({localForm:row.id,id,match}))),
   grammarIds: lesson.grammar.map(row => row.id), vocabulary: lesson.vocab.map(row => row[0]), recycleLessons: lesson.recycle,
   reviewDays: series.scheduleDays, activityIds: lesson.activityIds, media: lesson.media, dialogueEvidence: lesson.dialogueEvidence,
   dialogueBridge: lesson.dialogueBridge,
   shortConversations:lesson.shortConversations.map(({id,tier,href,practiceHref})=>({id,tier,href,practiceHref})),
   coachHref: lesson.coachHref,
   hasRecordedListening: lesson.media.some(row => row.role === 'listening' && row.audio.length > 0),
   route: bookRoute(lesson.id), printPage: lesson.page, reviewStatus: lesson.reviewStatus
  });
  const assessmentPage = pageOf('assessment');
  const extendedReadings = (book.extendedReadings || []).map(({title,ar},index) => ({
   title,titleAr:ar,page:pageOf('reading-'+(index+1)),keysPage:pageOf('reading-key-'+(index+1)),
  }));
  manifest.books.push({id:book.id, level:book.level, title:book.title, titleAr:book.titleAr, pages:pageCount, units,
   edition:series.edition, bytes:bytes.length, sha256, cover:'course-books/'+coverName, pdf:'course-books/'+pdfName,
   data:'course-books/'+detailName, keysPage:book.keysPage, conversationPage:book.conversationPage||null,
   assessmentPage, extendedReadings,
  });
  notebookBooks.push({
   id:book.id, level:book.level, title:book.title, titleAr:book.titleAr, pdf:`public/course-books/${pdfName}`, sha256,
   pages:pageReport.length, bytes:bytes.length,
   units:book.units.map((unit,index) => ({
    id:unit.id, title:unit.title, titleAr:unit.titleAr, outcome:unit.outcome,
    reviewPage:pageOf(unit.id, unit.reviewPage), keysPage:pageOf('key-'+unit.id),
    lessons:book.lessons.filter(lesson => lesson.unit === index+1).map(lesson => ({
     id:lesson.id, title:lesson.title, titleAr:lesson.titleAr,
     startPage:pageOf(lesson.id, lesson.page), endPage:pageOf(lesson.id+'-practice', lesson.practicePage),
     outcomeAr:lesson.outcomeAr, skills:['reading','listening','writing','speaking','interaction'],
     descriptorCandidates:lesson.scaleCandidates, prerequisites:lesson.prerequisites,
     reviewLessons:lesson.recycle, patterns:lesson.targetPatterns.map(({id,form,meaningAr,example}) => ({id,form,meaningAr,example})),
     grammar:lesson.grammar, vocabulary:lesson.vocab.map(([en]) => en),
    })),
   })),
   assessmentPage, capstonePage:pageOf('capstone'), assessmentKeysPage:pageOf('assessment-keys'),
   conversationLabPages:[...anchorPages].filter(([id]) => /^conversation-lab-\d+$/.test(id)).map(([, page]) => page),
   extendedReadings,
  });
  fs.copyFileSync(pdf, path.join(scratch, pdfName));
  fs.writeFileSync(path.join(scratch, coverName), coverSvg);
  fs.writeFileSync(path.join(scratch, detailName), detailBody);
  writeJson(path.join(reports, book.id+'.json'), pageReport);
 }
 if (!sample) {
  const manifestPath = path.join(top,'public/course-books.json');
  const previous = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath,'utf8')) : null;
  const names = manifest.books.flatMap(book => [book.pdf,book.cover,book.data].map(file=>path.basename(file)));
  for (const file of names) fs.copyFileSync(path.join(scratch,file),path.join(output,file));
  fs.mkdirSync(docs,{recursive:true});
  writeJson(path.join(docs,'progression.json'), progression);
  writeJson(path.join(docs,'corpus-coverage.json'), corpus);
  writeJson(path.join(docs,'target-forms.json'), patterns);
  const sourceCommit = startedAt === currentSourceCommit() ? startedAt : null;
  const notebookIndex = path.join(docs,'notebooklm-index.json');
  const provenance = {schema:1,edition:series.edition,editionDate:series.editionDate,review:series.status,sourceCommit};
  writeJson(notebookIndex,{...provenance,pageNumbering:'1-based physical PDF pages',books:notebookBooks});
  writeJson(path.join(docs,'release-manifest.json'),{
   ...provenance, bookCount:notebookBooks.length, lessonCount:progression.length,
   unitCount:notebookBooks.reduce((count,book) => count+book.units.length,0),
   pageCount:notebookBooks.reduce((count,book) => count+book.pages,0),
   files:notebookBooks.map(({id,pdf,pages,bytes,sha256}) => ({bookId:id,path:pdf,pages,bytes,sha256})),
   notebookIndex:{path:'docs/curriculum/notebooklm-index.json',sha256:hash(fs.readFileSync(notebookIndex))},
  });
  const retired = new Set([...(previous?.retiredFiles || []), ...(previous?.books || []).flatMap(book=>[book.pdf,book.cover,book.data])]);
  manifest.retiredFiles = [...retired].filter(url=>/^course-books\/[a-z0-9.-]+\.(?:pdf|json|svg)$/.test(url) && !names.includes(path.basename(url)));
  writeJson(manifestPath, manifest);
  manifest.retiredFiles = manifest.retiredFiles.filter(url => {
   try {
    fs.rmSync(path.join(output,path.basename(url)), {force:true});
    return false;
   } catch (error) {
    if (!['EBUSY','EPERM'].includes(error.code)) throw error;
    console.warn('Retained older file in use: '+url);
    return true;
   }
  });
  if (!manifest.retiredFiles.length) delete manifest.retiredFiles;
  writeJson(manifestPath, manifest);
 }
 console.log(JSON.stringify({sample, books:manifest.books.map(({id,pages,bytes})=>({id,pages,bytes}))}));
}
build().catch(error=>{console.error(error);process.exitCode=1});
