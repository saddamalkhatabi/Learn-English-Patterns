const test=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('../server');
const {buildMap}=require('../mind-maps.cjs');
test('untrusted titles and grouped filtered results',()=>{
 const map=buildMap({title:'<b> &',groups:[['جمل',Array.from({length:51},(_,i)=>String(i))]]});
 assert.equal(map.root.text,'&lt;b&gt; &amp;');
 assert.deepEqual(map.root.children[0].children.map(n=>n.children.length),[25,25,1]);
 assert.throws(()=>buildMap({title:'x',groups:[['a',[{}]]]}));
});
test('immutable snapshot and the Mind Maps WebDAV reader',async t=>{
 const db=require('knex')({...require('../knexfile.cjs'),connection:{filename:':memory:'}});
 await db.migrate.latest();
 const server=createServer({db});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{server.close();await db.destroy();});
 const origin='http://127.0.0.1:'+server.address().port;
 const post=(data,source=origin)=>fetch(origin+'/api/mind-maps',{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(data)});
 assert.equal((await post({},'https://external.invalid')).status,403);
 assert.equal((await post({})).status,400);
 const response=await post({title:'lesson',groups:[['تدريب',['Hello','مرحبا']]]});
 assert.equal(response.status,201);
 const {path}=await response.json();
 const map=origin+path+'?bodyonly=1';
 const headers={Origin:'https://mind-maps.yem1.com','Content-Type':'application/json; charset=utf-8'};
 assert.equal((await fetch(map,{method:'OPTIONS',headers})).headers.get('access-control-allow-headers'),'Content-Type');
 for(const method of ['PUT','PATCH','POST','DELETE'])assert.equal((await fetch(map,{method})).status,405);
 const res=await fetch(map,{headers});
 assert.equal(res.headers.get('access-control-allow-origin'),headers.Origin);
 assert.deepEqual((await res.json()).root.children[0].children.map(n=>n.text),['Hello','مرحبا']);
 const batch=await post({parts:[{root:{text:'Hello',details:['أهلاً'],scene:'want-01'}},{root:{text:'Welcome'}}]});
 assert.equal(batch.status,201);
 const {links}=await batch.json();
 assert.equal(links.length,2);
 const first=await (await fetch(origin+links[0].path+'?bodyonly=1',{headers})).json();
 assert.match(first.root.notes.html,/أهلاً/);
 const examples=require('../public/pilot.json').sentences.filter(row=>row.pattern_id===1);
 const tables=require('../public/pattern-lab').mapTables(1,examples);
 const lesson=await post({root:{kind:'pattern',lesson:'1',text:'I want to',...tables,children:examples.map(row=>({text:row.en}))}});
 assert.equal(lesson.status,201);
 const snapshot=await (await fetch(origin+(await lesson.json()).path+'?bodyonly=1',{headers})).json();
 assert.equal(snapshot.root.children.length,12);
 assert.equal(snapshot.root.notes.csv.length,93);
 assert.equal(snapshot.root.notes.html.match(/<td /g).length,15);
 assert.deepEqual(snapshot.root.noteEditors,['html','csv']);
 const image=await fetch(origin+'/api/map-scene/want-01.webp');
 assert.equal(image.status,200);
 const {width,height}=await require('sharp')(Buffer.from(await image.arrayBuffer())).metadata();
 const crop=require('../public/pilot.json').sentences.find(row=>row.id==='want-01').image.crop;
 assert.deepEqual([width,height],[crop.width,crop.height]);
 assert.equal((await fetch(origin+'/api/map-scene/unknown.webp')).status,404);
 assert.equal((await post({parts:[{root:{text:'ok'}},{root:{text:''}}]})).status,400);
 assert.equal((await db('mind_maps')).length,4);
 await db('mind_maps').update({expires:0});
 assert.equal((await fetch(map)).status,410);
});

test('safe HTML notes, first-party media and exact audio fragments',()=>{
 const {root}=buildMap({root:{text:'Hello',details:['<script>','صباح الخير'],image:'https://example.com/track.jpg',
  audio:[{path:'assets/audio/test.mp3',label:'<Play>',start_ms:1200,end_ms:3250},{path:'assets/../evil.mp3'}]}});
 assert.equal(root.text,'Hello');
 assert.match(root.notes.html,/&lt;script&gt;/);
 assert.match(root.notes.html,/test.mp3#t=1.2,3.25/);
 assert.doesNotMatch(root.notes.html,/example.com|evil|<script>|<Play>/);
});
test('multipart study maps retain every sentence in order and split oversized branches',()=>{
 const {parts,build}=require('../public/study-map.js');
 const lessons=Array.from({length:180},(_,i)=>({text:'Lesson '+i,children:Array.from({length:12},(_,j)=>({text:i+'-'+j}))}));
 const all=parts({text:'Course',children:lessons});
 assert.equal(all.length,14);
 assert.deepEqual(all.flatMap(p=>p.children),lessons);
 const leaves=node=>node.children?node.children.flatMap(leaves):[node.text];
 const large={text:'Topic',children:[{text:'Sentences',children:lessons.flatMap(l=>l.children)}]};
 assert.deepEqual(parts(large).flatMap(p=>leaves(build(p).root)),leaves(large));
});

test('hover prioritizes translation and picture, editor gets native players without autoplay',()=>{
 const data={text:'I want to learn English.',details:['أريد تعلّم الإنجليزية.','وصف الصورة','A1'],scene:'want-01',
  audio:[{path:'assets/audio/want-01-male.mp3',label:'Adam'},{path:'assets/audio/song.mp3',start_ms:1250,end_ms:3000}]};
 const {html}=buildMap({root:data}).root.notes;
 assert.match(html,/^<p dir="auto">أريد تعلّم الإنجليزية.<\/p><p><a [^>]+><img .*وصف الصورة/);
 assert.equal(html.match(/<audio controls preload="none" src="/g).length,2);
 assert.match(html,/song.mp3#t=1.25,3"><\/audio>/);
 assert.doesNotMatch(html,/autoplay/);
 assert.ok(buildMap({root:{...data,translation:false}}).root.notes.html.startsWith('<p><a '));
});
