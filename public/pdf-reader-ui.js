const pdfReaderPath = 'vendor/pdfjs-6.5.438/web/viewer.html';

function unmodifiedLinkClick(event) {
 return !event.defaultPrevented && event.button===0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function openPdfReader(link, url) {
 const file = new URL(url);
 file.hash = '';
 const viewer = new URL(pdfReaderPath, document.baseURI);
 viewer.searchParams.set('file',file.href);
 const locationParams = new URLSearchParams(url.hash.slice(1));
 if (!locationParams.has('zoom') && (!url.hash || url.hash.includes('='))) {
  locationParams.set('zoom',window.matchMedia('(max-width: 640px)').matches?'page-width':'page-fit');
  viewer.hash = locationParams.toString();
 } else viewer.hash = url.hash;

 const dialog = document.createElement('dialog');
 dialog.className = 'pdf-reader';
 dialog.setAttribute('aria-labelledby','pdf-reader-title');
 dialog.setAttribute('data-no-instant-lookup','');
 dialog.innerHTML = `<div class="pdf-reader-bar">
  <h2 id="pdf-reader-title">${H(link.dataset.pdfTitle || T('قارئ PDF','PDF reader'))}</h2>
  <div class="pdf-reader-actions">
   <button type="button" class="primary" data-pdf-expand aria-pressed="false">${T('تكبير العرض','Expand reader')}</button>
   <button type="button" class="secondary" data-pdf-close>${T('عودة','Back')}</button>
   <a class="textlink" href="${H(url.href)}" target="_blank" rel="noopener">${T('فتح في تبويب','Open in tab')}</a>
   <a class="textlink" href="${H(file.href)}" download>${T('تنزيل','Download')}</a>
  </div>
 </div><p class="pdf-reader-status" role="status">${T('جارٍ فتح الملف…','Opening PDF…')}</p>
 <iframe title="${T('صفحات PDF وأدوات القراءة','PDF pages and reading tools')}" allowfullscreen></iframe>`;
 const close = dialog.querySelector('[data-pdf-close]');
 const expand = dialog.querySelector('[data-pdf-expand]');
 const status = dialog.querySelector('[role=status]');
 const frame = dialog.querySelector('iframe');
 const probe = typeof AbortController==='function' ? new AbortController() : null;
 let viewerStarted = false;
 let fallbackStarted = false;
 let nativeFile;
 const startup = setTimeout(useNativeReader,12000);

 async function useNativeReader() {
  if (fallbackStarted || !dialog.open) return;
  fallbackStarted = true;
  clearTimeout(startup);
  frame.hidden = true;
  status.hidden = false;
  status.textContent = T('جارٍ التحقّق من ملف PDF…','Checking the PDF…');
  try {
   const canPreview = navigator.pdfViewerEnabled!==false;
   const response = await fetch(file.href,{headers:canPreview?{}:{Range:'bytes=0-4'},signal:probe?.signal});
   const type = response.headers.get('Content-Type')||'';
   if (!response.ok || !/^application\/(pdf|octet-stream)\b/i.test(type)) {
    response.body?.cancel().catch(()=>{});
    throw Error('PDF unavailable');
   }
   const pdf = await response.blob();
   if (await new Response(pdf.slice(0,5)).text()!=='%PDF-') throw Error('PDF signature unavailable');
   if (!dialog.open) return;
   if (!canPreview) {
    status.textContent = T('الملف متاح. افتحه في تبويب أو نزّله للقراءة على جهازك.','The file is available. Open it in a tab or download it to read on your device.');
    return;
   }
   nativeFile = URL.createObjectURL(pdf.slice(0,pdf.size,'application/pdf'));
   frame.src = nativeFile+url.hash;
   frame.hidden = false;
   status.textContent = T('عرض المتصفح','Browser preview');
  } catch {
   if (dialog.open) status.textContent = T('تعذّر الوصول إلى ملف PDF في هذه النسخة من الموقع.','This version of the site could not load the PDF file.');
  }
 }

 function setExpanded(expanded) {
  dialog.classList.toggle('pdf-reader-expanded',expanded);
  expand.setAttribute('aria-pressed',String(expanded));
  expand.textContent = expanded ? T('العودة للحجم العادي','Restore window') : T('تكبير العرض','Expand reader');
 }
 function back() {
  if (dialog.classList.contains('pdf-reader-expanded')) {
   setExpanded(false);
   expand.focus();
  } else dialog.close();
 }
 function configureViewer(event) {
  const source = event.detail?.source;
  if (fallbackStarted || source!==frame.contentWindow) return;
  const options = source.PDFViewerApplicationOptions;
  const app = source.PDFViewerApplication;
  const lang = T('ar','en-US');
  source.document.documentElement.lang = lang;
  options.setAll({disablePreferences:true, enableScripting:false, annotationEditorMode:-1,
   externalLinkTarget:2, localeProperties:{lang}});
  viewerStarted = true;
  app.initializedPromise.then(() => {
   clearTimeout(startup);
   app.eventBus.on('documenterror',useNativeReader);
   app.eventBus.on('pagesinit',() => {
    if (fallbackStarted || !dialog.open) return;
    status.hidden = true;
    if (link.dataset.courseBook) courseBookRecord(link.dataset.courseBook,'opened');
   });
  }).catch(useNativeReader);
  source.addEventListener('keydown',key => {
   if (key.key==='Escape' && !key.defaultPrevented && !source.document.fullscreenElement &&
       !source.document.querySelector('dialog[open], #findbar:not(.hidden), #secondaryToolbar:not(.hidden)')) back();
  });
 }
 frame.addEventListener('load',()=>{
  if (frame.src===viewer.href && !viewerStarted) useNativeReader();
  if (nativeFile && frame.src.startsWith(nativeFile) && dialog.open && link.dataset.courseBook) {
   courseBookRecord(link.dataset.courseBook,'opened');
  }
 });
 document.addEventListener('webviewerloaded',configureViewer);
 dialog.addEventListener('cancel',event=>{event.preventDefault();back()});
 dialog.addEventListener('close',() => {
  clearTimeout(startup);
  probe?.abort();
  document.removeEventListener('webviewerloaded',configureViewer);
  document.body.classList.remove('pdf-reader-open');
  dialog.remove();
  if (nativeFile) URL.revokeObjectURL(nativeFile);
  if (link.isConnected) link.focus({preventScroll:true});
 },{once:true});
 close.addEventListener('click',()=>dialog.close());
 expand.addEventListener('click',()=>setExpanded(!dialog.classList.contains('pdf-reader-expanded')));
 frame.src = viewer.href;
 stopSpeech();
 document.body.append(dialog);
 document.body.classList.add('pdf-reader-open');
 dialog.showModal();
 close.focus();
}

document.addEventListener('click',event=>{
 const link = event.target.closest?.('a[href]');
 if (!link || !unmodifiedLinkClick(event) || link.hasAttribute('download') || (link.target && link.target!=='_self')) return;
 const url = new URL(link.href);
 if (url.origin!==location.origin || !/^https?:$/.test(url.protocol) || !/\.pdf$/i.test(url.pathname)) return;
 event.preventDefault();
 openPdfReader(link,url);
});
