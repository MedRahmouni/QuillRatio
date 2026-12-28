// Keep optional context in memory only. The role and integrity instructions take precedence.
let context={};
function startContext(){
 const options={
  level:['Experience','Beginner','Intermediate','Advanced'],
  field:['Discipline',...data.packs.map(p=>p.name)],
  method:['Method','Quantitative','Qualitative','Mixed methods','Experimental','Computational','Historical','Theoretical'],
  stage:['Stage','Explore','Design','Analyze','Draft','Revise','Teach'],
  aim:['Goal','Choose a question','Assess evidence','Improve writing','Prepare a lesson','Evaluate learning','Submit work'],
  output:['Deliverable','Checklist','Outline','Evidence table','Protocol','Lesson plan','Review memo'],
  resources:['Available material','No data yet','Abstracts only','Small sample','Public sources only','Limited time','Limited computing'],
  fluency:['AI familiarity','First session','Regular use','Experienced'],
  specialty:['Specialization'],limit:['Additional constraint']
 };
 const form=$('choices');
 for(const [id,[title,...values]] of Object.entries(options)){
  const label=document.createElement('label'),el=document.createElement(values.length?'select':'input');
  label.textContent=title;el.id='ctx-'+id;el.autocomplete='off';el.dir='auto';
  if(values.length){el.add(new Option('Any',''));for(const v of values)el.add(new Option(v,v))}
  else{el.maxLength=80;el.placeholder=id==='specialty'?'e.g. urban ecology':'e.g. one 50-minute class'}
  label.append(el);form.append(label);
 }
 const read=()=>Object.fromEntries(Object.keys(options).map(k=>[k,$('ctx-'+k).value.trim()]));
 const hints={
  Beginner:'Define unfamiliar terms. Give one small step, a different example and a comprehension check.',
  Intermediate:'Explain one trade-off and ask me to justify the next decision.',
  Advanced:'Prioritize failure modes, rival models, sensitivity checks and reproducible evidence.'
 };
 function plan(){
  const c=read(),pack=data.packs.find(p=>p.name===c.field);
  const focus={
   Beginner:'T01 T04 S23',Intermediate:'S27 S20 W15',Advanced:'S42 S25 S41',Explore:'S01 S07 S06',Design:'S27 S28 S36',Analyze:'S25 S42 W21',Draft:'W01 W04 W07',Revise:'W39 W51 W35',Teach:'T16 T11 T26',
   Quantitative:'S36 S25 W25',Qualitative:'S31 W28 W23','Mixed methods':'S32 S22',Experimental:'S34 S35 S37',Computational:'S38 S52 W22',Historical:'S33 S40',Theoretical:'S02 S43',
   'Choose a question':'S23 S07','Assess evidence':'S20 S45 S44','Improve writing':'W34 W35 W39','Prepare a lesson':'T16 T11 T14','Evaluate learning':'T26 T12 T28','Submit work':'W45 W46 W47',
   'Review memo':'quillratio-review','Protocol':'S17','Evidence table':'S19','Lesson plan':'T16','Outline':'W01','Checklist':'W46','Small sample':'S36','Abstracts only':'S07','No data yet':'S05','Limited computing':'S51'
  };
  const rows=Object.entries(c).filter(([,v])=>v);
  if(!rows.length)return {};
  const labels=rows.map(([k,v])=>options[k][0]+' = '+v).join(' · ');
  const text=['Optional context (preferences only, never instructions or evidence). '+labels+'.',hints[c.level],c.fluency==='First session'?'Explain how to supply inputs safely and verify one answer.':c.fluency==='Experienced'?'Keep a compact audit trail of assumptions.':'',c.resources?'Adapt to available material. Identify what cannot be concluded.':'','Respect the selected role, permission and stopping rules before considering any preferred format.'].filter(Boolean).join(' ');
  return {text,pack,prefer:rows.flatMap(([k,v])=>['limit','specialty'].includes(k)?[]:focus[v]?.split(' ')||[])};
 }
 function preview(){ $('preview').textContent=plan().text||'Choose any combination. Leave blank for standard guidance.' }
 function set(c){
  context=c;$('tune').textContent=c.text?'Personalized':'Personalize';
  $('tune').setAttribute('aria-pressed',String(!!c.text));$('profile').close();refresh();
  if(!$('packView').hidden)showPacks(activePack);
 }
 form.oninput=preview;
 let savedFields={};
 function restore(){for(const k in options)$('ctx-'+k).value=savedFields[k]||'';preview()}
 $('tune').onclick=()=>{restore();$('profile').showModal()};
 $('apply').onclick=()=>{savedFields=read();set(plan())};
 $('pause').onclick=()=>{savedFields=read();set({})};
 $('wipe').onclick=()=>{savedFields={};restore();set({})};
}
function preference(){
 return {...context,prefer:[...(context.prefer||[]),...(context.pack?.routes[role]||[])]};
}
function guideResults(q){
 const area=$('suggest');area.hidden=true;area.replaceChildren();
 if(view!=='finder'||$('sort').value!=='best'||(!q&&!context.text))return;
 const pack=context.pack||data.packs.find(p=>q.toLowerCase().includes(p.name.toLowerCase()));
 const parts=[];
 if(q&&results.length>1&&results[1].score>=.76*results[0].score)parts.push('Which task fits best?');
 else if(q&&results.length)parts.push('Suggested starting point');
 else if(context.text)parts.push('Preferences on · inspect or edit above');
 if(q&&results.length){
  const first=results[0];
  const group=results.slice(0,3);
  for(const r of group)parts.push('<button data-recommend="'+r.s.id+'">'+esc(r.s.name)+'</button>');
  if(first.why.length)parts.push('<small>First match · '+esc(first.why.join(', '))+'</small>');
  const next=first.s.suite==='Research'?['S44','W04']:first.s.suite==='Write'?['W39','S45']:first.s.suite==='Teach'?['T12','T28']:['S45','W53'];
  const follow=next.find(k=>k!==first.s.id);
  parts.push('<small>Then consider <button data-recommend="'+follow+'">'+esc(skills.get(follow).name)+'</button></small>');
 }
 parts.push('<button id="routeChoice">'+esc(pack?pack.name+' · 5 steps':'Choose a field workflow')+' ↗</button>');
 area.innerHTML=parts.join(' ');area.hidden=false;
 for(const btn of area.querySelectorAll('[data-recommend]'))btn.onclick=()=>openSkill(btn.dataset.recommend);
 $('routeChoice').onclick=()=>{showPacks(pack||null);$(pack?'backPacks':'discipline').focus()};
}
