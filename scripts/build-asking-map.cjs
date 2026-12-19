// Rebuild the read-only companion from the editorial source and the same rows as the site.
const fs=require('node:fs');
const path=require('node:path');
const api=require('../public/study-map');
const lab=require('../public/pattern-lab');
const map=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/asking-source.mind-api30'),'utf8'));
const catalog=require('../public/pattern-catalog.json').patterns;
const course=[...require('../public/pilot.json').sentences,...require('../public/expansion-media.json').sentences];
const topics={pyramid:'study',factory:'questions',capture:'study',memory:'review',strategy:'route',tracks:'dialogue'};
map.root.notes.aiPurposes=api.purposes('study');
map.root.notes.html+='<p dir="rtl">افتح مساعد الخريطة واختر «تخصّصي وهدفي» أو «الأخطاء الشائعة». افتح ملاحظات أي نمط لعرض جدول البدائل.</p>';
for(const branch of map.root.children)branch.notes.aiPurposes=api.purposes(topics[branch.id]);
const practice=api.build(lab.dialogues()).root;
delete practice.layout;
Object.assign(practice,{id:'practice',collapsed:true,side:'right'});
const groups=new Map();
for(const p of catalog){
 const id=p.planned_pattern_id||p.id;
 const group=p.group_ids[0];
 if(!groups.has(group))groups.set(group,{id:'group-'+group,text:p.function||'أنماط إضافية',collapsed:true,children:[]});
 const examples=course.filter(s=>s.pattern_id===id);
 if(!examples.length)throw Error('No examples for '+id);
 const node=api.build({kind:'pattern',lesson:String(id),correction:lab.correction(id),text:p.form,...lab.mapTables(id,examples),details:[p.explanation_ar,p.comparison_ar].filter(Boolean)}).root;
 delete node.layout;
 node.id='lab'+id;
 groups.get(group).children.push(node);
}
map.noteProfile={mode:'study',primary:'html',editors:['html','csv'],preview:['html']};
map.root.children.push(practice,{id:'models',side:'left',text:'180 patterns · مختبر الأنماط',collapsed:true,
 notes:{aiPurposes:api.purposes('pattern')},children:[...groups.values()]});
fs.writeFileSync(path.join(__dirname,'../public/english-through-ai.mind-api30'),JSON.stringify(map));
