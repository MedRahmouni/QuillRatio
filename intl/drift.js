'use strict';
function reviewEdits(a,b,prioritize,locks=''){
 // Canonical forms apply only to priority cues. Show the untouched drafts and literal audit.
 const normalize=x=>x.toLowerCase().replace(/\b(?:lack(?:ed|ing|s)?|missing|absent)\b/g,'missing')
 .replace(/\b(?:all but|except for)\s+(\w+)/g,'$1 exceptions')
 .replace(/\b(?:did not differ significantly|no significant difference|non[- ]significant difference)\b/g,'inconclusive')
 .replace(/\b(?:each|every)\b/g,'each').replace(/\b(?:per cent|percent)\b/g,'%')
 .replace(/\b(?:randomised)\b/g,'randomized').replace(/\b(?:mean value|arithmetic average)\b/g,'mean')
 .replace(/\b(?:at least|no fewer than|not less than)\b|>=/g,'≥').replace(/\b(?:at most|no more than|not greater than)\b|<=/g,'≤')
 .replace(/\b(?:more than|greater than)\b/g,'>').replace(/\b(?:fewer than|less than)\b/g,'<')
 .replace(/\b(?:only|solely|exclusively)\b/g,'only')
 .replace(/\b(\d+(?:\.\d+)?)\s*(?:milligrams?|mg)\b/g,'$1 mg').replace(/\b(\d+)\.0+\b/g,'$1');
 const l=normalize(a),r=normalize(b),events=prioritize(l,r);
 for(const [label,re] of [
  ['Requirement or exception',/\b(only|unless|except|either|both|neither|must|optional|required|alone|always|sometimes|usually|at most|at least|if and only if)\b/g],
  ['Basis of observation',/\b(predicted|observed|simulated|estimated|measured|self-reported|reported by|assigned|received|eligible|enrolled|responded|excluded|included|unadjusted|adjusted|validated|imputed|missing|assumed)\b/g],
  ['Sampling unit',/\b(per|per person|at each|across|pooled|aggregate|total|among|conditional on|within groups|between groups)\b/g],
  ['Denominator or frequency',/\b(daily|weekly|annually|annually per|percentage points?|relative|absolute|baseline|follow-up|rate|prevalence|incidence|risk|odds|mortality|survival|sensitivity|specificity)\b/g],
  ['Logical strength',/\b(possible|necessary|sufficient|proven|proves?|definitely|probably|certainly|cannot|can|caused?|causal|conclusive|consistent with|attributable to|significantly|significance|statistically)\b/g],
  ['Direction or bound',/\b(faster|slower|most|least|maximum|minimum|above|below|within|until|by at most|prior to|subsequent to|increased?|decreased?|declined?|rose|fell|positive|negative)\b/g]
 ]){
  if(String((l.match(re)||[]).sort())!==String((r.match(re)||[]).sort()))events.push(label);
 }
 if(/\bbefore\b/.test(l)&&/\bafter\b/.test(r)||/\bafter\b/.test(l)&&/\bbefore\b/.test(r))events.push('Sequence');
 const nums=x=>x.match(/\b\d+(?:[.]\d+)?\b/g)||[],u=nums(l),v=nums(r);
 if(u.join()!==v.join()&&u.sort().join()===v.sort().join())events.push('Assignment of values');
 if(prioritize(a,b,locks).includes('Protected phrase'))events.push('Protected phrase');
 if(prioritize(a,b).includes('Citation or quotation'))events.push('Citation or quotation');
 return [...new Set(events)]
}
if(typeof module!=='undefined')module.exports=reviewEdits;
