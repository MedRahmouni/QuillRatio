const {test}=require('node:test'),assert=require('node:assert/strict');
const v=require('../skills/quillratio/scripts/verify'),header='source,metric,value,level,low,high';
const priority=require('../write/priority'),{skills}=require('../finder/build')(),find=require('../finder/search')(skills);
test('a concept entry per skill, identified by stable key',()=>{
 assert.deepEqual(new Set(require('../finder/concepts').map(r=>r[0])),new Set(skills.map(s=>s.id)))
});
test('context changes suggestions but cannot manufacture lexical matches or override a direct ID',()=>{
 const p={prefer:['S44','T09']};
 assert.ok(p.prefer.includes(find('','Researcher',p)[0].s.id));
 assert.equal(find('WP001','Student',p)[0].s.id,'W01');
 assert.deepEqual(find('xzqwvmxy','Professor',p),[])
});
for(const example of ['3 of 8 (37.5%)','1 out of 3 (33%)','1 of 3 (33.3%)']){
 test('raw fraction · '+example,()=>assert.equal(v.run(header,example)[0].status,'match'))
}
test('out of scale, missing denominator and adjusted proportions require review',()=>{
 for(const s of ['1 of 0 (60%)','3 of 4 (150%)','Weighted 2 of 8 (30%)'])assert.equal(v.run(header,s)[0].status,'review');
 assert.equal(v.run(header,'3 of 4 (50%)')[0].status,'conflict')
});
for(const s of ['t statistic of 1.00 with 1 degree of freedom (p = .500)','t = 1.00 (df = 1, p = .500)','t(1)=1.00 p-value=.500','df: 1\nTest statistic: t = 1.00\nP = .500','p value was .500 (t(1) = 1.00)']){
 test('local t coverage · '+s,()=>{
  const match=text=>v.run(header,text).filter(x=>x.metric==='t-test');
  const report='Unadjusted two-sided t test.\n'+s;
  assert.deepEqual(match(report).map(x=>x.status),['match']);assert.ok(report.includes(match(report)[0].quote));
  assert.equal(match(report.replace('.500','.123'))[0].status,'conflict');
  assert.equal(match('One-sided test.\n'+s)[0].status,'review')
 })
}
test('high risk change · endpoint, certainty, causal interpretation, quotation or protected phrase',()=>{
 for(const x of [['It rose by 2','It rose to 2'],['It may fall','It will fall'],['Height was associated with growth','Height caused growth'],['“four”','“three”'],['ABC','abc','ABC']])assert.ok(priority(...x).length);
 for(const x of [['2 km','2000 metres'],['48 hours','2 days'],['Papers included','Included papers']])assert.deepEqual(priority(...x),[])
});

test('author selection demands an exact, explicitly unadjusted single comparison',()=>{
 const single=require('../skills/quillratio/scripts/single');
 for(const x of ['One-sided t(1)=1.00, p=.010','Two-sided t(1)=1.00, p=.010','Unadjusted two-sided t(1)=1.00, p<.010','Unadjusted two-sided t(1)=1.00, p=.010, p=.011'])assert.equal(single(x,v).status,'review');
 assert.equal(single('Unadjusted two-sided t(1)=1.00, p=.010',v).status,'conflict')
})

test('post-test UI blocks unsafe comparison joins on all saved negative controls',()=>{
 const screen=require('../skills/quillratio/scripts/selection-policy'),extract=require('../skills/quillratio/scripts/single');
 for(const r of require('../replication/external.json').filter(x=>x.bad===null))assert.equal(screen(r.text,v,extract).status,'review')
})
