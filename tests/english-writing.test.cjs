const {test}=require('node:test');
const assert=require('node:assert/strict');
const writing=require('../public/english-writing');
const {table}=require('../public/pattern-lab');
const fields=require('../public/lab-fields');
test('closed answers accept expanded forms, including negatives and inverted questions',()=>{
 for(const [a,b] of [
  ["I’m proud of our team.",'I am proud of our team'],
  ["It's our first day in this city.",'It is our first day in this city!'],
  ["I've got a plan.",'I have got a plan.'],
  ["I'd like a little more time.",'I would like a little more time.'],
  ["I don't like making promises I can't keep.",'I do not like making promises I cannot keep.'],
  ["What's your colleague's name?","What is your colleague’s name?"],
  ["Why didn't you ask?",'Why did you not ask?'],
  ["I'd already finished.",'I had already finished.'],
  ["She’ll come.",'She will come.']
 ]){
  assert.ok(writing.equivalent(a,b),a);
  assert.ok(writing.equivalent(b,a),b);
 }
 for(const [a,b] of [["I can't sing",'I can sing'],["I'd like tea",'I had like tea'],['I would go','I had gone'],['his book','he is book'],['we’re here','were here'],['I like it','I liked it']])assert.ok(!writing.equivalent(a,b));
});
test('proofreading suggestions are separate from marking and preserve the remaining words',()=>{
 for(const [input,expected] of [
  ['I want learn English.','I want to learn English.'],
  ['I am interested on art.','I am interested in art.'],
  ['Did you went home?','Did you go home?'],
  ['Please listen me.','Please listen to me.'],
  ['My freind is here.','My friend is here.']
 ]){
  assert.ok(writing.local(input).some(r=>r.replacement===expected));
  assert.ok(!writing.equivalent(input,expected));
 }
});
test('all short conversations remain in their own patterns with Arabic translations',()=>{
 const source=require('../public/pattern-conversations.json').dialogues;
 const course=[...require('../public/pilot.json').sentences,...require('../public/expansion-media.json').sentences];
 let turns=0;
 for(const id of Object.keys(fields.corrections)){
  const rows=table(+id,course.filter(s=>s.pattern_id===+id));
  const dialogue=rows.filter(r=>/^حوار [0-9]/.test(r[0]));
  const expected=source.filter(d=>d.after===+id).flatMap(d=>d.lines);
  assert.deepEqual(dialogue.map(row=>[row.slice(1,4).filter(Boolean).join(' '),row[4]]),expected.map(l=>[l.en.trim().replace(/\s+/g,' '),l.ar]));
  assert.equal(rows.length,92);
  assert.ok(rows.every(r=>/[ء-ي]/.test(r[4])));
  assert.ok(rows.findIndex(r=>r[0].includes('Tutor'))<rows.findIndex(r=>r[0].includes('Programming')));
  turns+=dialogue.length;
 }
 assert.equal(turns,900);
});
