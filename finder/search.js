function createFinder(skills){
 const skip=new Set('a an with as at of on to in from i im how do did can should could get want need help me my we our your their some for have and or is are the this that which about what into it by to am like please make create build using use give find work would looking more better new'.split(' '));
 function tokens(t){
  return (t.toLowerCase().normalize('NFKD').replace(/['â€™]/g,'').match(/[a-z0-9]+/g)||[]).filter(w=>!skip.has(w)).map(w=>w.replace(/isation$/,'ization').replace(/ies$/,'y').replace(/([^sui])s$/,'$1'));
 }
 // Match concepts that lose their meaning when split into isolated tokens.
 const intents=[
 ['S30',/causal effect|causation|confound|did .* (work|cause|improve|reduce)|actually (reduc|improv|increas)|difference.in.difference/],
 ['S38',/train.*test|leakage|validation split|test.*tuning/],
 ['S52',/clean install|rerun|reproduce.*(code|result)|environment.*version/],
 ['S03',/scatter.*(site|group)|simpson|trend.*revers|unexpected pattern/],
 ['S36',/how many (people|participants|subjects|responses)|power (analysis|calculation)|sample size/],
 ['S21',/meta.analysis|pool.*(stud|estimate|effect)|heterogeneity/],
 ['S17',/systematic review|scoping review|prisma/],
 ['S18',/screening|inclusion criteria|exclude.*abstract/],
 ['S45',/citation.*(support|trace|real|fake|invent)|verify.*reference/],
 ['S20',/risk of bias|research strong enough|critical appraisal/],
 ['S23',/narrow.*(question|topic)|turn.*topic.*question/],
 ['W56',/grant (panel|proposal|funding)|funding application|specific aims/],
 ['W15',/synthesi[sz]e.*(papers|sources)|related work|paragraphs.*author.*argument/],
 ['W07',/abstract.*(short|limit|word|cut)|structured abstract/],
 ['W35',/word count|too wordy|more concise|trim.*words/],
 ['W51',/reply.*reviewer|respond.*reviewer|rebuttal letter|reviewer.*response/],
 ['W60',/defending|thesis defen[sc]e|dissertation defen[sc]e|viva voce/],
 ['W26',/interval.*(zero|null)|non.?significant|equivalence margin/],
 ['T36',/dissertation topic|thesis.*(scope|narrow|too broad|manageable)/],
 ['T18',/seminar|class.*discuss|students.*debate|arguing about/],
 ['T06',/students.*(stuck|confus|mistak)|probe.*understanding/],
 ['T11',/learning (goal|outcome|objective)|able to do.*(end|course)/],
 ['T28',/feedback on|formative comments|comment.*draft/],
 ['T22',/distractor|wrong answer|multiple.choice/],
 ['T05',/study for|how to study|prepare.*exam|revis.*exam|flashcard|spaced repetition/],
 ['T48',/\bmla\b|citation style|cite a|citation practice/],
 ['T14',/accessib.*(class|exam|lesson)|accommodation|color.?blind|colour.?blind/],
 ['T27',/graders|marking consistency|inter.rater/],
 ['T46',/ai (use|policy|allowed)|chatgpt.*(class|assessment|course)/]
 ];
 const dictionary=typeof module==='undefined'?qrConcepts:require('./concepts');
 // Secondary sparse retrieval over examples and verification steps. No learned weights.
 const stem=w=>w.length>5?w.replace(/(?:ing|ed|ion|es)$/,''):w;
 const exampleFrequency=new Map();
 const vocab=new Map();
 const index=skills.map(s=>{
  let fields=[s.name,s.tags,s.desc,s.category,s.inputs+' '+s.output,...s.prompts.map(p=>p.title)].map(t=>tokens(t).join(' '));
  let words=new Map();
  fields.forEach((f,i)=>{for(const w of f.split(' '))if(w)words.set(w,Math.max(words.get(w)||0,[10,8,5,3,1][i]||4))});
  for(const w of words.keys())vocab.set(w,(vocab.get(w)||0)+1);
  const examples=new Set(tokens([s.case,s.answer,s.method,s.decision,...s.prompts.map(p=>p.text?.split('\n')[0])].join(' ')).map(stem));
  for(const w of examples)exampleFrequency.set(w,(exampleFrequency.get(w)||0)+1);
  return {s,fields,words,examples};
 });
 function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length<b.length)return near(b,a);
  let i=0;while(i<b.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+(a.length===b.length?1:0))||
   (a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 }
 const starters={
 Researcher:'S07 W07 T26 quillratio quillratio-review W51 S23 S17 S45 W39 W35 T45',
 Professor:'T26 T16 T22 T13 T28 T45 S53 W51 quillratio-review T46 T39 S07',
 Student:'T05 T07 T01 S23 W55 S12 T41 T39 W34 W07 S07 T43'
 };
 return function search(input,role='Researcher',profile={}){
  const raw=input.trim().slice(0,500).toLowerCase();
  const intent=raw.replace(/\bquiz me\b/g,'retrieval practice').replace(/\bhow many (participants|subjects|respondents|people|samples)\b/g,'sample size').replace(/\b(?:statistical|study) power\b/g,'sample size power');
  const terms=[...new Set(tokens(intent))].slice(0,24);
  const clean=raw.replace(/[^a-z0-9]+/g,' ').trim();
  const concept=new Set(dictionary.filter(([,re])=>re.test(clean)).map(([id])=>id));
  const extra=new Set(intents.filter(([,re])=>re.test(raw)).map(([id])=>id));
  const focus=new Set(profile.prefer||[]);
  let choices=terms.map(t=>vocab.has(t)?[t]:t.length<4?[]:[...vocab.keys()].filter(x=>x.startsWith(t)||t.length>=5&&near(t,x)));
  let start=starters[role].split(' ');
  const ranked=index.map(({s,fields,words,examples})=>{
   let priority=start.indexOf(s.id),score=0,why=[];
   const exact=s.prompts.find(p=>p.id.toLowerCase()===raw||p.title.toLowerCase()===raw);
   if(exact||s.id.toLowerCase()===raw)score=10000;
   if(s.name.toLowerCase()===raw)score+=125;
   if(raw==='study design'&&s.id==='S27')score+=30;
   choices.forEach((options,i)=>{
    let best=0,hit;
    for(const w of options){
     const points=(words.get(w)||0)*Math.log(1+166/vocab.get(w))*(terms[i]===w?1:.64);
     if(points>best){best=points;hit=w}
    }
    if(hit){score+=best;why.push(hit)}
   });
   for(let i=1;i<terms.length;i++){
    const pair=' '+terms[i-1]+' '+terms[i]+' ';
    if(fields.slice(0,2).some(f=>(' '+f+' ').includes(pair)))score+=32;
   }
   const semantic=terms.filter(w=>examples.has(stem(w))&&exampleFrequency.get(stem(w))<=24);
   if(semantic.length>=2){
    const gain=semantic.reduce((n,w)=>n+Math.log((1+skills.length)/(1+exampleFrequency.get(stem(w)))),0);
    score+=Math.min(46,gain*3);
    why.push('method · '+semantic.slice(0,4).join(', '));
   }
   const related=concept.has(s.id)||extra.has(s.id);
   if(related&&s.id==='W60'&&concept.has('T39'))score-=68;
   if(related&&s.id==='W07'&&concept.has('S18'))score-=100;
   if(related&&s.id==='W33'&&concept.has('W31'))score-=80;
   if(related&&s.id==='S33'&&concept.has('T46'))score-=70;
   if(related)score+=concept.has(s.id)&&extra.has(s.id)?157:concept.has(s.id)?124:109;
   if(raw&&score>0&&s.suite==='Teach'&&role==='Professor')score+=7;
   const contextual=focus.has(s.id)&&(!raw||score>0);
   if(contextual)score+=raw?14:1;
   if(related)why.push('topic · '+s.name);
   if(contextual)why.push('your preferences');
   if(raw&&score>0)score+=Math.min(6,why.length)**2*3+Math.max(0,12-priority)*(priority>=0?0.45:0);
   let task=exact,high=0;
   if(!exact)s.prompts.forEach((p,i)=>{
    const count=fields[5+i].split(' ').filter(w=>why.includes(w)).length;
    if(count>high){task=p;high=count}
   });
   return {s,score,why,task,rank:priority<0?1000:priority}
  }).filter(r=>!raw||r.score>0).sort((a,b)=>b.score-a.score||a.rank-b.rank||a.s.name.localeCompare(b.s.name,'en'));
  if(!ranked.length)return [];
  const top=ranked[0];
  if(raw&&!concept.size&&!extra.size&&top.score<100){
   const hits=top.why.filter(x=>x!=='your preferences');
   if(terms.length>=4&&hits.length<2&&!hits.some(x=>x.startsWith("method · ")))return [];
   if(terms.length>=3&&hits.length<2&&top.score<45)return [];
   if(terms.length>=5&&hits.length<=2&&top.score<66&&!/\b(paper|research|class|project|study|essay|course|data|thesis|model|article|student|exam|analysis|experiment|method|lab|learn|teacher|evidence|classroom|texts?)s?\b/.test(clean))return [];
   if(terms.length>=4&&hits.length<=2&&top.score<42)return [];
  }
  return ranked.filter(r=>r.score>=Math.min(45,ranked[0].score*.16));
 };
}
if(typeof module!=='undefined')module.exports=createFinder;
