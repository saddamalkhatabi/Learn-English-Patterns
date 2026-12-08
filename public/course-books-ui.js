const courseBooksRoot = '#advanced/books';
const courseGrammarRoot = '#advanced/grammar';
const courseBooksProgressKey = 'patterns-course-books-progress-v1';
const courseBooksReviewDays = [1,3,7,14];
let courseBooksManifestRequest;
const courseBooksRequests = new Map();

// A running server can still serve the previous startup HTML during a rolling release.
for (const file of ['course-books.css','pattern-dialogues.css']) {
 if (document.head.querySelector(`link[rel="stylesheet"][href="${file}"]`)) continue;
 const stylesheet = document.createElement('link');
 stylesheet.rel = 'stylesheet';
 stylesheet.href = file;
 const compatibility = document.head.querySelector('link[href="responsive-compat.css"]');
 document.head.insertBefore(stylesheet,compatibility);
}

function courseBooksRoute() {
 const prefix = courseBooksRoot + '/';
 if (location.hash === courseBooksRoot) return {id:'', part:''};
 if (!location.hash.startsWith(prefix)) return null;
 const [id, part = '', ...extra] = location.hash.slice(prefix.length).split('/');
 return {id, part, invalid: !id || extra.length > 0 || !['', 'practice', 'listen', 'talk', 'recall'].includes(part)};
}

function courseBooksManifest() {
 if (!courseBooksManifestRequest) courseBooksManifestRequest = epFetchJSON('course-books.json').then(data => {
  if (data?.schema !== 1 || !Array.isArray(data.books)) throw Error('Course books catalog');
  return data;
 }).catch(error => {
  courseBooksManifestRequest = null;
  throw error;
 });
 return courseBooksManifestRequest;
}

function courseBookData(path) {
 if (!courseBooksRequests.has(path)) courseBooksRequests.set(path, epFetchJSON(path).catch(error => {
  courseBooksRequests.delete(path);
  throw error;
 }));
 return courseBooksRequests.get(path);
}

function courseBooksProgress() {
 try {
  const data = JSON.parse(localStorage.getItem(courseBooksProgressKey) || '{}');
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
 } catch { return {}; }
}

function courseBookRecord(id, field, outcome) {
 const progress = courseBooksProgress();
 const now = Date.now();
 const prior = progress[id];
 if (field === 'reviewed') {
  const due = courseBookReviewDue(prior);
  if (!due || due > now || !['independent','supported','needs-practice'].includes(outcome)) return false;
 }
 const record = {...prior, [field]: now};
 if (field === 'reviewed') {
  record.reviewOutcome = outcome;
  if (outcome === 'independent') record.reviewStep = (prior.reviewStep || 0) + 1;
 }
 progress[id] = record;
 try { localStorage.setItem(courseBooksProgressKey, JSON.stringify(progress)); return true; }
 catch { return false; }
}
function courseBookReviewDue(record) {
 const day = courseBooksReviewDays[record?.reviewStep ?? 0];
 return day && record?.completed ? Math.max(record.completed+day*86400000,(record.reviewed || 0)+86400000) : null;
}

function courseBookNav(books) {
 const library = !books && location.hash===courseBooksRoot ? '#advanced' : courseBooksRoot;
 return `<nav class="course-books-nav" aria-label="${T('المسار المنهجي','Structured curriculum')}" data-no-instant-lookup>
  <a class="secondary" ${books ? 'aria-current="page"' : ''} href="${library}">${T('الكتب والمنهج الدراسي','Books and curriculum')}</a>
  <a class="secondary" ${books ? '' : 'aria-current="page"'} href="${courseGrammarRoot}" data-course-grammar>${T('مستويات القواعد','Grammar levels')}</a>
 </nav>`;
}

function coursePathHero() {
 return `<section class="advanced-library-hero course-path-hero" aria-labelledby="course-path-heading">
  <div><h1 id="course-path-heading">${T(...EPAdvancedReference.pathTitle)}</h1>
   <p>${T('تابع الدروس والكتب عبر 11 دورة، أو اختر مستواك في القواعد وانتقل إلى الشرح والتمارين والاختبارات.','Follow the lessons and books across 11 courses, or choose a grammar level to study rules, practise and take tests.')}</p>
   <div class="buttonrow" data-no-instant-lookup>
    <a class="primary" href="${courseBooksRoot}" data-course-library>${T('المنهج والكتب','Curriculum and books')}</a>
    <a class="secondary" href="${courseGrammarRoot}" data-course-grammar>${T('مستويات القواعد','Grammar levels')}</a>
   </div>
  </div>
  <img src="assets/home/vocabulary.webp" width="480" height="260" alt="" decoding="async">
 </section>`;
}

function courseBookLink(id, label, fromShare = false) {
 const base = fromShare ? './' : '';
 return `<a href="${base}${courseBooksRoot}/${H(id)}">${H(label)}</a>`;
}

function courseBookPDFLink(book, page = 1, label) {
 return `<a ${label?'':'class="secondary" data-course-preview'} href="${H(book.pdf)}#page=${page}" data-course-book="${H(book.id)}" data-pdf-title="${H(T(book.titleAr,book.title))}">${label || T('قراءة PDF','Read PDF')}</a>`;
}

function courseBookActions(book, page = 1) {
 const pdf = H(book.pdf);
 return `<div class="buttonrow course-book-actions" data-no-instant-lookup>
  ${courseBookPDFLink(book,page)}
  <a class="secondary" href="${pdf}" download="${H('LEP-'+book.level+'-'+book.edition+'.pdf')}">${T('تنزيل PDF','Download PDF')}</a>
  <button class="secondary" data-course-offline="${H(book.id)}" type="button">${T('حفظ الكتاب دون اتصال','Save book offline')}</button>
  <button class="textlink" data-course-remove="${H(book.id)}" type="button">${T('إزالة نسخة هذا الإصدار من الجهاز','Remove this edition from device')}</button>
 </div><p role="status" data-course-status></p>`;
}

function courseBookEditionNotice(review) {
 return review==='approved'?T('إصدار معتمد للاستخدام الداخلي','Approved for internal use'):
  T('نسخ مرشحة للإصدار الداخلي، بانتظار المراجعة البشرية.','Internal release candidates awaiting human review.');
}
function courseBooksLibrary(books, review) {
 const progress = courseBooksProgress();
 const lessons = books.flatMap(book => book.units.flatMap(unit => unit.lessons));
 const current = lessons.filter(lesson => progress[lesson.id]?.visited).sort((a,b) => progress[b.id].visited - progress[a.id].visited)[0];
 const due = lessons.filter(lesson=>{
  const time=courseBookReviewDue(progress[lesson.id]);
  return time && time<=Date.now();
 });
 return `<section aria-labelledby="course-books-heading">
  <div class="course-books-intro">
   <h2 tabindex="-1" id="course-books-heading">${T('الكتب والمنهج الدراسي','Books and curriculum')}</h2>
   <small>${courseBookEditionNotice(review)}</small>
  </div>
  ${current ? `<p>${T('استئناف آخر درس','Resume last lesson')} · ${courseBookLink(current.id,T(current.titleAr,current.title))}</p>` : ''}
  ${due.length ? `<details><summary>${T(`مراجعة مستحقة · ${due.length}`,`Reviews due · ${due.length}`)}</summary>
   <ul>${due.map(lesson=>`<li><a href="${courseBooksRoot}/${H(lesson.id)}/recall">${H(T(lesson.titleAr,lesson.title))}</a></li>`).join('')}</ul></details>` : ''}
  <div class="course-books-grid">${books.map(book => {
   const members = book.units.flatMap(unit=>unit.lessons);
   const practiced = members.filter(lesson=>progress[lesson.id]?.completed).length;
   return `<article class="panel course-book-card">
    <img src="${H(book.cover)}" width="600" height="850" loading="lazy" alt="">
    <div><bdi class="course-book-level">${H(book.level)}</bdi>
    <h3>${courseBookLink(book.id,T(book.titleAr,book.title))}</h3>
    <small>${T(`${members.length} درسًا · ${book.pages} صفحة`,`${members.length} lessons · ${book.pages} pages`)}</small>
    ${practiced ? `<small>${T(`أكملت ${practiced} من ${members.length} بالتقييم الذاتي`,`Self-reported completion ${practiced} of ${members.length}`)}</small>` : ''}
    </div>
    <div class="course-book-card-actions" data-no-instant-lookup>
     <a class="primary" href="${courseBooksRoot}/${H(book.id)}">${T('الدروس والفهرس','Lessons and contents')}</a>
     ${courseBookPDFLink(book)}
     <a class="textlink" href="${H(book.pdf)}" download>${T('تنزيل','Download')}</a>
    </div></article>`;
  }).join('')}</div>
 </section>`;
}

function courseBooksContents(book, detail, review) {
 const progress = courseBooksProgress();
 const units = book.units.map(unit => `<details class="panel" open>
  <summary>${H(T(unit.titleAr,unit.title))}</summary>
  <p lang="en" dir="ltr">${H(unit.outcome)}</p><ol>${unit.lessons.map(lesson => `<li>
   ${courseBookLink(lesson.id,T(lesson.titleAr,lesson.title))}
   <small><bdi>${H(lesson.id)}</bdi> · ${T('ص','p.')} ${lesson.page}
   ${progress[lesson.id]?.completed ? ' · '+T('أُكمل ذاتيًا','Self-reported complete') : ''}</small></li>`).join('')}</ol>
  ${courseBookPDFLink(book,unit.reviewPage,T('مراجعة الوحدة في PDF','Unit review in PDF'))}
 </details>`).join('');
 return `<p><a href="${courseBooksRoot}">${T('كل الكتب','All books')}</a></p>
  <h1 tabindex="-1" id="course-books-heading">${H(T(book.titleAr,book.title))} · <bdi>${H(book.level)}</bdi></h1>
  <p>${courseBookEditionNotice(review)} · <bdi>${H(book.edition)}</bdi>
  ${progress[book.id]?.opened ? ' · '+T('فُتح الملف على هذا الجهاز','PDF opened on this device') : ''}</p>
  ${courseBookActions(book)}
  <p><a class="primary" href="${courseBooksRoot}/${H(book.id)}/talk">${T('استمع إلى محادثات هذا الكتاب','Listen to this book’s conversations')}</a></p>
  <p>${courseBookPDFLink(book,book.keysPage,T('المفاتيح ونصوص الاستماع','Answer keys and listening scripts'))}
  · ${courseBookPDFLink(book,book.keysPage-1,T('مهمة الأداء المستقل','Independent performance task'))}
  ${book.assessmentPage?' · '+courseBookPDFLink(book,book.assessmentPage,T('اختبار الكتاب في PDF','Book assessment in PDF')):''}
  ${book.conversationPage?' · '+courseBookPDFLink(book,book.conversationPage,T('مختبر المحادثات في الكتاب','Conversation lab in PDF')):''}</p>
  ${book.extendedReadings?.length ? `<h2>${T('قراءات موسّعة','Extended readings')}</h2>
   <ul>${book.extendedReadings.map(item=>`<li>${courseBookPDFLink(book,item.page,H(T(item.titleAr,item.title)))}</li>`).join('')}</ul>` : ''}
  <h2>${T('الوحدات والدروس','Units and lessons')}</h2>
  <div class="course-book-toc">${units}</div>
  ${detail.conversationIndex?.length?`<details class="panel"><summary>${T('مختبر المحادثات · استمع وطبّق','Conversation lab · listen and use')}</summary>
  <ul class="course-dialogue-index">${detail.conversationIndex.map(item=>`<li><strong lang="en" dir="ltr">${H(item.form)}</strong>
  ${item.dialogues.map(row=>`<a href="${H(row.href)}">${H(patternDialogueTierLabel(row.tier))}</a>
  <a href="${H(row.practiceHref)}">${T('استرجع الدور','Recall the role')} ${row.tier}</a>`).join('')}</li>`).join('')}</ul></details>`:''}
  <details class="panel"><summary>${T('مهمة الأداء الختامية','Final performance task')} · <bdi>${H(T(detail.capstone.ar,detail.capstone.en))}</bdi></summary>
  <ol lang="en" dir="ltr">${detail.capstone.tasks.map(task=>'<li>'+H(task)+'</li>').join('')}</ol>
  <h3>${T('بطاقات الموقف','Situation cards')}</h3><ul lang="en" dir="ltr">
  ${detail.capstone.stimuli.map(card=>'<li>'+H(card)+'</li>').join('')}</ul><p lang="en" dir="ltr">${H(detail.capstone.transfer)}</p></details>`;
}

function courseBookAudio(media) {
 const audio = media?.audio[0];
 return audio ? `<div><audio controls preload="none" src="${H(audio.path)}"></audio>
 <small>${audio.auditoryReview === 'pending' ? T('التسجيل مطابق نصيًا وبانتظار مراجعة سمعية.','Text matched. Auditory review pending.') : ''}</small></div>` : '';
}

function courseBookQuestions(title, pairs) {
 return `<h3>${title}</h3><ol lang="en" dir="ltr">${pairs.map(([question]) => '<li>'+H(question)+'</li>').join('')}</ol>
  <details><summary>${T('اظهر نموذج الإجابة','Reveal sample answers')}</summary><ol lang="en" dir="ltr">${pairs.map(([,answer]) => '<li>'+H(answer)+'</li>').join('')}</ol></details>`;
}

function courseBookRecall(lesson, due) {
 const guidance = T('أجب شفهيًا أو في دفتر. حاول التعبير بالإنجليزية عن كل معنى في موقف مناسب، ثم قارن إجابتك بالمثال.',
  'Answer aloud or in a notebook. Express each meaning in English in a suitable situation, then compare your answer with the example.');
 return `<section class="panel" data-course-recall-panel><h2>${T('استرجاع من الذاكرة','Recall from memory')}</h2>
  <p>${guidance}</p>
  <ol>${lesson.targetPatterns.map(({meaningAr}) => `<li lang="ar" dir="rtl">${H(meaningAr)}</li>`).join('')}</ol>
  <button type="button" class="secondary" data-course-reveal>${T('حاولت. اعرض الأمثلة.','I tried. Show examples.')}</button>
  <div hidden data-course-recall-examples>
   <h3 tabindex="-1">${T('أمثلة للمقارنة','Examples for comparison')}</h3>
   <ol lang="en" dir="ltr">${lesson.targetPatterns.map(({form,example}) =>
    `<li><strong>${H(form)}</strong><p>${H(example)}</p></li>`).join('')}</ol>
   ${due && due <= Date.now() ? `<p>${T('قيّم محاولتك قبل كشف الأمثلة.','Rate your attempt before you revealed the examples.')}</p>
   <div class="buttonrow">${[
    ['independent','استرجعت دون مساعدة','Recalled without help'],
    ['supported','احتجت إلى مساعدة','Needed help'],
    ['needs-practice','أحتاج إلى تدريب','Need more practice'],
   ].map(([outcome,ar,en]) => `<button type="button" class="secondary" data-course-review="${H(lesson.id)}" data-course-outcome="${outcome}">${T(ar,en)}</button>`).join('')}</div>` : ''}
  </div></section>`;
}
function courseBookTalk(lesson) {
 const rows=lesson.shortConversations||[];
 const linkedPatterns = [...new Map(lesson.targetPatterns.flatMap(target => target.related.map(row=>[row.id,target.form]))).entries()];
 return `<section class="panel"><h2>${T('محادثة الكتاب','Book conversation')}</h2>
  <div id="book-dialogue-player" data-dialogue-player><ul lang="en" dir="ltr">${lesson.dialogue.map(([speaker,text])=>`<li><b>${H(speaker)}</b> ${H(text)}</li>`).join('')}</ul></div>
  <p lang="ar" dir="rtl">${H(lesson.pair)}</p>
  ${rows.length?`<h3>${T('النمط نفسه على الموقع','Use the same construction on the site')}</h3>
   ${linkedPatterns.filter(([id])=>rows.some(row=>row.after===id)).map(([id,form])=>`<section class="course-dialogue-set">
   <h4 lang="en" dir="ltr">${H(form)}</h4><div class="course-dialogue-cards">${rows.filter(row=>row.after===id).map(row=>`<article><h5>${H(patternDialogueTierLabel(row.tier))}</h5>
    <p><strong lang="en" dir="ltr">${H(row.en)}</strong></p>
    <div class="buttonrow"><a class="secondary" href="${H(row.href)}">${T('استمع إلى المحادثة','Listen to the exchange')}</a>
     <a class="secondary" href="${H(row.practiceHref)}">${T('أدِّ دورك من الذاكرة','Recall your role')}</a></div></article>`).join('')}</div></section>`).join('')}`:''}
  ${lesson.dialogueBridge?`<p><a href="${H(lesson.dialogueBridge.href)}">${H(T(lesson.dialogueBridge.ar,lesson.dialogueBridge.en))} · ${T('المحادثة الممتدة','Extended conversation')}</a></p>`:''}
  </section>`;
}

function bookConversationIndex(book) {
 const items=PILOT?.dialogues.filter(dialogue=>dialogue.bookId===book.id)||[];
 return `<section aria-labelledby="course-books-heading" class="panel">
  <p><a href="${courseBooksRoot}/${H(book.id)}">${H(T(book.titleAr,book.title))}</a></p>
  <h1 id="course-books-heading" tabindex="-1">${T('محادثات الكتاب','Book conversations')} · <bdi>${H(book.level)}</bdi></h1>
  <p>${T(`${items.length} محادثة بترتيب الدروس.`,`${items.length} conversations in lesson order.`)}</p>
  ${items.some(row=>row.audio)?`<button class="primary" type="button" onclick="playBookConversations('${H(book.id)}')">${T('شغّل محادثات الكتاب بالترتيب','Play the book’s conversations in order')}</button>`:''}
  <div id="book-dialogue-player" data-dialogue-player></div>
  <img class="course-dialogue-qr" src="curriculum-qr-${H(book.id)}.svg" width="112" height="112" alt="${T('رمز QR لمحادثات هذا الكتاب','QR code for this book’s conversations')}">
  <ol>${items.map(dialogue=>`<li><a href="${courseBooksRoot}/${H(dialogue.lessonId)}/talk">${H(T(dialogue.ar,dialogue.en))}</a>
   · <small>${dialogue.audio?T('تسجيل متزامن','Synced recording'):T('النص متاح والتسجيل قيد الإعداد','Transcript available, recording pending')}</small></li>`).join('')}</ol>
 </section>`;
}

function playBookConversations(bookId){
 const ids=PILOT.dialogues.filter(dialogue=>dialogue.bookId===bookId&&dialogue.audio).map(dialogue=>dialogue.id);
 if(!ids.length)return;
 dialogueQueue={ids,index:0,label:T('محادثات الكتاب','Book conversations'),hostId:'book-dialogue-player'};
 openDialogue(ids[0],true,'book-dialogue-player');
}

function courseBooksLesson(book, lesson, all, part) {
 const progress = courseBooksProgress();
 const index = all.findIndex(item=>item.id===lesson.id);
 const listening = lesson.media.find(row => row.role==='listening' && row.audio.length);
 const target = `${courseBooksRoot}/${H(lesson.id)}`;
 const ltr = text => `<p lang="en" dir="ltr">${H(text)}</p>`;
 const media = lesson.media.filter(row => row.role==='model' && (row.audio.length || row.scene)).filter((row,i,items) =>
  items.findIndex(other=>other.index===row.index)===i);
 const evidence = [...new Map(lesson.dialogueEvidence.map(row => [row.dialogueId,row])).values()];
 const grammarProgress = lesson.grammar.filter(row => advancedProgress.correct[row.id] && advancedProgress.correct[row.id+'/practice']).length;
 const metadata = book.units.flatMap(unit => unit.lessons).find(item => item.id===lesson.id);
 const linked = metadata.patternIds;
 const patternsPracticed = linked.filter(id=>state.done[id]).length;
 const reviewDue = courseBookReviewDue(progress[lesson.id]);
 return `<p><a href="${courseBooksRoot}/${H(book.id)}">${H(T(book.titleAr,book.title))}</a> · <bdi>${H(lesson.id)}</bdi></p>
 <h1 tabindex="-1" id="course-books-heading">${H(T(lesson.titleAr,lesson.title))}</h1>
 <p lang="ar" dir="rtl">${H(lesson.outcomeAr)}</p>
 <div class="buttonrow" data-no-instant-lookup>
  <a class="secondary" href="${target}">${T('الدرس','Lesson')}</a>
  <a class="secondary" href="${target}/practice">${T('التمارين','Practice')}</a>
  <a class="secondary" href="${target}/listen">${T('الاستماع','Listening')}</a>
  <a class="secondary" href="${target}/talk">${T('المحادثة','Conversation')}</a>
  ${book.id==='pre-a1'?`<a class="primary" href="#scene-studio/curriculum/pre-a1/${H(lesson.id)}">${T('الممارسة بالصور','Picture practice')} ↗</a>`:''}
  ${courseBookPDFLink(book,part==='practice'?metadata.practicePage:metadata.page,`PDF · ${part==='practice'?metadata.practicePage:metadata.page}`)}
 </div>
  ${part==='recall'?courseBookRecall(lesson,reviewDue):part==='talk'?courseBookTalk(lesson):part==='listen' ? `<section class="panel"><h2>${T('الاستماع','Listening')}</h2>${ltr(lesson.listening.question)}
  ${listening ? courseBookAudio(listening) : `<p>${T('لا يوجد تسجيل مطابق. اطلب من شريك قراءة النص قبل أن تفتحه.','No matching recording yet. Ask a partner to read the script before opening it.')}</p>`}
  <details><summary>${T('النص والإجابة','Transcript and answer')}</summary>${ltr(lesson.listening.script)}${ltr(lesson.listening.answer)}</details>
  ${lesson.dialogueBridge ? `<h3>${T('استماع إضافي من الموقع','Additional platform listening')}</h3>
   <p>${H(T(lesson.dialogueBridge.taskAr,lesson.dialogueBridge.task))}</p>
   <div class="buttonrow"><a href="${H(lesson.dialogueBridge.href)}">${H(T(lesson.dialogueBridge.ar,lesson.dialogueBridge.en))}</a>
   <a href="${H(lesson.dialogueBridge.practiceHref)}">${T('مارس المحادثة','Practise the conversation')}</a></div>` : ''}</section>` :
 part==='practice' ? `<section class="panel"><h2>${T('التمارين','Practice')}</h2>
  ${courseBookQuestions(T('التدريب الموجّه','Guided practice'),lesson.practice)}
  <h3>${T('نشاط ثنائي وكتابة','Pair work and writing')}</h3><p lang="ar" dir="rtl">${H(lesson.pair)}</p>${ltr(lesson.write)}
  ${Object.entries({recall:['الاسترجاع','Recall'],fluency:['الطلاقة','Fluency'],group:['نشاط جماعي','Group task'],transfer:['التطبيق في موقف جديد','Transfer to a new situation']}).map(([key,label])=>
   `<h3>${T(...label)}</h3><p>${H(T(lesson.activities[key][1],lesson.activities[key][0]))}</p>`).join('')}
  <p>${T('استرجع بعد يوم ثم بعد 3 و7 و14 يومًا.','Recall after 1, 3, 7 and 14 days.')}</p>
  <p><a href="${target}/recall">${reviewDue && reviewDue<=Date.now() ? T('ابدأ المراجعة المستحقة','Start the due review') : T('جرّب الاسترجاع دون النموذج','Try recall without the model')}</a></p>
  ${lesson.recycle.length ? `<p>${T('دروس سابقة للمراجعة','Earlier lessons to review')} · ${lesson.recycle.map(id=>courseBookLink(id,id)).join(' · ')}</p>` : ''}
  ${lesson.coachHref ? `<p><a href="${H(lesson.coachHref)}">${T('تدرّب على الأنماط المرتبطة مع المدرب','Practise linked patterns with the coach')}</a></p>` : ''}
  </section>` : `<section class="panel"><h2>${T('الأنماط المستهدفة','Target patterns')}</h2>
  <ul class="course-book-patterns">${lesson.targetPatterns.map((pattern,index) => {
   const match = media.find(row => row.index===index);
   return `<li><strong lang="en" dir="ltr">${H(pattern.form)}</strong><p lang="ar" dir="rtl">${H(pattern.meaningAr)}</p>${ltr(pattern.example)}
   ${courseBookAudio(match)}
   ${match?.scene ? `<details><summary>${T('المشهد المطابق','Matching scene')}</summary><div class="course-book-scene" role="img"
    aria-label="${H(T(match.ar,match.en))}" style="background-image:url('${H(match.scene.path)}');background-size:${match.scene.columns*100}% ${match.scene.rows*100}%;background-position:${match.scene.cell%match.scene.columns*100/(match.scene.columns-1)}% ${Math.floor(match.scene.cell/match.scene.columns)*100/(match.scene.rows-1)}%"></div></details>` : ''}
   ${pattern.related.map(row=>'<a href="'+H(row.href)+'">'+T('درس النمط التفاعلي','Interactive pattern lesson')+'</a>').join(' ')}</li>`;
  }).join('')}</ul>
  ${lesson.grammar_en ? `<h3>${T('القاعدة والمقارنة','Grammar and contrast')}</h3>${ltr(lesson.grammar_en)}<p lang="ar" dir="rtl">${H(lesson.grammar_ar)}</p>${ltr(lesson.contrast)}` : ''}
  ${lesson.learningNoteAr ? `<p lang="ar" dir="rtl">${H(lesson.learningNoteAr)}</p>` : ''}
  ${lesson.grammar.length ? `<ul>${lesson.grammar.map(row=>`<li><a href="${H(row.href)}">${H(row.title)}</a></li>`).join('')}</ul>
  <p>${T(`أُجيب عن تدريبي ${grammarProgress} من ${lesson.grammar.length} في مكتبة القواعد`,
  `Both grammar questions answered correctly for ${grammarProgress} of ${lesson.grammar.length} linked rules`)}</p>` : ''}
  ${linked.length ? `<p>${T(`تمت ممارسة ${patternsPracticed} من ${linked.length} من الأنماط التفاعلية`,`${patternsPracticed} of ${linked.length} linked patterns practised`)}</p>` : ''}
  <h3>${T('المفردات','Vocabulary')}</h3><ul class="course-book-vocab">${lesson.vocab.map(([en,ar])=>`<li><bdi lang="en">${H(en)}</bdi> · <span lang="ar">${H(ar)}</span></li>`).join('')}</ul>
  <h3>${T('المحادثة','Conversation')}</h3><ul lang="en" dir="ltr">${lesson.dialogue.map(([speaker,text])=>`<li><b>${H(speaker)}</b> ${H(text)}</li>`).join('')}</ul>
  ${evidence.length ? `<ul>${evidence.slice(0,4).map(row=>`<li><a href="${H(row.href)}">${T('محادثة فيها جملة مطابقة','Conversation with a matching turn')} · <bdi>${row.turn+1}</bdi></a></li>`).join('')}</ul>` : ''}
  <p lang="ar" dir="rtl">${H(lesson.sound)}</p><h3>${T('القراءة','Reading')}</h3>${ltr(lesson.reading)}
  ${courseBookQuestions(T('فهم النص','Comprehension'),lesson.readingQuestions)}</section>`}
 <div class="buttonrow" data-no-instant-lookup>
  ${all[index-1] ? courseBookLink(all[index-1].id,T('السابق','Previous lesson')) : ''}
  ${all[index+1] ? courseBookLink(all[index+1].id,T('التالي','Next lesson')) : ''}
  <button type="button" class="secondary" data-course-complete="${H(lesson.id)}" ${progress[lesson.id]?.completed ? 'disabled' : ''}>
  ${progress[lesson.id]?.completed ? T('أُكمل بالتقييم الذاتي','Self-reported complete') : T('سجّل إكمال الدرس ذاتيًا','Mark lesson complete')}</button>
 </div><p role="status" data-course-status>${T('تحقّق من الأداء في موقف جديد لقياس الإتقان.','Check performance in a new situation to assess mastery.')}</p>`;
}

async function paintCourseBooks(host, route) {
 try {
  const {books,review} = await courseBooksManifest();
  if (!host.isConnected) return;
  const all = books.flatMap(book => book.units.flatMap(unit => unit.lessons));
  const book = books.find(book => book.id===route.id || book.units.some(unit=>unit.lessons.some(lesson=>lesson.id===route.id)));
  if (route.invalid || (route.id && !book) || (route.part && route.part!=='talk' && route.id===book?.id)) throw Error('Unknown book or lesson');
  if (!book) host.innerHTML = courseBooksLibrary(books,review);
  else {
   const [detail] = await Promise.all([courseBookData(book.data),route.part==='talk'?pilotReady:null]);
   if (!host.isConnected) return;
   const lesson = detail.lessons.find(lesson=>lesson.id===route.id);
   if (lesson) {
    courseBookRecord(lesson.id,'visited');
    host.innerHTML = courseBooksLesson(book,lesson,all,route.part);
    if(route.part==='talk')openDialogue('book-'+lesson.id.toLowerCase(),false,'book-dialogue-player',true);
   } else host.innerHTML = route.part==='talk'?bookConversationIndex(book):courseBooksContents(book,detail,review);
  }
  EP.decorate();
  if (route.id) host.querySelector('h1')?.focus({preventScroll:true});
 } catch {
  if (host.isConnected) host.innerHTML = `<p role="status">${T('تعذّر فتح هذا الكتاب أو الدرس.','This book or lesson could not be opened.')}</p>
   <button class="secondary" type="button" data-course-retry>${T('أعد المحاولة','Retry')}</button>`;
 }
}

async function addCourseBookRuleLinks(host, id) {
 try {
  const {books} = await courseBooksManifest();
  if (!host.isConnected) return;
  const lessons = books.flatMap(book=>book.units.flatMap(unit=>unit.lessons)).filter(lesson=>lesson.grammar.includes(id));
  if (lessons.length) host.innerHTML = `<h3>${T('دروس الكتب المرتبطة','Related course book lessons')}</h3><ul>
   ${lessons.map(lesson=>`<li><bdi>${H(lesson.id)}</bdi> · ${courseBookLink(lesson.id,T(lesson.titleAr,lesson.title),true)}</li>`).join('')}</ul>`;
 } catch {}
}

async function manageCourseBookOffline(button) {
 const group = button.closest('.course-book-actions');
 const status = group.nextElementSibling;
 const remove = button.dataset.courseRemove;
 button.disabled = true;
 try {
  const {books} = await courseBooksManifest();
  const book = books.find(book=>book.id===(remove||button.dataset.courseOffline));
  const result = await EPOffline.message(remove ? {type:'EP_BOOK_REMOVE',id:book.id} :
   {type:'EP_BOOK_DOWNLOAD',paths:[book.pdf,book.data,book.cover]});
  if (remove ? !result.removed : !result.saved) throw Error('Offline operation failed');
  status.textContent = remove ? T('أُزيلت النسخة المحفوظة.','Saved edition removed.') :
   T('حُفظ الكتاب على هذا الجهاز.','Book saved on this device.');
 } catch {
  status.textContent = remove ? T('تعذّرت إزالة النسخة المحفوظة.','Could not remove the saved edition.') :
   T('تعذّر الحفظ. تحقّق من الاتصال والمساحة المتاحة.','Could not save. Check your connection and available storage.');
 } finally { button.disabled = false; }
}

document.addEventListener('click',event=>{
 if (event.target.closest?.('[data-course-rule-links] a')) event.target.closest('dialog')?.close();
 const shortcut = event.target.closest?.('[data-course-library], [data-course-grammar]');
 const heading = shortcut?.hasAttribute('data-course-library') ? $('#course-books-heading') :
  shortcut && (location.hash===courseGrammarRoot || $('#course-books-heading')) && $('#advanced-course-title');
 if (heading && unmodifiedLinkClick(event)) {
  event.preventDefault();
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start'});
 }
 const button = event.target.closest?.('button');
 if (!button) return;
 if (button.hasAttribute('data-course-offline') || button.hasAttribute('data-course-remove')) manageCourseBookOffline(button);
 if (button.hasAttribute('data-course-retry')) paintCourseBooks($('#course-books-host'),courseBooksRoute() || {});
 if (button.hasAttribute('data-course-reveal')) {
  const examples = button.closest('[data-course-recall-panel]').querySelector('[data-course-recall-examples]');
  examples.hidden = false;
  button.hidden = true;
  examples.querySelector('h3').focus();
 }
 if (button.hasAttribute('data-course-review')) {
  const panel = button.closest('[data-course-recall-examples]');
  if (!panel || panel.hidden) return;
  const saved = courseBookRecord(button.dataset.courseReview,'reviewed',button.dataset.courseOutcome);
  document.querySelector('[data-course-status]').textContent = saved ? T('سُجِّلت المراجعة','Review recorded') :
   T('تعذّر تسجيل المراجعة. تحقّق من موعدها أو من التخزين على الجهاز.','Could not record the review. Check its due date or device storage.');
  if (saved) panel.querySelectorAll('[data-course-review]').forEach(choice => { choice.disabled = true; });
 }
 if (button.hasAttribute('data-course-complete')) {
  if (courseBookRecord(button.dataset.courseComplete,'completed')) {
   button.textContent = T('أُكمل بالتقييم الذاتي','Self-reported complete');
   button.disabled = true;
  } else toast(T('تعذّر حفظ تقدم الدرس على هذا الجهاز.','Could not save lesson progress on this device.'));
 }
});
