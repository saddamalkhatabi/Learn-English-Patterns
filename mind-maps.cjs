const {randomBytes}=require('node:crypto');
const {gzipSync,gunzipSync}=require('node:zlib');
const lifetime=30*86400000;
const allowed=new Set(['https://mind-maps.yem1.com','http://mind-maps.yem1.com']);
function buildMap({title,groups,root:tree}){
 if(tree)return require('./public/study-map.js').build(tree);
 let count=0;
 function node(text){
  if(typeof text!=='string'||!text.trim()||text.length>12000||++count>30000)throw Error('Invalid node');
  return {id:'ep'+count,text:text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')};
 }
 const root={...node(title),layout:'map',children:[]};
 if(!Array.isArray(groups)||!groups.length)throw Error('Invalid groups');
 for(const [heading,items] of groups){
  if(!Array.isArray(items)||!items.length)throw Error('Empty group');
  const branch={...node(heading),side:root.children.length%2?'left':'right',children:[]};
  root.children.push(branch);
  for(let i=0;i<items.length;i+=25){
   const children=items.slice(i,i+25).map(node);
   if(items.length<=25)branch.children=children;
   else branch.children.push({...node((i+1)+' – '+(i+children.length)),collapsed:true,children});
  }
  if(branch.children.length>10)branch.collapsed=true;
 }
 return {schemaVersion:1,theme:'circuit',purpose:'study',root,relations:[]};
}
function maps(db){
 let writes=0,windowStart=0;
 return async function handle(req,res,url){
  const companion=url.pathname==='/api/mind-maps/english-through-ai.mind-api30';
  if(!db&&!companion){res.writeHead(503).end();return}
  const origin=req.headers.origin;
  const send=(code,body)=>{res.writeHead(code);res.end(req.method==='HEAD'?undefined:body)};
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(url.pathname==='/api/mind-maps'){
   if(req.method!=='POST')return send(405);
   if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(415);
   if(!origin||!['https://learn-english.yem1.com','http://127.0.0.1:'+req.socket.localPort,'http://localhost:'+req.socket.localPort].includes(origin))return send(403);
   if(Date.now()-windowStart>60000){writes=0;windowStart=Date.now()}
   if(++writes>60)return send(429);
   const chunks=[];
   let size=0,bodies,batch;
   try{
    for await(const chunk of req){
     if((size+=chunk.length)>6*1024*1024)return send(413);
     chunks.push(chunk);
    }
    const data=JSON.parse(Buffer.concat(chunks));
    batch=Array.isArray(data.parts);
    const entries=batch?data.parts:[data];
    if(!entries.length||entries.length>30)return send(400);
    bodies=entries.map(entry=>gzipSync(JSON.stringify(buildMap(entry)),{level:2}));
   }catch{return send(400)}
   const expires=Date.now()+lifetime;
   const records=bodies.map(payload=>({id:randomBytes(20).toString('hex'),expires,bytes:payload.length,payload}));
   const saved=await db.transaction(async trx=>{
    await trx('mind_maps').where('expires','<=',Date.now()).del();
    const {used}=await trx('mind_maps').sum({used:'bytes'}).first();
    if(Number(used)+records.reduce((n,r)=>n+r.bytes,0)>256*1024*1024)return false;
    await trx('mind_maps').insert(records);
    return true;
   });
   if(!saved)return send(507);
   const links=records.map(({id})=>({path:'/api/mind-maps/'+id+'.mind-api30',expires}));
   return send(201,JSON.stringify(batch?{links}:links[0]));
  }
  res.setHeader('Vary','Origin');
  if(allowed.has(origin)){
   res.setHeader('Access-Control-Allow-Origin',origin);
   res.setHeader('Access-Control-Allow-Headers','Content-Type');
   res.setHeader('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');
  }
  res.setHeader('Allow','GET, HEAD, OPTIONS');
  if(req.method==='OPTIONS')return send(204);
  if(!['GET','HEAD'].includes(req.method))return send(405);
  if(companion)return send(200,await require("node:fs/promises").readFile(require.resolve("./public/english-through-ai.mind-api30")));
  const key=/^\/api\/mind-maps\/([a-f0-9]{40})\.mind-api30$/.exec(url.pathname)?.[1];
  if(!key)return send(404);
  const record=await db('mind_maps').where({id:key}).first();
  if(!record)return send(404);
  if(record.expires<=Date.now())return send(410);
  return send(200,gunzipSync(record.payload));
 };
}
module.exports={maps,buildMap};
