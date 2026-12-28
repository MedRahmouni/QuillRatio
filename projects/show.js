'use strict';
const el=k=>document.getElementById(k), roles=['Student','Professor','Researcher'];
const args=new URLSearchParams(location.search), known=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let role=roles.includes(args.get('role'))?args.get('role'):'Researcher';
let fallback=args.has('lang')&&!known(languages,args.get('lang'));
let lang=fallback?'en':args.get('lang')||'en', twin='', stage=1, notes=new Map();
const tr=k=>dictionaries[lang][k]??('EN · '+dictionaries.en[k]);
function languageOptions(selected){
 return Object.entries(languages).map(([k,[v]])=>'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+v+'</option>').join('');
}
function languageBar(){
 document.documentElement.lang=lang;document.documentElement.dir=languages[lang][1];
 el('skip').textContent=tr('skip');
 el('toolbar').innerHTML='<a class="brand" dir="ltr" id="home" href="../world.html?lang='+lang+'&amp;role='+role+'">QuillRatio <span>↗</span></a>'+
 '<a class="home" href="../world.html?lang='+lang+'&amp;role='+role+'">'+tr('home')+'</a><div class="menu">'+
 '<label>'+tr('role')+' <select id="role">'+roles.map(k=>'<option value="'+k+'" '+(k===role?'selected':'')+'>'+tr(k)+'</option>').join('')+'</select></label>'+
 '<label>'+tr('language')+' <select id="language" dir="auto">'+languageOptions(lang)+'</select></label></div>';
 el('language').onchange=e=>{lang=e.target.value;fallback=false;if(twin===lang)twin='';change('language')};
 el('role').onchange=e=>{role=e.target.value;stage=1;change('role')};
}
function change(k){
 // Some file: origins prohibit changes to the query. The current page still works.
 try{history.replaceState(null,'','?lang='+lang+'&role='+role+location.hash)}catch{}
 render();el(k).focus();
}
function titleBlock(text,badge,info){
 return '<div class="eyebrow">'+badge+'</div><h1>'+text+'</h1><p class="brief">'+info+'</p>';
}
function gallery(){
 // Raw case motifs. Individual evidence tables carry the numeric alternatives.
 const motifs=[
 '<path d="M9 52L42 49M9 17L42 22M9 47L42 27" stroke-width="4"/><circle cx="42" cy="27" r="5"/>',
 '<path d="M8 12H45V36H24L16 44V36H8ZM27 42H52V22M16 19H35M16 26H29"/>',
 '<path d="M8 13H43M8 25H43M8 37H43M8 49H43" stroke-dasharray="6 4"/><path d="M27 6V56" stroke-width="3"/>',
 '<path d="M9 47H51M12 40V13M19 40V19M25 40V23M32 40V26M38 40V19M45 40V30" stroke-width="4"/>',
 '<path d="M9 10H27V29H9ZM32 10H50V29H32ZM18 32V42H41V32M30 42V53"/>',
 '<path d="M9 14Q20 9 30 16Q40 9 51 14V47Q40 42 30 49Q20 42 9 47ZM30 16V49M14 23H23M14 30H23M36 23H45M36 30H45"/>'
 ];
 return '<section class="intro">'+titleBlock(tr('title'),tr('tag')+' · 06',tr('intro'))+'</section><div id="grid">'+Object.entries(cases).map(([pid,s],index)=>
 '<a class="card c'+index+'" href="#'+pid+'"><div class="cardhead"><span class="id" dir="ltr">'+pid+'</span> '+tr(pid+'.kind')+
 '<svg aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">'+motifs[index]+'</svg></div>'+
 '<h2>'+tr(pid+'.title')+'</h2><p>'+tr(pid+'.question')+'</p><span class="go">'+tr('open')+' <i aria-hidden="true">→</i></span></a>').join('')+'</div>';
}
function project(pid){
 const issue=cases[pid],isProf=role==='Professor',isStudent=role==='Student';
 const term=k=>pid+'.'+k;
 function bilingual(k){
  return '<p>'+tr(k)+'</p>'+(twin?'<p class="other" lang="'+twin+'" dir="'+languages[twin][1]+'">'+dictionaries[twin][k]+'</p>':'');
 }
 const row=k=>bilingual(term(k));
 const selected=['inputs','reason','conclude','retest'][stage-1];
 const brief=stage===1?'':stage===2?row('task'):stage===3?'<div class="notice"><strong>'+tr('draft')+'</strong>'+row('draft')+'</div>'+bilingual('revise'):row('transfer');
 const answers=[[],[['plan','design'],['steps','process']],[['comments','review'],['product','final']],[['answer','key']]][stage-1];
 const work=(!isStudent&&stage>1)?'<details id="solution"><summary>'+tr('sample')+'</summary>'+
 answers.map(([title,k])=>'<h3>'+tr(title)+'</h3>'+row(k)).join('')+(stage===3?'<small>'+tr('cited')+' · <bdi dir="ltr">'+issue.rows.map(r=>r[0]).join(' · ')+'</bdi></small>':'')+(isProf?'<div class="notice">'+bilingual('criteria')+'</div>':'')+'</details>':'';
 const code=pid+'-'+role;
 if(!notes.has(code))notes.set(code,['','','','']);
 const log=notes.get(code);
 const chooser='<label>'+tr('compare')+' <select id="twin"><option value="">'+tr('off')+'</option>'+
 Object.keys(languages).filter(k=>k!==lang).map(k=>'<option value="'+k+'" '+(twin===k?'selected':'')+'>'+languages[k][0]+'</option>').join('')+'</select></label>';
 return '<nav><a href="#all"><i aria-hidden="true">←</i> '+tr('all')+'</a>'+chooser+'</nav>'+
 '<section class="intro small">'+titleBlock(tr(term('title')),'<bdi dir="ltr">'+pid+'</bdi> · '+tr(term('kind')),tr(term('question')))+
 (twin?'<p class="other" lang="'+twin+'" dir="'+languages[twin][1]+'">'+dictionaries[twin][term('question')]+'</p>':'')+'</section>'+
 '<p class="roleMode">'+tr(role.toLowerCase()+'Mode')+'</p>'+
 '<nav class="stages" aria-label="'+tr('path')+'">'+[1,2,3,4].map(i=>'<button data-step="'+i+'" '+(i===stage?'aria-current="step"':'')+'>'+i+' · '+tr('stage'+i)+'</button>').join('')+'</nav>'+
 '<div class="columns"><section class="panel evidence"><h2>'+tr('evidence')+'</h2>'+row('material')+issue.figures[lang]+
 '<p class="fine">'+tr('fiction')+'</p></section>'+
 '<section class="panel actions"><div class="eyebrow">'+tr('stage'+stage)+'</div><h2 id="prompt" tabindex="-1">'+tr('ask')+'</h2>'+
 (isProf?'<p class="facilitator">'+tr('fac'+stage)+'</p>':'')+brief+bilingual(selected)+
 (stage>1?'<details class="prior"><summary>'+tr('previous')+'</summary><p dir="auto" id="priorNote"></p></details>':'')+
 '<label class="entry">'+tr('notes')+'<textarea id="notes" rows="5" dir="auto" maxlength="6000" autocomplete="off" aria-describedby="warning"></textarea></label>'+
 '<p class="fine" id="warning">'+tr('privacy')+'</p>'+work+
 '<div class="navBtns">'+(stage>1?'<button data-step="'+(stage-1)+'">'+tr('back')+'</button>':'')+
 (stage<4?'<button class="primary" data-step="'+(stage+1)+'">'+tr('next')+' <i>→</i></button>':'<a class="primary" href="#all">'+tr('all')+'</a>')+
 '</div></section></div><nav class="bar"><button id="download">'+tr('export')+'</button><button id="clear">'+tr('clear')+'</button><span id="status" role="status"></span></nav>'+
 '<aside><h2>'+tr('downloads')+'</h2><nav class="bar"><a href="sheets/'+pid+'-'+lang+'.html" target="_blank" rel="noopener">'+tr('sheet')+' ↗</a>'+
 (isProf?'<a href="keys/'+pid+'-'+lang+'.html" target="_blank" rel="noopener">'+tr('key')+' ↗</a>':'')+'</nav><p class="fine">'+tr('sharing')+'</p>'+
 '<div>'+tr('related')+' · <bdi dir="ltr">'+issue.skills.join(' · ')+'</bdi></div></aside>';
}
function bind(pid){
 const log=notes.get(pid+'-'+role);
 el('twin').onchange=e=>{twin=e.target.value;render();el('twin').focus()};
 el('notes').value=log[stage-1];
 el('notes').oninput=e=>{log[stage-1]=e.target.value};
 if(el('priorNote'))el('priorNote').textContent=log[stage-2]||tr('empty');
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  stage=+b.dataset.step;render();el('prompt').focus({preventScroll:true});
  document.querySelector('.stages').scrollIntoView();
 });
 el('clear').onclick=()=>{
  if(confirm(tr('confirm'))){log.fill('');render();el('clear').focus();el('status').textContent=tr('resetDone')}
 };
 el('download').onclick=()=>{
  const lines=['QuillRatio · '+pid+' · '+tr(role)+' · '+tr(pid+'.title'),tr('fiction'),tr(pid+'.question'),tr(pid+'.material'),tr(pid+'.legend'),
  ...cases[pid].rows.map(r=>r.join(' · ')),tr('draft')+' · '+tr(pid+'.draft'),tr('notes')];
  log.forEach((v,i)=>lines.push('',tr('stage'+(i+1)),tr(pid+'.'+['question','task','draft','transfer'][i]),v));
  const a=document.createElement('a');a.download=pid+'-'+role+'-'+lang+'.txt';
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 };
}
function render(){
 languageBar();
 const id=location.hash.slice(1),pid=known(cases,id)?id:null;
 document.title=(pid?tr(pid+'.title'):tr('tag'))+' · QuillRatio';
 el('main').innerHTML=(fallback?'<p role="status">'+tr('fallback')+'</p>':'')+(pid?project(pid):gallery())+
 '<footer>'+tr('pilot')+((lang!=='en'||twin)?' · '+tr('reviewer'):'')+'</footer>';
 if(pid)bind(pid);
}
addEventListener('hashchange',()=>{stage=1;render();el('main').focus();window.scrollTo(0,0)});
render();
