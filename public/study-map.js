/* Shared by the API and the browser's offline export. Input is data, never HTML. */
(function(scope){
 const origin='https://learn-english.yem1.com/';
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function asset(path,audio){
  if(typeof path!=='string'||path.length>400||!/^assets\/(?:[a-z\d_-]+\/)*[a-z\d_.-]+\.(?:webp|png|jpe?g|mp3|m4a|ogg|wav)$/i.test(path)||
   audio!==/\.(mp3|m4a|ogg|wav)$/i.test(path))return '';
  return origin+path;
 }
 function note(data){
  const details=data.details||[];
  if(!Array.isArray(details)||details.length>100)throw Error('Invalid details');
  const lines=details.map(line=>{
   if(typeof line!=='string'||line.length>5000)throw Error('Invalid note');
   return '<p dir="auto">'+escape(line)+'</p>';
  });
  const image=typeof data.scene==='string'&&/^[a-z\d_-]{1,100}$/i.test(data.scene)?
   origin+'api/map-scene/'+data.scene+'.webp':asset(data.image,false);
  // Adapters put the translation first. Keep captions and other details below the picture.
  if(image)lines.splice(data.translation===false?0:1,0,'<p><a href="'+image+'"><img width="360" src="'+image+'" alt="'+escape(data.text)+'"></a></p>');
  if(data.audio){
   if(!Array.isArray(data.audio)||data.audio.length>6)throw Error('Invalid audio');
   for(const clip of data.audio){
    const url=asset(clip.path,true);
    if(!url)continue;
    const span=Number.isFinite(clip.start_ms)&&clip.start_ms>=0&&Number.isFinite(clip.end_ms)&&clip.end_ms>clip.start_ms?
     '#t='+clip.start_ms/1000+','+clip.end_ms/1000:'';
    const label=escape(String(clip.label||'Listen').slice(0,90));
    lines.push('<p dir="ltr"><a href="'+url+span+'">'+label+'</a></p>',
     '<audio controls preload="none" src="'+url+span+'"></audio>');
   }
  }
  return lines.join('');
 }
 function build(root){
  let count=0;
  function convert(data,depth,index){
   if(!data||depth>6||++count>1000||typeof data.text!=='string'||!data.text.trim()||data.text.length>2500)throw Error('Invalid study node');
   const node={id:'ep'+count,text:escape(data.text)};
   const html=note(data);
   if(html){node.notes={html};node.noteEditors=['html']}
   if(!depth)node.layout='map';
   if(depth===1){node.side=index%2?'left':'right';node.color=['#13685e','#365a97','#87477d','#99552c'][index%4]}
   if(data.children?.length){
    if(!Array.isArray(data.children))throw Error('Invalid children');
    let list=data.children;
    if(list.length>24&&list.every(child=>!child.children?.length)){
     list=Array.from({length:Math.ceil(list.length/12)},(_,i)=>({
      text:(12*i+1)+' – '+Math.min(list.length,12*(i+1)),children:list.slice(12*i,12*i+12)
     }));
    }
    node.children=list.map((child,i)=>convert(child,depth+1,i));
    if(depth===1&&root.children.length>5)node.collapsed=true;
   }
   return node;
  }
  return {schemaVersion:1,theme:'circuit',purpose:'study',noteProfile:{mode:'study',primary:'html',editors:['html'],preview:['html']},root:convert(root,0,0),relations:[]};
 }
 // Keep each lesson or conversation together unless it alone exceeds the budget.
 function parts(root,budget=180){
  const size=node=>1+(node.children||[]).reduce((n,child)=>n+size(child),0);
  if(size(root)<=budget)return [root];
  const groups=[];
  let used=1;
  for(const node of root.children){
   for(const piece of parts(node,budget-1)){
    const weight=size(piece);
    if(!groups.length||used+weight>budget){groups.push([]);used=1}
    groups.at(-1).push(piece);used+=weight;
   }
  }
  return groups.map((children,i)=>({...root,text:root.text+' · '+(i+1)+' / '+groups.length,children}));
 }
 const api={build,parts};
 if(typeof module==='object'&&module.exports)module.exports=api;else scope.EPStudyMap=api;
})(globalThis);
