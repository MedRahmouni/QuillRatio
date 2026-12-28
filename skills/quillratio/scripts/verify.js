'use strict';
const Verify=(()=>{
 const names=['accuracy','sensitivity','specificity','dice','iou','f1','auroc'];

 const decimal='(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
 const unit=decimal+'(?:\\s*%)?';
 const end='(?![\\w%]|[.,]\\d|\\s*%)';
 const pattern='\\b(accuracy|sensitivity|specificity|dice(?: coefficient| score)?|iou|f1(?:[- ]score)?|auroc)\\b';
 const key=s=>s.toLowerCase().split(/[ -]/)[0];
 function value(s){
   s=s.trim();
   if(!new RegExp('^'+unit+'$').test(s)||s.length>16)throw Error('Use a decimal or a percentage: '+s);
   const x=parseFloat(s)/(s.endsWith('%')?100:1);
   if(x>1)throw Error('Values must be 0–1 or percentages: '+s);
   return x;
 }
 function parse(csv){
   const rows=new Map();
   for(const [i,line] of csv.trim().split(/\r?\n/).entries()){
     const a=line.split(',').map(s=>s.trim());
     if(!i){if(a.join(',')!=='source,metric,value,level,low,high')throw Error('Use the example CSV header.');continue}
     const [source,name,v,l,lo,hi]=a,k=name?.toLowerCase();
     if(!source||a.length!==6||![...names,'p','alpha'].includes(k)||rows.has(k))throw Error('Use one result per metric and six fields in row '+(i+1));
     const r={source,row:i+1,metric:k,value:value(v)};
     if(l||lo||hi){
       if(!names.includes(k)||!l||!lo||!hi)throw Error('Supply level and both limits for a metric.');
       r.level=value(l);r.low=value(lo);r.high=value(hi);
       if(r.level<=0||r.level>=1||r.low>r.high)throw Error('Invalid CI level or order.');
     }
     if(k==='alpha'&&(r.value<=0||r.value>=1))throw Error('Alpha must be between zero and one.');
     rows.set(k,r);
   }
   return rows;
 }
 function matrix(tp,fn,fp,tn){
   const a=[tp,fn,fp,tn];
   if(a.some(x=>!Number.isSafeInteger(x)||x<0)||!Number.isSafeInteger(tp+fn+fp+tn)||tp+fn+fp+tn>1e12)throw Error('Use nonnegative integer counts totaling at most 10^12.');
   const div=(x,y)=>y?x/y:null;
   return {accuracy:div(tp+tn,tp+tn+fp+fn),sensitivity:div(tp,tp+fn),specificity:div(tn,tn+fp),dice:div(2*tp,2*tp+fp+fn),iou:div(tp,tp+fp+fn),f1:div(2*tp,2*tp+fp+fn)};
 }
 // Substitute x=sqrt(df)*tan(theta) in Student's density.
 function twoSided(t,df){
   if(!Number.isInteger(df)||df<1||df>2000||!Number.isFinite(t))throw Error('Unsupported t statistic or df');
   const theta=Math.atan(Math.abs(t)/Math.sqrt(df));
   function integral(a){
     const n=df-1,c=Math.cos(a),s=Math.sin(a);
     let I=n%2?s:a;
     for(let j=2+n%2;j<=n;j+=2) I=(s*c**(j-1)+(j-1)*I)/j;
     return I;
   }
   return Math.max(0,1-integral(theta)/integral(Math.PI/2));
 }
 function radius(raw){
   const [mantissa,e]=raw.toLowerCase().split('e');
   return .5*10**(Number(e||0)-(mantissa.split('.')[1]||'').length)/(raw.endsWith('%')?100:1);
 }
 function literal(x,y,raw){
   const d=Math.abs(x-y);
   if(d<1e-12)return 'match';
   const scale=raw.trim().replace(/\s*%$/,'');
   const tol=radius(scale)/(raw.endsWith('%')?100:1);
   return (scale.includes('.')||raw.endsWith('%'))&&d<=tol+1e-12?'review':'conflict';
 }
 const report=/\bt\s*\(\s*(\d+)\s*\)\s*=\s*([+\-−]?(?:\d+\.\d+|\d+|\.\d+))\s*(?:[,;]|\(|\band\b)\s*\*?p\*?\s*(<=|>=|[=<>≤≥])\s*((?:\d*\.\d+|\d+)(?:e[+\-]?\d+)?)(?![\w%]|[.,]\d|\s*%)/gi;
 function run(csv,text){
   const rows=parse(csv),out=[];
   const multipleP=(text.match(/\bp\*?(?:[- ]value)?\s*(?:<=|>=|[=<>≤≥]|of\s|was\s)\s*[.\d]/gi)||[]).length>1;
   if(!text.trim())throw Error('Provide manuscript text.');
   for(const [i,line] of text.split(/\r?\n/).entries()){
    const add=(metric,quote,status,reason)=>out.push({line:i+1,metric,quote,status,reason,source:rows.get(metric)||null});
    const hits=[...line.matchAll(new RegExp(pattern,'gi'))];
    let intervals=0;
    for(const [j,h] of hits.entries()){
      const k=key(h[1]),r=rows.get(k),part=line.slice(h.index+h[0].length,hits[j+1]?.index);
      const m=new RegExp('^\\s*(?:(?:of|was|is|=|:)\\s*)?('+unit+')'+end,'i').exec(part);
      if(!m){add(k,h[0],'review','No directly attached point estimate.');continue}
      const quote=h[0]+m[0];
      try{
       const n=value(m[1]);
       add(k,quote,!r?'unknown':literal(n,r.value,m[1]),!r?'Missing evidence.':'Source estimate '+r.value+'. Check rounding and population.');
      }catch{add(k,quote,'review','Check scale or units.')}
      const c=new RegExp('^\\s*[,;(\\[]?\\s*('+decimal+'\\s*%)\\s*(?:CI|confidence interval)\\s*[:=]?\\s*[\\[(]?\\s*('+unit+')\\s*(?:to|[-–—,])\\s*('+unit+')'+end,'i').exec(part.slice(m[0].length));
      if(c){
        intervals++;
        try{
         const vals=c.slice(1).map(value),ref=[r?.level,r?.low,r?.high];
         add(k,c[0].trim(),!r?.level?'unknown':ref.some((v,x)=>literal(vals[x],v,c[x+1])==='conflict')?'conflict':ref.some((v,x)=>literal(vals[x],v,c[x+1])==='review')?'review':'match',r?.level?'CI level and endpoints '+ref.join(' / '):'CI evidence missing.');
        }catch{add(k,c[0],'review','Check CI units.')}
      }
    }
    if((line.match(/\b(?:CI|confidence interval)\b/gi)||[]).length>intervals)add('coverage',line,'review','Unlinked interval. Attach level and limits to a metric.');
    const ps=[...line.matchAll(new RegExp('\\bp\\*?\\s*(<=|>=|[=<>≤≥])\\s*('+decimal+'(?:e[+\\-]?\\d+)?)'+end,'gi'))];
    const p=rows.get('p')?.value,alpha=rows.get('alpha')?.value;
    for(const m of ps){
      const v=Number(m[2]),ok={'=':p===v,'<':p<v,'>':p>v,'≤':p<=v,'≥':p>=v,'<=':p<=v,'>=':p>=v}[m[1]];
      add('p',m[0],multipleP||ps.length>1||v>1||v===0?'review':p==null?'unknown':m[1]==='='?literal(v,p,m[2]):ok?'match':'conflict',multipleP?'Multiple p claims require separate source mapping.':'Compare against the selected exact p-value. Confirm test and adjustment.');
    }
    const sig=line.match(/\b(?:(?:not |non[- ]?)(?:statistically )?)?significant(?:ly)?\b/gi);
    if(sig){
      const neg=/^(not|non)/i.test(sig[0]);
      add('p',sig.join(', '),multipleP||sig.length!==1||ps.length!==1||p===alpha||Number(ps[0][2])>1||Number(ps[0][2])===0||/\b(no|without|clinically|practically|insignificant|barely|adjusted|corrected|neither|failed|lack|never)\b/i.test(line)?'review':p==null||alpha==null?'unknown':(p<alpha)!==neg?'match':'conflict','Threshold check only. Source p '+(p??'?')+', alpha '+(alpha??'?')+'. Confirm prespecified decision rule.');
    }
    if(/\b(proves?|proving|guarantees?|causes?|clinical benefit|ready for deployment|state.of.the.art)\b/i.test(line))add('inference',line,'review','Check whether design, comparator and outcome support this language.');
    if(/\b(test set|test data)\b/i.test(line)&&/\b(tun\w*|select\w*|optimi\w*)\b/i.test(line))add('design',line,'review','Inspect test-set reuse. Keyword overlap alone is inconclusive.');
   }
   const sided=/\btwo[- ‐‑–](?:sided|tailed)\b/i;
   const caution=/\b(?:one[- ‐‑–](?:sided|tailed)|single[- ‐‑–](?:sided|tailed)|multiplicity|adjusted|corrected|bonferroni|holm|fdr|permutation|bootstrap)\b/i;
   // Allow a shared methods declaration only when it describes t tests.
   const shared=/\btwo[- ‐‑–](?:sided|tailed)\s+(?:(?:paired|unpaired|independent|student['’]s|unadjusted)\s+)*t[- ]tests?\b/i.test(text)&&!caution.test(text);
   // Restrict alternate orders to directly adjacent labeled values, never a document-wide join.
   const tv=String.raw`\bt\s*=\s*([+\-−]?(?:\d+\.\d+|\d+|\.\d+))`;
   const dfv=String.raw`\bdf\s*=\s*(\d+)`;
   const pv=String.raw`\bp\s*(<=|>=|[=<>≤≥])\s*((?:\d*\.\d+|\d+)(?:e[+\-]?\d+)?)(?![\w%]|[.,]\d|\s*%)`;
   const sep=String.raw`\s*[,;]\s*`;
   const patterns=[
    [report,[1,2,3,4]],
    [new RegExp(tv+sep+dfv+sep+pv,'gi'),[2,1,3,4]],
    [new RegExp(tv+String.raw`\s+on\s+(\d+)\s+degrees of freedom`+sep+pv,'gi'),[2,1,3,4]],
    [new RegExp(pv+String.raw`\s*\(\s*`+tv+sep+dfv+String.raw`\s*\)`,'gi'),[4,3,1,2]],
    [new RegExp(String.raw`\bt\s*\[\s*(\d+)\s+df\s*\]\s*=\s*([+\-−]?\d*\.?\d+)`+sep+pv,'gi'),[1,2,3,4]]
   ];
   // Additional local orders. Keep punctuation when reporting the original quote.
   const num='([+−-]?(?:\\d+\\.\\d+|\\d+|\\.\\d+))';
   const statistic='\\bt(?:[- ](?:statistic|value))?\\s*(?:=|:|of\\b|was\\b|is\\b)\\s*'+num;
   const freedom='(?:(?:df|degrees of freedom)\\s*[:=]?\\s*)(\\d+)';
   const between='\\s*(?:,|;|\\(|\\||\\band\\b|\\bwith\\b)\\s*';
   const prob=pv.replace('p\\s*','p(?:[- ]value)?\\s*');
   const after='\\s*\\)?\\s*(?:[,;|]\\s*)?(?:and\\s+)?\\(?\\s*';
   const proseP='\\bp(?:[- ]value)?\\s+(of|was|is)\\s*'+pv.slice(pv.indexOf('((?:'));
   const compact='\\bt\\s*[(\\[]\\s*(?:df\\s*=\\s*)?(\\d+)\\s*[)\\]]\\s*(?:=|:|was)\\s*'+num;
   const added=[
    [prob+'\\s*\\(\\s*'+compact+'\\s*\\)',[3,4,1,2]],
    [statistic+between+'(\\d+)\\s*(?:df|degrees? of freedom)'+after+prob,[2,1,3,4]],
    [compact+between+'(?:two[- ](?:sided|tailed)\\s+|unadjusted\\s+){1,2}'+prob,[1,2,3,4]],
    ['\\b(?:at|with)\\s+(\\d+)\\s+degrees? of freedom,?\\s+(?:we\\s+(?:observed|found|obtained)\\s+)?'+statistic+'[,;]?\\s+(?:(?:corresponding to|with|and|yielding|giving)\\s+)?(?:an?\\s+)?(?:unadjusted\\s+)?(?:two[- ‐‑–](?:sided|tailed)\\s+)?'+proseP,[1,2,3,4]],
    [proseP+'\\s*\\(\\s*t\\s*\\(\\s*(\\d+)\\s*\\)\\s*=\\s*'+num+'\\s*\\)',[3,4,1,2]],
    ['\\bt\\s*\\(\\s*(\\d+)\\s*\\)\\s*=\\s*'+num+between+proseP,[1,2,3,4]],
    [statistic+between+freedom+after+proseP,[2,1,3,4]],
    [statistic+between+freedom+after+prob,[2,1,3,4]],
    [statistic+'\\s+(?:with|on|at)\\s+(\\d+)\\s+(?:degrees? of freedom|df)'+after+prob,[2,1,3,4]],
    [freedom+between+statistic+after+prob,[1,2,3,4]],
    ['\\bt\\s*[(\\[]\\s*(?:df\\s*=\\s*)?(\\d+)\\s*[)\\]]\\s*(?:=|:|was)\\s*'+num+after+prob,[1,2,3,4]],
    [statistic+between+prob+between+freedom+'(?![.\\d])',[4,1,2,3]],
    ['\\bwith\\s+(\\d+)\\s+degrees? of freedom,?\\s+(?:the observed statistic was\\s+)?'+statistic+after+prob,[1,2,3,4]],
    [freedom+'\\s+(?:test statistic\\s*:\\s*)?'+statistic+'\\s+'+prob,[1,2,3,4]]
   ].map(([expr,order])=>[new RegExp(expr,'gi'),order]);
   patterns.push(...added);
   const ambiguous=/\b(?:one|single)[- ‐‑–](?:sided|tailed)\b/i.test(text)||/\b(?:not|never)\s+(?:a\s+)?two[- ‐‑–](?:sided|tailed)\b/i.test(text);
   const parsedFields=new Set();
   const lines=text.split(/\r?\n/);
   for(const [i,line] of lines.entries()){
     const field=/^\s*(?:df|degrees of freedom)\s*[:=]\s*\d+\s*$/i.test(line)&&/^\s*(?:test statistic\s*:\s*)?t\s*[:=]/i.test(lines[i+1]||'');
     if(!field&&!/\bt(?:\*?\s*(?:\(|\[|=|:|\\left)|[- ](?:statistic|value)|\s+(?:was|of|is)\b)/i.test(line))continue;
     const next=/^\s*\(?\s*\*?p\*?(?:[- ]value)?\s*[=<>≤≥]/i;
     const segment=field?[line,lines[i+1],next.test(lines[i+2]||'')?lines[i+2]:''].join('\n'):
      next.test(lines[i+1]||'')&&!/\bp\s*[=<>]/i.test(line)?line+'\n'+lines[i+1]:line;
     const normalized=segment.replace(/\\(?:left|right|,|;)/g,w=>' '.repeat(w.length)).replace(/\$/g,' ').replace(/\*([tp])\*/gi,' $1 ').replace(/\\[()]/g,'  ').replace(/[‐‑–]/g,'-');
     const spans=[];
     const uncertainContext=caution.test(text)||/\b(?:fisher|wilcoxon|adjustment for multiple|multiple comparisons|welch|corrected|bayesian)\b/i.test(text)||ambiguous||/\b(?:directional|fdr|q[- ]value|sidak|one[- ]tail)\b/i.test(text);
     const local=sided.test(segment)&&!/\btwo[- ‐‑–](?:sided|tailed)\s+(?:CI|confidence|interval|z[- ]test|f[- ]test)/i.test(segment);
     for(const [expr,order] of patterns)for(const hit of normalized.matchAll(expr)){
       const stop=hit.index+hit[0].length;
       if(spans.some(([a,b])=>hit.index<b&&stop>a))continue;
       spans.push([hit.index,stop]);
       const start=hit.index-(segment[hit.index-1]==='*'?1:0);
       const m=[segment.slice(start,hit.index+hit[0].length),...order.map(k=>hit[k])];
       const df=+m[1],t=Math.abs(Number(m[2].replace('−','-'))),p=+m[4],op=/^(of|was|is)$/i.test(m[3])?'=':m[3];
       let status='review',reason='Confirm two-sided unadjusted test, integer df 1–2000 and valid p.';
       if((shared||local)&&!uncertainContext&&df>0&&df<=2000&&t<1e6&&p<=1&&p>1e-10){
         const delta=radius;
         const lo=twoSided(t+delta(m[2]),df),hi=twoSided(Math.max(0,t-delta(m[2])),df);
         const eps=1e-11,lower=op.startsWith('<')||op==='≤';
         const conflict=op==='=' ? p+delta(m[4])<lo-eps||p-delta(m[4])>hi+eps :
           lower ? lo>p+eps : hi<p-eps;
         const uncertain=op!=='='&&lo<=p+eps&&hi>=p-eps;
         status=conflict?'conflict':uncertain?'review':'match';
         reason='Two-sided t implies p ≈ '+twoSided(t,df).toPrecision(5)+'. '+(op==='='?'Both printed values may be rounded. ':'The reported bound is fixed. '+(uncertain?'Rounding may change the decision. ':''))+'Confirm test context.';
       }
       out.push({line:i+1,metric:'t-test',quote:m[0],status,reason,source:null});
       if(field)parsedFields.add(i+2);
     }
   }
   const parsed=new Map();
   for(const x of out)if(x.metric==='t-test')parsed.set(x.line,(parsed.get(x.line)||0)+1);
   for(const [i,line] of lines.entries()){
    const seen=parsed.get(i+1)||Number(parsedFields.has(i+1));
    if((line.match(/\bt\*?\s*(?:(?:(?:\([^)]*\)|\[[^\]]*\])\s*)?=|(?:statistic\s+(?:of|was|=)|was|:)\s*[-+−.\d])/gi)||[]).length>seen)
     out.push({line:i+1,metric:'coverage',quote:line,status:'review',reason:'Unparsed t report. Check degrees of freedom, operator, units or missing p.',source:null});
   }
   for(const [i,line] of lines.entries()){
    if(/\b(?:χ2|χ²|chi[- ]square[d]?|z[- ]test|anova|F\s*\(\s*\d+\s*,|welch|adjusted p|q[- ]value)\b/i.test(line))
     out.push({line:i+1,metric:'coverage',quote:line,status:'review',reason:'Confirm method and adjustment manually. The arithmetic parser covers only integer-df two-sided t reports.',source:null});
    for(const m of line.matchAll(/\b(\d{1,8})\s+(?:out of|of)\s+(\d{1,8})\s*\(\s*(\d+(?:\.\d+)?)\s*%\s*\)/gi)){
     const n=+m[1],d=+m[2],pct=+m[3],invalid=!d||n>d||pct>100;
     const weighted=/\b(?:weight\w*|adjusted|standardized|imputed)\b/i.test(text);
     out.push({line:i+1,metric:'fraction',quote:m[0],status:invalid||weighted?'review':Math.abs(100*n/d-pct)>radius(m[3])+1e-10?'conflict':'match',reason:invalid||weighted?'Confirm denominator, weights and scale.':'Raw proportion gives '+(100*n/d).toPrecision(6)+'%. Confirm the same population and time.',source:null});
    }
   }
   return out;
 }
 return {parse,run,matrix,twoSided};
})();
if(typeof module!=='undefined'){
 module.exports=Verify;
 if(require.main===module){
  const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8');
  try{console.log(JSON.stringify(Verify.run(read(process.argv[2]),read(process.argv[3])),null,2))}
  catch(e){console.error(e.message);process.exitCode=1}
 }
}

