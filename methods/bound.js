'use strict';
// Additional post-evaluation safety restriction. No prose between or after
// the three labeled fields. Require explicit adjustment even for transcription.
function boundValues(text,t,df,p){
 const candidate=typeof module==='object'?require('./selected').selectedValues:selectedValues;
 if(!candidate(text,t,df,p)||!/\bunadjusted\b/i.test(text))return false;
 const s=text.toLowerCase().replace(/−/g,'-').replace(/‑/g,'-').replace(/’/g,"'")
  .replace(/\btwo[ -](?:tailed|sided)\b/g,'two-sided').replace(/\bdegrees of freedom\b/g,'df')
  .replace(/\b([pt])[ -](?:value|statistic)\b/g,'$1').trim().replace(/\.$/,'')
  .replace(/(?: *[,;(] *)(?:two-sided,? unadjusted|unadjusted,? two-sided)\)?$/,'')
  .replace(/\s+/g,' ');
 const fields=s.search(/\b(?:t|df|p) *(?:=|:|was |is |\()/);
 if(fields<0)return false;
 return !s.slice(fields).replace(/\b(?:t|df|p|was|is|and)\b/g,'').replace(/[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?/g,'').replace(/[, ():;=]/g,'');
}
if(typeof module!=='undefined')module.exports=boundValues;
