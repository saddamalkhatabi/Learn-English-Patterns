const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {previewHTML}=require('./share-preview.cjs');
const {createGzip}=require('node:zlib');
const {pipeline}=require('node:stream');
const ROOT=path.resolve(__dirname,'public');
const TYPES={'.txt':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.ftl':'text/plain; charset=utf-8','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.zip':'application/zip','.pdf':'application/pdf'};
const jpegCache=new Map(),jpegPending=new Map();
async function jpegVersion(file,stat){
 const key=file+'|'+stat.mtimeMs;
 if(jpegCache.has(key))return jpegCache.get(key);
 if(jpegPending.has(key))return jpegPending.get(key);
 const sharp=require('sharp');
 const job=sharp(file,{limitInputPixels:24_000_000}).resize(1920,1920,{fit:'inside',withoutEnlargement:true})
  .flatten({background:'#edf0e5'}).jpeg({quality:78}).toBuffer().then(bytes=>{
   if(jpegCache.size>=48)jpegCache.delete(jpegCache.keys().next().value);
   jpegCache.set(key,bytes);
   return bytes;
  }).finally(()=>jpegPending.delete(key));
 jpegPending.set(key,job);
 return job;
}
// Only approved display rectangles from the course index, never URL-supplied paths or dimensions.
const sceneTiles=new Map(),sceneCache=new Map();
async function mapScene(id,res,head){
 if(!sceneTiles.size){
  for(const name of ['pilot','expansion-media','source-corpus','supplement']){
   for(const {id,image} of JSON.parse(fs.readFileSync(path.join(ROOT,name+'.json'))).sentences){
    if(!image?.crop||!['visually_reviewed','assistant-reviewed','imported-unreviewed'].includes(image.status))continue;
    if(!/^assets\/scenes\/[a-zA-Z0-9._/-]+\.webp$/.test(image.atlas)||image.atlas.includes('..'))continue;
    sceneTiles.set(id,{atlas:image.atlas,crop:image.crop});
   }
  }
 }
 const tile=sceneTiles.get(id);
 if(!tile){res.writeHead(404).end();return}
 if(!sceneCache.has(id)){
  const {x:left,y:top,width,height}=tile.crop;
  if(sceneCache.size>=64)sceneCache.delete(sceneCache.keys().next().value);
  sceneCache.set(id,require('sharp')(path.join(ROOT,tile.atlas),{limitInputPixels:24000000})
   .extract({left,top,width,height}).resize({width:720,withoutEnlargement:true}).webp({quality:84}).toBuffer()
   .catch(error=>{sceneCache.delete(id);throw error}));
 }
 const body=await sceneCache.get(id);
 res.writeHead(200,{'Content-Type':'image/webp','Content-Length':body.length,'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'});
 res.end(head?undefined:body);
}
function createServer({ideaLibrary,publicOrigin=process.env.EP_PUBLIC_URL,db}={}){
 const maps=require('./mind-maps.cjs').maps(db);
 const index=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const endpoints=new Map([['/api/health',JSON.stringify({
  status:'ok',mindMaps:db?1:0,studyNotes:1,contentStore:db?'knex':'static',ideaBackend:ideaLibrary?'sqlite':'static',ideaScenes:ideaLibrary?.scenes.length??null
 })]]);
 if(ideaLibrary)endpoints.set('/api/idea-scenes',JSON.stringify(ideaLibrary));
 return http.createServer((req,res)=>{
 let input,pathname;try{input=new URL(req.url,'http://localhost');pathname=decodeURIComponent(input.pathname)}catch{res.writeHead(400).end();return}
 if(/^\/api\/mind-maps(?:\/|$)/.test(input.pathname)){
  maps(req,res,input).catch(()=>res.writeHead(500).end());return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return}
 if(pathname.includes('\\')||pathname.includes('\0')){res.writeHead(400).end();return}
 const scene=/^\/api\/map-scene\/([a-zA-Z0-9_-]+)\.webp$/.exec(pathname);
 if(scene){mapScene(scene[1],res,req.method==='HEAD').catch(()=>res.writeHead(500).end());return}
 if(endpoints.has(pathname)){
  const body=endpoints.get(pathname);
  res.writeHead(200,{'Content-Type':TYPES['.json'],'Content-Length':Buffer.byteLength(body),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:body);return;
 }
 if((pathname==='/'||pathname==='/index.html')&&!req.headers.range){
  const body=previewHTML(index,input,req,publicOrigin);
  res.writeHead(200,{'Content-Type':TYPES['.html'],'Content-Length':Buffer.byteLength(body),
   'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:body);return;
 }
 if(db&&/^\/[a-z0-9-]+\.json$/.test(pathname)&&!req.headers.range&&!['/manifest.json','/app-version.json','/offline-manifest.json'].includes(pathname)){
  db('learning_documents').where({name:pathname.slice(1)}).first('payload').then(row=>{
   if(!row){res.writeHead(404).end();return}
   const gzip=/(?:^|,)\s*gzip(?:\s*,|$)/i.test(req.headers['accept-encoding']||'');
   const bytes=gzip?row.payload:require('node:zlib').gunzipSync(row.payload);
   res.writeHead(200,{'Content-Type':TYPES['.json'],'Cache-Control':'no-cache','Vary':'Accept-Encoding',
    'Content-Length':bytes.length,...(gzip?{'Content-Encoding':'gzip'}:{})});
   res.end(req.method==='HEAD'?undefined:bytes);
  }).catch(()=>res.writeHead(500).end());
  return;
 }
 const file=path.resolve(ROOT,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(file!==ROOT&&!file.startsWith(ROOT+path.sep)){res.writeHead(403).end();return}
 fs.stat(file,(error,stat)=>{
  if(error||!stat.isFile()){res.writeHead(404).end();return}
  const size=stat.size,compressible=/\.(html|m?js|css|json|svg|ftl)$/.test(file);
  const headers={'Content-Type':TYPES[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':compressible?'no-cache':'public, max-age=86400','X-Content-Type-Options':'nosniff'};
  if(pathname.startsWith('/assets/')&&pathname.endsWith('.webp')){
   const accept=req.headers.accept||'';
   headers.Vary='Accept';
   const jpeg=input.searchParams.get('format')==='jpeg'||(!req.headers.range&&accept.includes('image/')&&!accept.includes('image/webp'));
   if(jpeg){
    jpegVersion(file,stat).then(body=>{
     if(res.destroyed)return;
     delete headers['Accept-Ranges'];
     res.writeHead(200,{...headers,'Content-Type':'image/jpeg','Content-Length':body.length});
     res.end(req.method==='HEAD'?undefined:body);
    }).catch(()=>{if(!res.destroyed)res.writeHead(500).end()});
    return;
   }
  }
  if(compressible&&size>1024){
   headers.Vary='Accept-Encoding';
   const gzip=(req.headers['accept-encoding']||'').split(',').some(value=>/^\s*gzip(?:\s*;\s*q=(?!0(?:\.0*)?\s*$)[\d.]+)?\s*$/i.test(value));
   if(gzip&&!req.headers.range){
    delete headers['Accept-Ranges'];
    headers['Content-Encoding']='gzip';
    res.writeHead(200,headers);
    if(req.method==='HEAD'){res.end();return}
    pipeline(fs.createReadStream(file),createGzip({level:4}),res,()=>{});
    return;
   }
  }
  let start=0,end=size-1,status=200;
  if(req.headers.range){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);let valid=!!match&&(match[1]||match[2]);
   if(valid){if(!match[1]){const suffix=Number(match[2]);valid=Number.isSafeInteger(suffix)&&suffix>0;start=Math.max(0,size-suffix)}else{start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1;valid=Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>=0&&start<=end&&start<size}}
   if(!valid||size===0){res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`}).end();return}
   status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length']=size?end-start+1:0;res.writeHead(status,headers);
  if(req.method==='HEAD'||!size){res.end();return}
  const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 });
})}
async function start(){
 require('./runtime-env.cjs');
 const client=process.env.EP_DB_CLIENT||(process.argv.includes('--static')?'static':'better-sqlite3');
 if(!['static','better-sqlite3'].includes(client))throw Error(`Unsupported EP_DB_CLIENT: ${client}`);
 const useSqlite=client==='better-sqlite3';
 let ideaLibrary,db;
 if(useSqlite){
  console.log(`[content-db] preparing client=${client} node=${process.version}`);
  const {openContentDb,syncContent,readIdeaLibrary}=require('./db/content.cjs');
  db=openContentDb();
  try{
   await syncContent(db);
   ideaLibrary=await readIdeaLibrary(db);
  }catch(error){await db.destroy();throw error}
  console.log(`[content-db] ready client=${client} idea_scenes=${ideaLibrary.scenes.length}`);
 }
 const port=Number(process.env.PORT)||4180;
 const host=process.env.HOST||(useSqlite&&process.env.PORT?'0.0.0.0':'127.0.0.1');
 createServer({ideaLibrary,db}).on("close",()=>db?.destroy()).listen(port,host,()=>console.log(`English Patterns: http://${host}:${port} (Idea Lab: ${ideaLibrary?'SQLite':'static'})`));
}
if(require.main===module)start().catch(error=>{console.error('English Patterns could not start:',error.message);process.exitCode=1});
module.exports={createServer};
