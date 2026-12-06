const assert = require('node:assert/strict');
const fs = require('node:fs');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const os = require('node:os');
const path = require('node:path');
const {createServer} = require('../../server.js');
const {books} = require('../../public/course-books.json');

const out = path.resolve('.local/curriculum-build');
const tempDir = fs.realpathSync(os.tmpdir());
const profile = fs.mkdtempSync(path.join(tempDir,'lep-curriculum-browser-'));
const chrome = process.env.LEP_CHROME || 'chromium';
const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
async function until(check, label) {
 const until = Date.now()+25000;
 while (Date.now()<until) {
  try {
   const condition = await check();
   if (condition) return condition;
  } catch (error) {
   // Chrome can replace the runtime while a navigation or offline reload is in progress.
   if (!/Inspected target navigated or closed|Cannot find context with specified id|Execution context was destroyed/.test(error.message)) throw error;
  }
  await wait(150);
 }
 throw Error('Timed out: '+label);
}
async function main() {
 const app = createServer({publicOrigin:'https://learn-english.yem1.com/'});
 let viewerUnavailable=false;
 const [serve]=app.listeners('request');
 app.off('request',serve);
 app.on('request',(request,response)=>{
  if(request.url==='/?previous-shell=1'){
   const html=fs.readFileSync(path.resolve('public/index.html'),'utf8').replace(/<link rel="stylesheet" href="(?:course-books|pattern-dialogues)\.css">/g,'');
   response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);
   return;
  }
  if(viewerUnavailable && /^\/vendor\/pdfjs-[^/]+\/web\/viewer\.html\?/.test(request.url)) {
   response.writeHead(404,{'Content-Type':'text/html'}).end('<p>Viewer unavailable</p>');
   return;
  }
  if(viewerUnavailable && /^\/course-books\/[^?]+\.pdf$/.test(request.url)){
   const writeHead=response.writeHead.bind(response);
   response.writeHead=(status,headers)=>writeHead(status,headers?.['Content-Type']==='application/pdf'?
    {...headers,'Content-Type':'application/octet-stream'}:headers);
  }
  serve(request,response);
 });
 app.listen(0,'127.0.0.1');
 await once(app,'listening');
 const base = 'http://127.0.0.1:'+app.address().port+'/';
 const browser = spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking',
  '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
 let ws;
 try {
  const activePort = path.join(profile,'DevToolsActivePort');
  await until(()=>fs.existsSync(activePort),'Chrome debugger');
  const port = fs.readFileSync(activePort,'utf8').split(/\r?\n/)[0];
  const pages = await fetch('http://127.0.0.1:'+port+'/json/list').then(response=>response.json());
  ws = new WebSocket(pages.find(page=>page.type==='page').webSocketDebuggerUrl);
  await once(ws,'open');
  let sequence = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message',({data})=>{
   const event = JSON.parse(data);
   if (event.method==='Runtime.exceptionThrown') errors.push(event.params.exceptionDetails.exception?.description || event.params.exceptionDetails.text);
   if (!event.id) return;
   const handlers = pending.get(event.id);
   if (!handlers) return;
   pending.delete(event.id);
   if (event.error) handlers.reject(Error(event.error.message));
   else handlers.resolve(event.result);
  });
  const call = (method,params={}) => new Promise((resolve,reject)=>{
   const id=++sequence;
   ws.send(JSON.stringify({id,method,params}));
   pending.set(id,{resolve,reject});
  });
  const evaluate = async expression => {
   const response = await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
   if (response.exceptionDetails) throw Error(expression+': '+response.exceptionDetails.exception?.description);
   return response.result.value;
  };
  const screenshot = async name => {
   const shot = await call('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));
  };
  const go = url => call('Page.navigate',{url});
  const ready = (selector,label=selector) => until(()=>evaluate('Boolean(document.querySelector('+JSON.stringify(selector)+'))'),label);
  const waitForPage = (route,selector) => until(()=>evaluate('location.hash === '+JSON.stringify(route)+' && Boolean(document.querySelector('+JSON.stringify(selector)+'))'),route);
  const click = selector => evaluate('document.querySelector('+JSON.stringify(selector)+').click()');
  const switchTo = route => evaluate('location.hash='+JSON.stringify(route));
  const reload = async () => {
   const oldTimeOrigin = await evaluate('performance.timeOrigin');
   await call('Page.reload');
   await until(()=>evaluate(`performance.timeOrigin !== ${oldTimeOrigin}`),'fresh document');
  };
  const viewer = 'document.querySelector(".pdf-reader iframe")?.contentWindow';
  const readerPage = number => until(()=>evaluate(`(() => {
   const frame=${viewer};
   const page=frame?.PDFViewerApplication?.pdfViewer?.currentPageNumber;
   return page===${number} && Boolean(frame.document.querySelector('.page[data-page-number="${number}"] canvas'));
  })()`),'rendered PDF page '+number);
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled',{cacheDisabled:true});
  await call('Page.enable');
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:' && !localStorage.getItem('nasaq-v1'))
   localStorage.setItem('nasaq-v1',JSON.stringify({done:{1:{interval:3,reviews:2,due:Date.now()+1e9}},seen:[1],last:1,stage:0,voice:0,rate:.85,minutes:42}));`});
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await go(base+'?previous-shell=1#home');
  await ready('.home-curriculum-covers img');
  await until(()=>evaluate(`Boolean($('link[href="course-books.css"]')?.sheet && $('link[href="pattern-dialogues.css"]')?.sheet)`),'styles available with previous startup HTML');
  assert.equal(await evaluate('document.querySelectorAll(".home-curriculum-covers img").length'),11);
  assert.equal(await evaluate('document.querySelectorAll(".home-grammar-levels bdi").length'),6);
  assert.ok(await evaluate('$("#home-services").getBoundingClientRect().bottom < $("#home-achievement").getBoundingClientRect().top'));
  await click('.home-grammar');
  await waitForPage('#advanced/grammar','.advanced-service-grid');
  await switchTo('#home');
  await waitForPage('#home','.home-curriculum-covers img');
  await screenshot('home-curriculum-desktop');
  await click('.home-curriculum');
  await waitForPage('#advanced/books','.course-book-card');
  assert.equal(await evaluate('document.querySelectorAll(".course-book-card").length'),11);
  assert.ok(await evaluate('$(".course-path-hero").getBoundingClientRect().bottom < $("#course-books-host").getBoundingClientRect().top'));
  assert.ok(await evaluate('$("#course-books-host").getBoundingClientRect().bottom < $("#course-grammar-overview").getBoundingClientRect().top'));
  await screenshot('library-desktop');
  await until(()=>evaluate('Boolean(navigator.serviceWorker.controller)'), 'service worker control');
  assert.ok(await evaluate(`(async()=>{const cachesList=await caches.keys();const all=await Promise.all(cachesList.map(async name=>(await (await caches.open(name)).keys()).map(r=>r.url)));return !all.flat().some(url=>url.endsWith('.pdf'))})()`));
  await click('.course-book-card [data-course-preview]');
  await readerPage(1);
  await until(()=>evaluate(`${viewer}.document.documentElement.lang==='ar' && ${viewer}.document.documentElement.dir==='rtl' && ${viewer}.document.querySelector('#zoomInButton').title==='قرّب'`),'Arabic PDF controls');
  await screenshot('reader-desktop');
  await click('[data-pdf-close]');
  await click('[data-course-library]');
  assert.ok(await evaluate('document.activeElement.matches("#course-books-heading")'));
  await click('[data-course-grammar]');
  assert.ok(await evaluate('document.activeElement.matches("#course-grammar-overview [data-advanced-heading]")'));
  await click('[data-course-level="A1"]');
  await ready('#advanced-panel');
  assert.equal(await evaluate('document.querySelector("#advanced-level").value'),'A1');
  await click('#nav a[href="#advanced"]');
  await waitForPage('#advanced','.course-book-card');
  await switchTo('#advanced/grammar');
  await waitForPage('#advanced/grammar','.advanced-service-grid');
  await click('[data-course-library]');
  await waitForPage('#advanced/books','.course-book-card');
  await call('Network.setBypassServiceWorker',{bypass:true});
  viewerUnavailable=true;
  const inlinePreview=await evaluate('navigator.pdfViewerEnabled!==false');
  await click('.course-book-card [data-course-preview]');
  if(inlinePreview){
   await until(()=>evaluate('$(".pdf-reader iframe").src.startsWith("blob:")'),'native PDF fallback');
   assert.equal(await evaluate('$(".pdf-reader iframe").src.split("#")[1]'),'page=1');
   assert.equal(await evaluate('fetch($(".pdf-reader iframe").src).then(r=>r.blob()).then(b=>b.slice(0,5).text())'),'%PDF-');
  } else {
   await until(()=>evaluate('$(".pdf-reader-status").textContent.includes("الملف متاح")'),'native file actions');
  }
  await click('[data-pdf-close]');
  await evaluate(`(() => {
   const missing=document.createElement('a');
   missing.href='course-books/missing-book.pdf';
   document.body.append(missing);
   missing.click();
   missing.remove();
  })()`);
  await until(()=>evaluate('$(".pdf-reader-status").textContent.includes("تعذّر الوصول إلى ملف PDF")'),'missing PDF status');
  assert.ok(await evaluate('$(".pdf-reader iframe").hidden'));
  await click('[data-pdf-close]');
  viewerUnavailable=false;
  await call('Network.setBypassServiceWorker',{bypass:false});
  await switchTo('#advanced/books/FND-06/talk');
  await waitForPage('#advanced/books/FND-06/talk','.course-dialogue-cards');
  assert.equal(await evaluate('$("#book-dialogue-player").dataset.dialogue'),'book-fnd-06');
  assert.match(await evaluate('$("#book-dialogue-player").textContent'),/My name is Ali/);
  const recording=require('../../public/dialogue-audio.json')['book-fnd-06'];
  if(process.env.DIALOGUE_AUDIO_REQUIRED==='1')assert.ok(recording,'Book conversation recording');
  if(recording){
   await ready('#book-dialogue-player audio');
   await until(()=>evaluate('$("#book-dialogue-player audio").readyState>=1'),'book recording metadata');
   assert.equal(await evaluate('$("#book-dialogue-player audio").getAttribute("src")'),recording.path);
   await evaluate(`$("#book-dialogue-player audio").currentTime=${(recording.turns[1].start_ms+10)/1000}`);
   await until(()=>evaluate('$("#book-dialogue-player .dialogue-active").dataset.turn==="book-fnd-06:1"'),'synchronized book turn');
  }
  const fndAnchor=books[0].units.flatMap(unit=>unit.lessons).find(row=>row.id==='FND-06').page;
  assert.ok(await evaluate(`Boolean(document.querySelector('#course-books-host a[href$="#page=${fndAnchor}"]'))`));
  await screenshot('book-conversation-desktop');
  await click('.course-dialogue-cards a[href*="action=recall"]');
  await ready('.pattern-dialogue-recall[open]');
  assert.ok(await evaluate('document.querySelector("[data-drill-model]").hidden'));
  await evaluate('document.querySelector("[data-drill-answer]").value="My name is Ali."');
  await click('[data-drill-check]');
  assert.equal(await evaluate('document.querySelector("[data-drill-model]").hidden'),false);
  await evaluate('document.querySelector("[data-drill-transfer]").value="My name is Lina."');
  await click('[data-drill-log]');
  assert.ok(await evaluate(`Object.values(state.dailyPractice||{}).flat().includes('dialogue-recall:pattern-113-conversation-1')`));
  await click('.pattern-dialogue-recall form button');
  await evaluate('openPatternLesson(113,document.activeElement,6)');
  await ready('#lesson-dialogue-player[data-dialogue]');
  assert.ok(await evaluate('Array.from(document.querySelector("#lesson-conversation [data-conversation-choice]").options).some(option=>option.value.startsWith("book-"))'));
  await evaluate('const choice=document.querySelector("#lesson-conversation [data-conversation-choice]");choice.value="pattern-113-conversation-2";choice.dispatchEvent(new Event("change",{bubbles:true}));');
  await until(()=>evaluate('document.querySelector("#lesson-dialogue-player").dataset.dialogue==="pattern-113-conversation-2"'),'follow-up selected');
  await evaluate('closeLesson()');
  await go(base+'#dialogues');
  await ready('#dialogue-pattern option[value="113"]');
  await evaluate('document.querySelector("#dialogue-tier").value="core";document.querySelector("#dialogue-pattern").value="113";resetDialogueFilters()');
  assert.ok(await evaluate('filteredDialogueEntries().filter(row=>row.group==="core").length>=2'));
  await go(base+'#coach');
  await ready('#route-dialogue-tier');
  await evaluate('document.querySelector("#route-dialogue-tier").value="graded";route.configure({...teacherRouteOptions(),patternIds:[113]})');
  assert.deepEqual(await evaluate('route.dialogueQueueForPattern(113).map(d=>d.tier||3)'),[1,2,3]);
  for (const book of books) {
   const response = await fetch(base+book.pdf,{headers:{range:'bytes=0-7'}});
   assert.equal(response.status,206,book.id);
   assert.equal(response.headers.get('content-type'),'application/pdf',book.id);
   assert.match(response.headers.get('content-range'),new RegExp('/'+book.bytes+'$'),book.id);
   assert.match(await response.text(),/^%PDF-/);
   const route = '#advanced/books/'+book.id;
   await switchTo(route);
   await waitForPage(route,'.course-book-toc');
   await until(()=>evaluate('document.querySelector("#course-books-heading")?.textContent.includes('+JSON.stringify(book.level)+')'),book.level);
   assert.equal(await evaluate('document.querySelectorAll(".course-book-toc details").length'),book.units.length);
   for (const section of [{page:book.assessmentPage},...book.extendedReadings]) {
    const href = `${book.pdf}#page=${section.page}`;
    const selector = `#course-books-host a[href="${href}"]`;
    assert.ok(await evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`),href);
   }
   await click(`a[href="${route}/talk"]`);
   await waitForPage(route+'/talk','.course-dialogue-qr');
   assert.equal(await evaluate('$("#course-books-host ol").children.length'),book.units.reduce((n,u)=>n+u.lessons.length,0));
  }
 const illustratedConversation = '#advanced/books/FND-07/talk';
 await switchTo(illustratedConversation);
 const flag = '#book-dialogue-player img[alt="Yemen"]';
 await waitForPage(illustratedConversation,flag);
 await until(()=>evaluate(`document.querySelector(${JSON.stringify(flag)})?.naturalWidth > 0`),'rendered conversation flag');
 await screenshot('book-flag-conversation');
  const lesson = '#advanced/books/A1-01';
  await switchTo(lesson);
  await waitForPage(lesson,'[data-course-complete="A1-01"]');
  const before = await evaluate('JSON.parse(localStorage.getItem("nasaq-v1")).done[1].reviews');
  assert.equal(before,2);
  await click('a[href="#advanced/books/A1-01/practice"]');
  await waitForPage(lesson+'/practice','#course-books-host details');
  await click('[data-course-complete]');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["A1-01"].completed'));
  const recall = lesson+'/recall';
  await evaluate(`{
   const progress = JSON.parse(localStorage.getItem('patterns-course-books-progress-v1'));
   progress['A1-01'].completed = Date.now()-86400000;
   localStorage.setItem('patterns-course-books-progress-v1',JSON.stringify(progress));
  }`);
  await click(`a[href="${recall}"]`);
  await waitForPage(recall,'[data-course-reveal]');
  assert.equal(await evaluate('$("[data-course-recall-examples]").hidden'),true);
  await click('[data-course-reveal]');
  await click('[data-course-outcome="supported"]');
  const reviewRecord = 'JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["A1-01"]';
  assert.equal(await evaluate(`${reviewRecord}.reviewOutcome`),'supported');
  assert.equal(await evaluate(`${reviewRecord}.reviewStep ?? 0`),0);
  assert.equal(await evaluate('courseBookRecord("A1-01","reviewed","independent")'),false);
  await reload();
  await waitForPage(recall,'[data-course-reveal]');
  assert.equal(await evaluate(`${reviewRecord}.reviewOutcome`),'supported');
  assert.equal(await evaluate('document.querySelectorAll("[data-course-review]").length'),0);
  await evaluate(`{
   const progress = JSON.parse(localStorage.getItem('patterns-course-books-progress-v1'));
   progress['A1-01'].reviewed = Date.now()-86400000;
   localStorage.setItem('patterns-course-books-progress-v1',JSON.stringify(progress));
  }`);
  await reload();
  await waitForPage(recall,'[data-course-reveal]');
  await click('[data-course-reveal]');
  await click('[data-course-outcome="independent"]');
  assert.equal(await evaluate(`${reviewRecord}.reviewStep`),1);
  await switchTo(lesson);
  await waitForPage(lesson,'.course-book-patterns');
  await click('a[href*="target=be"][href*="section=grammar"]');
  await ready('dialog.advanced-dialog [data-course-rule-links] a[href="./#advanced/books/A1-01"]');
  await click('dialog.advanced-dialog [data-course-rule-links] a[href="./#advanced/books/A1-01"]');
  await waitForPage(lesson,'.course-book-patterns');
  assert.equal(await evaluate('document.querySelectorAll("dialog.advanced-dialog[open]").length'),0);
  await evaluate('EP.set("language","en")');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await switchTo('#home');
  await waitForPage('#home','.home-curriculum-covers img');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+2'),'Mobile home horizontal overflow');
  await screenshot('home-curriculum-mobile');
  await switchTo('#advanced/books');
  await waitForPage('#advanced/books','.course-book-card');
  assert.equal(await evaluate('document.querySelector("#course-books-heading").textContent'),'Books and curriculum');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+2'),'Mobile horizontal overflow');
  await screenshot('library-mobile');
  await evaluate('openPatternLesson(113,document.activeElement,7)');
  await ready('[data-pattern-dialogue-shortcut="113"]');
  await click('[data-pattern-dialogue-shortcut="113"]');
  await ready('.conversation-practice-dialog[open] [data-conversation-choice] optgroup');
  assert.equal(await evaluate('document.querySelectorAll(".conversation-practice-dialog [data-conversation-choice] optgroup").length'),2);
  assert.ok(await evaluate('document.querySelector(".conversation-practice-dialog").getBoundingClientRect().width<=innerWidth'));
  await screenshot('conversation-practice-mobile');
  await click('.conversation-practice-dialog form button');
  await evaluate('closeLesson()');
  await switchTo('#advanced/books/pre-a1');
  await waitForPage('#advanced/books/pre-a1','.course-book-toc');
  const reviewPage = books[0].units[0].reviewPage;
  const reviewLink = `.course-book-toc a[href$="#page=${reviewPage}"]`;
  await click(reviewLink);
  await readerPage(reviewPage);
  await until(()=>evaluate(`${viewer}.document.documentElement.lang==='en-US'`),'English PDF controls');
  const scale = await evaluate(`${viewer}.PDFViewerApplication.pdfViewer.currentScale`);
  await evaluate(`${viewer}.document.querySelector('#zoomInButton').click()`);
  await until(()=>evaluate(`${viewer}.PDFViewerApplication.pdfViewer.currentScale > ${scale}`),'PDF zoom');
  await evaluate(`(() => {
   const frame=${viewer};
   const pageInput=frame.document.querySelector('#pageNumber');
   pageInput.value=${reviewPage+1};
   pageInput.dispatchEvent(new frame.Event('change',{bubbles:true}));
  })()`);
  await readerPage(reviewPage+1);
  await click('[data-pdf-expand]');
  await screenshot('reader-mobile-expanded');
  const dimensions=await evaluate(`(() => {
   const {x,y,width,height}=$('.pdf-reader').getBoundingClientRect();
   return {x,y,width,height,innerWidth,innerHeight};
  })()`);
  assert.ok(Math.abs(dimensions.width-dimensions.innerWidth)<=1 && Math.abs(dimensions.height-dimensions.innerHeight)<=1,JSON.stringify(dimensions));
  await click('[data-pdf-expand]');
  assert.ok(await evaluate('!$(".pdf-reader").classList.contains("pdf-reader-expanded")'));
  await click('[data-pdf-close]');
  await until(()=>evaluate(`document.activeElement.matches(${JSON.stringify(reviewLink)})`),'return to originating link');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["pre-a1"].opened'));
  await click('[data-course-offline="pre-a1"]');
  await until(()=>evaluate('document.querySelector("[data-course-status]")?.textContent.includes("Book saved")'),'book saved');
  app.closeAllConnections();
  await new Promise(resolve=>app.close(resolve));
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const pdf = books[0].pdf;
  assert.equal(await evaluate(`fetch(${JSON.stringify(pdf)},{headers:{Range:"bytes=0-7"}}).then(r=>r.status)`),206);
  assert.equal(await evaluate(`fetch(${JSON.stringify(books[0].data)}).then(r=>r.json()).then(book=>book.id)`),'pre-a1');
  await click('[data-course-preview]');
  await readerPage(1);
  await screenshot('reader-mobile-offline');
  await click('[data-pdf-close]');
  await switchTo('#advanced/books/FND-01/listen');
  await waitForPage('#advanced/books/FND-01/listen','[data-course-complete="FND-01"]');
  await call('Page.reload');
  await waitForPage('#advanced/books/FND-01/listen','[data-course-complete="FND-01"]');
  await screenshot('lesson-mobile-offline');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("nasaq-v1")).done[1].reviews'),2);
  assert.ok(!(await evaluate('JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["FND-01"].completed')));
  await call('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  await switchTo('#advanced/books/pre-a1');
  await waitForPage('#advanced/books/pre-a1','.course-book-toc');
  await click('[data-course-remove="pre-a1"]');
  await until(()=>evaluate('document.querySelector("[data-course-status]")?.textContent.includes("Saved edition removed")'),'remove offline edition');
  assert.equal(await evaluate(`caches.match(new URL(${JSON.stringify(pdf)},location.href)).then(response=>Boolean(response))`),false);
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  assert.equal(await evaluate(`fetch(${JSON.stringify(pdf)},{cache:"reload"}).then(()=>false,()=>true)`),true);
  assert.deepEqual(errors,[]);
  console.log('Verified illustrated home services, curriculum and grammar shortcuts, PDF.js desktop/mobile, native fallback and missing-file status, all 11 PDFs/TOCs, conversations, local progress and offline PDF viewing/removal.');
 } finally {
  ws?.close();
  browser.kill();
  if (app.listening) await new Promise(resolve=>app.close(resolve));
  if(path.dirname(fs.realpathSync(profile))===tempDir) {
   try { fs.rmSync(profile,{recursive:true,force:true,maxRetries:2}); } catch {}
  }
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
