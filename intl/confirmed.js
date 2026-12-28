'use strict';
// Closed field grammar. Free prose must go through an author decision.
// Do not infer omitted values or concatenate excerpts.
function fixedStatement(text,engine,extract){
 const hold=()=>({status:'review',reason:'Use a single supported statement or verify a manual transcription from the original analysis.'});
 if(!text||text.length>400||/[^\x20-\x7e−–‑]/.test(text))return hold();
 const s=text.trim().toLowerCase().replace(/[−–‑]/g,'-').replace(/\s+/g,' ').replace(/\.$/,'')
   .replace(/\btwo[ -](?:tailed|sided)\b/g,'two-sided').replace(/\bp[- ]value\b/g,'p')
   .replace(/\bdegrees of freedom\b/g,'df').replace(/\bt[- ]statistic\b/g,'t');
 const spec='(?:unadjusted,? two-sided|two-sided,? unadjusted)';
 const lead=new RegExp('^'+spec+'(?: (?:paired |one-sample |independent )?(?:student\\x27s )?t[ -]test)?(?: *[:;,] *| +)');
 const tail=new RegExp('(?: *[,;] *'+spec+'| *\\('+spec+'\\))$');
 let body;
 if(lead.test(s))body=s.replace(lead,'');
 else if(tail.test(s))body=s.replace(tail,'');
 else return hold();
 const number='([+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+))';
 const compact=new RegExp('^t *\\( *([0-9]+) *\\) *(?:=|:|was) *'+number+'(?: *, *| *; *| and | +)p *(?:=|:|was) *'+number+'$');
 let match=compact.exec(body),fields={};
 if(match)fields={df:match[1],t:match[2],p:match[3]};
 else{
  const cells=body.split(/ *, *| *; *| and /);
  if(cells.length!==3)return hold();
  for(const item of cells){
   const m=new RegExp('^(t|p|df) *(?:=|:|was) *'+number+'$').exec(item);
   if(!m||fields[m[1]])return hold();
   fields[m[1]]=m[2]
  }
 }
 const {df,t,p}=fields;
 if(!/^[1-9]\d{0,3}$/.test(df)||+df>2000||+p<=0||+p>1)return hold();
 const out=extract('Unadjusted two-sided t('+df+') = '+t+', p = '+p,engine);
 return out.df===df&&out.t===t&&out.p===p?out:hold()
}
function sourceValues(excerpt,t,df,p){
 if(!excerpt.trim()||excerpt.length>850||/[^\x00-\x7f−–—‐‑‘’“”]|[<>≤≥%~]|\b(?:one[- ](?:tailed|sided)|adjusted|corrected|welch|permut\w*|bootstrap|posterior|simulation|holm|bonferroni|anova|multiple|alternative|monte carlo|separate|other|different|another|whereas|instead|versus|respectively|contrasts|outcomes|comparisons|tests)\b/i.test(excerpt))return false;
 if(!/\bunadjusted\b/i.test(excerpt)||!/\btwo[ -](?:sided|tailed)\b/i.test(excerpt))return false;
 const nums=excerpt.match(/[+\-−]?(?:\d*\.)?\d+(?:e[+\-]?\d+)?/gi)||[];
 if(nums.length!==3||!/^[1-9]\d{0,3}$/.test(df)||+df>2000||!/^[+-]?(?:\d*\.)?\d+$/.test(t)||!/^(?:\d*\.)?\d+(?:e[+-]?\d+)?$/i.test(p)||+p<=0||+p>1)return false;
 const span=excerpt.match(/\d[\s\S]*\d/)?.[0]||'';
 if(/[\n\r|]|\.\s+[a-z]/i.test(span))return false;
 return [t,df,p].every(x=>{const n=nums.findIndex(y=>y.replace('−','-')===x);if(n<0)return false;nums.splice(n,1);return true})
}
// Restrict priority to changed evidence, explicit polarities, bounds and predicate oppositions.
function focusEdits(a,b,prioritize,protectedText=''){
 const events=[];
 const canonical=s=>s.toLowerCase().replace(/\b(?:per cent|percent)\b/g,'%')
  .replace(/\b(?:at least|not less than|no fewer than|a minimum of)\b|>=/g,'≥')
  .replace(/\b(?:at most|up to|no more than|a maximum of)\b|<=/g,'≤')
  .replace(/\b(?:over|more than|greater than)\s+(?=\d)/g,'>').replace(/\b(?:under|less than|fewer than)\s+(?=\d)/g,'<')
  .replace(/(\d)\.0+\b/g,'$1').replace(/\b(?:every|each)\b/g,'all')
  .replace(/\b(?:no|not|never|without|lack\w*|absent|missing)\b/g,'no')
  .replace(/\b(?:only|solely|exclusively)\b/g,'only');
 const left=canonical(a),right=canonical(b);
 const old=prioritize(left,right);
 const literals=prioritize(a,b,protectedText);
 for(const k of ['Number, scale or unit','Decision threshold','Statistic or interval','Association versus causation','Study role','Group or comparator order','Amount of change versus endpoint','Explicit boundary','Scope or condition','Evidence absent versus event absent','Level of aggregation','Precision or polarity','Recall versus predictive value'])if(old.includes(k))events.push(k);
 if(literals.includes('Protected phrase'))events.push('Protected phrase');
 const quote=s=>JSON.stringify((s.match(/\[[\d, –-]+\]|\([^()]{0,55}\b(?:19|20)\d{2}[a-z]?\)|“[^”]+”|"[^"]+"/g)||[]).sort());
 if(quote(a)!==quote(b))events.push('Citation or quotation');
 for(const [name,re] of [
  ['Negation',/\bno\b/],['Restriction',/\b(?:only|unless|except)\b/],
  ['Hedge',/\b(?:may|might|could|possible|possibly|suggest\w*|potential\w*|appear\w*|likely|uncertain)\b/],
  ['Evidence',/\b(?:prove\w*|confirm\w*|demonstrate\w*|establish\w*|cause\w*|causal)\b/],
  ['Frequency',/\b(?:always|never|sometimes|usually)\b/],
  ['Requirement',/\b(?:must|mandatory|required|obligatory)\b/]
 ])if(re.test(left)!==re.test(right))events.push(name);
 for(const [name,l,r] of [
  ['Unit or grouping',/\b(?:individual\w*|per|independent\w*|separat\w*|each|all)\b/,/\b(?:together|overall|aggregate\w*|combined|pooled|total|joint\w*|common)\b/],
  ['Polarity',/\b(?:rose|higher|increase\w*|more|above|better|faster|positive|greater|longer)\b/,/\b(?:fell|lower|decrease\w*|fewer|below|worse|slower|negative|less|shorter)\b/],
  ['Time',/\b(?:before|prior|within|start|beginning|onset)\b/,/\b(?:after|following|end|finish|later)\b/],
  ['Scope',/\b(?:both|all|necessary)\b/,/\b(?:either|any|some|sufficient)\b/],
  ['Study status',/\b(?:intended|proposed|planned|awaiting|pending|expected|estimated|predicted|simulated)\b/,/\b(?:achieved|completed|approved|received|validated|observed|measured|actual)\b/],
  ['Status or design',/\b(?:randomized|randomised|primary|prespecified|adjusted|included|retained|trained)\b/,/\b(?:observational|secondary|exploratory|unadjusted|excluded|discarded|tested)\b/],
  ['Denominator',/\b(?:eligible|invited|enrolled|assigned|baseline|relative|incidence|risk|sensitivity)\b/,/\b(?:responded|completed|received|final|absolute|prevalence|odds|specificity)\b/]
 ])if(l.test(left)!==l.test(right)&&r.test(left)!==r.test(right)&&(l.test(left)&&r.test(right)||r.test(left)&&l.test(right)))events.push(name);
 return [...new Set(events)]
}
if(typeof module!=='undefined')module.exports={fixedStatement,sourceValues,focusEdits};
