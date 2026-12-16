function englishGloss(entry){
 if(!entry?.definition)return '';
 return `<div class="ep-gloss" lang="en" dir="ltr"><b>EN</b> ${H(entry.definition)}
  ${entry.definitionSource==='WordNet'?'<small><a href="dictionaries/WordNet-LICENSE.txt" target="_blank" rel="noopener">WordNet 3.0</a></small>':''}</div>`;
}
let englishGlossIndex;
const onlineGlosses=new Map();
function offerEnglishGloss(host,entry,word,reposition=()=>{}){
 if(!host||!word)return;
 const key=EPVocabulary.normalize(word);
 const local=document.createElement('div');
 host.append(local);
 if(!entry?.definition){
  if(!englishGlossIndex)englishGlossIndex=fetch('english-definitions.json').then(r=>{
   if(!r.ok)throw Error('Unavailable');
   return r.json();
  }).catch(()=>{englishGlossIndex=null;return {}});
  englishGlossIndex.then(index=>{
   if(!host.isConnected)return;
   const senses=Object.hasOwn(index,key)?index[key]:null;
   if(senses){
    local.innerHTML=Object.entries(senses).slice(0,3).map(([pos,text])=>
     englishGloss({definition:pos.toLowerCase()+' · '+text,definitionSource:'WordNet'})).join('');
   }else if(key.includes(' ')){
    const parts=[...new Set(key.split(/\s+/))].filter(w=>w.length>2&&Object.hasOwn(index,w));
    if(parts.length)local.innerHTML='<small>'+T('معاني الكلمات منفردة','Individual word meanings')+'</small>'+
     parts.slice(0,5).map(w=>englishGloss({definition:w+' · '+Object.values(index[w])[0],definitionSource:'WordNet'})).join('');
   }
   reposition();
  });
 }
 if(!/^[a-z][a-z'-]{1,44}$/.test(key))return;
 const button=document.createElement('button'),more=document.createElement('div');
 button.type='button';button.className='textlink';button.dataset.noInstantLookup='';
 button.textContent=T('معانٍ إضافية عبر DictionaryAPI.dev','More senses via DictionaryAPI.dev')+' ↗';
 button.title=T('يرسل الكلمة وحدها إلى القاموس الخارجي','Sends only this word to the external dictionary');
 host.append(button,more);
 button.onclick=async()=>{
  button.disabled=true;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
  try{
   if(!onlineGlosses.has(key)){
    const url='https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(key);
    const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('Unavailable');
    const data=await response.json();
    const results=data.flatMap(item=>item.meanings.flatMap(m=>m.definitions.slice(0,2).map(d=>m.partOfSpeech+' · '+d.definition))).slice(0,4);
    if(!results.length)throw Error('No senses');
    if(onlineGlosses.size>=100)onlineGlosses.clear();
    const license=data[0]?.license?.url?.match(/^https:\/\/creativecommons\.org\/licenses\/by-sa\/([34]\.0)\/?$/)?.[1]||'3.0';
    onlineGlosses.set(key,{results,license});
   }
   const {results,license}=onlineGlosses.get(key);
   more.innerHTML=results.map(definition=>englishGloss({definition})).join('')+
    `<small><a href="https://en.wiktionary.org/wiki/${encodeURIComponent(key)}" target="_blank" rel="noreferrer">Wiktionary</a> · <a href="https://creativecommons.org/licenses/by-sa/${license}/" target="_blank" rel="noreferrer">CC BY-SA ${license}</a></small>`;
   button.hidden=true;
  }catch{button.disabled=false;more.textContent=T('تعذّر جلب معانٍ إضافية.','Additional senses unavailable.')}
  finally{clearTimeout(timer);if(host.isConnected)reposition()}
 };
}
