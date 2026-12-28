'use strict';
// Selected excerpt only. The interface withholds every calculation until attestation.
// The old functions remain untouched for reproduction.
function proposal13(input){
 const stop={status:'review'};
 if(typeof input!=='string'||input.length>500||/[^\x20-\x7E−‑‘’]/.test(input))return stop;
 let s=input.trim().toLowerCase().replace(/[‘’]/g,"'").replace(/−/g,'-').replace(/‑/g,'-')
  .replace(/\.$/,'').replace(/\s+/g,' ').replace(/\btwo[ -]tailed\b|\btwo sided\b/g,'two-sided')
  .replace(/\bdegrees? of freedom\b/g,'df').replace(/\bd\.f\./g,'df')
  .replace(/\b([pt])[ -](?:value|statistic)\b/g,'$1').replace(/\bt[ -]test\b/g,'test');
 if((s.match(/\btwo-sided\b/g)||[]).length!==1)return stop;
 const explicit=/\bstudent(?:'s)?\b/.test(s);
 const unadjusted=/\bunadjusted\b/.test(s);
 if(!explicit&&!unadjusted)return stop;
 for(const rule of [/\bstudent(?:'s)?\b/g,/\bunadjusted\b/g,/\btest\b/g,/\b(?:one-sample|two-sample|independent|paired|unpaired)\b/g]){
  if((s.match(rule)||[]).length>1)return stop
 }
 // Label the complete three fields, not merely three isolated numbers.
 const found={};
 let duplicate=false;
 const take=(field,x)=>{if(field in found)duplicate=true;found[field]=x;return ' # '};
 s=s.replace(/\bt\s*\(\s*(?:df\s*=\s*)?(\d+)\s*\)\s*(?:=|:|was |is |of )\s*([+-]?(?:\d*\.)?\d+)(?![\w.]|,\d)/g,(_,d,v)=>take('df',d)+take('t',v))
 .replace(/\b(df|t|p)\s*(?:=|:|was |is |of |equal(?:ed| to) )\s*([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?)(?![\w.]|,\d)/g,(_,f,v)=>take(f,v))
 .replace(/\b(\d+) df\b/g,(_,v)=>take('df',v));
 const {t,df,p}=found;
 if(duplicate||!/^[1-9]\d{0,3}$/.test(df)||+df>2000||!/^[+-]?(?:\d*\.)?\d+$/.test(t)||!(Math.abs(+t)<1e6)
  ||!/^(?:\d*\.)?\d+(?:e[+-]?\d+)?$/.test(p)||!(+p>1e-10&&+p<=1))return stop;
 // Residual vocabulary is closed. Extra method names, outcomes, values,
 // operators, sentences or unsupported modifiers force review.
 const residue=s.replace(/\b(?:an?|the|our|we|using|used|ran|conducted|performed|observed|report|reported|obtained|found|result|statistic|value|returned|produced|yielded|gave|was|is|showed|revealed|resulted|yielding|giving|corresponding|of|and|to|on|at|with|for|in|from|by|as|student(?:'s)?|test|unadjusted|two-sided|paired|unpaired|one-sample|two-sample|independent|samples?|groups?|comparison|analysis|score|mean|difference)\b/g,'').replace(/[# (),;:]/g,'');
 if(residue||s.match(/#/g)?.length!==3)return stop;
 return {status:'proposal',t,df,p,explicit,unadjusted};
}
function selectedStatement(text,engine,extract){
 const item=proposal13(text);
 if(item.status==='review')return item;
 const narrow=(typeof module==='object'?require('../intl/confirmed').fixedStatement:fixedStatement)(text,engine,extract);
 if(narrow.status!=='review')return {t:narrow.t,df:narrow.df,p:narrow.p,status:'proposal'};
 return item.explicit?item:{status:'review'};
}
function selectedValues(text,t,df,p){
 // Match the signed spelling and field label. Moving a source value between
 // fields is disallowed even when each of the three values occurs in the text.
 const item=proposal13(text);
 return item.status==='proposal'&&item.t===t&&item.df===df&&item.p===p;
}
// Triage only. No rewrite here changes either draft or the literal checks.
function selectedCues(before,after,prior,locked=''){
 const events=new Set();
 function norm(s){
  return s.toLowerCase().replace(/[−–]/g,'-')
   .replace(/\b(?:per cent|percent)\b/g,'%')
   .replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,x=>String(' one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(x)))
   .replace(/\b(?:at least|no fewer than|no less than|a minimum of)\b|>=/g,'≥')
   .replace(/\b(?:at most|no more than|a maximum of|up to)\b|<=/g,'≤')
   .replace(/\b(?:above|more than|greater than|over)\s+(?=\d)/g,'>')
   .replace(/\b(?:below|less than|fewer than|under)\s+(?=\d)/g,'<')
   .replace(/\b(?:each|every)\b/g,'all')
   .replace(/\b(?:solely|exclusively|restricted to|limited to)\b/g,'only')
   .replace(/\b(?:not (?:statistically )?significant|non[ -]?significant|did not reach (?:statistical )?significance)\b/g,'inconclusive')
   .replace(/\b(?:associated with|association with|linked to|related to|correlated with|correlation with)\b/g,'link')
   .replace(/\b(?:dropped|declined|decreased|fell|reduced)\b/g,'down')
   .replace(/\b(?:grew|rose|increased|climbed)\b/g,'upward')
   .replace(/\b(?:following|subsequent to)\b/g,'after').replace(/\b(?:prior to|preceding)\b/g,'before')
   .replace(/\b(?:a |one )?half an hour\b/g,'30 minutes')
   .replace(/\b(?:mean|average)\b/g,'mean')
   .replace(/\b(?:randomised)\b/g,'randomized')
   .replace(/\b(?:confidence intervals?|ci)\b/g,'ci')
   .replace(/\b(?:standard deviation|sd)\b/g,'sd')
   .replace(/\b(?:standard error|se)\b/g,'se')
   .replace(/\b(?:odds ratio|or(?=\s*=))\b/g,'oddsratio')
   .replace(/\b(?:risk ratio|relative risk|rr(?=\s*=))\b/g,'riskratio')
   .replace(/\b(?:milligrams?)\b/g,'mg').replace(/\b(?:grams?)\b/g,'g')
   .replace(/\b(?:millilit(?:er|re)s?)\b/g,'ml').replace(/\b(?:kilomet(?:er|re)s?)\b/g,'km')
   .replace(/\b(?:met(?:er|re)s?)\b/g,'m')
   .replace(/(\d)\.0+\b/g,'$1')
   .replace(/(?<![.\d])\b(\d+(?:\.\d+)?)\s*(days?|hours?|hrs?|minutes?|mins?|weeks?|seconds?|secs?|mg|g|kg|cm|km|m|mm)\b/g,(_,n,u)=>{
    const scale={day:86400,hour:3600,hr:3600,minute:60,min:60,week:604800,second:1,sec:1,mg:1,g:1000,kg:1000000,cm:10,m:1000,mm:1,km:1000000};
    const group=/g$/.test(u)?'mg':/m$/.test(u)?'mm':'sec';
    return String(n*scale[u.replace(/s$/,'')])+' '+group
   })
 }
 const a=norm(before),b=norm(after);
 const compare=(name,re,x=a,y=b,fn=v=>v)=>{
  const bag=s=>JSON.stringify((s.match(re)||[]).map(fn).sort());
  if(bag(x)!==bag(y))events.add(name)
 };
 for(const phrase of locked.split(/\r?\n/).map(t=>t.trim()).filter(Boolean))
  if(!before.includes(phrase)||before.split(phrase).length!==after.split(phrase).length)events.add('Protected phrase');
 compare('Citation or quotation',/\[[\d, –-]+\]|\([^()]{0,80}\b(?:19|20)\d{2}[a-z]?\)|“[^”]+”|"[^"]+"|\b[A-Z][a-z]+ et al\./g,before,after);
 compare('Quantity or unit',/[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?(?:\s*(?:%|percentage points?|mg\b|mm\b|ml\b|l\b|sec\b|months?\b|years?\b|points?\b|times\b|hz\b|µg\b|ug\b))?/g,a,b,v=>v.replace(/\s+/g,'').replace(/s$/,'').replace(/^0\./,'.'));
 compare('Threshold',/[<>≤≥]/g);
 compare('Statistic',/\b(?:mean|median|mode|variance|sd|se|ci|credible|prediction interval|riskratio|oddsratio|hazard ratio|sensitivity|specificity|precision|prevalence|incidence|correlation|absolute|relative)\b/g);
 compare('Design',/\b(?:primary|secondary|prespecified|exploratory|randomized|observational|adjusted|unadjusted|weighted|unweighted|matched|unmatched|cross-sectional|longitudinal|prospective|retrospective|preliminary)\b/g);
 for(const [name,match] of [
 ['Negation',/\b(?:no|not|none|never|neither|without|lack\w*|absen\w*|failed to)\b/],
 ['Significance',/\b(?:significant|significance|significantly)\b/],
 ['Inconclusive',/\b(?:inconclusive|inconclusively)\b/],
 ['Uncertainty',/\b(?:may|might|could|seem\w*|possible|possibly|potential\w*|suggest\w*|uncertain|appears?|likely|perhaps|probably|tentative\w*|consistent with)\b/],
 ['Causal claim',/\b(?:caus\w*|led to|resulted in|prevent\w*|produced|induced|because of|attributable to|drove|drives?)\b/],
 ['Strength',/\b(?:prove\w*|conclusive\w*|guarantee\w*|demonstrat\w*|confirm\w*|establish\w*)\b/],
 ['Limitation',/\b(?:unless|except|only|restricted|limitations?|sole|despite|excluding)\b/],
 ['Scope',/\b(?:all|entire|universal\w*|always)\b/],
 ['Time',/\b(?:before|prior|earlier)\b/],
 ['Time',/\b(?:after|later|subsequent)\b/],
 ['Frequency',/\b(?:sometimes|often|usually|rarely)\b/],
 ['Status',/\b(?:planned|pending|proposed|expected|hypothetical|assumed|simulated|modeled|modelled|intended|predicted)\b/],
 ['Requirement',/\b(?:mandatory|must|required|obligatory)\b/]
 ])if(match.test(a)!==match.test(b))events.add(name);
 for(const [name,x,y] of [
 ['Change versus endpoint',/\b(?:upward|down) by\b/,/\b(?:upward|down) to\b/],
 ['Cause or association',/\blink\b/,/\b(?:down|upward|improv\w*|cause\w*)\b/],
 ['Polarity',/\b(?:above|upward|higher|greater|more|increase\w*|larger|positive|better|longer|faster)\b/,/\b(?:below|down|lower|less|fewer|decrease\w*|smaller|negative|worse|shorter|slower)\b/],
 ['Inference',/\b(?:inconclusive|absence of evidence|no evidence|unclear)\b/,/\b(?:equivalence|equivalent|absent|no effect|no difference|evidence of absence)\b/],
 ['Scope',/\b(?:both|and|necessary)\b/,/\b(?:either|or|sufficient)\b/],
 ['Choice of population',/\b(?:train\w*|eligible|enrolled|assigned|invited|included|retained|adult\w*|female\w*|women|patients?)\b/,/\b(?:test\w*|excluded|discarded|analy[sz]ed|children|adolescent\w*|male\w*|men|healthy|completed|respon\w*)\b/],
 ['Group order',/\bgroup a\b.*\bgroup b\b/,/\bgroup b\b.*\bgroup a\b/]
 ])if((x.test(a)&&y.test(b)||x.test(b)&&y.test(a))&&x.test(a)!==x.test(b)&&y.test(a)!==y.test(b))events.add(name);
 return [...events];
}
if(typeof module!=='undefined')module.exports={selectedStatement,selectedValues,selectedCues};
