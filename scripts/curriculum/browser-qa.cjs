const assert = require('node:assert/strict');
const fs = require('node:fs');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const {createServer} = require('../../server.js');
const {books} = require('../../public/course-books.json');

const out = path.resolve('.local/curriculum-build');
const profile = fs.mkdtempSync(path.join(out,'browser-'));
const chrome = process.env.LEP_CHROME || 'chromium';
const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
async function until(check, label) {
 const until = Date.now()+25000;
 while (Date.now()<until) {
  const condition = await check();
  if (condition) return condition;
  await wait(150);
 }
 throw Error('Timed out: '+label);
}
async function main() {
 const app = createServer({publicOrigin:'https://learn-english.yem1.com/'});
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
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled',{cacheDisabled:true});
  await call('Page.enable');
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol==='http:' && !localStorage.getItem('nasaq-v1'))
   localStorage.setItem('nasaq-v1',JSON.stringify({done:{1:{interval:3,reviews:2,due:Date.now()+1e9}},seen:[1],last:1,stage:0,voice:0,rate:.85,minutes:42}));`});
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await go(base+'#advanced/books');
  await ready('.course-book-card');
  assert.equal(await evaluate('document.querySelectorAll(".course-book-card").length'),11);
  await screenshot('library-desktop');
  await until(()=>evaluate('Boolean(navigator.serviceWorker.controller)'), 'service worker control');
  assert.ok(await evaluate(`(async()=>{const cachesList=await caches.keys();const all=await Promise.all(cachesList.map(async name=>(await (await caches.open(name)).keys()).map(r=>r.url)));return !all.flat().some(url=>url.endsWith('.pdf'))})()`));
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
  }
  const lesson = '#advanced/books/A1-01';
  await switchTo(lesson);
  await waitForPage(lesson,'[data-course-complete="A1-01"]');
  const before = await evaluate('JSON.parse(localStorage.getItem("nasaq-v1")).done[1].reviews');
  assert.equal(before,2);
  await click('a[href="#advanced/books/A1-01/practice"]');
  await waitForPage(lesson+'/practice','#course-books-host details');
  await click('[data-course-complete]');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["A1-01"].completed'));
  await evaluate('history.back()');
  await waitForPage(lesson,'.course-book-patterns');
  await click('a[href*="target=be"][href*="section=grammar"]');
  await ready('dialog.advanced-dialog [data-course-rule-links] a[href="./#advanced/books/A1-01"]');
  await click('dialog.advanced-dialog [data-course-rule-links] a[href="./#advanced/books/A1-01"]');
  await waitForPage(lesson,'.course-book-patterns');
  assert.equal(await evaluate('document.querySelectorAll("dialog.advanced-dialog[open]").length'),0);
  await evaluate('EP.set("language","en")');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await switchTo('#advanced/books');
  await waitForPage('#advanced/books','.course-book-card');
  assert.equal(await evaluate('document.querySelector("#course-books-heading").textContent'),'Books and curriculum');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+2'),'Mobile horizontal overflow');
  await screenshot('library-mobile');
  await switchTo('#advanced/books/pre-a1');
  await waitForPage('#advanced/books/pre-a1','.course-book-toc');
  await click('[data-course-preview]');
  await ready('dialog.course-pdf-dialog[open] iframe');
  await click('dialog.course-pdf-dialog button[type=submit]');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("patterns-course-books-progress-v1"))["pre-a1"].opened'));
  await click('[data-course-offline="pre-a1"]');
  await until(()=>evaluate('document.querySelector("[data-course-status]")?.textContent.includes("Book saved")'),'book saved');
  app.closeAllConnections();
  await new Promise(resolve=>app.close(resolve));
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const pdf = books[0].pdf;
  assert.equal(await evaluate(`fetch(${JSON.stringify(pdf)},{headers:{Range:"bytes=0-7"}}).then(r=>r.status)`),206);
  assert.equal(await evaluate(`fetch(${JSON.stringify(books[0].data)}).then(r=>r.json()).then(book=>book.id)`),'pre-a1');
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
  console.log('Verified desktop/mobile, all 11 HTTP PDFs and TOCs, language switch, rule round-trip, local progress, offline range and removal.');
 } finally {
  ws?.close();
  browser.kill();
  if (app.listening) await new Promise(resolve=>app.close(resolve));
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
