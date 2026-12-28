'use strict';
const DraftCheck=(()=>{
 const patterns=[
 ['Numbers and comparisons',/(?:[<>≤≥=±−+-]\s*)?(?:\d+(?:[.,]\d+)*|\.\d+)(?:[eE][+-]?\d+)?(?:\s*%|\s+percentage points?)?/gi],
 ['Citations',/\[\d+(?:[\s,–-]+\d+)*\]|\([^()\n]{0,80}\b(?:19|20)\d{2}[a-z]?\)/g],
 ['Negation and scope',/\b(?:never|no|not|without|none|only|neither|all|each|every|some|few|any|always|except|unless|at least|at most|exactly|most)\b/gi],
 ['Confidence and interpretation',/\b(?:may|might|can|could|suggests?|suggested|appears?|likely|possibly|probably|uncertain|demonstrates?|proves?|proved|causes?|caused|associated|association|correlated|predicts?|significant(?:ly)?|equivalent|safe|exploratory|preliminary|prespecified)\b/gi],
 ['Direction',/\b(?:higher|lower|greater|less|increased?|decreased?|improved?|reduced?|worse|better|before|after|versus|compared with|above|below|positive|negative)\b/gi],
 ['Units and population',/\b(?:patients?|participants?|respondents?|visits?|images?|observations?|trials?|studies|students?|adults?|children|sites?|controls?|samples?|years?|months?|weeks?|days?|hours?|seconds?|mg|kg|ml|mm|cm|km|CI|SD|SE|IQR|credible|confidence|prediction)\b/gi],
 ['Author stance',/\b(?:we|our|ours|us|I|my|mine|me)\b/gi],
 ['Status and commitments',/\b(?:planned|requested|pending|will|intend|intend[es]d?|proposed|completed|performed|approved|submitted|published|registered|confirmed|added|revised|available)\b/gi],
 ['Quoted wording',/“[^”\n]+”|"[^"\n]+"/g]
 ];
 function check(a,b,locked=''){
  if(!a.trim()||!b.trim())throw Error('Paste both drafts first.');
  const changes=[];
  function compare(name,left,right){
    if(JSON.stringify(left)!==JSON.stringify(right))changes.push({name,left,right});
  }
  for(const [name,re] of patterns)compare(name,a.match(re)||[],b.match(re)||[]);
  for(const s of new Set(locked.split(/\r?\n/).map(s=>s.trim()).filter(Boolean))){
   const n=a.split(s).length-1,m=b.split(s).length-1;
   if(!n||n!==m)changes.push({name:'Protected phrase · '+s,left:[n+' occurrence(s)'],right:[m+' occurrence(s)']});
  }
  return changes;
 }
 return {check};
})();
if(typeof module!=='object'){
 const $=id=>document.getElementById(id);
 function clear(){ $('out').replaceChildren();$('status').textContent='Run a comparison after editing.';$('save').disabled=true }
 function run(){
  clear();
  try{
   const changes=DraftCheck.check($('a').value,$('b').value,$('locked').value);
   $('status').textContent=changes.length+' categories or phrases to inspect. Check context even when no patterns changed.';
   for(const x of changes){
    const box=document.createElement('article');
    for(const v of [x.name,'Before · '+(x.left.join(' / ')||'—'),'After · '+(x.right.join(' / ')||'—')]){
     const p=document.createElement('p');p.textContent=v;box.append(p)}
    $('out').append(box)
   }
   $('save').disabled=false;
  }catch(e){$('status').textContent=e.message}
 }
 $('run').onclick=run;
 $('demo').onclick=()=>{
  $('a').value='We found that attendance may be associated with higher scores among 72 students [8]. Only 18 students completed both assessments.';
  $('b').value='Attendance improved scores among 72 students. Both assessments were completed by 18 participants.';
  $('locked').value='completed both assessments';run()
 };
 $('blank').onclick=()=>{for(const id of ['a','b','locked'])$(id).value='';clear()};
 for(const el of document.querySelectorAll('textarea'))el.oninput=clear;
 $('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['QuillRatio Write · Pattern comparison only\n'+$('status').innerText+'\n'+$('out').innerText],{type:'text/plain'}));a.download='draft-check.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
 $('demo').click()
}else module.exports=DraftCheck;
