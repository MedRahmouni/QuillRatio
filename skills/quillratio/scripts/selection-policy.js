'use strict';
// Post-test UI restriction. Do not use the underlying extractor as an autonomous decision.
function screenSelection(text,engine,extract){
 const unsafe=/[!?;]\s+[A-Za-z]{3,}\b(?!\s*[=:])|\.\s+[^\d\s]|\b(?:whereas|but|instead|while|although|however|versus|other|also|and then|comparisons|tests|outcomes|contrasts|groups of tests|sensitivity analys\w*|rank test|Levene|separately)\b/i;
 // A preceding methods sentence may describe the test. The three values themselves must stay together.
 const span=text.match(/\d[\s\S]*\d/)?.[0]||text;
 if(unsafe.test(span)||/[\r\n|]/.test(span))
  return {status:'review',reason:'Select just one sentence from one comparison. Check separate clauses, outcomes and rows manually.'};
 return extract(text,engine);
}
if(typeof module!=='undefined')module.exports=screenSelection;
