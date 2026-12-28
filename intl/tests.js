'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs');
const {skills,roles,packs}=require('../finder/build')();
const lex=Object.fromEntries(fs.readFileSync('intl/skills.txt','utf8').trim().split(/\r?\n/).map(l=>[l.split('|')[0],l.split('|').slice(1)]));
const find=require('./discover')(skills,lex,require('./related')(skills,lex,require('../finder/search')(skills),require('./rank')));
const engine=require('../skills/quillratio/scripts/verify'),extract=require('../skills/quillratio/scripts/single');
const {guardedCues,revisedMapping}=require('./revised'),strict=require('./scientific'),prior=require('../write/priority');
const map=s=>revisedMapping(s,engine,extract,strict);
test('Deployed prefill is closed and source transcription preserves the signed tokens',()=>{
 const {fixedStatement,sourceValues}=require('./confirmed');
 assert.equal(fixedStatement('Unadjusted two-sided t(23) = 1.04, p = 0.3091.',engine,extract).status,'match');
 for(const invalid of ['Unadjusted two-sided t(23) = 1.04, p = .03 from a different analysis','Unadjusted two-sided t(23) = 1.04. p = .03','Two-sided unadjusted t=1, t=2, p=.02','Two-sided unadjusted df=2,p=0,t=3']){
  assert.equal(fixedStatement(invalid,engine,extract).status,'review')
 }
 const x='Unadjusted two-sided test yielded t(23) = -1.04, p = 0.3091.';
 assert.ok(sourceValues(x,'-1.04','23','0.3091'));
 assert.ok(!sourceValues(x,'1.04','23','0.3091'));
 assert.ok(!sourceValues(x.replace('unadjusted','adjusted').replace('Unadjusted','Adjusted'),'-1.04','23','0.3091'))
});
test('All exact IDs survive. Localized titles and all routes resolve.',()=>{
 let count=0;
 for(const s of skills){
  for(const row of [s,...s.prompts]){
   const a=find(row.id,'Student',{},'ar')[0];
   assert.equal(a.s.id,s.id);if(row.title)assert.equal(a.task.id,row.id);count++
  }
  assert.match(roles[s.suite].Student,/stop/i);
  for(const [l,i] of [['fr',0],['ar',1]])assert.equal(find(lex[s.id][i],'Researcher',{},l)[0]?.s.id,s.id,s.id+' '+l);
 }
 assert.equal(count,651);
 for(const p of packs)for(const steps of Object.values(p.routes)){
  assert.equal(steps.length,5);
  for(const id of steps)assert.ok(lex[id]);
 }
});
test('Accents, mixed scripts, eastern digits and contextual results',()=>{
 const ids=(q,l)=>find(q,'Researcher',{},l).map(r=>r.s.id);
 assert.deepEqual(ids('Évaluer la nouveauté','fr'),ids('Evaluer la nouveaute','fr'));
 assert.equal(ids('S٤٥','ar')[0],'S45');
 assert.ok(ids('تدريب اختبار train validation split','ar').includes('S38'));
 assert.ok(ids('grammer tense','en').includes('W38'));
 assert.equal(find('WP001','Student',{prefer:['T35']},'ar')[0].task.id,'WP001')
});
test('Reject conflicting outcomes and unsupported formats. Allow one row.',()=>{
 for(const s of ['unadjusted two-sided t(23) = 1.04. The second outcome p=0.3091','Unadjusted two-sided t(23)=1.04, adjusted p=.1','Two-sided t(23)=1.04, p=.30','unadjusted two-sided t(23)=1.04 et p = .35','unadjusted two-sided t(23) = 1.04, p < .05','one-sided unadjusted t(23)=1.04, p=.32','unadjusted two-sided t(23) = 1.04, p = ٠٫٣','Unadjusted two-sided\ndf|t|p\n23|1.04|-\n24|1.05|.22'])assert.equal(map(s).status,'review',s);
 assert.equal(map('unadjusted two-sided\ndf|t|p\n23|1.04|0.3091').status,'match');
 assert.equal(map('unadjusted two-sided t(23) = 1.04, p = 0.01').status,'conflict')
});
test('Perfect transcription is a calculator control only, separate from recognition',()=>{
 let count=0;
 for(const set of ['./../trials/reference.json','./../trials/second/reference.json']){
  for(const v of require(set))for(const key of ['p','conflict']){
   const row=extract('Unadjusted two-sided t('+v.df+') = '+v.t+', p = '+v[key],engine);
   assert.equal(row.status,key==='p'?'match':'conflict');count++
  }
 }
 assert.equal(count,24)
});
test('Protected text survives normalization in literal and priority checks',()=>{
 const a='“Alpha” in 8 mg [4]، احتمال',b='“alpha” in 8 mg [4]، يقين';
 assert.ok(guardedCues(a,b,prior,'احتمال').includes('Protected phrase'));
 assert.ok(require('../write/compare').check(a,b,'احتمال').some(x=>x.name.includes('احتمال')));
 assert.equal(guardedCues('Rate 2.0','Rate 2',prior).length,0)
});
