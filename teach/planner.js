const plan=[];
const support={
 guided:'Before asking for help, identify the question, one relevant fact and your first step. Explain why you chose it.',
 independent:'Attempt the task without a cue. Give a reason, check it against one alternative and identify what remains uncertain.',
 extension:'Defend a solution, then change one assumption. Explain exactly where your reasoning still applies and where it breaks.'
};
const moves={
 none:'Ask for one first step. Offer a written or spoken response when both demonstrate the objective. Allow thinking time before giving a cue.',
 partial:'Identify the valid step in the actual work. Ask what connects that evidence to the conclusion. Invite one targeted revision.',
 misread:'Ask which rule produced the answer. Test that rule against one contrasting case. A single slip is insufficient to infer a misconception.',
 guess:'Ask for the reasoning and one near miss before interpreting the answer as mastery. Avoid revealing the solution.',
 clear:'Vary one condition and remove a cue. Check whether the reasoning transfers. Revisit the idea after a delay without the worked example.'
};
function guidance(){
 $('support-note').textContent=support[$('support').value];
 $('next-move').textContent=moves[$('pattern').value];
}
$('support').onchange=$('pattern').onchange=guidance;
guidance();
function timing(){
 const nums=[+$('limit').value,+$('end').value,...plan.map(v=>v.minutes)];
 const used=nums.slice(1).reduce((s,v)=>s+v,0), delta=nums[0]-used;
 const valid=nums.every(n=>Number.isInteger(n)&&n>=1&&n<=600);
 $('time').textContent=!valid?'Enter whole minutes from 1 to 600.':!plan.length?'No tasks selected.':used+' of '+nums[0]+' minutes · '+(delta<0?(-delta)+' minutes over budget':delta+' minutes available');
 $('learner').disabled=$('teacher').disabled=!valid||delta<0||!plan.length;
 $('jump').textContent='Lesson builder ('+plan.length+')';
}
function drawPlan(){
 const box=$('plan');box.replaceChildren();
 plan.forEach((v,i)=>{
  const block=document.createElement('div'),row=document.createElement('div'),title=document.createElement('strong');
  block.className='case';row.className='row';title.textContent=(i+1)+'. '+v.s.name;title.style.font='600 16px system-ui';row.append(title);
  const lab=document.createElement('label'),num=document.createElement('input');lab.textContent='Minutes';num.type='number';num.min=1;num.max=600;num.value=v.minutes;num.style.width='86px';num.oninput=()=>{v.minutes=+num.value;timing()};lab.append(num);row.append(lab);
  for(const [word,change] of [['Earlier',-1],['Later',1],['Remove',0]]){
   const btn=document.createElement('button');btn.textContent=word;btn.disabled=i+change<0||i+change>=plan.length;btn.setAttribute('aria-label',word+' · '+v.s.name);
   btn.onclick=()=>{plan.splice(i,1);if(change)plan.splice(i+change,0,v);drawPlan()};row.append(btn);
  }
  const p=document.createElement('p');p.textContent=v.s.exercise;block.append(row,p);box.append(block);
 });
 timing()
}
$('add').onclick=()=>{
 if(!current)return;
 if(!plan.some(x=>x.s===current)){plan.push({s:current,minutes:10});$('status').textContent='Added '+current.id}
 else $('status').textContent='Already in this lesson';
 drawPlan();$('lesson').scrollIntoView()
};
$('end').oninput=$('limit').oninput=timing;
$('empty').onclick=()=>{plan.length=0;drawPlan()};
function exportPlan(notes){
 const lines=[$('topic').value||'Seminar',notes?'INSTRUCTOR NOTES · Do not distribute as a student sheet':'LEARNER HANDOUT',support[$('support').value]];
 if(notes){
  lines.push('Use only the branch supported by the actual attempt. Preserve permission limits and accessible response options.');
  for(const choice of $('pattern').options)lines.push(choice.text+' — '+moves[choice.value]);
 }
 let start=0;
 for(const {s,minutes} of plan){
  lines.push('\n'+start+'–'+(start+minutes)+' min · '+s.id+' '+s.name,s.exercise);
  if(notes)lines.push('Look for — '+s.rubric,'Facilitation — '+s.method,'Check — '+s.decision);
  else lines.push('My reasoning ________________________________________\nWhat I would check __________________________________');
  start+=minutes;
 }
 lines.push('\n'+start+'–'+(start+Number($('end').value))+' min · Exit ticket','What would you do differently next time, and what evidence would justify it?');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download=notes?'Instructor-plan.txt':'Learner-handout.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$('learner').onclick=()=>exportPlan(false);$('teacher').onclick=()=>exportPlan(true);drawPlan();
