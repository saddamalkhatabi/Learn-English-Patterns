const overrides=require('../content/course-example-purposes.json');
const {cueId}=require('../public/reference-study-audio.js');

const cues=Object.fromEntries(Object.values(overrides).map(([,text])=>[cueId('purpose',text,'female'),text]));
module.exports=cues;

if(require.main===module)process.stdout.write(JSON.stringify(cues));
