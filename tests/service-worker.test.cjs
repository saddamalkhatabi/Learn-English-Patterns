const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {ranged}=require('../public/offline-core.js');
test('service worker stores complete audio, serves ranges offline and preserves media across shell updates',async()=>{
 const handlers={},stored=new Map(),audio=Uint8Array.from({length:200},(_,i)=>i),hash=crypto.createHash('sha256').update(audio).digest('hex');let online=true,fetches=0,quotaFull=false;
 const cacheFor=name=>{if(!stored.has(name))stored.set(name,new Map());const data=stored.get(name);return {match:async request=>data.get(typeof request==='string'?request:request.url)?.clone(),put:async(request,response)=>{
  if(quotaFull&&name==='ep-media-v2')throw Error('Quota exceeded');
  data.set(typeof request==='string'?request:request.url,response.clone());
 },delete:async url=>data.delete(url),keys:async()=>[...data.keys()].map(url=>new Request(url)),addAll:async requests=>{for(const request of requests)data.set(request.url,new Response('shell'))}}};
 const song='assets/audio/songs/test.mp3';
 const books=['course-books/a1-new.pdf','course-books/a1-new.json','course-books/a1-new.svg'];
 const oldBook='course-books/a1-old.pdf';
 const version=require('../public/app-version.json').version;
 const manifest={version:'previous-build',shell:['index.html','offline-core.js'],media:[
  ...['assets/audio/test.mp3',song].map(path=>({path,sha256:hash,bytes:200,groups:['all']})),
  ...books.map(path=>({path,sha256:hash,bytes:200,groups:[],book:'a1'}))
 ]};
 const caches={open:async name=>cacheFor(name),keys:async()=>[...stored.keys()],delete:async name=>stored.delete(name)};
 let skippedWaiting=0;
 const self={location:{href:'https://app.example/learn/sw.js'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{skippedWaiting++},clients:{claim:async()=>{},matchAll:async()=>[]}};
 const fetch=async url=>{
  fetches++;
  if(!online)throw Error('offline');
  if(String(url).endsWith('offline-manifest.json'))return new Response(JSON.stringify(manifest));
  const media=new Response(audio,{headers:{'Content-Type':'audio/mpeg'}});
  return url instanceof Request?ranged(media,url.headers.get('Range')):media;
 };
 const context=vm.createContext({self,caches,fetch,URL,Request,Response,Headers,Map,Set,Promise,Array,Uint8Array,crypto:crypto.webcrypto,EPOfflineCore:{ranged},importScripts:()=>{}});vm.runInContext(fs.readFileSync('public/sw.js','utf8'),context);
 let operation;
 stored.set('ep-shell-old',new Map());
 handlers.install({waitUntil:p=>operation=p});
 await assert.rejects(operation,/offline manifest does not match/);
 assert.equal(skippedWaiting,0);
 assert.deepEqual(await caches.keys(),['ep-shell-old']);
 manifest.version=version;
 handlers.install({waitUntil:p=>operation=p});await operation;
 assert.equal(skippedWaiting,1);
 const request=(range,path='assets/audio/test.mp3')=>{let result;handlers.fetch({request:new Request('https://app.example/learn/'+path,{headers:range?{Range:range}:{}}),respondWith:p=>result=p});return result};
 quotaFull=true;
 let response=await request('bytes=10-109');assert.equal(response.status,206);assert.deepEqual(new Uint8Array(await response.arrayBuffer()),audio.slice(10,110));
 assert.equal((await cacheFor('ep-media-v2').keys()).length,0);
 const messages=[];
 const bookMessage=async data=>{
  handlers.message({data,ports:[{postMessage:message=>messages.push(message)}],waitUntil:p=>operation=p});
  await operation;
  return messages.at(-1);
 };
 assert.equal((await bookMessage({type:'EP_STATUS'})).version,version);
 assert.equal((await bookMessage({type:'EP_BOOK_DOWNLOAD',paths:books})).saved,false);
 handlers.message({data:{type:'EP_DOWNLOAD',paths:['assets/audio/test.mp3']},ports:[{postMessage:message=>messages.push(message)}],waitUntil:p=>operation=p});
 await operation;
 assert.equal(messages.at(-1).done,0);
 handlers.fetch({request:new Request('https://app.example/learn/assets/scenes/test.webp?format=jpeg'),respondWith:()=>assert.fail('JPEG must use the HTTP image response')});
 quotaFull=false;
 assert.equal((await request()).status,200);
 const complete=await cacheFor('ep-media-v2').match('https://app.example/learn/assets/audio/test.mp3');assert.equal(complete.status,200);assert.equal((await complete.arrayBuffer()).byteLength,200);
 response=await request('bytes=0-11',song);
 assert.equal(response.status,206);
 assert.deepEqual(new Uint8Array(await response.arrayBuffer()),audio.slice(0,12));
 assert.equal(await cacheFor('ep-media-v2').match('https://app.example/learn/'+song),undefined);
 handlers.message({data:{type:'EP_DOWNLOAD',paths:[song]},ports:[],waitUntil:p=>operation=p});
 await operation;
 assert.equal((await request('bytes=0-7',books[0])).status,206);
 assert.equal(await cacheFor('ep-media-v2').match('https://app.example/learn/'+books[0]),undefined);
 assert.equal((await bookMessage({type:'EP_BOOK_DOWNLOAD',paths:books.slice(1)})).saved,false);
 assert.equal((await bookMessage({type:'EP_BOOK_DOWNLOAD',paths:books})).saved,true);
 await cacheFor('ep-media-v2').put('https://app.example/learn/'+oldBook,new Response(audio,{headers:{'X-EP-Hash':hash}}));
 online=false;const count=fetches;response=await request('bytes=-37');assert.equal(response.status,206);assert.equal(fetches,count);assert.deepEqual(new Uint8Array(await response.arrayBuffer()),audio.slice(-37));
 response=await request('bytes=-25',song);assert.equal(response.status,206);assert.equal(fetches,count);assert.deepEqual(new Uint8Array(await response.arrayBuffer()),audio.slice(-25));
 stored.set('ep-shell-old',new Map());stored.set('unrelated-app',new Map());handlers.activate({waitUntil:p=>operation=p});await operation;assert(!stored.has('ep-shell-old'));assert(stored.has('ep-media-v2'));assert(stored.has('unrelated-app'));
 assert.equal((await request('bytes=0-7',books[0])).status,206);
 assert.equal((await request('bytes=0-7',oldBook)).status,206);
 assert.equal((await bookMessage({type:'EP_BOOK_REMOVE',id:'a1'})).removed,true);
 await assert.rejects(request(null,books[0]),/offline/);
 assert.equal((await request('bytes=0-7',oldBook)).status,206);
});
