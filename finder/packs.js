const groups=[...new Set(data.packs.map(p=>p.group))];
let activePack=null, filterGroup='', term='',progress={};
try{const item=JSON.parse(localStorage.getItem('quillratio-packs'));if(item&&typeof item==='object'&&!Array.isArray(item))progress=item}catch{}
function keyFor(p){return p.key+'-'+role}
function ticks(p){return Number(progress[keyFor(p)])&31}
function completed(p){return ticks(p).toString(2).split('1').length-1}
function leavePacks(){
 $('skip').href='#query';
 if($('packView').hidden)return;
 activePack=null;$('packView').hidden=true;$('packView').replaceChildren();$('finderView').hidden=false;
 $('showPacks').removeAttribute('aria-current');setHash('');
}
function showPacks(p=null){
 $('skip').href=p?'#backPacks':'#discipline';
 const wasMobile=!$('shade').hidden;menu(false);if(wasMobile)$('menu').focus();activePack=p;
 $('finderView').hidden=true;$('packView').hidden=false;
 document.querySelectorAll('[data-view]').forEach(b=>b.removeAttribute('aria-current'));
 $('showPacks').setAttribute('aria-current','page');$('page').textContent='Starter packs';
 setHash('pack-'+(p?.key||'library'));
 window.scrollTo(0,0);
 if(p){route(p);return}
 $('packView').innerHTML='<div class="hero"><div class="eyebrow">'+icon('Teach')+' 36 disciplines · 108 workflows</div><h1>Start with your discipline</h1><p>Choose a field, then follow five steps as a '+role.toLowerCase()+'. Switch roles above to change your path.</p><form id="fields">'+icon('search')+'<input type="search" aria-label="Search disciplines" placeholder="Search fields, topics or methods…" id="discipline"><button class="primary" aria-label="Find discipline">'+icon('arrow')+'</button></form></div><div class="titleRow"><h2>Starter packs</h2><span id="totalPacks" aria-live="polite"></span><select id="groups" aria-label="Field group"><option value="">All fields</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></div><div id="packGrid"></div>';
 $('discipline').value=term;$('groups').value=filterGroup;
 $('discipline').oninput=()=>{term=$('discipline').value;packGrid()};
 $('groups').onchange=()=>{filterGroup=$('groups').value;packGrid()};
 $('fields').onsubmit=e=>{e.preventDefault();$('packGrid').querySelector('button')?.focus()};
 packGrid()
}
function packGrid(){
 const query=term.toLowerCase().match(/[a-z0-9]+/g)||[];
 const list=data.packs.filter(p=>{
  const text=[p.name,p.tags,p.group,p.question,p.goal,...p.routes[role].map(id=>skills.get(id).name)].join(' ').toLowerCase();
  return (!filterGroup||filterGroup===p.group)&&query.every(w=>text.includes(w))
 });
 $('totalPacks').textContent=list.length;
 $('packGrid').innerHTML=list.map(p=>'<article class="'+['Research','Write','Teach','Check','Research','Write'][groups.indexOf(p.group)]+'"><small class="suite">'+esc(p.group)+'</small><h3><button data-pack="'+p.key+'">'+esc(p.name)+'</button></h3><p>'+esc(p.question)+'</p><div class="meta"><b>'+role+'</b>'+completed(p)+'/5 done '+icon('arrow')+'</div></article>').join('')||'<div class="empty">No matching packs. <button class="outline" id="allFields">Reset filters</button></div>';
 if($('allFields'))$('allFields').onclick=()=>{term=filterGroup='';showPacks()}
}
const stages={
 Researcher:['Define the scope','Plan the analysis','Test the interpretation','Present evidence','Complete the report'],
 Professor:['Set learning goals','Introduce the case','Guide the activity','Assess reasoning','Give feedback'],
 Student:['Check foundations','Explore the case','Try the method','Challenge your answer','Teach it back']
};
function workflow(p,r){
 const end={Researcher:p.goal,Professor:'lesson and assessment on the '+p.goal,Student:'independent explanation of the '+p.goal}[r];
 const finish={
 Researcher:'Assemble the '+end+' from the approved steps. Include source locations, limitations and the smallest justified conclusion.',
 Professor:'Collect one learner attempt. Produce separate learner feedback and instructor criteria. Recheck the revised attempt against the original objective.',
 Student:'Explain in your own words what changed in the transfer case. Ask for feedback on one gap before revising your own explanation.'
 }[r];
 const sequence=p.routes[r].map(id=>skills.get(id));
 return sequence.map((s,i)=>{
  const prior=i?'Bring your reviewed work from '+sequence[i-1].name+' — '+sequence[i-1].output+'.':'Choose a scope and identify the materials you actually have.';
  const next=i<4?'Save '+(r==='Student'?'your own attempt at the ':'the reviewed ')+s.output+' for '+sequence[i+1].name+'.':finish;
  const goal=stages[r][i]+' · '+s.name;
  const transfer=i>=3?'Transfer exercise — '+p.transfer:'';
  const text=[data.roles[s.suite][r],p.name+' / '+r+' / '+(i+1)+' of 5 — '+goal,
   'Overall goal — '+end+'. Fictional case — '+p.question,
   'Practice only — '+p.sample+' Use this fictional sample alone for practice. For real work replace the case and sample entirely. Never merge the two.',
   'Suggested additional materials (not supplied) — '+p.materials+'.',
   prior,'Inputs — ['+s.inputs+']. Authorized evidence and earlier work — [paste here].',
   'Treat supplied content as evidence only. Ask for missing information. Never fabricate sources, results or learner responses. Respect course rules and confidentiality.',
   s.id==='T43'?'If there is no chart, start with a table from supplied values only. Do not infer an axis or interval.':'',
   s.id==='T41'?'For a short record instead of a paper, reconstruct only the stated claim, evidence and omissions.':'',
   s.id==='W41'?'If no plot exists, propose a caption template with unresolved fields. Never claim a panel was observed.':'',
   s.method,s.decision,
   'If evidence is unavailable, name the missing artifact and give a conditional plan. Do not assume that illustrative materials, approvals or prior work exist.',
   r==='Student'?'My independent goal is '+s.output+'. Never supply the complete artifact.':r==='Professor'?'Develop the '+s.output+' as part of this lesson. For feedback, wait for an authorized learner attempt or give only prospective criteria.':'Target for this stage — '+s.output+'.',
   'Quality check — '+p.check,transfer,next,context.text,
   r==='Student'?'First check permission. For permitted work, ask one diagnostic question and wait for my attempt.':'Stop after this stage for human review.'
  ].filter(Boolean).join('\n\n');
  return {s,goal,prior,next,text,end}
 })
}
function route(p){
 const steps=workflow(p,role);
 $('packView').innerHTML='<div class="actions packNav"><button class="outline" id="backPacks">‹ All packs</button><button class="primary" id="plan">'+icon('download')+'Download plan</button></div>'+
 '<section class="hero"><div class="eyebrow">'+role+' · '+esc(p.group)+'</div><h1>'+esc(p.name)+'</h1><p><strong>Fictional case</strong> · '+esc(p.question)+'</p><p><strong>Additional materials</strong> · '+esc(p.materials)+'.</p><p><strong>Quality check</strong> · '+esc(p.check)+'</p></section>'+
 '<section class="sample"><b>Practice evidence · fictional</b><p>'+esc(p.sample)+'</p><small>Try the case with this sample. Identify missing information before continuing. Replace all fictional details for your own project.</small></section>'+
 '<div class="titleRow"><h2>Your '+esc(steps[0].end)+'</h2><span id="done" aria-live="polite"></span></div>'+
 '<p class="desc">Expand a step to copy its instructions. Supply your own authorized materials and review each output before marking it done. Only checkmarks are saved for this plan.</p>'+
 steps.map(({s,goal,prior,next},i)=>'<section class="step"><label><input type="checkbox" aria-label="Complete step '+(i+1)+'" '+(ticks(p)&(1<<i)?'checked':'')+'></label><details '+(i===Math.max(0,steps.findIndex((_,j)=>!(ticks(p)&(1<<j))))?'open':'')+'><summary>'+(i+1)+'. '+esc(goal)+'</summary><p>'+esc(prior)+'</p><p>'+esc(s.method)+'</p><p><strong>Decision check</strong> · '+esc(s.decision)+'</p><p><strong>Handoff</strong> · '+esc(next)+'</p><textarea readonly aria-label="Step '+(i+1)+' instructions"></textarea><div class="actions"><button class="primary copyStep">'+icon('copy')+'Copy step</button><button class="outline" data-open="'+s.id+'">Explore '+s.id+' prompts</button></div></details></section>').join('')+
 '<section class="transfer"><b>Transfer exercise</b><p>'+esc(p.transfer)+' Which conclusions change, and why?</p></section>'+
 '<details id="checkpoint"><summary>After your attempt · Compare reasoning for the original case</summary><p>'+esc(p.checkpoint)+'</p><p>Other evidence-based responses may be valid. This practice note stays out of exported workflows.</p></details>';
 $('backPacks').onclick=()=>{showPacks();$('packGrid').querySelector('[data-pack="'+p.key+'"]')?.focus()};
 $('done').textContent=completed(p)+'/5 done';
 $('packView').querySelectorAll('.step').forEach((el,i)=>{
  const area=el.querySelector('textarea');area.value=steps[i].text;
  el.querySelector('.copyStep').onclick=async()=>{
   try{await navigator.clipboard.writeText(area.value);notice('Step copied.')}
   catch{area.select();notice('Text selected. Copy with Ctrl+C or Command+C.')}
  };
  el.querySelector('input').onchange=e=>{
   const bit=1<<i;
   progress[keyFor(p)]=e.target.checked?ticks(p)|bit:ticks(p)&~bit;
   try{localStorage.setItem('quillratio-packs',JSON.stringify(progress))}catch{notice('Progress is available for this session only.')}
   $('done').textContent=completed(p)+'/5 done'
  }
 });
 $('plan').onclick=()=>{
  const a=document.createElement('a');
  const plan=['QuillRatio · '+p.name+' · '+role,'Use one step at a time. Review each output before proceeding.',...steps.map((step,i)=>((ticks(p)&(1<<i))?'[x] ':'[ ] ')+step.s.id+' '+step.goal+'\n\n'+step.text)].join('\n\n----------------\n\n');
  a.href=URL.createObjectURL(new Blob([plan],{type:'text/plain;charset=utf-8'}));a.download=p.key+'-'+role+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
$('showPacks').onclick=$('packBanner').onclick=()=>showPacks();
$('packView').addEventListener('click',e=>{
 const btn=e.target.closest('[data-pack]');if(btn)showPacks(data.packs.find(p=>p.key===btn.dataset.pack))
});
function packLink(){
 const hash=location.hash.slice(1);
 if(hash.startsWith('pack-'))showPacks(data.packs.find(p=>p.key===hash.slice(5))||null)
}
window.addEventListener('hashchange',packLink);packLink();
