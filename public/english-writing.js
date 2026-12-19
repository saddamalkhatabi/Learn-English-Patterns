/* Local equivalence is used in grading. Proofreading suggestions never decide a score. */
const EPWriting=(()=>{
 const short={
  "i'm":'i am',"let's":'let us',"can't":'can not',cannot:'can not',"won't":'will not',
  "shan't":'shall not',"don't":'do not',"doesn't":'does not',"didn't":'did not',
  "isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',
  "haven't":'have not',"hasn't":'has not',"hadn't":'had not',"couldn't":'could not',
  "shouldn't":'should not',"wouldn't":'would not',"mustn't":'must not',"needn't":'need not',
  "mightn't":'might not',"could've":'could have',"would've":'would have',"should've":'should have',
  "might've":'might have',"must've":'must have'
 };
 function normalize(text){
  return String(text).normalize('NFKC').toLowerCase().replace(/[’‘ʼ]/g,"'")
   .replace(/[.,!?;:،؟؛“”"]/g,' ').replace(/\s+/g,' ').trim();
 }
 function expand(text){
  return normalize(text).split(' ').map((token,i,words)=>{
   if(Object.hasOwn(short,token))return short[token];
   const m=/^(i|you|he|she|it|we|they|that|there|what|who|where|when|how|why)'(ll|ve|re|s|d)$/.exec(token);
   if(!m)return token;
   const next=words[i+1]||'';
   const perfect=/^(?:been|done|seen|gone|taken|got|gotten|made|written|said|read|known|learned|finished|started|tried|heard|eaten|had|left|found|bought|forgotten|chosen|spoken|lost|sent|already|never|just|better)$/.test(next)||/ed$/.test(next);
   const aux={ll:'will',ve:'have',re:'are',s:perfect&&!['better','lost','finished'].includes(next)?'has':'is',d:perfect?'had':'would'};
   return m[1]+' '+aux[m[2]];
  }).join(' ');
 }
 function equivalent(a,b){
  const left=expand(a),right=expand(b);
  if(left===right)return true;
  // In questions the subject moves between the auxiliary and "not".
  const question=value=>value.replace(/^((?:(?:why|what|when|how|where) )?(?:do|does|did|can|could|should|will|would|is|are|was|were|has|have|had)) not (i|you|he|she|it|we|they|there)\b/,'$1 $2 not');
  if(question(left)===question(right))return true;
  // Only accept an ambiguous auxiliary when the submitted or expected form really is contracted.
  const variants=(raw,expanded,other)=>{
   if(!/'[sd]\b/.test(normalize(raw)))return false;
   const orig=normalize(raw).split(' '),tokens=expanded.split(' '),target=other.split(' ');
   if(tokens.length!==target.length)return false;
   let pos=0;
   for(const token of orig){
    const match=/^(.+)'([sd])$/.exec(token);
    if(match&&tokens[pos]===match[1]&&tokens[pos+1]!==target[pos+1]){
     const next=tokens[pos+2]||'';
     if(match[2]==='s'&&['is','has'].includes(target[pos+1])&&(!next||/ed$|^(?:just|already|never|lost|finished)$/.test(next)))tokens[pos+1]=target[pos+1];
     if(match[2]==='d'&&['had','would'].includes(target[pos+1])&&(!next||/^(read|put|cut|let|already|never|just)$/.test(next)))tokens[pos+1]=target[pos+1];
    }
    pos+=match&&tokens[pos]===match[1]?2:expand(token).split(' ').length;
   }
   return tokens.join(' ')===other;
  };
  return variants(a,left,right)||variants(b,right,left);
 }
 const rules=[
  [/\b(I|you|we|they) is\b/gi,m=>m.replace(/is$/i,/^i /i.test(m)?'am':'are'),'طابق الفعل مع الفاعل.'],
  [/\b(he|she|it) (are|am)\b/gi,'$1 is','مع ضمير المفرد الغائب نستخدم is.'],
  [/\b(he|she|it) don't\b/gi,"$1 doesn't",'استخدم does مع المفرد الغائب.'],
  [/\b(I|we|you|they) doesn't\b/gi,"$1 don't",'استخدم do مع هذا الضمير.'],
  [/\b(interested) (on|at|about)\b/gi,'$1 in','بعد interested نستخدم in.'],
  [/\b(depend|depends|depending) of\b/gi,'$1 on','نقول depend on.'],
  [/\b(listen|listening|listened) (me|you|him|her|us|them|the)\b/gi,'$1 to $2','نستخدم listen to قبل المفعول.'],
  [/\b(explain|explained) me\b/gi,'$1 to me','نقول explain something to me أو explain to me.'],
  [/\b(discuss|discussed|discussing) about\b/gi,'$1','يأتي موضوع النقاش مباشرة بعد discuss.'],
  [/\b(can|could|must|should|would|will) to (?=[a-z])/gi,'$1 ','بعد الفعل الناقص نستخدم الفعل الأساسي دون to.'],
  [/\b(did|didn't|did not) (you |she |he |they |we |i )?(went|saw|did|took|checked|asked|worked)\b/gi,(_,aux,subject,v)=>aux+' '+(subject||'')+({went:'go',saw:'see',did:'do',took:'take',checked:'check',asked:'ask',worked:'work'})[v.toLowerCase()],'بعد did استخدم الفعل الأساسي.'],
  [/\b(I|you|we|they) (want|need) (learn|go|study|practice|speak|ask|improve|know|understand)\b/gi,'$1 $2 to $3','أضف to قبل الفعل.'],
  [/\bi\b/g,'I','اكتب الضمير I بحرف كبير.'],
  [/\b(teh|recieve|becuase|langauge|engilsh|practiseing|grammer|sentance|wierd|thier|freind|alot)\b/gi,w=>({teh:'the',recieve:'receive',becuase:'because',langauge:'language',engilsh:'English',practiseing:'practising',grammer:'grammar',sentance:'sentence',wierd:'weird',thier:'their',freind:'friend',alot:'a lot'})[w.toLowerCase()],'راجع الإملاء.']
 ];
 function local(text){
  const results=[];
  for(const [re,change,why] of rules){
   const replacement=text.replace(re,change);
   if(replacement!==text)results.push({replacement,why});
  }
  return results;
 }
 function review(box,read,apply){
  const original=read();
  box.replaceChildren();
  const note=document.createElement('p');note.role='status';box.append(note);
  if(!original.trim()){note.textContent=T('اكتب جملة أولًا.','Write a sentence first.');return}
  const matches=document.createElement('div');box.append(matches);
  function list(items){
   matches.replaceChildren();
   for(const item of items.slice(0,10)){
    const message=document.createElement('p');message.dir='auto';message.textContent=item.why;matches.append(message);
    if(!item.replacement)continue;
    const button=document.createElement('button');button.type='button';button.className='secondary';button.dir='ltr';
    button.textContent='✓ '+item.replacement;
    button.onclick=()=>{
     if(read()!==original)return review(box,read,apply);
     apply(item.replacement);review(box,read,apply);
    };
    matches.append(button);
   }
   note.textContent=items.length?T('اختر اقتراحًا لتطبيقه.','Choose a suggestion to apply it.'):T('لم نجد ملاحظة في هذا الفحص. قد تبقى أخطاء.','No suggestions from this check. Errors may remain.');
  }
  list(local(original));
  const details=document.createElement('details');
  details.innerHTML='<summary>'+T('تدقيق أوسع عبر LanguageTool','More checks with LanguageTool')+'</summary><p>'+T('بالضغط على إرسال يذهب النص الحالي فقط إلى خدمة خارجية. تجنّب المعلومات الخاصة.','Send shares only the current text with an external service. Avoid private information.')+' <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a> · <a href="https://languagetool.org/legal/privacy" target="_blank" rel="noopener">'+T('الخصوصية','Privacy')+'</a></p>';
  const send=document.createElement('button');send.type='button';send.className='secondary';send.textContent=T('إرسال النص للتدقيق','Send text for review');
  send.onclick=async()=>{
   if(read()!==original)return review(box,read,apply);
   if(new Blob([original]).size>19000){note.textContent=T('قصّر النص أولًا.','Shorten the text first.');return}
   send.disabled=true;
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{
    const res=await fetch('https://api.languagetool.org/v2/check',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:new URLSearchParams({text:original,language:'en-US'}),signal:controller.signal});
    if(!res.ok)throw Error('unavailable');
    const report=await res.json();
    if(read()!==original||!box.isConnected)return;
    list(report.matches.map(m=>{
     const fix=m.replacements?.[0]?.value;
     return {why:m.message,replacement:typeof fix==='string'?original.slice(0,m.offset)+fix+original.slice(m.offset+m.length):null};
    }));
   }catch{note.textContent=T('تعذّر الاتصال. ما زال التدقيق المحلي متاحًا.','Connection failed. Local checking is still available.')}
   finally{clearTimeout(timer);send.disabled=false}
  };
  details.append(send);box.append(details);
 }
 if(typeof document!=='undefined'){
  const mounted=new WeakSet();
  document.addEventListener('focusin',e=>{
   const input=e.target;
   if(!input.matches('textarea[lang=en],input[lang=en],#production,#exam-answer,#coach-transfer,#chat-text,input[name=en],input[name=explanation_en],[data-question-idea],[data-practice-question],[data-scene-story-idea]')||input.readOnly||input.closest('.ep-lab')||mounted.has(input))return;
   mounted.add(input);input.spellcheck=true;
   const host=document.createElement('div'),check=document.createElement('button'),report=document.createElement('div');
   host.className='ep-proof';host.dataset.noInstantLookup='';
   check.type='button';check.className='secondary';check.textContent=T('تدقيق الإنجليزية','Check English');
   check.onclick=()=>review(report,()=>input.value,value=>{
    input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
   });
   input.addEventListener('input',()=>report.replaceChildren());
   host.append(check,report);(input.closest('label')||input).after(host);
  });
 }
 return {normalize,expand,equivalent,local,review};
})();
if(typeof module==='object'&&module.exports)module.exports=EPWriting;
