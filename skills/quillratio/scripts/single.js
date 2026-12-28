'use strict';
// Opt-in extraction for ONE author-selected comparison. Never merge with document results.
function singleComparison(input,engine){
 const stop=reason=>({status:'review',reason});
 if(!input||input.length>850)return stop('Select one short comparison of at most 850 characters including its test description.');
 const clean=input.toLowerCase().normalize('NFKC').replace(/[−–—‐‑]/g,'-').replace(/\\(?:left|right|,|;)|[*_$~\\{}]/g,' ').replace(/\s+/g,' ').trim();
 if(!/\btwo[ -](sided|tailed)\b/.test(clean)||!/\b(unadjusted|uncorrected|without adjustment)\b/.test(clean))
  return stop('Include explicit two-sided and unadjusted wording.');
 if(/\b(?:one[ -](?:tailed|sided)|directional|single[ -]tailed|not|never|adjusted|corrected|holm|bonferroni|welch|fdr|permut\w*|bootstrap|another|separate\w*|unrelated|different|other|second|instead|multiple|multipl\w*|respectively|versus|q[ -]value|omnibus|chi[ -]square\w*|f[ -]test|z[ -]test|anova|bayesian|elsewhere)\b|[<>≤≥%≈]/.test(clean))
  return stop('Check adjustment, direction, comparison boundaries or a non-exact p claim manually.');
 const number=/[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/g;
 const cells=[...clean.matchAll(number)];
 if(cells.length!==3)return stop('Expected exactly three numeric fields. Check for extra values or missing labels.');
 const map={};
 for(let i=0;i<3;i++){
  const cell=cells[i],prev=cells[i-1],next=cells[i+1];
  const left=clean.slice(prev?prev.index+prev[0].length:0,cell.index);
  const right=clean.slice(cell.index+cell[0].length,next?next.index:undefined);
  // Require local labels. An unlabeled statistic may only follow t(df).
  const tail='(?:\\s*(?:\\b(?:is|of|was|equal(?:s)?(?: to)?|value|statistic|observed|reported)\\b|[\\[\\]():=,|\\-]))*\\s*$';
  const label=prefix=>new RegExp(prefix+tail).test(left);
  const dfLabel='(?:d\\.?\\s*f\\.?|degrees? of freedom)';
  const compact=/\bt\s*[(\[]\s*$/.test(left)&&/^\s*[)\]]/.test(right);
  const df=compact||label('\\b'+dfLabel)||/^\s*(?:d\.?\s*f\.?\b|degrees? of freedom\b)/.test(right);
  const p=label('\\bp\\b');
  const t=label('\\bt\\b')||(prev&&map.df?.bracket&&/^\s*[)\]]\s*(?:=|:|was|is)\s*$/.test(left));
  const key=df?'df':p?'p':t?'t':null;
  if(!key||map[key]||(!df&&p&&t))return stop('Could not map one unambiguous t, df and p. Inspect the source.');
  map[key]={value:cell[0],bracket:compact||/\bt\s*\(\s*df/.test(left)};
 }
 const {df,t,p}=Object.fromEntries(Object.entries(map).map(([k,v])=>[k,v.value]));
 if(!/^\d+$/.test(df)||+df<1||+df>2000||/e/.test(t)||!Number.isFinite(+t)||+p<=0||+p>1)
  return stop('Use integer df from 1 through 2000, an ordinary decimal t and a valid positive p.');
 const reconstructed='Unadjusted two-sided t('+df+') = '+t+', p = '+p;
 const x=engine.run('source,metric,value,level,low,high',reconstructed).find(x=>x.metric==='t-test');
 if(!x||x.status==='review')return stop('Precision or scale requires manual review.');
 return {df,t,p,status:x.status,reason:x.reason};
}
if(typeof module!=='undefined')module.exports=singleComparison;
