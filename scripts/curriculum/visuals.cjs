const fs=require('node:fs');
const sharp=require('sharp');

const sources=['pilot','expansion-media','source-corpus','supplement'].flatMap(name=>require('../../public/'+name+'.json').sentences);
const sentences=new Map(sources.map(row=>[row.id,row]));
const scenes=require('../../public/conversation-scenes.json').scenes;
const coverThemes=['vocabulary','dialogues','scene-studio','references','coach','comparisons','library','references','songs','scene-studio','dialogues'];
const approved=new Set(['assistant-reviewed','visually_reviewed']);
const cache=new Map();

function jpeg(path,crop,width,height){
 const id=[path,crop&&Object.values(crop).join(','),width,height].join(':');
 if(!cache.has(id)){
  const photo=sharp('public/'+path);
  if(crop)photo.extract({left:crop.x,top:crop.y,width:crop.width,height:crop.height});
  cache.set(id,photo.resize(width,height,{fit:'cover'}).jpeg({quality:82}).toBuffer()
   .then(bytes=>'data:image/jpeg;base64,'+bytes.toString('base64')));
 }
 return cache.get(id);
}
async function bookVisuals(book,index){
 const theme=coverThemes[index];
 const cover=await jpeg('assets/home/'+theme+'.webp',null,780,470);
 const lessons=new Map();
 for(const lesson of book.lessons){
  if(lesson.visualCards.length)continue;
  const matches=[...lesson.shortConversations.map(row=>row.sceneId),...lesson.media.map(row=>row.id)]
   .map(id=>sentences.get(id)).filter(row=>row?.image&&approved.has(row.image.status));
  const sentence=matches.find(row=>row.image.crop&&fs.existsSync('public/'+row.image.atlas));
  if(sentence){
   const image=sentence.image;
   const dialogueMatch = lesson.dialogue.some(([,line]) => line === sentence.en);
   lessons.set(lesson.id,{src:await jpeg(image.atlas,image.crop,235,173),caption:sentence.en,ar:sentence.ar,
    context:dialogueMatch ? 'dialogue' : 'additional'});
   continue;
  }
  const bridge=lesson.dialogueBridge&&scenes[lesson.dialogueBridge.id]?.cover;
  if(bridge&&fs.existsSync('public/'+bridge.path)){
   lessons.set(lesson.id,{src:await jpeg(bridge.path,null,235,173),caption:lesson.dialogueBridge.en,
    ar:lesson.dialogueBridge.ar,context:'additional'});
  }
 }
 return {cover,lessons};
}
module.exports={bookVisuals};
