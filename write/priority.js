// High-priority differences for author inspection. Never suppress literal differences.
function prioritize(before,after,locked=''){
 const events=[];
 const normal=s=>s.toLowerCase().replace(/[−–]/g,'-').replace(/(\d),(?=\d{3}\b)/g,'$1')
  .replace(/\b(?:a |one )?half an hour\b/g,'30 minutes').replace(/\b(?:one |a )quarter\b/g,'25%')
  .replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b/g,n=>String(' one two three four five six seven eight nine ten'.split(' ').indexOf(n)))
  .replace(/\b(\d+) days?\b/g,(_,n)=>+n*24+' hours').replace(/\b(\d+) weeks?\b/g,(_,n)=>+n*168+' hours')
  .replace(/\b(\d+) khz\b/g,(_,n)=>+n*1000+' hz').replace(/\b(\d+) samples? per second/g,'$1 hz')
  .replace(/\b(\d+) g\b/g,(_,n)=>+n*1000+' mg').replace(/\bper cent\b|\bpercent\b/g,'%')
  .replace(/\b(?:did not reach statistical significance|not statistically significant|non-significant|no statistically significant)\b/g,'inconclusive')
  .replace(/\b(\d+) km\b/g,(_,n)=>+n*1000+' m').replace(/\bmet(?:er|re)s?\b/g,'m');
 const a=normal(before),b=normal(after);
 if(before===after&&!locked)return [];
 const changed=(name,re,mapper=x=>x,sorted=true)=>{
   const values=s=>{const v=(s.match(re)||[]).map(mapper);return JSON.stringify(sorted?v.sort():v)};
   if(values(a)!==values(b))events.push(name);
 };
 changed('Number, scale or unit',/[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:\s*(?:%|percentage points?|mg\b|kg\b|ml\b|hours?\b|minutes?\b|years?\b|cm\b|mm\b))?/g,x=>x.replace(/\s/g,'').replace(/s$/,'').replace(/^\./,'0.'));
 changed('Citation or quotation',/\[[\d, –-]+\]|\([^()]{0,55}\b(?:19|20)\d{2}[a-z]?\)|“[^”]+”|"[^"]+"/g);
 const crosses=(name,left,right)=>{if((left.test(a)&&right.test(b)||left.test(b)&&right.test(a))&&(left.test(a)!==left.test(b)||right.test(a)!==right.test(b)))events.push(name)};
 crosses('Evidence absent versus event absent',/\bno evidence|lack of evidence|\bnot detect/,/\bno (?!evidence)|\babsent|did not occur|evidence of absence/);
 crosses('Amount of change versus endpoint',/\b(?:fell|rose|decreased|increased|dropped|declined|reduced|grew) by\b/,/\b(?:fell|rose|decreased|increased|dropped|declined|reduced|grew) to\b/);
 crosses('Association versus causation',/associat|correlat|linked|related|had (lower|higher)|tended/,/caus|led to|resulted in|prevented|reduced|improved|increased|decreased|produced/);
 crosses('Explicit boundary',/\b(exceed\w*|above|below|more than|fewer than|less than|over|under|exactly)\b|[<>](?!=)/,/\b(at least|at most|no more than|no less than|or more|or fewer)\b|[≥≤]|[<>]=/);
 crosses('Study role',/\btrain/,/\btest|\bevaluat|\bvalidat/);
 crosses('Breadth of exclusion',/\bno \w+ (?:funding|patients|events|studies|samples|effects)\b/,/\bno (?:funding|patients|events|studies|samples|effects)\b/);
 crosses('Scope or condition',/\bonly\b|\bbut not\b|\bsome\b/,/\ball\b|\bevery\b|\bboth\b/);
 crosses('Level of aggregation',/total|overall|pooled/,/each|every|per /);
 crosses('Adjustment versus time',/\badjust/,/\bover time|\baged/);
 crosses('Timing versus duration',/\bafter|\bbefore/,/\bfor \d+/);
 crosses('Group or comparator order',/\bgroup a\b.*\bgroup b\b/,/\bgroup b\b.*\bgroup a\b/);
 crosses('Precision or polarity',/\bprecise\b|\bpositive\b/,/\bimprecise\b|\bnegative\b/);
 crosses('Recall versus predictive value',/confirmed.*(flagged|detected|classified)/,/of.*(flagged|detected|classified).*confirmed/);
 for(const [name,re] of [
  ['Statistic or interval',/\b(?:median|mean|sd|se|variance|standard deviation|standard error|confidence interval|credible interval|odds ratio|risk ratio|hazard ratio)\b/g],
  ['Quantity direction',/\b(?:more|fewer|shorter|longer|higher|lower|greater|smaller|larger|worse|better)\b/g],
  ['Status or design',/\b(?:planned|completed|approved|proposed|pending|randomized|observational|exploratory|prespecified|primary outcome|secondary outcome)\b/g],
  ['Decision threshold',/[<>]=?|[≤≥]/g]
 ])changed(name,re);
 for(const [name,re] of [
  ['Universal scope',/\b(all|every|each|any)\b/],
  ['Hedging',/\b(may|might|could|possibly|likely|suggest\w*|uncertain|appears?)\b/],
  ['Negation',/\b(no|never|not|neither|none|without|lack\w*)\b/],
  ['Inference',/\b(significant|inconclusive|equivalent)\b/],
  ['Frequency',/\b(?:every other|twice|once)\b/]
 ])if(re.test(a)!==re.test(b))events.push(name);
 for(const phrase of locked.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))
  if(!before.includes(phrase)||before.split(phrase).length!==after.split(phrase).length)events.push('Protected phrase');
 return [...new Set(events)];
}
if(typeof module!=='undefined')module.exports=prioritize;
