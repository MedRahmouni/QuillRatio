'use strict';
function revisedMapping(text,engine,extract,strict){
 if(!text||text.length>850)return strict(text,engine,extract);
 let s=text.normalize('NFKC').replace(/[‘’]/g,"'").replace(/[−–—‐‑]/g,'-').replace(/[‘’\x60*_\\$]/g,'').replace(/\bd\.\s*f\./ig,'df')
  .replace(/\bt[ -](?:statistic|ratio|value)\b/ig,'t').replace(/\bp[ -]value\b|\bprobability value\b/ig,'p').replace(/\bdegrees? of freedom\b/ig,'df')
  .replace(/\b(?:upper|lower|right|left)[- ]tail(?:ed)?\b/ig,'one-sided').trim();
 const stop=()=>({status:'review',reason:'Check the original report and test assumptions manually.'});
 if(/\b(?:retest|preliminary|corrected|adjusted|alternative|diagnostic|repeated tests|follow[- ]up|simultaneous|familywise|only|omitted|unavailable|unknown|resampling|incorrect|missing|unspecified|vs|multivariate|replication|additional|different|other|various|respectively|old|new model|previous|except|rather|neither|excluded|subsequent|refers|instead|another)\b|[<>≤≥≈]/i.test(s))return stop();
 // Permit a standalone method description followed by a single result, never two numerical sentences.
 s=s.replace(/^(?=[^.\d]+\bt[ -]test\b)([^.\d]+)\.\s+(?=(?:the (?:test|observed)|with|t\b|df\b|p\b|\|))/i,'$1, ');
 const unchanged=strict(text,engine,extract);
 if(unchanged.status!=='review')return unchanged;
 if(!s.includes('|')&&!s.includes('\t')){
  // Structured tag lines only.
  const lines=s.split(/\r?\n/).filter(x=>x.trim());
  if(lines.length>1){
   const first=lines.findIndex(x=>/\d/.test(x));
   if(first<0||lines.slice(first).some(x=>!/^[-\s]*(?:df|p|t)\s*[:=(\[]/i.test(x)))return stop();
   s=lines.map(x=>x.replace(/^\s*-\s+/,'')).join(', ');
  }
  s=s.replace(/(\d)\s+on\s+(\d+)\s+df\b/ig,'$1, df = $2').replace(/(\d)\s+with\s+(\d+)\s+df\b/ig,'$1, df = $2')
     .replace(/\bt\s+on\s+(\d+)\s+df\s+(?:is|was)\b/ig,'t($1) =').replace(/\b(?:yielding|giving|producing|returning|obtaining|obtained|returned|produced|found|reported|recorded|calculated|resulting in|we|corresponding|corresponded to|student's|equaled)\b/ig,' ')
     .replace(/(\d)\s*;\s*(?=(?:df|p|t)\s*[=:])/ig,'$1, ');
 }
 return strict(s,engine,extract);
}
function guardedCues(a,b,prioritize,locks=''){
 const norm=x=>x.toLowerCase().replace(/\b(?:every|each|all)\b/g,'all')
 .replace(/\b(?:missing|absent|lacked|lacking|unavailable)\b/g,'missing')
 .replace(/\b(?:only|exclusively|solely)\b/g,'only')
 .replace(/\b(?:at least|no fewer than|not less than|a minimum of)\b|>=/g,'≥')
 .replace(/\b(?:at most|no more than|not greater than|a maximum of)\b|<=/g,'≤')
 .replace(/\b(?:more than|greater than)\b/g,'>').replace(/\b(?:fewer than|less than)\b/g,'<')
 .replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,n=>String(' one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(n)))
 .replace(/\b(\d+)\.0+\b/g,'$1').replace(/\b(\d+)\s*(?:minutes?|mins?)\b/g,(_,n)=>n*60+' seconds')
 .replace(/\b(?:half an hour|30 minutes)\b/g,'1800 seconds').replace(/\b(\d+)\s*(?:hours?|hrs?)\b/g,(_,n)=>n*3600+' seconds')
 .replace(/\b(\d+)\s*(?:days?)\b/g,(_,n)=>n*86400+' seconds')
 .replace(/\b(?:did not differ significantly|non[- ]significant difference|no significant difference)\b/g,'inconclusive')
 .replace(/\b(?:randomised)\b/g,'randomized').replace(/\b(?:per cent|percent)\b/g,'%');
 const x=norm(a),y=norm(b),events=prioritize(x,y);
 for(const flag of prioritize(a,b,locks))if(['Protected phrase','Citation or quotation'].includes(flag))events.push(flag);
 for(const [name,left,right] of [
 ['Logical requirement',/\b(?:either|or|optional|can|may)\b/,/\b(?:both|and|mandatory|must|required)\b/],
 ['Scope',/\b(?:only|alone|exclusive|restricted to)\b/,/\b(?:all|and|or|including)\b/],
 ['Sequence',/\b(?:before|prior to|earlier|within|until)\b/,/\b(?:after|subsequent|later|beyond)\b/],
 ['Time or amount',/\b(?:within|until|per|by)\b/,/\b(?:after|exactly|over|from|to)\b/],
 ['Level of aggregation',/\b(?:all|per|individual)\b/,/\b(?:overall|across|combined|total|pooled)\b/],
 ['Observed or inferred',/\b(?:predicted|simulated|modelled|modeled|imputed|estimated|expected|assumed)\b/,/\b(?:actual|observed|measured|recorded|collected|reported)\b/],
 ['Study population',/\b(?:enrolled|recruited|assigned|invited|eligible)\b/,/\b(?:received|treated|completed|responded|analy[sz]ed|included)\b/],
 ['Interpretation',/\b(?:associat\w*|linked|related|correlat\w*|consistent with|suggest\w*)\b/,/\b(?:determin\w+|explain\w*|prove\w*|demonstrat\w*|prevent\w*|cause\w*|drive\w*)\b/],
 ['Direction',/\b(?:rose|grew|increase\w*|above|more|positive|greater|higher|larger)\b/,/\b(?:fell|decreas\w*|declin\w*|below|less|negative|smaller|lower)\b/],
 ['Scale',/\b(?:absolute|risk|probability|prevalence|sensitivity|necessary)\b/,/\b(?:relative|odds|rate|incidence|specificity|sufficient)\b/],
 ['Data treatment',/\b(?:included|retained|adjusted|weighted|matched|available)\b/,/\b(?:removed|excluded|unadjusted|unweighted|unmatched|missing)\b/]
 ])if((left.test(x)&&right.test(y)||left.test(y)&&right.test(x))&&left.test(x)!==left.test(y)&&right.test(x)!==right.test(y))events.push(name);
 for(const w of ['only','unless','except','always','sometimes','at most','at least','either','both','alone','must','necessary','sufficient','without','sole','attributable','causal','caused','instead','unadjusted']){
  const re=new RegExp('\\b'+w+'\\b');
  if(re.test(x)!==re.test(y))events.push('Scope, exception or strength')
 }
 return [...new Set(events)]
}
if(typeof module!=='undefined')module.exports={revisedMapping,guardedCues};
