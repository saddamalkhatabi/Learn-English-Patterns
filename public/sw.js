/* The build identifier changes on each shipped application/content revision. */
const BUILD = '23b29d31001345cd';
if(typeof globalThis==='undefined')self.globalThis=self;
importScripts('./offline-core.js');
const SHELL='ep-shell-'+BUILD,MEDIA='ep-media-v2',BASE=new URL('./',self.location.href),inflight=new Map();
let manifestPromise,mediaIndex,shellFiles,downloadCancelled=false,downloading=false;
const absolute=p=>new URL(p,BASE).href;
function manifest(){
 if(!manifestPromise)manifestPromise=(async()=>{
  const cache=await caches.open(SHELL).catch(()=>null);
  let response=cache&&await cache.match(absolute('offline-manifest.json')).catch(()=>null);
  if(response)return response.json();
  response=await fetch(absolute('offline-manifest.json'),{cache:'no-store'});
  if(!response.ok)throw Error('manifest unavailable');
  const release=await response.clone().json();
  if(release.version!==BUILD)throw Error('offline manifest does not match the service worker build');
  if(cache)await cache.put(absolute('offline-manifest.json'),response).catch(()=>{});
  return release;
 })().catch(error=>{manifestPromise=null;throw error});
 return manifestPromise;
}
async function listedMedia(url){
 if(!mediaIndex){
  const m=await manifest();
  if(!mediaIndex)mediaIndex=new Map(m.media.map(x=>[absolute(x.path),x]));
 }
 return mediaIndex.get(url);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(absolute('app-version.json'),{cache:'no-store'});
 if(!response.ok)throw Error('application version unavailable');
 const release=await response.clone().json();
 if(release.version!==BUILD||!Array.isArray(release.shell))throw Error('application version does not match the service worker build');
 const cache=await caches.open(SHELL);
 const startup=release.shell.filter(path=>path.endsWith('.css')||
  ['index.html','app-client.js','app-version.js','curriculum-photo-scenes.json'].includes(path));
 await cache.addAll(startup.map(p=>new Request(absolute(p),{cache:'reload'})));
 await cache.put(absolute('app-version.json'),response);
 await self.skipWaiting();
})()));
async function previousShells(){
 return (await caches.keys()).filter(name=>name.startsWith('ep-shell-')&&name!==SHELL);
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Keep the last shell available offline while supporting data is cached on demand.
 const older=await previousShells();
 await Promise.all(older.slice(0,-1).map(name=>caches.delete(name)));
 await self.clients.claim();
 for(const client of await self.clients.matchAll({type:'window'}))client.postMessage({type:'EP_VERSION',version:BUILD});
})()));
async function releasedShellFiles(cache){
 if(!shellFiles){
  const response=await cache.match(absolute('app-version.json'));
  const release=response&&await response.json();
  shellFiles=new Set((release&&release.shell||[]).map(absolute));
 }
 return shellFiles;
}
async function saveOfflineShell(paths,cancelled=()=>false){
 const cache=await caches.open(SHELL);
 let cursor=0;
 await Promise.all(Array.from({length:4},async()=>{
  while(cursor<paths.length&&!cancelled()){
   const url=absolute(paths[cursor++]);
   if(!await cache.match(url))await cache.addAll([new Request(url,{cache:'reload'})]);
  }
 }));
}
async function coursebookThumbnail(request,url){
 const shell=await caches.open(SHELL).catch(()=>null);
 const cached=shell&&await shell.match(request).catch(()=>null);
 if(cached)return cached;
 const media=await caches.open(MEDIA).catch(()=>null);
 const saved=media&&await media.match(url.origin+url.pathname).catch(()=>null);
 const revision=url.searchParams.get('v');
 if(revision&&saved&&(saved.headers.get('X-EP-Hash')||'').startsWith(revision))return saved;
 const response=await fetch(request);
 if(response.ok&&shell)await shell.put(request,response.clone()).catch(()=>{});
 return response;
}
async function verifiedMedia(url){
 const entry=await listedMedia(url);
 if(!entry)throw Error('Unlisted media');
 const cache=await caches.open(MEDIA).catch(()=>null);
 const previous=cache&&await cache.match(url).catch(()=>null);
 if(previous&&previous.headers.get('X-EP-Hash')===entry.sha256)return {response:previous,saved:true};
 const response=await fetch(url,{cache:'no-store'});
 if(!response.ok||response.status!==200)throw Error('Full media download failed');
 const bytes=await response.arrayBuffer();
 const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==entry.sha256)throw Error('Media changed; refresh application');
 const headers=new Headers(response.headers);
 headers.delete('Content-Encoding');
 headers.set('X-EP-Hash',digest);
 headers.set('Content-Length',String(bytes.byteLength));
 const complete=new Response(bytes,{status:200,headers});
 const saved=cache?await cache.put(url,complete.clone()).then(()=>true,()=>false):false;
 return {response:complete,saved};
}
async function fullMedia(url,requireSaved=false){
 if(!inflight.has(url))inflight.set(url,verifiedMedia(url).finally(()=>inflight.delete(url)));
 const {response,saved}=await inflight.get(url);
 if(requireSaved&&!saved)throw Error('Media could not be saved');
 return response.clone();
}
async function streamSong(request,url){
 try{
  const cache=await caches.open(MEDIA),cached=await cache.match(url);
  if(cached){
   const entry=await listedMedia(url);
   if(entry&&cached.headers.get('X-EP-Hash')===entry.sha256)return EPOfflineCore.ranged(cached,request.headers.get('Range'));
  }
 }catch(error){}
 return fetch(request);
}
async function courseBookFile(request,url){
 const cache=await caches.open(MEDIA).catch(()=>null);
 const cached=cache&&await cache.match(url).catch(()=>null);
 if(cached&&cached.headers.has('X-EP-Hash'))return EPOfflineCore.ranged(cached,request.headers.get('Range'));
 return fetch(request);
}
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==BASE.origin||!url.href.startsWith(BASE.href))return;
 if(url.href.startsWith(absolute('course-books/'))){
  event.respondWith(courseBookFile(request,url.href));return;
 }
 if(url.pathname.endsWith('.webp')&&url.searchParams.get('format')==='jpeg')return;
 if(url.href.startsWith(absolute('assets/scenes/curriculum/'))&&url.pathname.endsWith('-thumb.webp')){
  event.respondWith(coursebookThumbnail(request,url));return;
 }
 if(url.href.startsWith(absolute('assets/audio/songs/'))&&url.pathname.endsWith('.mp3')){
  event.respondWith(streamSong(request,url.href));return;
 }
 if(/\.(mp3|webp)$/.test(url.pathname)){
  event.respondWith(fullMedia(url.href).then(r=>EPOfflineCore.ranged(r,request.headers.get('Range'))).catch(()=>{
   if(url.pathname.endsWith('.webp'))return fetch(request);
   return new Response('Content not downloaded for offline use',{status:503,headers:{'Content-Type':'text/plain'}});
  }));return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(SHELL).catch(()=>null);
  const appEntry=request.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname);
  if(appEntry&&url.searchParams.has('share'))try{const response=await fetch(request);if(response.ok)return response}catch(error){}
  const viewerEntry=request.mode==='navigate'&&/^vendor\/pdfjs-\d+\.\d+\.\d+\/web\/viewer\.html$/.test(url.pathname.slice(BASE.pathname.length));
  const cacheKey=appEntry?absolute('index.html'):viewerEntry?url.origin+url.pathname:request;
  const cached=cache&&await cache.match(cacheKey).catch(()=>null);
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(cache&&response.ok&&!url.search&&/\.(?:html|js|json|css|svg|ftl|wasm)$/.test(url.pathname)&&
    (await releasedShellFiles(cache)).has(url.href))await cache.put(cacheKey,response.clone()).catch(()=>{});
   return response;
  }catch(error){
   const older=await previousShells().catch(()=>[]);
   if(older.length){
    const fallback=await (await caches.open(older[older.length-1])).match(cacheKey).catch(()=>null);
    if(fallback)return fallback;
   }
   throw error;
  }
 })());
});
self.addEventListener('message',event=>{const data=event.data||{},port=event.ports&&event.ports[0],send=message=>{if(port)port.postMessage(message)};if(data.type==='EP_CANCEL'){downloadCancelled=true;send({cancelled:true});return}
 if(data.type==='EP_BOOK_DOWNLOAD'){event.waitUntil((async()=>{
  const m=await manifest(),requested=new Set(data.paths||[]);
  const files=m.media.filter(entry=>entry.book&&requested.has(entry.path));
  if(files.length!==3||requested.size!==3||new Set(files.map(entry=>entry.book)).size!==1)throw Error('Unknown book files');
  await saveOfflineShell(m.shell.filter(path=>path.startsWith('vendor/pdfjs-')||path==='course-books.json'));
  for(const entry of files)await fullMedia(absolute(entry.path),true);
  send({saved:true});
 })().catch(()=>send({saved:false})));return}
 if(data.type==='EP_BOOK_REMOVE'){event.waitUntil((async()=>{
  const m=await manifest(),cache=await caches.open(MEDIA),files=m.media.filter(entry=>entry.book===data.id);
  if(!files.length)throw Error('Unknown book');
  for(const entry of files)await cache.delete(absolute(entry.path));
  send({removed:true});
 })().catch(()=>send({removed:false})));return}
 if(data.type==='EP_STATUS'){event.waitUntil((async()=>{const m=await manifest(),cache=await caches.open(MEDIA),keys=await cache.keys(),available=new Map();for(const key of keys){const r=await cache.match(key);available.set(key.url,r.headers.get('X-EP-Hash'))}const ready=m.media.filter(x=>available.get(absolute(x.path))===x.sha256);send({version:BUILD,files:ready.length,bytes:ready.reduce((n,x)=>n+x.bytes,0),total:m.media.length,paths:ready.map(x=>x.path)})})().catch(error=>send({error:String(error)})));return}
 if(data.type==='EP_DOWNLOAD'){event.waitUntil((async()=>{if(downloading){send({type:'error',message:'A download is already running'});return}downloading=true;downloadCancelled=false;let cursor=0,done=0,bytes=0;const failed=[];try{const m=await manifest(),requested=new Set(data.paths||[]),items=m.media.filter(x=>requested.has(x.path));send({type:'progress',done,total:items.length,bytes});await saveOfflineShell(m.shell,()=>downloadCancelled);await Promise.all(Array.from({length:4},async()=>{while(cursor<items.length&&!downloadCancelled){const entry=items[cursor++];try{await fullMedia(absolute(entry.path),true);done++;bytes+=entry.bytes}catch(error){failed.push(entry.path)}send({type:'progress',done,total:items.length,bytes,failed:failed.length})}}));send({type:'complete',done,total:items.length,bytes,cancelled:downloadCancelled,failed})}finally{downloading=false}})().catch(error=>{downloading=false;send({type:'error',message:String(error)})}));return}
});
