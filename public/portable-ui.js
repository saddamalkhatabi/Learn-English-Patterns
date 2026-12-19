/* Portable branding, image preferences and local progress export. */
let patternsImageMode='compact';try{const v=localStorage.getItem('patterns-image-mode');if(['normal','compact','focus','hidden'].includes(v))patternsImageMode=v}catch{}
function patternsImageControls(){return `<label class="patterns-image-control">عرض الصور <select aria-label="حجم صور التعلم" data-scene-control onchange="setPatternsImageMode(this.value)"><option value="normal">كاملة</option><option value="focus">تركيز على المشهد</option><option value="compact">مصغّرة</option><option value="hidden">مخفية</option></select></label>`}
function setPatternsImageMode(mode){if(!['normal','compact','focus','hidden'].includes(mode))return;patternsImageMode=mode;if(!document.body.dataset.sharedPlan)try{localStorage.setItem('patterns-image-mode',mode)}catch{}applyPatternsImageMode();if(page==='coach'&&route?.sentence)paintCoachPhotoPractice(route.sentence)}
function applyPatternsImageMode(){document.documentElement.dataset.patternImage=patternsImageMode;document.querySelectorAll('[data-scene-control]').forEach(s=>s.value=patternsImageMode)}
function patternsSentenceScene(s){if(!s?.image||!['assistant-reviewed','visually_reviewed','imported-unreviewed'].includes(s.image.status))return '<small class="pending-scene">الصورة بانتظار الاستكمال أو التصحيح</small>';return pilotScene({...s,context:s.context||s.ar})}
function addPatternsImageControls(){if(page==='references'&&!document.querySelector('#reference-view-options')){const parent=document.querySelector('.reference-results-head');if(parent)parent.insertAdjacentHTML('beforebegin',`<div id="reference-view-options" class="patterns-view-options">${patternsImageControls()}</div>`)}if(page==='coach'&&!document.querySelector('#coach-image-options')){const parent=document.querySelector('.coach-options');if(parent)parent.insertAdjacentHTML('afterbegin',`<span id="coach-image-options">${patternsImageControls()}</span>`)}applyPatternsImageMode()}
const renderBeforePortable=render;render=function(){renderBeforePortable();addPatternsImageControls()};
archivePage=function(){return `${head('مخرجاتك محفوظة. واستكمالها واضح.','التطبيق ووسائطه وبيانات المزامنة محفوظة في مشروع مستقل.','LEARN ENGLISH PATTERNS')}<div class="panel"><h2>English Patterns</h2><p>واجهة Node.js مستقلة. يعمل مصنع الأصوات على خوادم GitHub من فرع media-tools، ويعيد استخدام التسجيل المطابق للنص والصوت قبل توليد الناقص.</p><div class="buttonrow"><a class="primary" href="https://github.com/saddamalkhatabi/Learn-English-Patterns" target="_blank" rel="noopener">مستودع المشروع ↗</a><a class="secondary" href="https://github.com/saddamalkhatabi/Learn-English-Patterns/blob/main/HANDOFF.md" target="_blank" rel="noopener">مرجع الاستكمال ↗</a><a class="secondary" href="source-corpus.json" download>الجمل والترجمات والتوقيتات ↓</a><a class="secondary" href="source-corpus-audit.json" download>فحص المكتبة ↓</a></div><p>صدّر تقدمك قبل تغيير عنوان الخادم أو الانتقال إلى جهاز آخر. يبقى سجل التعلّم داخل متصفحك حتى تنقله بنفسك.</p><div class="buttonrow"><button class="secondary" onclick="exportPatternsProgress()">حفظ نسخة من تقدمي ↓</button><label class="secondary">استعادة التقدم <input type="file" accept="application/json" onchange="importPatternsProgress(this.files[0])"></label></div></div>`};
async function exportPatternsProgress(){
 try{
  const data=await EPLearnerBackup.snapshot();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download='english-patterns-backup-'+data.created.slice(0,10)+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }catch{toast(T('تعذّر إنشاء نسخة كاملة. تحقق من إتاحة تخزين المتصفح.','Full backup failed. Check browser storage.'))}
}
async function importPatternsProgress(file){
 if(!file)return;
 let data;
 try{data=EPLearnerBackup.parse(await file.text())}
 catch{toast(T('ملف النسخة غير صالح. لم تتغيّر بياناتك.','Invalid backup. No changes made.'));return}
 const count=Object.keys(data.values).length+Object.keys(data.session).length;
 if(!confirm(T('استعد ملفاتك الموثوقة فقط. سيُستبدل ما له المفتاح نفسه وتبقى السجلات الأخرى. سيُعاد تحميل الصفحة. عدد السجلات ','Only restore your own trusted backups. Matching records will be replaced, other records kept. The page will reload. Records ')+count+T('، الخرائط ',' · Maps ')+data.maps.length))return;
 try{
  await EPLearnerBackup.restore(data);
  // Avoid an old player checkpoint overwriting the restored one during navigation.
  window.addEventListener('pagehide',event=>event.stopImmediatePropagation(),{capture:true,once:true});
  location.reload();
 }catch{toast(T('لم تكتمل الاستعادة. تحقق من المساحة المتاحة.','Restore failed. Check available storage.'))}
}
applyPatternsImageMode();
