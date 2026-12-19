const test=require('node:test');
const assert=require('node:assert/strict');
const books=require('../public/assets/reading/reading.json');
const words=require('../public/assets/reading/reading-words.json');
const lab=require('../public/pattern-lab');
test('all six sets contain readable narrative, separate questions and vocabulary',()=>{
 assert.equal(books.length,30);
 for(const [story,{title,lines,vocab}] of books.entries()){
  assert.ok(title&&lines.length>=10);
  assert.ok(lines.some(([,pairs])=>pairs.length));
  assert.ok(Object.keys(vocab).length>=1);
  for(const [line,pairs] of lines){
   assert.ok(line.trim()&&!/EnglishClub|Mini.Story Text|\* \*/i.test(line));
   for(const [q,a] of pairs)assert.ok(q.endsWith('?')&&a.trim());
  }
  for(const [word,ar] of Object.entries(vocab)){
   assert.ok(words.some(([i,w,meaning,example])=>i===story&&word===w&&ar===meaning&&lines.some(([s])=>s===example)));
  }
 }
});
test('the builder preserves all course sentences and translations',()=>{
 const rows=['pilot','expansion-media'].flatMap(f=>require('../public/'+f+'.json').sentences);
 assert.equal(rows.length,2160);
 for(const row of rows){
  assert.equal(lab.split(row.en,row.pattern_id).filter(Boolean).join(' '),row.en.trim().replace(/\s+/g,' '));
  assert.ok(row.ar);
 }
});
test('Arabic text accompanies every line, source question, answer and recall task',()=>{
 const arabic=/[ء-ي]/;
 for(const {lines,glossary,vocab} of books){
  for(const [line,pairs,ar,recall] of lines){
   assert.match(ar,arabic,line);
   if(!pairs.length){
    assert.ok(recall?.[0].includes('?'),line);
    assert.match(recall[1],arabic);
   }
   for(const [q,a,qa,aa] of pairs){
    assert.doesNotMatch(q,/^\d [A-Z]/);
    assert.match(qa,arabic,q);
    assert.match(aa,arabic,a);
   }
  }
  for(const [word,meaning] of Object.entries(glossary)){
   const record=words.find(([i,w])=>books[i].lines===lines&&w===word);
   assert.equal(record[2],meaning);
   assert.equal(Boolean(record[3]),Object.hasOwn(vocab,word));
  }
 }
});

test('each story has a web cover, bilingual title and English vocabulary explanations',()=>{
 const fs=require('node:fs');
 books.forEach(({english,glossary,definitions},index)=>{
  assert.match(english,/[a-z]/i);
  const cover=fs.readFileSync(require.resolve('../public/assets/reading/'+(index+1)+'.webp'));
  assert.equal(cover.toString('ascii',8,12),'WEBP');
  for(const [word,meaning] of Object.entries(glossary)){
   assert.match(definitions[word],/[A-Za-z]/);
   assert.doesNotMatch(meaning,/^[a-z]/);
  }
 });
});
