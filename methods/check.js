'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=require('../skills/quillratio/scripts/verify'),one=require('../skills/quillratio/scripts/single');
const base=require('../intl/confirmed'),old=require('../intl/revised'),prior=require('../write/priority'),literal=require('../write/compare').check;
const {selectedStatement:read,selectedValues:approve,selectedCues:flag}=require('./selected');
const plain='Unadjusted two-sided t(23) = 1.04, p = 0.3091.';
const grammar="A two-sided Student's t-test yielded t(23) = 1.04 and p = 0.3091.";
for(const example of [plain,grammar,grammar.replace('0.3091','3.091e-1'),grammar.replace('1.04','−1.04')]){
 const result=read(example,engine,one);
 assert.equal(result.status,'proposal',example);
 assert.equal(approve(example,result.t,result.df,result.p),true);
 assert.equal(approve(example,result.p,result.df,result.t),false)
}
assert.ok(approve('Unadjusted two-sided test of a score gave t(23) = 1.04, p = 0.3091.','1.04','23','0.3091'));
for(const bad of ['Welch','resampled','bootstrap','adjusted','one-sided','Bayesian','normal','unrelated','not','one-tailed','alternative','second endpoint','versus','α','tab\n','sequential','99% CI','fdr','Holm']){
 for(const source of [plain,grammar])for(const report of [source+' '+bad,bad+' '+source,source.replace('p =',bad+' p =')]){
  assert.equal(read(report,engine,one).status,'review',report);
  assert.equal(approve(report,'1.04','23','0.3091'),false,report)
 }
}
for(const bad of ['1,04','1.04e-3','1.04±0.3','1.04, p=.02','١٫٠٤'])assert.equal(read(plain.replace('1.04',bad),engine,one).status,'review');
for(const [a,b] of [['Scores rose by 4 points.', 'Scores rose to 4 points.'],['Reported a mean of 1.3 mm','Reported a median of 1.3 mm'],['They suggest an association','They establish a causal link'],['Grade [17]','Grade [12]']])assert.ok(flag(a,b,prior).length);
assert.ok(flag('One dose','1 dose',prior,'One').includes('Protected phrase'));
assert.ok(!flag('1 day','24 hours',prior).length);
assert.ok(!flag('After 2.0 weeks','Following 14 days',prior).length);
const {edits,rows,spot}=JSON.parse(fs.readFileSync(0,'utf8'));
const mapping=rows.map(({text,t,df,p})=>[0,1].map(version=>{
 const result=(version?read:base.fixedStatement)(text,engine,one);
 const manual=version?approve:base.sourceValues;
 const proof=manual(text,t,df,p);
 const offered=result.status!=='review';
 const {t:stat,p:prob,df:deg}=result;
 const wrong=offered&&(stat!==t||prob!==p||deg!==df);
 const confirmed=offered&&manual(text,stat,deg,prob);
 const parsed=confirmed?one('Unadjusted two-sided t('+deg+') = '+stat+', p = '+prob,engine):{status:'review'};
 return {proposed:offered?JSON.stringify([stat,deg,prob]):'',wrong,manual:proof,conditional:parsed.status}
}));
const alerts=edits.map(({before:a,after:b})=>[old.guardedCues(a,b,prior),flag(a,b,prior),literal(a,b).map(x=>x.name)]);
const arithmetic=spot.map(({t,df})=>engine.twoSided(t,df));
process.stdout.write(JSON.stringify({mapping,alerts,arithmetic}));
