const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {gzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'../../../public');
exports.seed=async db=>{
 const shell=JSON.parse(fs.readFileSync(path.join(root,'app-version.json'))).shell;
 const names=[...new Set([...shell,'course-purpose-audio.json','generation-index.json','release-volumes.json','qa-report.json','qa-report-v4.json'])]
  .filter(name=>/^[a-z0-9-]+\.json$/.test(name)&&!['manifest.json','app-version.json','offline-manifest.json'].includes(name));
 await db.transaction(async trx=>{
  const prior=new Map((await trx('learning_documents').select('name','hash')).map(row=>[row.name,row.hash]));
  for(const name of names){
   const bytes=fs.readFileSync(path.join(root,name));
   const hash=createHash('sha256').update(bytes).digest('hex');
   if(prior.get(name)===hash)continue;
   JSON.parse(bytes);
   await trx('learning_documents').insert({name,hash,payload:gzipSync(bytes,{level:3})}).onConflict('name').merge();
  }
  await trx('learning_documents').whereNotIn('name',names).del();
  // Earlier links keep their token and original expiry when upgrading from filesystem storage.
  const legacy=path.resolve(root,'../data/mind-maps');
  if(fs.existsSync(legacy)){
   for(const file of fs.readdirSync(legacy,{withFileTypes:true})){
    if(!file.isFile()||!/^[a-f0-9]{40}$/.test(file.name))continue;
    const source=path.join(legacy,file.name),stat=fs.statSync(source);
    const expires=Math.floor(stat.mtimeMs)+30*86400000;
    if(expires>Date.now()&&stat.size<=6*1024*1024){
     await trx('mind_maps').insert({id:file.name,expires,bytes:stat.size,payload:fs.readFileSync(source)}).onConflict('id').ignore();
    }
   }
  }
  await trx('mind_maps').where('expires','<=',Date.now()).del();
 });
};
