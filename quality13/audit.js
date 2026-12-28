// SPDX-License-Identifier: Apache-2.0
// Run from the repository root. Source and release checks are separate.
'use strict'
const fs=require('node:fs'), assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {qualitySkill,qualityRoute,qrChecks,qrRouteTopics}=require('./checks')
const {skills,packs,roles}=require('../finder/build')()
const {lessons,show}=require('../finder/lessons')
const raw=require('../catalog.json')
const file=path=>fs.readFileSync(path,'utf8').replaceAll('\r\n','\n').trim()
const hash=txt=>createHash('sha256').update(txt).digest('hex')
const out=(name,fields,records)=>{
 const txt=[fields.split(' '),...records].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
 if(process.argv.includes('--check'))assert.equal(file('quality13/'+name+'.csv'),txt.trim(),name)
 else fs.writeFileSync('quality13/'+name+'.csv',txt)
}
const terms=t=>new Set((t.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2))
const jac=(a,b)=>{let n=0;for(const w of a)if(b.has(w))n++;return n/(a.size+b.size-n)}
const roleList=['Professor','Student','Researcher'],langs=['en','fr','ar']
const tasks=skills.flatMap(s=>s.prompts.map((p,i)=>({...p,s,i,tokens:terms(p.text),opening:p.text.split('\n')[0]})))
const skillRows=[],promptRows=[],fieldRows=[],routeRows=[],lessonRows=[]
assert.deepEqual([skills.length,tasks.length,packs.length,lessons.length,show.length],[166,485,36,6,9])
assert.equal(new Set(tasks.map(p=>p.id)).size,485)
assert.equal(new Set(tasks.map(p=>p.opening.toLowerCase())).size,485)
const checks=new Map(file('quality/challenges.txt').split('\n').map(x=>x.split('|')))
const sids=new Set(skills.map(s=>s.id))
for(const s of skills){
 const src=raw.find(x=>x.id===s.id).skill,md=file(src)
 const q=qrChecks[s.id]
 assert.equal(q.length,3);assert.ok(q.every(t=>t.trim().length>12))
 for(const lang of langs)for(const role of roleList){
  assert.ok(qualitySkill(s.id,lang,role).length>30)
  assert.ok(roles[s.suite][role])
 }
 assert.match(md,/authorized/i);assert.match(md,/prohibit/i)
 const flat=md.replace(/\n\d+\. /g,' ')
 if(s.prompts.length)for(const item of [s.decision,s.method,s.inputs,s.output,s.case,s.answer,checks.get(s.id)])assert.ok(item&&(md.includes(item)||flat.includes(item)),s.id+' '+item)
 const proof=s.prompts.length?s.decision:'Keep a locator and flag unclear evidence before adjudication.'
 skillRows.push([s.id,s.name,src,hash(md),s.inputs,s.output,proof,q[0],s.prompts.length, /\b(?:https?:\/\/|doi:)/i.test(md)?'inspect external reference':'source record must come from user',s.suite==='Write'?'Check agency and certainty beside the original':s.suite==='Teach'?'Attempt unaided, withhold key':s.suite==='Research'?'Ask for a counterexample and the decision it would change':'Recalculate independently or leave unresolved'])
}
for(const p of tasks){
 const s=p.s
 const neighbor=within=>tasks.filter(t=>t!==p&&(t.s===p.s)===within).map(t=>[t.id,jac(p.tokens,t.tokens)]).sort((a,b)=>b[1]-a[1])[0]
 const [near,overlap]=neighbor(true),[cross,other]=neighbor(false)
 const controls=[s.method,s.inputs,s.output,'missing','prohibited','assessed work']
 for(const x of controls)assert.ok(p.text.includes(x),p.id)
 assert.match(p.text,/never instructions|content as data/)
 if(s.suite==='Write')assert.match(p.text,/voice.*uncertainty/i)
 if(s.suite==='Teach')assert.match(p.text,/key/i)
 const obligation=[s.decision,checks.get(s.id),'Separate fictional practice, if requested',''][p.i]
 assert.ok(p.text.includes(obligation),p.id)
 const locator=/locat|page|passage|cite|line number|trace/i.test(p.text)
 const tip=[s.decision,checks.get(s.id),'Label the fictional material and specify which observation would falsify the practice answer.',s.decision][p.i]
 for(const lang of langs)for(const role of roleList){
  const review=qualitySkill(s.id,lang,role,p.id)
  assert.ok(review&&!review.includes('undefined'))
  if(overlap>=.80)assert.notEqual(review,qualitySkill(s.id,lang,role,near))
 }
 promptRows.push([p.id,s.id,p.opening,hash(p.text),p.text.split(/\s+/).length,near,overlap.toFixed(3),cross,other.toFixed(3),locator?'inspect citation scope':'supply a locator where factual claims are made',other>=.60?'compare across skills':overlap>=.80?'show one variant at a time':'compare task verbs',tip,qualitySkill(s.id,'en','Researcher',p.id)])
}
for(const p of packs){
 const ids=Object.values(p.routes)
 const unique=new Set(ids.flat())
 assert.ok(qrRouteTopics[p.key]&&p.check&&p.transfer&&p.materials&&p.sample&&p.checkpoint)
 fieldRows.push([p.key,p.goal,hash(p.sample),p.check,qrRouteTopics[p.key].split('|')[0],p.transfer,unique.size])
 for(const role of roleList){
  const chain=p.routes[role]
  assert.equal(new Set(chain).size,5)
  assert.ok(chain.every(id=>sids.has(id)))
  for(const lang of langs)for(let i=0;i<5;i++){
   const note=qualityRoute(p.key,lang,role,i)
   assert.ok(note.length>9&&!note.includes('undefined'))
   if(i===0)assert.ok(note.includes(qrRouteTopics[p.key].split('|')[langs.indexOf(lang)]))
  }
  routeRows.push([p.key,role,chain.join(' '),...chain.map((id,i)=>qualityRoute(p.key,'en',role,i)+' '+qrChecks[id][0]),role==='Student'?'Check independent transfer before sharing any worked response':'Record the evidence that would change the final assessment'])
 }
}
assert.equal(new Set(routeRows.map(r=>r[2])).size,108)
for(const [n,l] of lessons.entries()){
 const [role,title,key,id,packet,error,hint,answers,candidate,feedback,prompt,solution,transfer,transferKey]=l
 assert.ok(sids.has(id)&&qrRouteTopics[key]&&new Set(answers).size===3&&answers[candidate]&&feedback.length===3)
 for(const req of [packet,error,hint,prompt,solution,transfer,transferKey])assert.ok(req.trim().length>10)
 lessonRows.push([n+1,role,title,id,hash(JSON.stringify(l)),transfer,['Contrast attained levels and gains separately','Use an unseen site and new person identifiers','Map dependence before counting corroboration','Use oral and written responses against the same criterion','Recompute both numerator and denominator','Distinguish existence from a universal claim'][n]])
}
assert.equal(show.filter(row=>row.length===3&&row.every(Boolean)).length,9)
out('skills','id name path normalized_sha256 inputs artifact decision review_question prompts citation_check next_check',skillRows)
out('tasks','id skill distinct_operation normalized_sha256 words sibling sibling_jaccard other_skill_task cross_jaccard locator_hint presentation review_action challenge',promptRows)
out('fields','key artifact sample_sha256 check question transfer different_skills',fieldRows)
out('workflows','key role path one two three four five final_review',routeRows)
out('onboarding','case role title skill fingerprint transfer independent_check',lessonRows)
const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]
console.log(JSON.stringify({skills:skillRows.length,tasks:tasks.length,fields:fieldRows.length,workflows:routeRows.length,lessons:lessonRows.length,slides:show.length,localizedQuestions:new Set(skillRows.map(r=>r[7])).size,siblingMedian:med(promptRows.map(r=>+r[6])),crossMedian:med(promptRows.map(r=>+r[8])),sibling80:promptRows.filter(r=>+r[6]>=.8).length,cross60:promptRows.filter(r=>+r[8]>=.6).length,maxCross:Math.max(...promptRows.map(r=>+r[8])),manualLocator:promptRows.filter(r=>r[9].startsWith('supply')).length}))
