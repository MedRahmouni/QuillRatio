const test=require('node:test'),assert=require('node:assert/strict'),verify=require('../skills/quillratio/scripts/verify');
const header='source,metric,value,level,low,high\n';
function t(text){return verify.run(header,text).filter(x=>x.metric==='t-test')}
for(const report of ['t = 1.00, df = 1, p = .500','t = 1.00 on 1 degrees of freedom, p = .500','p = .500 (t = 1.00, df = 1)','t [1 df] = 1.00; p=.500','*t*(1) = 1.00, *p* = .500','t(1) = 1.00,\np = .500','t(1) = 1.00 (p = 5.00e-1)']){
 test('Cauchy identity and changed tail for '+report,()=>{
  const prefix='Unadjusted two-sided t test. ';
  const [base]=t(prefix+report);
  assert.equal(base.status,'match');
  assert.ok(report.includes(base.quote));
  assert.equal(t(prefix+report.replace('.500','.101').replace('5.00e-1','1.01e-1'))[0].status,'conflict');
  assert.equal(t('One-sided t test. '+report)[0].status,'review');
 });
}
test('do not assign a single external p to comparisons on separate lines',()=>{
 const f=verify.run(header+'A,p,.02,,,','p=.02\np=.40');
 assert.deepEqual(f.map(x=>x.status),['review','review'])
});
test('reject unrelated two-sided statements and mixed directions',()=>{
 for(const body of ['Two-sided confidence intervals.\nt(1) = 1.00, p = .01','We used one-sided tests.\nTwo-sided t(1) = 1.00, p = .01','Not a two-sided t test. t(1) = 1.00, p = .01'])assert.equal(t(body)[0].status,'review')
});
test('unlinked p and statistics do not become a matched result',()=>{
 const body='Unadjusted two-sided t test. t = 1.00, df = 1.\nAnother outcome p = .50';
 assert.deepEqual(t(body),[]);
 assert.ok(verify.run(header,body).some(x=>x.metric==='coverage'&&x.status==='review'))
});
test('report a coverage gap for a t statistic in prose',()=>{
 const body='Unadjusted two-sided t test gave a t statistic of 1.00 with unknown degrees of freedom (p = .010).';
 assert.deepEqual(t(body),[]);
 assert.ok(verify.run(header,body).some(x=>x.metric==='coverage'&&x.status==='review'))
});
test('percentage rounding versus a materially different estimate',()=>{
 const s=header+'A,accuracy,.8749,,,';
 assert.deepEqual(verify.run(s,'Accuracy 87%\nAccuracy 81%').map(x=>x.status),['review','conflict'])
});
test('do not accept truncated or invalid probability fields',()=>{
 for(const report of ['t(1) = 1.0, p=.02%','t(1) = 1.0, p=2.3','t(1) = 1.0, p=0.0','t(1.5) = 1.0, p=.02'])assert.ok(verify.run(header,'Two-sided '+report).some(x=>x.status==='review'))
});
test('published draft signals reproduce the original alerts on independent examples',()=>{
 const original=require('../audit/compare011'),now=require('../write/compare');
 for(const row of require('node:fs').readFileSync('audit/edits.tsv','utf8').trim().split(/\r?\n/)){
  const [,a,b]=row.split('\t');assert.deepEqual(now.check(a,b),original.check(a,b))
 }
});
test('each skill retains a distinct decision check and a complete role boundary',()=>{
 const {skills,roles,packs}=require('../finder/build')();
 const dirs=skills.filter(s=>s.prompts.length);
 assert.equal(new Set(dirs.map(s=>s.decision)).size,164);
 for(const s of dirs){
  assert.ok(s.decision.length>40);
  assert.ok(s.prompts[0].text.includes(s.decision));
  assert.ok(/prohibit/i.test(roles[s.suite].Student));
  assert.ok(s.prompts.every(p=>!p.text.includes('?.')))
 }
 assert.equal(new Set(packs.map(p=>p.checkpoint)).size,36)
})
