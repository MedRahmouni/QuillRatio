(()=>{
const $=id=>document.getElementById(id),args=new URLSearchParams(location.search);
const {skills,packs,messages,lex,opts,boost,roles,locales}=catalog;
const original=createFinder(skills),combined=discover(skills,lex,createNavigator(skills,lex,original,createGlobalFinder));
const enhanced=guided(skills,lex,combined,original);
const find=(...args)=>({prior:original,multi:combined,guided:enhanced}[$('ranking').value])(...args);
$('ranking').onchange=()=>search();
const pages=[...document.querySelectorAll('.view')].map(x=>x.id);
const roleNames=['Researcher','Professor','Student'],language=args.get('lang')||'en';
let lang=['en','fr','ar'].includes(language)?language:'en',role=roleNames.includes(args.get('role'))?args.get('role'):'Researcher',active='find',current=null,chosen='',notes={},trial='',automatic=false,assessment='',feedback='';
const t=k=>messages[k][locales[lang].index],text=(id,v)=>$(id).textContent=v;
const make=(tag,v)=>{const el=document.createElement(tag);el.textContent=v;return el};
function options(el,rows,selected){
 el.replaceChildren(...rows.map(([v,k])=>new Option(k,v)));if(rows.some(r=>r[0]===selected))el.value=selected
}
function add(id,parent,kind='select'){
 const label=make('label',''),span=make('span',''),el=document.createElement(kind);
 span.dataset.t=id;label.append(span,el);el.id='opt-'+id;el.autocomplete='off';
 if(kind==='input'){el.dir='auto';el.maxLength=80}
 $(parent).append(label);return el
}
const ctx=['field',...Object.keys(opts),'specialty','limit'],criteria=['fidelity','meaning','integrity','access','term'];
const field=()=>packs.find(p=>p.key===$('discipline').value)||packs[0];
const c=k=>$('opt-'+k);
for(const id of ctx)add(id,'options',id==='specialty'||id==='limit'?'input':'select');
for(const id of criteria)add(id,'criteria');
function prefs(){
 const prefer=new Set(),labels=[];
 for(const k of ctx){
  const v=c(k).value.trim();if(!v)continue;
  const f=k==='field',label=f?t('field.'+v):opts[k]?t(v):v;
  labels.push(t(k)+' · \u2068'+label+'\u2069');
  for(const id of f?field().routes[role]:boost[v]||[])prefer.add(id)
 }
 return {prefer:[...prefer],text:labels.join('\n')}
}
function save(name,body){
 try{text('exportStatus','');
 if(!['edits.txt','unresolved.txt','report.txt','t.txt'].includes(name)&&name.endsWith('.txt'))body+='\n\nQuillRatio 1.0.0 · Mohammed Rahmouni-Hassani · CC BY 4.0 (original learning materials only) · https://creativecommons.org/licenses/by/4.0/';
 const url=URL.createObjectURL(new Blob([body],{type:name.endsWith('.json')?'application/json':'text/plain;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='QuillRatio-'+lang+'-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}catch{text('exportStatus',t('exportfail'))}
}
function go(id,focus=true){
 if(!pages.includes(id))return;
 active=id;for(const k of pages){$(k).hidden=k!==id;$('tab-'+k).setAttribute('aria-pressed',String(k===id))}
 if(focus)$('main').focus();
}
for(const id of pages){
 const b=make('button','');b.id='tab-'+id;b.dataset.t=id;b.onclick=()=>go(id);$('nav').append(b)
}
const plus=k=>companion[k][locales[lang].index];
function shortRoutes(){
 const root=$('routesPlus');
 root.replaceChildren(make('strong',plus('routes')));
 for(const [ids,...names] of pathsPlus){
  const b=make('button',names[locales[lang].index]);b.type='button';b.setAttribute('aria-controls','results');
  b.onclick=()=>{
   $('query').value='';openSkill(null,'',false);
   const list=$('results');list.replaceChildren(make('strong',b.textContent),make('p',plus('routeHelp')));
   for(const id of ids.split(' ')){
    const option=make('button',id+' · '+t('skill.'+id));option.className='result';option.dataset.id=id;
    option.onclick=()=>openSkill(id);list.append(option)
   }
   list.querySelector('button').focus()
  };root.append(b)
 }
}
$('briefOnly').onchange=preview;
let routeContext=null;
const packetOf=p=>[p.question,p.sample,p.materials,p.check,p.goal,p.transfer].join('\n\n');
$('exitRoute').onclick=()=>{routeContext=null;preview();$('title').focus()};
function preview(){
 if(!current)return;
 const task=current.prompts.find(p=>p.id===$('task').value);
 const body=task?task.text:current.instructions;
 chosen=task?.id||current.id;
 const route=routeContext&&routeContext.key===field().key&&routeContext.role===role&&current.id===routeContext.id?routeContext:null;
 $('miniBox').hidden=!!route;$('exitRoute').hidden=!route;
 const mini=!route&&$('mini').checked;
 $('taskBox').hidden=mini||!current.prompts.length;$('miniNotice').hidden=!mini;
 const en=roles[current.suite][role];
 const card=task&&lang!=='en'&&!mini?catalog.cards[task.id][locales[lang].index-1]:'';
 $('localBox').hidden=!card;text('cardAction',card||'');
 $('preview').dir=lang==='ar'?'rtl':'ltr';
 if(mini){
  chosen=current.id+'-practice';
  $('preview').value=[t('reply'),t('rule'+role),t('guard'),t('practice')+' · '+current.id+' · '+t('skill.'+current.id),prefs().text,
  t('ground'),t('case')+' · '+t('field.'+field().key)+' · '+t('case.'+field().key),role==='Student'?t('studentPractice'):t('mini'+current.suite),qualitySkill(current.id,lang,role,chosen),t('rule'+role)].filter(Boolean).join('\n\n');
  text('status','');return
 }
 $('preview').value=[t('reply'),t('rule'+role),t('guard'),t('skill.'+current.id)+' · '+chosen,prefs().text,
   route?plus('packetLabel')+' · '+qualityRoute(route.key,lang,role,route.i)+'\n\u2066'+packetOf(field())+'\u2069':'',
   task?plus('focusAction'):'',card?plus('compact')+' · '+card:'',plus('evidence'),
   ...(card&&$('briefOnly').checked?[role==='Student'?t('studentPractice'):t('mini'+current.suite)]:[lang==='en'?'':t('source'),'\u2066'+en+'\n\n'+body+'\u2069']),qualitySkill(current.id,lang,role,chosen),t('rule'+role)].filter(Boolean).join('\n\n');
 text('status','')
}
$('mini').onchange=preview;
$('returnPath').onclick=()=>go('path');
function openSkill(id,task='',focus=true){
 routeContext=null;
 current=skills.find(s=>s.id===id);
 $('card').hidden=!current;
 text('title',current?id+' · '+t('skill.'+id):t('choose'));
 $('directory').value=current?id:'';
 if(!current){$('preview').value='';chosen='';text('status','');return}
 $('taskBox').hidden=!current.prompts.length;
 options($('task'),current.prompts.map((p,i)=>[p.id,p.id+' · '+(i+1)+' / '+current.prompts.length]),task);
 preview();
 for(const r of $('results').children)if(r.dataset.id)r.setAttribute('aria-pressed',String(r.dataset.id===id));
 if(focus){go('find',false);$('title').focus()}
}
function search(first=true){
 const q=$('query').value.trim(),pr=prefs(),r=find(q,role,pr,lang);
 $('results').replaceChildren();
 if(q&&r.length>1&&r[1].score>.78*r[0].score)$('results').append(make('p',t('alternative')));
 if(!r.length)$('results').append(make('p',t('none')));
 for(const {s,why,score,task} of r.slice(0,5)){
  const button=make('button',s.id+' · '+t('skill.'+s.id));button.className='result';button.dataset.id=s.id;
  const terms=(why||[]).map(x=>x.startsWith('topic · ')?t('skill.'+s.id):x.replace(/^method · /,'').replace('your preferences',t('boost')));
  if(q&&terms.length===0)terms.push(s.id);
  const reason=[...(q?[String(Math.round(score)),...terms]:[]),...(pr.prefer.includes(s.id)?[t('boost')]:[])];
  if(reason.length){const small=make('small',t('why')+' · ');small.append(make('bdi',reason.join(' · ')));button.append(small)}
  button.onclick=()=>openSkill(s.id,task?.id);$('results').append(button)
 }
 const direct=/^(?:[stw]?p?\d{2,3}|quillratio(?:-review)?)$/i.test(q);
 if(first&&q&&!direct&&r.length){$('results').prepend(make('p',t('pickResult')));openSkill(null,'',false);return}
 if(first)openSkill(r[0]?.s.id,r[0]?.task?.id,false);else {
  const saved=routeContext;
  openSkill(current?.id,chosen,false);
  if(saved&&saved.role===role&&saved.key===field().key&&saved.id===current?.id){routeContext=saved;preview()}
 }
}
function workflow(){
 const p=field(),key=p.key+'-'+role;
 text('scenario',t('case.'+p.key));
 text('packet',packetOf(p));
 $('steps').replaceChildren();
 p.routes[role].forEach((id,i)=>{
  const row=make('article',''),title=make('strong',(i+1)+' · '+t('skill.'+id)),button=make('button',t('next')+' · '+id);
  button.onclick=()=>{$('query').value=id;$('mini').checked=false;search();openSkill(id);routeContext={key:p.key,role,i,id};preview()};
  const lab=make('label',plus('packetLabel')+' · '+qualityRoute(p.key,lang,role,i)+' '+qualitySkill(id,lang,role)),note=make('textarea','');note.dir='auto';note.maxLength=1300;
  note.value=notes[key+i]||'';note.oninput=()=>notes[key+i]=note.value;
  lab.append(note);row.append(title,button,lab);$('steps').append(row)
 })
}
$('saveSteps').onclick=()=>{
 const p=field(),key=p.key+'-'+role;
 save(key+'.txt',[t('field.'+p.key),plus('packetLabel'),packetOf(p),t('rule'+role),t('guard'),prefs().text,
  ...p.routes[role].map((id,i)=>[id+' · '+t('skill.'+id),plus('packetLabel')+' · '+qualityRoute(p.key,lang,role,i)+' '+qualitySkill(id,lang,role),notes[key+i]||'________'].join('\n'))].join('\n\n'))
};
function projects(){
 text('projectRole',t('rule'+role));$('gallery').replaceChildren();
 const link='projects/index.html?lang='+lang+'&role='+role;
 $('openProjects').href=link;
 ['quant','qual','comp','exp','mix','humanities'].forEach((k,i)=>{
  const a=make('a','Q0'+(i+1)+' · '+t(k));a.href=link+'#Q0'+(i+1);$('gallery').append(a)
 })
}
function invalidate(clear=false){
 trial='';$('checkedSource').checked=false;$('saveCheck').hidden=true;$('holdFile').hidden=true;text('decision','');
 if(clear){$('assign').hidden=true;$('assignments').replaceChildren();text('tokens','');for(const id of ['df','stat','p','location'])$(id).value='';text('mapping','')}
 automatic=false;
}
$('excerpt').oninput=()=>invalidate(true);
$('checkedSource').onchange=()=>{if(!$('checkedSource').checked){trial='';$('saveCheck').hidden=true;$('holdFile').hidden=true;text('decision','')}};
for(const id of ['stat','df','p'])$(id).oninput=()=>{invalidate();$('assign').hidden=true;text('mapping',t('manual'))};
$('location').oninput=()=>{trial='';$('checkedSource').checked=false;$('saveCheck').hidden=true;text('decision','')};
$('loadTest').onclick=()=>{invalidate(true);$('excerpt').value='Unadjusted two-sided t(23) = 1.04, p = 0.3091.'};
$('map').onclick=()=>{
 invalidate(true);
 const res=reviewBlock($('excerpt').value,Verify,singleComparison);
 const cells=$('excerpt').value.match(/[+\-−]?(?:\d*\.)?\d+(?:e[+\-]?\d+)?/gi)||[];
 text('tokens',cells.join(' · '));
 if(res.status==='review'){
  text('mapping',t('defer'));$('holdFile').hidden=!$('excerpt').value.trim();
  if(cells.length===3){
   $('assign').hidden=false;
   for(const [key,label] of [['stat','t'],['df','df'],['p','p']]){
    const box=make('label',label),list=make('select','');list.id='assign-'+key;list.dir='ltr';
    options(list,[['',t('unassigned')],...cells.map((v,i)=>[String(i),String(i+1)+' · '+v])],'');
    list.onchange=()=>{
     if(list.value!==''&&[...$('assignments').querySelectorAll('select')].some(x=>x!==list&&x.value===list.value))list.value='';
     $(key).value=list.value===''?'':cells[+list.value].replace('−','-');invalidate();text('mapping',t('decisionPending'))
    };
    box.append(list);$('assignments').append(box)
   }
  }
  return
 }
 automatic=true;$('stat').value=res.t;$('df').value=res.df;$('p').value=res.p;
 text('mapping',t('map')+' · t = '+res.t+', df = '+res.df+', p = '+res.p);
};
$('confirm').onclick=()=>{
 const loc=$('location').value.trim(),excerpt=$('excerpt').value.trim(),[a,d,p]=['stat','df','p'].map(id=>$(id).value.trim());
 $('saveCheck').hidden=true;$('holdFile').hidden=!excerpt;trial='';
 if(!loc||!$('checkedSource').checked){
  text('decision',t('required'));return
 }
 if(!reviewBinding(excerpt,a,d,p,Verify,singleComparison)){
  text('decision',plus('unsupported'));$('holdFile').hidden=!excerpt;return
 }
 const res=singleComparison('Unadjusted two-sided t('+d+') = '+a+', p = '+p,Verify);
 if(!['match','conflict'].includes(res.status)){text('decision',t('defer'));return}
 trial=[t('engonly'),loc,excerpt,(automatic?t('map'):t('manualLabel')),t('confirm'),'t = '+a+', df = '+d+', p = '+p,t(res.status),t('source'),res.reason].join('\n\n');
 text('decision',t(res.status)+' · '+t('source')+' · '+res.reason);$('saveCheck').hidden=false;$('holdFile').hidden=true;
};
$('holdFile').onclick=()=>{if($('excerpt').value.trim())save('unresolved.txt',[plus('outstanding'),$('location').value,$('excerpt').value].join('\n\n'))};
$('saveCheck').onclick=()=>{if(trial)save('t.txt',trial)};
const names=['TP','FN','FP','TN'];
for(const k of names){
 const label=make('label',k),inp=make('input','');inp.id=k;inp.inputMode='numeric';inp.oninput=()=>text('metrics','');label.append(inp);$('matrix').append(label)
}
$('calc').onclick=()=>{
 try{
  const values=Verify.matrix(...names.map(k=>/^\d+$/.test($(k).value)?Number($(k).value):NaN));
  text('metrics',Object.entries(values).map(([k,v])=>k+'  '+(v==null?'—':v.toFixed(6))).join('\n'))
 }catch{text('metrics',t('required'))}
};
const resetScan=()=>{text('scanResult','');$('exportCSV').disabled=true};
$('csv').oninput=$('report').oninput=resetScan;
$('sampleCSV').onclick=()=>{resetScan();$('csv').value='source,metric,value,level,low,high\nA1,accuracy,0.80,,,';$('report').value='Accuracy 0.70.'};
$('scan').onclick=()=>{
 resetScan();
 try{
  const findings=Verify.run($('csv').value,$('report').value);
  if(!findings.length)throw Error();
  text('scanResult',JSON.stringify(findings,null,2));$('exportCSV').disabled=false
 }catch{text('scanResult',t('defer'))}
};
$('exportCSV').onclick=()=>save('report.txt',[t('extraction'),$('csv').value,$('report').value,$('scanResult').textContent].join('\n\n'));
$('manuscript').onclick=()=>{$('query').value='quillratio-review';search();openSkill('quillratio-review')};
function clearEdit(){
 assessment='';text('comparison','');$('saveEdit').disabled=true;$('judgment').value=''
}
for(const id of ['a','b','locks'])$(id).oninput=clearEdit;
$('loadEdit').onclick=()=>{clearEdit();$('locks').value='';$('a').value='Scores rose by 4 points.';$('b').value='Scores rose to 4 points.'};
$('compare').onclick=()=>{
 const [a,b,l]=['a','b','locks'].map(id=>$(id).value);
 if(!a.trim()||!b.trim()){text('comparison',t('required'));return}
 const literal=DraftCheck.check(a,b,l),priority=selectedCues(a,b,prioritize,l);
 const lines=literal.map(o=>o.name+'\n'+JSON.stringify(o.left)+' → '+JSON.stringify(o.right));
 assessment=[t('caution'),t('source'),t('cue'),priority.join(' · ')||t('noCue'),t('literal'),...lines.length?lines:[t('noCue')]].join('\n\n');
 $('comparison').replaceChildren(make('pre',assessment));$('saveEdit').disabled=false;
};
$('saveEdit').onclick=()=>{if(!$('judgment').value.trim()){text('exportStatus',t('required'));$('judgment').focus();$('judgment').reportValidity();return}save('edits.txt',[t('original'),$('a').value,t('revision'),$('b').value,assessment,t('judgment'),$('judgment').value].join('\n\n'))};
$('rating').noValidate=true;
$('rating').onsubmit=e=>{
 e.preventDefault();
 if(!/^[A-Za-z0-9-]{2,16}$/.test($('code').value)){text('formStatus',t('required'));return}
 save('review.json',JSON.stringify({version:'1.0.0',lang,role,code:$('code').value,ratings:Object.fromEntries(criteria.map(k=>[k,c(k).value===''?null:Number(c(k).value)])),critical:$('critical').checked,note:$('note').value},null,2))
};
$('rating').onreset=()=>text('formStatus','');
$('wrong').onclick=()=>{feedback='retry';text('feedback',t(feedback))};
$('right').onclick=()=>{feedback='good';text('feedback',t(feedback))};
$('demo').onclick=$('sample').onclick=()=>{go('find');$('query').value=t('demo'+role);search();$('query').focus()};
$('searchForm').onsubmit=e=>{e.preventDefault();search();if(!$('card').hidden)$('title').focus();else ($('results').querySelector('button')||$('directory')).focus()};
$('query').oninput=()=>{$('query').dir='auto';search()};$('task').onchange=preview;
$('directory').onchange=e=>openSkill(e.target.value);
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('preview').value);text('status',t('copied'))}catch{$('preview').select();text('status',t('copyfail'))}};
$('download').onclick=()=>save(chosen+'.txt',$('preview').value);
$('discipline').onchange=()=>{if(routeContext)openSkill(null,'',false);c('field').value=field().key;workflow();search(false)};
$('options').oninput=e=>{if(e.target===c('field')){if(routeContext)openSkill(null,'',false);$('discipline').value=c('field').value||packs[0].key;workflow()}search(false)};
function paint(){
 const root=document.documentElement;root.lang=lang;root.dir=locales[lang].dir;document.title='QuillRatio · '+t('workspace');
 $('lang').value=lang;
 for(const el of document.querySelectorAll('[data-plus]'))el.textContent=plus(el.dataset.plus);
 shortRoutes();
 for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t);
 options($('role'),roleNames.map(r=>[r,t(r)]),role);
 const fields=packs.map(p=>[p.key,t('field.'+p.key)]);
 options($('discipline'),fields,$('discipline').value);
 for(const k of [...Object.keys(opts),'field'])options(c(k),[['',t('empty')],...(k==='field'?fields:opts[k].map(id=>[id,t(id)]))],c(k).value);
 options($('directory'),[['',t('choose')],...skills.map(s=>[s.id,s.id+' · '+t('skill.'+s.id)])],current?.id);
 for(const k of criteria)options(c(k),[['','—'],['0','0'],['1','1'],['2','2']],c(k).value);
 $('startPage').href=(lang==='en'?'home':lang)+'.html';$('docs').href='docs/'+lang.toUpperCase()+'.html';$('query').placeholder=t('search');
 $('query').dir=$('query').value?'auto':root.dir;
 if(feedback)text('feedback',t(feedback));text('formStatus','');
 workflow();projects();search(!current);go(active,false)
}
$('lang').onchange=()=>{resetScan();text('metrics','');lang=$('lang').value;$('fallback').hidden=true;invalidate();$('assign').hidden=true;text('mapping','');text('exportStatus','');const j=$('judgment').value;clearEdit();$('judgment').value=j;paint()};
$('role').onchange=()=>{if(routeContext){$('query').value='';openSkill(null,'',false)}role=$('role').value;$('rating').reset();for(const k of criteria)c(k).value='';paint()};
$('reset').onclick=()=>{
 text('exportStatus','');
 for(const el of document.querySelectorAll('input,textarea,select')){if(el.type==='checkbox')el.checked=false;else el.value=''}
 $('ranking').value='guided';resetScan();text('metrics','');$('csv').value='source,metric,value,level,low,high';notes={};current=null;role='Researcher';active='find';feedback='';text('feedback','');$('preferences').open=false;
 clearEdit();invalidate(true);paint();$('query').focus()
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();go('find');$('query').focus()}
 if(e.key==='Escape'&&e.target===$('query')){$('query').value='';search()}
});
$('fallback').hidden=lang===language;
paint();
if(location.hash){const x=location.hash.slice(1);if(pages.includes(x))go(x);else{$('query').value=x;search()}}
})();
