// Only learner records belong here. Media caches are rebuildable downloads.
const EPLearnerBackup=(()=>{
 const project='Learn-English-Patterns';
 const owned=key=>/^(?:patterns-|nasaq-|ep-lab-v1:|ep-sentence-goals-v1(?:$|-))/.test(key);
 function collect(storage){
  const values={};
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i);
   if(owned(key))values[key]=storage.getItem(key);
  }
  return values;
 }
 async function snapshot(){
  return {project,schema:2,created:new Date().toISOString(),values:collect(localStorage),
   session:collect(sessionStorage),maps:await epMapStore(store=>store.getAll())};
 }
 function parse(text){
  const data=JSON.parse(text);
  if(data?.project!==project||![1,2].includes(data.schema))throw Error('format');
  if(data.schema===1){data.maps=[];data.session={}}
  for(const entries of [data.values,data.session]){
   if(!entries||Array.isArray(entries)||typeof entries!=='object')throw Error('format');
   for(const [key,value] of Object.entries(entries)){
    if(!owned(key)||typeof value!=='string')throw Error('record');
    if(key.startsWith('ep-lab-v1:')){
     const rows=JSON.parse(value);
     if(!Array.isArray(rows)||rows.length>60||!rows.every(r=>Array.isArray(r)&&r.length===5&&r.every(v=>typeof v==='string'&&v.length<=200)))throw Error('lab');
    }
   }
  }
  if(!Array.isArray(data.maps))throw Error('maps');
  for(const item of data.maps){
   if(typeof item?.id!=='string'||!item.id||!Number.isFinite(item.created))throw Error('map');
   EPStudyMap.build(item.root);
  }
  return data;
 }
 async function restore(data){
  const undo=[];
  try{
   for(const [storage,values] of [[localStorage,data.values],[sessionStorage,data.session]]){
    for(const [key,value] of Object.entries(values)){
     const before=storage.getItem(key);
     storage.setItem(key,value);
     undo.push(()=>before===null?storage.removeItem(key):storage.setItem(key,before));
    }
   }
   if(data.maps.length)await epMapStore(store=>{for(const item of data.maps)store.put(item)});
  }catch(error){
   for(const revert of undo.reverse())revert();
   throw error;
  }
 }
 return {parse,snapshot,restore};
})();
if(typeof module==='object'&&module.exports)module.exports=EPLearnerBackup;
