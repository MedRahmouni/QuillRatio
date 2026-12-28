'use strict';
const {selectedStatement:read,selectedValues:ok,selectedCues:cue}=require('./selected');
const verify=require('../skills/quillratio/scripts/verify'),single=require('../skills/quillratio/scripts/single');
const assert=require('node:assert/strict');
const classic=require('../write/priority');
const seed=[
 'The paired Student test yielded t(18) = -1.7, two-tailed p = .123.',
 'We report df=18 and t=-1.7, p=.123 (unadjusted, two-sided Student test).',
 'A two-sided Student’s t-test with 18 degrees of freedom gave t=-1.7 and p=.123.'
];
for(const s of seed){
 const v=read(s,verify,single);
 assert.deepEqual([v.status,v.t,v.df,v.p],['proposal','-1.7','18','.123']);
 assert.ok(ok(s,v.t,v.df,v.p));
 for(const add of [' (one-sided)',' using a permutation null',' and a different p','; p=.27',' with correction','\n',' instead',' adjusted',' sur le test',' 😀',' (unreported outcome)']){
  const text=s+add;
  assert.equal(read(text,verify,single).status,'review');
  assert.equal(ok(text,v.t,v.df,v.p),false)
 }
}
for(const [x,y] of [['The dosage was 2 mg','The dosage was 2 g'],['Visits after week 5','Visits before week 5'],['Work in children','Work in adults'],['Work in 2 sites','Work in all sites']])assert.ok(cue(x,y,classic).length);
for(const [x,y] of [['We measured 180 seconds.','We measured 3 minutes.'],['Demand decreased by 8 percent','Demand fell by 8%'],['X may explain the change','X might explain the change']])assert.ok(!cue(x,y,classic).length);
console.log('Validation: 3 mappings, 33 withheld perturbations, 4 changed and 3 equivalent checks passed. Implementer authored.');
