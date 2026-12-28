const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const q=require('../skills/quillratio/scripts/check.js');
const read=p=>fs.readFileSync('examples/'+p,'utf8');
const csv=read('evidence.csv'),e=q.csv(csv),a=read('draft.txt'),b=read('revision.txt');
const status=(text,over={})=>q.scan({...e,...over},text).map(x=>x.status).join(',');
test('three false claims become two corrections and one unsupported claim',()=>{
 const r=q.audit(e,a,b);
 assert.equal(status(a),'conflict,conflict,conflict');
 assert.deepEqual(r.changes.map(x=>x.state),['resolved','needs evidence','resolved']);
 assert.equal(r.after[1].values[0],null);
 for(const f of r.before)assert.equal(r.original.slice(f.offset,f.offset+f.quote.length),f.quote);
});
test('a changed denominator can still be wrong',()=>{
 const r=q.audit({...e,testPatients:60},a,b);
 assert.equal(r.changes[1].state,'changed conflict');
 assert.equal(q.audit({...e,testPatients:60},a,b.replace('240','60')).changes[1].state,'resolved');
});
test('a new unsupported denominator is visible',()=>assert.equal(q.audit(e,'Internal validation achieved AUROC 0.84.',b).changes.find(x=>x.id==='count').state,'new concern'));
test('deletion cannot close a count issue',()=>assert.equal(q.audit(e,a,'Internal validation achieved AUROC 0.84.').changes[1].state,'omitted'));
test('cohort and total image controls',()=>{
 assert.equal(status('240 cohort patients'),'match');assert.equal(status('960 total images'),'match');
 assert.equal(status('240 patients'),'unknown');assert.equal(status('960 test images'),'unknown');
});
test('do not infer setting or metric from missing evidence',()=>{
 assert.equal(status('Internal validation achieved AUROC 0.84.',{setting:'unknown',auroc:null}),'unknown,unknown');
});
test('reject invalid source rows',()=>{
 for(const v of [{patients:-1},{patients:10,testPatients:11},{lower:.95},{upper:null},{auroc:'1.01'},{setting:'mixed'},{source:' '},{images:'1.4'}])
 assert.throws(()=>q.evidence({...e,...v}));
 assert.throws(()=>q.csv(csv+'\nanother row'));
 assert.throws(()=>q.csv(csv.replace('patients','subjects')));
});
test('do not treat zero as missing',()=>assert.equal(status('AUROC 0.',{auroc:0,lower:null,upper:null}),'match'));
test('ambiguous sentences require manual review',()=>{
 for(const text of ['AUROC 84%','No external validation','AUROC 0.84 and AUROC 0.85','AUROC 0.84 vs 0.75','AUROC 0.84. External data.','AUROC 0.84 (95% CI 0.78–0.90)','External and internal validation','960 images from 240 patients','Accuracy was 0.84.','AUROC < 0.85'])assert.ok(status(text).includes('review'),text);
});
test('empty draft and malformed input fail closed',()=>{assert.throws(()=>q.audit(e,' '));assert.throws(()=>q.csv(''));});
test('same input produces same report',()=>assert.deepEqual(q.audit(e,a,b),q.audit(e,a,b)));
test('standalone browser build includes current checker',()=>assert.ok(fs.readFileSync('QuillRatio.html','utf8').includes(fs.readFileSync('skills/quillratio/scripts/check.js','utf8').trim())));
