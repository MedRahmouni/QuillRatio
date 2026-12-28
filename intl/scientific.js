'use strict';
// Narrow mapping only. Never combine this selection with other matches.
function mapSelected(text,engine,extract){
 const reject=()=>({status:'review',reason:'Manual review. Check outcome, test, row, direction, adjustment and the exact printed values against the source.'});
 if(!text||text.length>850||/[^\x00-\x7F−–—‐‑‘’“”]/.test(text))return reject();
 const s=text.toLowerCase().replace(/[−–—‐‑]/g,'-').replace(/[*_$]/g,'').trim();
 if(!/\btwo[ -](sided|tailed)\b/.test(s)||!/\b(unadjusted|uncorrected|without adjustment)\b/.test(s))return reject();
 if(/\b(?:one[ -](?:tailed|sided)|directional|not|never|adjusted|corrected|correction|holm|bonferroni|sidak|welch|fdr|permut\w*|bootstrap|another|separate\w*|unrelated|different|other|second|instead|multipl\w*|respectively|versus|omnibus|anova|bayesian|elsewhere|tests|comparisons|outcomes|contrasts|sensitivity|revised|initial|normality|levene|variance test|partial|rank|independent of|ancillary|refers?|whereas|but|while|although|however|also|except|rather|derived from|pooled across|both|simulation|one way)\b|[<>!?%~]|\.\s+[a-z]|\w\s*;\s*(?!\b(?:df|t|p|unadjusted|two-sided)\b)/i.test(s.replace(/\bd\.\s*f\./g,'df')))return reject();
 const digits=s.match(/[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/g)||[];
 if(digits.length!==3)return reject();
 let clean=s.replace(/\bd\.\s*f\./g,'df').replace(/\bp[ -]value\b/g,'p').replace(/\bt[ -](?:statistic|value)\b/g,'t');
 const check=(df,t,p)=>extract('Unadjusted two-sided t('+df+') = '+t+', p = '+p,engine);
 if(/[|\t]/.test(clean)){
  const split=r=>r.trim().replace(/^\||\|$/g,'').split(/\s*(?:\||\t)\s*/).map(x=>x.trim());
  const rows=clean.split(/\r?\n/).filter(r=>r.trim()&&!/^[|\-:\s]+$/.test(r));
  if(rows.length===3&&!/[\d|\t]/.test(rows[0]))rows.shift();
  if(rows.length!==2)return reject();
  const [h,v]=rows.map(split),found={};
  if(h.length!==v.length||h.length>4||h.length<3)return reject();
  for(let i=0;i<h.length;i++){
   let key=h[i].replace(/\b(?:unadjusted|uncorrected|two[ -](?:sided|tailed))\b|[(),:]/g,'').trim().replace(/degrees of freedom/,'df');
   const m=v[i].match(/^(?:(df|t|p)\s*[:=]\s*)?([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?)$/);
   if(!m){if(/\d/.test(v[i])||/^(df|t|p)$/.test(key))return reject();continue}
   if(key==='result'&&m[1]==='p')key='p';
   if(!/^(df|t|p)$/.test(key)||found[key]||(m[1]&&m[1]!==key))return reject();
   found[key]=m[2];
  }
  return found.df&&found.t&&found.p?check(found.df,found.t,found.p):reject();
 }
 if(/[\r\n]/.test(clean))return reject();
 // Between the outermost numeric fields accept only a connecting grammar.
 const span=clean.match(/\d[\s\S]*\d/)[0];
 const bridge=span.replace(/\b(?:with|and|on|degrees?|of|freedom|df|d\.?f|p|t|statistic|unadjusted|uncorrected|two[- ](?:sided|tailed)|is|was|equals?|to|value|reported|observed|test|yielded|gave|for|a|an|the|at|using|based|from)\b/g,' ');
 if(/[a-z]/.test(bridge)&&!/^(\d*\.?\d+)\s+degrees? of freedom,\s+the (?:unadjusted )?two[ -](?:sided|tailed) t test [^.;\n]*?\bt\s*=\s*[+-]?[\d.]+\s*(?:,|and)\s*(?:unadjusted )?p\s*=/.test(span)&&!(/^\d*\.?\d+\s+for the [^.;\n]+ (?:was based on|from) t\(\d+\)/.test(span)))return reject();
 clean=clean.replace(/(\d+)\s+(?:degrees? of freedom|df)\b/g,'df = $1').replace(/\bt\s*[(]\s*df\s*=\s*(\d+)\s*[)]/g,'t($1)').replace(/(\d)\s+on\s+df\b/g,'$1, df');
 return extract(clean,engine)
}
if(typeof module!=='undefined')module.exports=mapSelected;
