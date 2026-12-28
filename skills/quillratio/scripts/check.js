"use strict";
// One explicitly selected result. No automatic inference from a paper or filenames.
const QuillRatio = (() => {
  const fields = ['source','setting','patients','images','testPatients','auroc','lower','upper'];
  function evidence(row) {
    if (!row || fields.some(k => !(k in row))) throw Error('Missing evidence field.');
    const e = Object.fromEntries(fields.map(k=>[k,String(row[k]??'').trim()]));
    if(!e.source || !['internal','external','unknown'].includes(e.setting)) throw Error('Supply a source location and a valid setting.');
    for(const k of ['patients','images','testPatients']) {
      if(e[k] && !/^[1-9]\d{0,8}$/.test(e[k])) throw Error('Counts must be positive whole numbers up to nine digits.');
      e[k]=e[k]?Number(e[k]):null;
    }
    if(e.testPatients && e.patients && e.testPatients>e.patients) throw Error('Test patients exceed the cohort. Check the population.');
    for(const k of ['auroc','lower','upper']) {
      if(e[k] && !/^(?:0(?:\.\d{1,12})?|1(?:\.0{1,12})?|\.\d{1,12})$/.test(e[k])) throw Error('Use decimals from 0 to 1, up to 12 places.');
      e[k]=e[k]?Number(e[k]):null;
    }
    if((e.lower===null)!==(e.upper===null) || (e.lower!==null && e.lower>e.upper)) throw Error('Provide both interval limits in ascending order or leave both blank.');
    return e;
  }
  function csv(text) {
    const lines=text.trim().split(/\r?\n/);
    if(lines.length!==2 || lines[0]!==fields.join(',') || lines[1].includes('"') || lines[1].split(',').length!==fields.length) throw Error('Use the supplied CSV header and one unquoted row. Omit commas inside fields.');
    return evidence(Object.fromEntries(fields.map((k,i)=>[k,lines[1].split(',')[i]])));
  }
  function scan(raw,input) {
    const e=evidence(raw);
    if(typeof input!=='string'||!input.trim()) throw Error('Enter a result sentence.');
    const text=input.trim(), findings=[];
    function record(id,match,status,reason,keys) {
      findings.push({id,quote:match?.[0]||'',offset:match?.index??null,status,reason,
        source:e.source,fields:keys,values:keys.map(k=>e[k]),owner:'Author'});
    }
    const flag=(id,msg)=>record(id,null,'review',msg,[]);
    if(text.length>500 || /[!?;\n]|\.\s+\S|\b(no|not|without|neither|rather than|vs|versus|didn.t|than|except|compared|approximately|roughly|about|nearly|almost|over|under|more|fewer)\b|[≈<>≤≥~]/i.test(text)){
      flag('scope','Separate comparisons, negations, approximations or multiple statements for manual review.');
      return findings;
    }
    const settings=[...text.matchAll(/\b(?:internal|external)(?:ly)?\b/gi)];
    if(settings.length>1) flag('setting','Multiple validation references. Select a single result.');
    else if(settings.length){
      let m=settings[0],v=m[0].toLowerCase().replace(/ly$/,'');
      record('setting',m,e.setting==='unknown'?'unknown':v===e.setting?'match':'conflict',
        e.setting==='unknown'?'Validation setting is missing.': 'The selected evaluation is '+e.setting+'.',['setting']);
    }
    const counts=[...text.matchAll(/(?<![\w.,+\-])\d{1,9}\s+(?:(?:test|testing|cohort|total)\s+)?(?:patients?|images?)\b/gi)];
    if(counts.length>1 || (/\b(?:patients?|images?)\b/i.test(text)&&!counts.length)) flag('count','Use a single count and explicit unit.');
    else if(counts.length){
      let m=counts[0],n=parseInt(m[0]),image=/image/i.test(m[0]),cohort=/cohort|total/i.test(m[0]),
        test=/\btest(?:ing)?\b/i.test(m[0])||/\btest set\b/i.test(text);
      let key=image?'images':test?'testPatients':'patients';
      let state='unknown',why='Specify whether this count is for the cohort or test set.';
      if(!n|| (cohort&&test)) {state='review';why='Clarify the count and its population.';}
      else if(image&&test) why='No test image count is supplied.';
      else if(!image && !cohort && e.patients && n>e.patients){
        state='conflict';why='This exceeds the full patient cohort ('+e.patients+').'+(n===e.images?' It matches the image count.':'');key='patients';
      } else if(test||cohort) {
        state=e[key]===null?'unknown':e[key]===n?'match':'conflict';
        why=e[key]===null?'No count for this population. Ask the author.':'Source '+key+' = '+e[key]+'.';
      }
      record('count',m,state,why,[...new Set([key,'patients','images','testPatients'])]);
    }
    const metrics=[...text.matchAll(/\bAUROC\b/gi)];
    const val=/\bAUROC\s*(?:(?:of|was|is|=|:)\s*)?((?:\d+(?:\.\d+)?|\.\d+))(?![\w%]|\.\d|,\d|\s*%)/i.exec(text);
    if(metrics.length>1 || (metrics.length&&!val) || (val&&val[1].length>14)) flag('auroc','Use one decimal AUROC point estimate, without a percent sign.');
    else if(val) {
      const n=Number(val[1]),same=n===e.auroc;
      let why=e.auroc===null?'The point estimate is missing.':'The reported point estimate is '+e.auroc+'.';
      if(!same&&e.auroc!==null&&(n===e.upper||n===e.lower)) why+=' The claim uses an interval endpoint.';
      record('auroc',val,e.auroc===null?'unknown':same?'match':'conflict',why,['auroc','lower','upper']);
    }
    let rest=text;
    for (const f of findings.filter(f=>f.quote).reverse().sort((a,b)=>b.offset-a.offset))
      rest=rest.slice(0,f.offset)+' '+rest.slice(f.offset+f.quote.length);
    if(/\d/.test(rest)||!findings.length) flag('scope','Unparsed text or additional numbers require manual review.');
    return findings;
  }
  function audit(raw,original,revision='') {
    const e=evidence(raw),before=scan(e,original),after=revision.trim()?scan(e,revision):null;
    const changes=[];
    if(after) for(const id of new Set([...before,...after].map(f=>f.id))){
      const a=before.find(f=>f.id===id),b=after.find(f=>f.id===id);
      let state=!b?'omitted':!a?(b.status==='match'?'added match':'new concern'):
        b.status==='match'?(a.status==='match'?'unchanged match':'resolved'):
        a.status==='match'?'new concern':b.status==='conflict'?'unresolved':'needs evidence';
      if (id==='count' && state==='unresolved' && a.status==='conflict' && a.reason!==b.reason)
        state='changed conflict';
      changes.push({id,state});
    }
    return {version:'0.1.0',evidence:e,original:original.trim(),revision:revision.trim(),before,after,changes,
      limits:'Exact field checks only. Unchecked prose, source accuracy, split integrity and scientific validity require human review. No manuscript was modified.'};
  }
  return {fields,evidence,csv,scan,audit};
})();
if(typeof module!=='undefined') {
  module.exports=QuillRatio;
  if(require.main===module){
    const fs=require('node:fs');
    try{
      const [source,draft,edit]=process.argv.slice(2);
      if(!draft) throw Error('Usage: node check.js evidence.csv draft.txt [revision.txt]');
      const read=p=>fs.readFileSync(p,'utf8');
      console.log(JSON.stringify(QuillRatio.audit(QuillRatio.csv(read(source)),read(draft),edit?read(edit):''),null,2));
    }catch(err){console.error(err.message);process.exitCode=1;}
  }
}
