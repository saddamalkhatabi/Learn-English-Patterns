const {randomBytes}=require('node:crypto');
const {gzipSync,gunzipSync}=require('node:zlib');
const fs=require('node:fs/promises');
const path=require('node:path');
const lifetime=30*86400000;
const allowed=new Set(['https://mind-maps.yem1.com','http://mind-maps.yem1.com']);
const token=/^[a-f0-9]{40}$/;
function buildMap({title,groups}){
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
 return {schemaVersion:1,theme:'paper',purpose:'study',root,relations:[]};
}
function maps(directory=path.join(__dirname,'data','mind-maps')){
 let writes=0,windowStart=0,busy=false;
 return async function handle(req,res,url){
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
   let size=0,body;
   try{
    for await(const chunk of req){
     if((size+=chunk.length)>6*1024*1024)return send(413);
     chunks.push(chunk);
    }
    body=gzipSync(JSON.stringify(buildMap(JSON.parse(Buffer.concat(chunks)))),{level:2});
   }catch{return send(400)}
   if(busy)return send(503);
   busy=true;
   try{
    await fs.mkdir(directory,{recursive:true});
    let used=0;
    for(const name of await fs.readdir(directory)){
     if(!token.test(name))continue;
     const file=path.join(directory,name),stat=await fs.stat(file);
     if(stat.mtimeMs+lifetime<Date.now())await fs.unlink(file);
     else used+=stat.size;
    }
    if(used+body.length>256*1024*1024)return send(507);
    const key=randomBytes(20).toString('hex');
    await fs.writeFile(path.join(directory,key),body,{flag:'wx',mode:0o600});
    return send(201,JSON.stringify({path:'/api/mind-maps/'+key+'.mind-api30'}));
   }finally{busy=false}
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
  const key=/^\/api\/mind-maps\/([a-f0-9]{40})\.mind-api30$/.exec(url.pathname)?.[1];
  if(!key)return send(404);
  const file=path.join(directory,key);
  try{
   if((await fs.stat(file)).mtimeMs+lifetime<Date.now())return send(410);
   return send(200,gunzipSync(await fs.readFile(file)));
  }catch(error){if(error.code==='ENOENT')return send(404);throw error}
 };
}
module.exports={maps,buildMap};
