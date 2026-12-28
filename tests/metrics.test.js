const v=require('../skills/quillratio/scripts/verify.js'),test=require('node:test'),a=require('node:assert/strict');
const csv='source,metric,value,level,low,high\n';
for(const k of ['accuracy','sensitivity','specificity','dice','iou','f1','auroc']){
 test(k+' paired control and discrepancy',()=>{
 const rows=csv+'A,'+k+',0.8,95%,.71,.89';
 const name=k==='f1'?'F1-score':k;
 const f=v.run(rows,name+' 80% (95% CI 71%–89%)\n'+name+' 0.9 (90% CI 0.7-0.9)');
 a.deepEqual(f.map(x=>x.status),['match','match','conflict','conflict']);
 a.equal(f[3].line,2);
 a.equal(v.run(csv,k+' .7')[0].status,'unknown');
 }) }
test('binary matrix and empty classes',()=>{
 const r=v.matrix(16,4,1,19);
 a.deepEqual(r,{accuracy:.875,sensitivity:.8,specificity:.95,dice:32/37,iou:16/21,f1:32/37});
 a.equal(v.matrix(0,0,0,10).sensitivity,null);
 a.throws(()=>v.matrix(-1,0,0,0));
});
test('compare threshold, inequalities and abstain on ambiguous claims',()=>{
 const s=csv+'A,p,.08,,,\nB,alpha,.05,,,';
 for(const [t,x] of [['p<0.05','conflict'],['p > .05','match'],['significant p=.08','conflict'],['not statistically significant p=.08','match'],['significant','review'],['clinically significant p=.08','review']])a.equal(v.run(s,t).at(-1).status,x);
 a.equal(v.run(s.replace('.08','.05'),'significant p=.05').at(-1).status,'review');
});
test('refuse ambiguous evidence',()=>{
 for(const line of ['A,accuracy,85,,,','A,f1,.5,95%,0.6,.4','A,p,.1,,,\nA,p,.2,,,','A,f1,.5,,.4,.6'])a.throws(()=>v.parse(csv+line));
});
test('sample flags four literal discrepancies',()=>{
 const read=n=>require('fs').readFileSync('examples/'+n,'utf8');
 a.deepEqual(v.run(read('metrics.csv'),read('manuscript.txt')).filter(x=>x.status==='conflict').map(x=>x.metric),['sensitivity','specificity','auroc','p']);
});
