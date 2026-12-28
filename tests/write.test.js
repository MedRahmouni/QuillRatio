const {check}=require('../write/compare.js'),test=require('node:test'),assert=require('node:assert/strict');
for(const [name,a,b] of [
 ['Numbers and comparisons','p < .05','p > .05'],
 ['Negation and scope','Not all respondents','All respondents'],
 ['Author stance','We investigated','The study investigated'],
 ['Citations','Evidence [4, 6]','Evidence [4]'],
 ['Confidence and interpretation','may improve','improved'],
 ['Direction','lower score','higher score'],
 ['Units and population','30 visits','30 patients'],
 ['Status and commitments','analysis planned','analysis completed'],
 ['Quoted wording','“often”','“always”']]){
 test(name,()=>assert.ok(check(a,b).some(x=>x.name===name)));
}
test('protected phrase count',()=>assert.equal(check('RNA RNA','RNA','RNA')[0].left[0],'2 occurrence(s)'));
test('unchanged control',()=>assert.deepEqual(check('We counted 7 [4].','We counted 7 [4].'),[]));
test('empty input',()=>assert.throws(()=>check('','modified')));
