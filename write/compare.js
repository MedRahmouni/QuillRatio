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
 let records=[];
 function clear(){
  records=[];$('out').replaceChildren();$('status').textContent='Run a comparison after editing.';
  $('save').disabled=true;$('run').disabled=false;
 }
 function record(name,lines){
  const box=document.createElement('article');
  for(const v of [name,...lines]){
   const p=document.createElement('p');p.textContent=v;box.append(p);
  }
  const menu=document.createElement('select'),note=document.createElement('textarea');
  for(const choice of ['Unchecked','Meaning preserved','Meaning changed','Need source or author']){
   menu.add(new Option(choice,choice));
  }
  note.rows=2;
  for(const [label,control] of [['Your assessment',menu],['Reason and source location',note]]){
   const holder=document.createElement('label');
   holder.append(label,control);control.setAttribute('aria-label',name+' · '+label);box.append(holder);
  }
  records.push({name,lines,menu,note});$('out').append(box);
 }
 function run(){
  clear();
  try{
   const changes=DraftCheck.check($('a').value,$('b').value,$('locked').value);
   const priorities=prioritize($('a').value,$('b').value,$('locked').value);
   $('status').textContent=(priorities.length?'Inspect first · '+priorities.join(' / ')+'. ':'No priority trigger. This cannot establish equivalence. ')+changes.length+' categories or phrases to inspect. Compare roles, qualifiers and by/to changes manually. A flag may be harmless.';
   record('Whole passage',['Who did what, to whom, by how much and when? Check omissions, swapped roles, causal claims and changes from a difference to an endpoint.']);
   for(const x of changes)record(x.name,['Before · '+(x.left.join(' / ')||'—'),'After · '+(x.right.join(' / ')||'—')]);
   $('save').disabled=false;$('run').disabled=true;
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
 $('save').onclick=()=>{
  const lines=['QuillRatio Write · Pattern comparison only',$('status').innerText];
  for(const {name,lines:details,menu,note} of records){
   lines.push('',name,...details,'Reviewer · '+menu.value,'Evidence · '+(note.value.trim()||'No reason recorded'));
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}));a.download='draft-check.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 };
 $('demo').click()
}else module.exports=DraftCheck;
