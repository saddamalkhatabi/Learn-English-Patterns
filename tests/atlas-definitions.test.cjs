const test=require('node:test');
const assert=require('node:assert/strict');
const enrich=require('../scripts/enrich-atlas.cjs');
test('editorial meanings distinguish the noun from the verb and reject unknown and repeated keys',()=>{
 const data={entries:['NOUN','VERB'].map(pos=>({en:'book',pos})),regional:[]};
 const row=['book','VERB','يحجز','To reserve a place.'];
 enrich(data,[row]);
 assert.equal(data.entries[0].definitionSource,'WordNet');
 assert.equal(data.entries[1].definition,row[3]);
 assert.throws(()=>enrich(data,[row,row]),/Review atlas key/);
 assert.throws(()=>enrich(data,[['missing',...row.slice(1)]]),/Review atlas key/);
});
test('the atlas example has an English definition, an Arabic meaning and a level',()=>{
 const atlas=require('../public/vocabulary-index.json');
 const entry=atlas.entries.find(e=>e.en==='mind map'&&e.pos==='NOUN');
 assert.match(entry.definition,/diagram/);
 assert.equal(entry.ar,'خريطة ذهنية');
 assert(entry.sourceIds.some(id=>atlas.sources[id].type==='editorial'&&atlas.sources[id].level==='A2'));
});
