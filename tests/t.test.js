const test=require('node:test'),a=require('node:assert/strict'),v=require('../skills/quillratio/scripts/verify.js');
const check=s=>v.run('source,metric,value,level,low,high',s).find(f=>f.metric==='t-test')?.status;
test('two-sided t with negative statistic and rounded p',()=>a.equal(check('Two-sided t(38) = -2.31, p = .026'),'match'));
test('unadjusted t mismatch',()=>a.equal(check('Two-sided unadjusted t(35) = 1.11, p = .003'),'conflict'));
test('avoid assuming a test direction or adjustment',()=>{
 for(const x of ['One-sided','Two-sided adjusted','Two-sided Bonferroni',''])a.equal(check(x+' t(35) = 1.11, p = .003'),'review');
});
test('invalid df and p',()=>{a.equal(check('Two-sided t(0) = 2.4, p = .08'),'review');a.equal(check('Two-sided t(2) = 2.4, p = .000'),'review')});
test('two-sided symmetry and boundaries',()=>{a.equal(v.twoSided(0,1),1);a.ok(Math.abs(v.twoSided(1,1)-.5)<1e-12);a.equal(v.twoSided(2,27),v.twoSided(-2,27))});
test('printed bounds, ambiguity and mixed methods',()=>{
 for(const [op,status] of [['<','conflict'],['<=','conflict'],['>','match'],['>=','match']])
   a.equal(check('Two-sided T (1) = 1.00; p '+op+' .20'),status);
 a.equal(check('Two-sided t(1) = 1.00, p < .50'),'review');
 for(const method of ['one-sided','adjusted','permutation'])
   a.equal(check('Two-sided tests and '+method+' tests.\nResults t(1) = 1.00, p = .01'),'review');
});
