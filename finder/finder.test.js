const test=require('node:test'),assert=require('node:assert/strict');
const {skills,roles}=require('./build')(), find=require('./search')(skills);
test('all catalog IDs, names, prompt IDs and titles resolve to their intended entries',()=>{
 assert.equal(skills.length,166);
 for(const s of skills){
  for(const q of [s.id,s.name])assert.equal(find(q)[0]?.s.id,s.id,q);
  for(const p of s.prompts){
   for(const q of [p.id,p.title])assert.equal(find(q)[0]?.task?.id,p.id,q);
  }
 }
});
test('three role profiles, complete suites and no fabricated results',()=>{
 for(const role of ['Researcher','Professor','Student']){
  const rows=find('',role);
  assert.equal(rows.length,166);
  assert.ok(rows.every(r=>roles[r.s.suite][role]));
  assert.equal(rows.flatMap(r=>r.s.prompts).length,485);
  assert.deepEqual(find('zzqxyzq',role),[]);
 }
});
const tasks={
 'plan a lesson on economics':'T16','quiz me':'T05','create a quiz':'T22',
 'Design a rubric':'T26','Find a research gap':'S07','Improve my abstract':'W07',
 'Prepare my defense':'W60','Give me a hint':'T07','check p values':'quillratio',
 'peer review my manuscript':'quillratio-review','reply to reviewers':'W51',
 'write a literature review':'W15','explain a concept':'T01','study design':'S27',
 'check references':'S45','help me plan a systematic review':'S17',
 'how many participants do I need':'S36','data leakage':'S38','abstrcat':'W07',
 'historical letters':'S33','explain a theorem':'S43','give feedback on student essays':'T28',
 'choose my research topic':'S06','help me with a grant application':'W56',
 'which journal should I submit my paper to':'W45','mock viva':'T39',
 'how do I find a gap in the literature on public health':'S07',
 'journal club':'T45','figure caption':'W41','compare drafts':'W39'
};
for(const [q,id] of Object.entries(tasks))test(q,()=>assert.equal(find(q)[0]?.s.id,id));
