'use strict';
// English only. Keep the numbers in printed form for precision-aware comparison.
function screenOne(input,engine,extract){
 const stop=reason=>({status:'review',reason:reason||'Check outcome, distribution, direction, adjustment and printed values at the original source.'});
 if(!input||input.length>850)return stop('Select one short comparison.');
 const s=input.normalize('NFKC').toLowerCase().replace(/[−–—‐‑]/g,'-').replace(/[‘’]/g,"'").replace(/\\(?:left|right|,|;)|[\x60*_$\\{}]/g,' ').trim()
  .replace(/\btwo[- ]?(?:tailed|sided)\b/g,'twosided').replace(/\b(?:uncorrected|without adjustment)\b/g,'unadjusted')
  .replace(/\bdegrees? of freedom\b|\bd\.\s*f\./g,'df').replace(/\bt[- ](?:value|ratio|statistic)\b/g,'t')
  .replace(/\bp[ -]value\b|\bprobability value\b/g,'p');
 if(!/\btwosided\b/.test(s)||!/\bunadjusted\b/.test(s))return stop('Explicit two-sided and unadjusted wording required.');
 if(/[^\x00-\x7f]|[<>%~!?]|\b(?:one[- ]?(?:sided|tailed)|directional|lower[- ]tail\w*|upper[- ]tail\w*|adjust\w*|correct\w*|bonferroni|holm|sidak|tukey|dunnett|benjamini|fdr|familywise|q[- ]value|multiple|multiplicity|permut\w*|randomi[sz]ation|bootstrap\w*|resampl\w*|monte carlo|simulat\w*|welch\w*|satterthwaite|bayes\w*|posterior|estimated df|approx\w*|noncentral|robust|conditional|pooled|constraint|randomisation|upper|lower|adjustment|post[- ]hoc|contrast[s]|residual test|estimated significance|bootstrap|tail area|poisson|marginal|partial p|external|interim|erratum|replaced|recalculated|auxiliary|one[- ]way|boundary|q\s*=|chi|sign test|covariance test|p[- ]for[- ]trend|cluster\w*|rank\w*|asymptotic|median test|wilcoxon|alternative test|fisher|anova|ancova|chi[- ]square\w*|levene|normality|diagnostic|omnibus|z[- ]test|f[- ]test|one[- ]tail|sensitivity|separate\w*|another|other|unrelated|elsewhere|different|second|instead|whereas|while|however|but|although|except|respectively|comparisons|outcomes|contrasts|tests|models|groups of|also|pooled results|imput\w*|revised|replaced|unclear|not|never|unknown|missing|only|rather|refers?|contrary|unavailable|illustrative|nominal|subsequent|earlier|latter)\b/.test(s))return stop();
 const num=/[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/g,values=[...s.matchAll(num)];
 if(values.length!==3)return stop('Select one complete result with exactly three values.');
 const result=m=>{
  if(!m.t||!m.p||!/^\d+$/.test(m.df))return stop();
  const r=extract('Unadjusted two-sided t('+m.df+') = '+m.t+', p = '+m.p,engine);
  if(r.status==='review'||r.t!==m.t||r.p!==m.p||r.df!==m.df)return stop();
  return r
 };
 const parts=s.split(/\r?\n/).map(v=>v.trim()).filter(v=>v&&!/^[-:| ]+$/.test(v));
 if(/[\t|]/.test(s)&&parts.length>=2){
  const split=v=>v.replace(/^\||\|$/g,'').split(/[|\t]/).map(x=>x.trim());
  const grid=parts.filter(v=>/[|\t]/.test(v)).map(split);
  const map={},simple=x=>x.replace(/\b(?:unadjusted|twosided)\b|[(),:]/g,'').trim();
  function add(col,content){
   let key=simple(col);const m=/^(?:(df|t|p)\s*[:=]?\s*)?([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?)$/.exec(content);
   if(!m)return false;
   if(key==='result'&&m[1])key=m[1];
   if(!/^(?:df|p|t)$/.test(key)||m[1]&&key!==m[1]||map[key])return false;
   map[key]=m[2];return true
  }
  if(grid.length===2&&grid[0].length===grid[1].length&&grid[0].length<=4){
   for(let i=0;i<grid[0].length;i++){
    const k=grid[0][i],c=grid[1][i];
    if(!/\d/.test(c)&&!/^([td]f?|p)$/.test(simple(k)))continue;
    if(!add(k,c))return stop()
   }
   return result(map)
  }
  if(grid.length===4&&grid.every(r=>r.length===2)&&/^(?:statistic|measure|quantity|field|parameter)$/.test(simple(grid[0][0]))){
   for(const [key,v] of grid.slice(1))if(!add(key,v))return stop();
   return result(map)
  }
  return stop()
 }
 const map={};
 for(let i=0;i<3;i++){
  const cur=values[i],prev=values[i-1],next=values[i+1];
  let before=s.slice(prev?prev.index+prev[0].length:0,cur.index),after=s.slice(cur.index+cur[0].length,next?next.index:undefined);
  if(prev){
   // No sentence changes or free text between fields. Only arithmetic syntax and test-label connectors.
   if(/\.\s+(?!\d)|\b(?:for the|in the|between|compared|effect|under|against|from the)\b/.test(before))return stop();
   const link=before.replace(/\b(?:twosided|unadjusted|df|t|p|student's|test|statistic|result|is|was|were|the|a|an|and|on|with|for|we|at|of|or equal to|equals?|to|probability|observed|reported|value|gave|yielded|yielding|obtained|returned|produced|giving|corresponding|corresponds|associated|using|equaled)\b/g,'');
   if(/[a-z]/.test(link))return stop('Unresolved text between the three values. Check for different comparisons.');
  }
  before=before.replace(/[\s:=,]+$/g,'').replace(/\s+(?:of|was|is|equals?|equal to|equaled)$/,'').trim();
  const compact=/\bt\s*[\[(]$/.test(before)&&/^\s*[\])]/.test(after);
  let k=null;
  if(compact||/\bdf$/.test(before)||/^\s*df\b/.test(after))k='df';
  else if(/\bp$/.test(before))k='p';
  else if(/\bt$/.test(before)||prev&&map.df&&/^\s*[\])]\s*$/.test(before))k='t';
  if(!k||map[k])return stop('A field label is missing or repeated.');
  map[k]=cur[0]
 }
 return result(map)
}
function editor(before,after,prioritize,locked=''){
 if(!before.trim()||!after.trim())return ['Missing draft'];
 const words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
 const plain=s=>s.toLowerCase().replace(/\b[a-z]+\b/g,w=>words.includes(w)?String(words.indexOf(w)):w)
  .replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/\bper cent\b|\bpercent\b/g,'%')
  .replace(/(\d+)\.0+\b/g,'$1').replace(/\b(?:one |a )?half an hour\b/g,'30 minutes')
  .replace(/\bhalf (?:its|the|of)\b/g,'50% of')
  .replace(/\b(\d+)\s*(sec(?:ond)?s?|min(?:ute)?s?|h(?:ou)?rs?|hours?|days?|weeks?)\b/g,(_,n,u)=>+n*({s:1,m:60,h:3600,d:86400,w:604800}[u[0]])+' seconds')
  .replace(/\b(\d+)\s*(?:milligrams?|mg)\b/g,'$1 mg').replace(/\b(\d+)\s*(?:grams?|g)\b/g,(_,n)=>+n*1000+' mg')
  .replace(/\b(?:at least|no fewer than|not less than|a minimum of)\b|>=/g,'≥')
  .replace(/\b(?:at most|no more than|up to|not greater than|a maximum of)\b|<=/g,'≤')
  .replace(/\b(?:more than|greater than)\b/g,'>').replace(/\b(?:fewer than|less than)\b/g,'<')
  .replace(/\b(?:randomised)\b/g,'randomized').replace(/\b(?:each|every)\b/g,'all')
  .replace(/\b(?:except for|solely|exclusively)\b/g,'only')
  .replace(/\b(?:never|none|no|not|absent|without|lack\w*|missing)\b/g,'no');
 const a=plain(before),b=plain(after);
 // Keep exact protected spans independent of canonicalization.
 const both=prioritize(a,b).filter(x=>!['Citation or quotation','Universal scope','Quantity direction','Frequency'].includes(x));
 for(const lock of locked.split(/\r?\n/).map(s=>s.trim()).filter(Boolean))if(!before.includes(lock)||before.split(lock).length!==after.split(lock).length)both.push('Protected phrase');
 const citations=s=>JSON.stringify((s.match(/\[[\d, –-]+\]|\([^()]{0,55}\b(?:19|20)\d{2}[a-z]?\)|“[^”]+”|"[^"]+"/g)||[]).sort());
 if(citations(before)!==citations(after))both.push('Citation or quotation');
 const exclusive=(name,x,y)=>{
  if(x.test(a)!==x.test(b)&&y.test(a)!==y.test(b)&&(x.test(a)&&y.test(b)||y.test(a)&&x.test(b)))both.push(name)
 };
 for(const [name,x,y] of [
  ['Condition',/\b(?:either|any|optional|can|may|allowed)\b/,/\b(?:both|mandatory|required|must|necessary)\b/],
  ['Timing',/\b(?:before|prior|onset|start|beginning|within|until)\b/,/\b(?:after|later|end|last|beyond|termination)\b/],
  ['Aggregation',/\b(?:independent\w*|per|separate\w*|individual\w*|each)\b/,/\b(?:common|across|combined|overall|joint\w*|together|pooled|total)\b/],
  ['Intent and evidence',/\b(?:designed|intended|expected|scheduled|proposed|planned|aimed|requested|permitted|possible|predicted)\b/,/\b(?:validated|verified|confirmed|observed|established|completed|achieved|actual|measured|demonstrated)\b/],
  ['Evidence source',/\b(?:estimated|reported|inferred|simulated|imputed|modelled|modeled)\b/,/\b(?:observed|directly|measured|actual|recorded)\b/],
  ['Sampling',/\b(?:invited|eligible|enrolled|assigned|recruited)\b/,/\b(?:analy[sz]ed|responded|followed|included|completed|received)\b/],
  ['Direction',/\b(?:rose|greater|larger|increased?|higher|above|faster|more|positive)\b/,/\b(?:fell|smaller|decreased?|lower|below|slower|less|negative)\b/],
  ['Causal claim',/associat|correlat|related|linked|consistent with|suggest/,/prove|cause|determin|demonstrat|produc|lead to|led to|because/],
  ['Scale or interpretation',/\b(?:absolute|risk|incidence|necessary|highest|equal|effect|sensitivity|relative to)\b/,/\b(?:relative|odds|prevalence|sufficient|strongest|equivalent|association|specificity)\b/],
  ['Treatment of data',/\b(?:included|kept|retained|adjusted|weighted|matched|fixed|trained)\b/,/\b(?:excluded|removed|discarded|unadjusted|unweighted|unmatched|varying|tested)\b/]
 ])exclusive(name,x,y);
 for(const re of [/\bonly\b/,/\bunless\b/,/\ball\b/,/\b(?:at random|randomly|randomized)\b/,/\b(?:sometimes|usually|often|always)\b/,/\b(?:must|required|mandatory)\b/,/\b(?:single|once|same)\b/,/\b(?:independently|separately)\b/])if(re.test(a)!==re.test(b))both.push('Scope or condition');
 const tokens=s=>s.match(/\b(?:\d+(?:\.\d+)?|first|second|third)\b/g)||[];
 const x=tokens(a),y=tokens(b);
 if(x.join()!==y.join()&&x.sort().join()===y.sort().join())both.push('Assignment of values');
 return [...new Set(both)]
}
if(typeof module!=='undefined')module.exports={screenOne,editor};
