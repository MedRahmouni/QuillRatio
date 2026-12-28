const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8').replaceAll('\r\n','\n');
function catalog(){
 const guide=new Map(read('finder/guide.txt').trim().split(/\r?\n/).map(line=>{
  const [id,desc,tags]=line.split('|');return [id,{desc,tags}]
 }));
 let entries=new Map(),roles={};
 for(const [dir,suite] of [['library','Research'],['write','Write'],['teach','Teach']]){
  const data=JSON.parse(read(dir+'/catalog.json'));
  roles[suite]=data.roles;
  for(const skill of data.skills)entries.set(skill.id,{...skill,suite});
 }
 roles.Check={Researcher:'Review only material I am authorized to share. State uncertainty and leave final decisions to me.',Professor:'Use a fictional or authorized teaching case. Separate questions for learners from instructor notes. Do not grade or infer misconduct.',Student:'If course rules prohibit help, stop without hints. Tutor mode overrides the deliverable. Ask just one diagnostic question, then wait for my attempt. Give hints without doing assessed work.'};
 const skills=JSON.parse(read('catalog.json')).map(row=>{
  const s=entries.get(row.id)||{...row,suite:'Check',inputs:row.name==='Verify'?'authorized results, source table and statistical context':'authorized manuscript and supporting materials',output:'findings with evidence, uncertainty and suggested repairs',instructions:read(row.skill).split('---').slice(2).join('---').trim()};
  const {rubric,exercise,slug,...item}=s;
  if(!guide.get(row.id)?.tags||s.prompts.map(p=>p.id).join()!==row.prompts.join())throw Error(row.id);
  return {...item,...guide.get(row.id)};
 });
 if(skills.length!==166||skills.flatMap(s=>s.prompts).length!==485)throw Error('Update inventory');
 const keys=new Map(read('finder/checkpoints.txt').trim().split(/\r?\n/).map(l=>l.split('|')));
 const packs=[];
 const samples=new Map(read('finder/samples.txt').trim().split(/\r?\n/).map(line=>line.split('|')));
 let group;
 for(const line of read('finder/packs.txt').trim().split(/\r?\n/)){
  if(line.startsWith('# ')){group=line.slice(2);continue}
  const [name,tags,question,materials,check,transfer,goal,r,p,t]=line.split('|');
  const key=name.toLowerCase().replace(/[^a-z]+/g,'-');
  const routes={Researcher:r.split(' '),Professor:('T11 '+p+' T28').split(' '),Student:('T02 '+t+' T09').split(' ')};
  if(!group||packs.some(x=>x.key===key)||![name,tags,question,materials,check,transfer,goal].every(Boolean))throw Error(line);
  for(const ids of Object.values(routes))if(ids.length!==5||new Set(ids).size!==5||ids.some(id=>!entries.has(id)))throw Error(line);
  if(!samples.get(key)||!keys.get(key))throw Error(key);
  packs.push({key,checkpoint:keys.get(key),sample:samples.get(key),group,name,tags,question,materials,check,transfer,goal,routes});
 }
 if(packs.length!==36)throw Error('Incomplete packs');
 return {skills,roles,packs};
}
if(require.main===module){
 const data=catalog();
 const learn=read('finder/learn.html').replace(/@@(\w+)@@/g,(_,k)=>read('finder/'+({styles:'styles.css',art:'art.svg',lessons:'lessons.js'})[k]));
 fs.writeFileSync(path.join(__dirname,'../learn.html'),learn);
 require('./handouts')();
 const html=read('finder/template.html').replace(/@@(\w+)@@/g,(_,id)=>id==='data'?JSON.stringify(data).replaceAll('<','\\u003c'):read('finder/'+({art:'art.svg',styles:'styles.css',concepts:'concepts.js',profile:'profile.js',search:'search.js',app:'app.js',packs:'packs.js'})[id]));
 fs.writeFileSync(path.join(__dirname,'../index.html'),html);
 const names=new Map(data.skills.map(s=>[s.id,s]));
 const lines=['# Discipline starter packs','Open the extracted index.html for interactive workflows. Each sample is fictional and deliberately incomplete. Use only the sample for practice. Replace it entirely with authorized evidence for real projects. Do not invent missing observations.','Each route runs left to right. Researchers assemble a field-specific deliverable. Professors plan a lesson and feedback cycle. Students practice before explaining the reasoning independently. Review each handoff before proceeding.'];
 for(const p of data.packs){
  lines.push('## '+p.name,'[Open workflow](../index.html#pack-'+p.key+') · '+p.group,'**'+p.question+'**',p.sample,'**Additional materials** · '+p.materials+'.','**Quality check** · '+p.check,'**Project** · '+p.goal);
  for(const [role,ids] of Object.entries(p.routes))lines.push('**'+role+'** · '+ids.map(id=>'['+names.get(id).name+'](../index.html#'+id+')').join(' → '));
  lines.push('**Transfer** · '+p.transfer)
 }
 fs.writeFileSync(path.join(__dirname,'PACKS.md'),lines.join('\n\n')+'\n');
}
module.exports=catalog;
