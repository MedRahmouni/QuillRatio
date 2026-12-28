'use strict';
const paths={
 compass:'M12 2a10 10 0 1 0 .01 0M16 8l-2.4 5.6L8 16l2.4-5.6z',
 bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',
 clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
 shield:'M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM8 12l3 3 5-6',
 file:'M14 2H5v20h14V7zM14 2v6h5M8 12h8M8 16h5',
 compare:'M3 4h7v14H3zM14 6h7v14h-7zM6 8h1m-1 4h1m10-2h1m-1 4h1',
 board:'M2 4h20M4 4v12h16V4M12 16v5m-4 0 4-5 4 5M8 12l3-3 2 2 3-4',
 help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 5 2.3q-2 1-2 2.7M12 17h.01',
 menu:'M3 6h18M3 12h18M3 18h18',next:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',
 user:'M12 4a4 4 0 1 0 .01 0M4 21q0-6 8-6t8 6',
 spark:'M9 4q0 8 7 8-7 0-7 9 0-9-7-9 7 0 7-8zM18 2v6m-3-3h6m-3 11v5m-2.5-2.5h5',
 search:'M10.5 3a7.5 7.5 0 1 0 .01 0M16 16l5 5',arrow:'M4 12h16m-7-7 7 7-7 7',
 close:'M6 6l12 12M18 6 6 18',sort:'M7 3v18l-4-4m14 4V3l4 4',
 Research:'M10 3a7 7 0 1 0 .01 0M15 15l6 6M7 11l2-2 2 2 2-3',
 Write:'M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM15 5l4 4M13 21h8',
 Teach:'M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2zM12 6v15',
 copy:'M8 8h12v13H8zM4 16V4h12',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
};
paths.Check=paths.shield;
const icon=k=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const $=id=>document.getElementById(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const skills=new Map(data.skills.map(x=>[x.id,x])),search=createFinder(data.skills);
const suites={All:'All skills',Research:'Research',Write:'Write',Teach:'Teach',Check:'Verify & Review'};
const files={Research:'library/Library.html',Write:'write/Write.html',Teach:'teach/Teach.html',Check:'Studio.html'};
const examples={Researcher:['Find a research gap','Improve my abstract','Design a rubric'],Professor:['Plan a lesson','Design a rubric','Create a quiz'],Student:['Quiz me','Prepare my defense','Give me a hint']};
const pageNames={finder:'Skill finder',recent:'Recent',saved:'Saved'};
let prefs={};
try{prefs=JSON.parse(localStorage.getItem('quillratio-v8'))||{}}catch{}
let role=Object.hasOwn(examples,prefs.role)?prefs.role:'Researcher',view='finder',suite='All',limit=12,results=[],timer;
const valid=arr=>Array.isArray(arr)?[...new Set(arr.filter(id=>skills.has(id)))]:[];
let saved=valid(prefs.saved),recent=valid(prefs.recent);
function notice(msg){
 const box=$('detail').open?$('feedback'):$('status');
 box.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>{box.textContent='';$('status').textContent=''},2600)
}
function persist(){
 try{localStorage.setItem('quillratio-v8',JSON.stringify({role,saved,recent}))}catch{notice('Changes last only until you close or reload this page.')}
}
function setRole(){
 $('role').value=role;
 $('learn').href=$('first').href='learn.html?role='+role;
 $('examples').innerHTML='<span>Try</span>'+examples[role].map(q=>'<button>'+q+'</button>').join('');
}
function saveButton(s){
 const yes=saved.includes(s.id);
 return '<button class="save" data-save="'+s.id+'" aria-label="Save '+esc(s.name)+'" aria-pressed="'+yes+'" title="'+(yes?'Remove from saved':'Save skill')+'">'+icon('bookmark')+'</button>'
}
function badge(s){return '<span class="tile">'+icon(s.suite==='Check'&&s.name==='Review'?'file':s.suite)+'</span>'}
function render(){
 const q=$('query').value.trim();
 $('browseHint').hidden=!q;$('clear').hidden=!q;$('page').textContent=pageNames[view];
 $('nSaved').textContent=saved.length;
 $('forget').hidden=view!=='recent'||!recent.length;
 document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-current',btn.dataset.view===view?'page':'false'));
 $('tabs').innerHTML=Object.entries(suites).map(([key,name])=>'<button data-tab="'+key+'" aria-pressed="'+(suite===key)+'">'+icon(key==='All'?'grid':key)+name+'</button>').join('');
 const subset=view==='recent'?recent:view==='saved'?saved:null;
 results=search(q,role,preference()).filter(({s})=>(!subset||subset.includes(s.id))&&(suite==='All'||s.suite===suite));
 $('sort').options[0].text=q?'Relevance':subset?'Most recent':'Recommended';
 if($('sort').value!=='best')results.sort((a,b)=>a.s.name.localeCompare(b.s.name,'en')*($('sort').value==='az'?1:-1));
 else if(!q&&subset)results.sort((a,b)=>subset.indexOf(a.s.id)-subset.indexOf(b.s.id));
 guideResults(q);
 $('heading').textContent=q?'Search results':view==='finder'?'Explore skills':pageNames[view]+' skills';
 $('total').textContent=results.length;$('total').setAttribute('aria-label',results.length+' skills');
 $('cards').innerHTML=results.slice(0,limit).map(({s,task})=>'<article class="'+s.suite+'"><div class="top">'+badge(s)+saveButton(s)+'</div><h3><button data-open="'+s.id+'">'+esc(s.name)+'</button></h3><p>'+esc(s.desc)+'</p><div class="meta"><b>'+suites[s.suite]+'</b>'+(s.prompts.length?s.prompts.length+' prompts':'Tool & guide')+icon('arrow')+'</div></article>').join('');
 $('more').hidden=results.length<=limit;
 if(!results.length){
  let empty=subset&&!subset.length;
  $('cards').innerHTML='<div class="empty"><h2>'+(empty?'No '+pageNames[view].toLowerCase()+' skills yet':'No matching skills')+'</h2><p>'+(empty?(view==='saved'?'Use the bookmark on any skill to save it here.':'Skills you open will appear here.'):'No confident match in this view. Try a specific academic task, a prompt ID or a different suite.')+'</p><button class="primary" data-view="finder">Explore all skills</button></div>'
 }
}
function refresh(){limit=12;render()}
function go(v){
 leavePacks();
 view=v;suite='All';$('sort').value='best';$('query').value='';refresh();window.scrollTo(0,0);
}
function menu(on){
 $('rail').classList.toggle('open',on);$('shade').hidden=!on;
 document.querySelector('main').inert=on;
 $('menu').setAttribute('aria-expanded',on);$('menu').setAttribute('aria-label',on?'Close menu':'Toggle navigation');
 if(on)$('rail').querySelector('button').focus();
}
matchMedia('(max-width:1010px)').addEventListener('change',()=>menu(false));
const phone=matchMedia('(max-width:570px)');
function placeholder(){$('query').placeholder=phone.matches?'Describe your task…':'Describe your task or search skills…'}
phone.addEventListener('change',placeholder);placeholder();
function jump(){
 $('heading').scrollIntoView({block:'start'});const btn=$('cards').querySelector('[data-open], [data-view]');btn?.focus({preventScroll:true});
}
$('query').oninput=refresh;
$('form').onsubmit=e=>{e.preventDefault();jump()};
$('sort').onchange=refresh;
$('clear').onclick=()=>{$('query').value='';refresh();$('query').focus()};
$('examples').onclick=e=>{if(e.target.matches('button')){go('finder');$('query').value=e.target.textContent;refresh();jump()}};
$('role').onchange=()=>{role=$('role').value;
 if(new URLSearchParams(location.search).has('role'))try{history.replaceState(null,'','?role='+role+location.hash)}catch{}
 setRole();persist();refresh();if(!$('packView').hidden)showPacks(activePack)};
$('more').onclick=()=>{let n=limit;limit+=12;render();$('cards').children[n]?.querySelector('[data-open]').focus()};
$('menu').onclick=()=>menu(true);$('shade').onclick=()=>{menu(false);$('menu').focus()};
$('forget').onclick=()=>{recent=[];persist();refresh()};
$('help').onclick=()=>{if(!$('shade').hidden)$('menu').focus();menu(false);$('guide').showModal()};
$('resetData').onclick=()=>{if(confirm('Clear workflow progress, bookmarks, recent skills and role on this browser?')){progress={};try{localStorage.removeItem('quillratio-packs')}catch{}
 $('wipe').click();saved=[];recent=[];role='Researcher';setRole();persist();$('guide').close();go('finder')}};
function openSkill(id,promptId){
 const s=skills.get(id);if(!s)return;
 const match=results.find(r=>r.s.id===id);
 const prompts=s.prompts,tool=!prompts.length;
 const selected=prompts.find(p=>p.id===promptId)||match?.task||prompts[0];
 recent=[id,...recent.filter(x=>x!==id)].slice(0,30);persist();
 $('inside').className=s.suite;
 $('inside').innerHTML='<div class="dialogTop">'+badge(s)+'<span class="suite">'+suites[s.suite]+'</span><small>'+esc(s.id)+'</small>'+saveButton(s)+'<button class="close" autofocus aria-label="Close">'+icon('close')+'</button></div>'+
 '<h2 id="skillName">'+esc(s.name)+'</h2><p class="desc">'+esc(s.desc)+'</p>'+
 (match?.why.length?'<p>Matched terms · '+esc(match.why.join(', '))+'</p>':'')+
 '<details><summary>What to provide'+(tool?'':' & example')+'</summary><p><strong>Bring</strong> · '+esc(s.inputs)+'</p><p><strong>Expected output</strong> · '+esc(s.output)+'</p>'+(s.decision?'<p><strong>Decision check</strong> · '+esc(s.decision)+'</p>':'')+(tool?'':'<p><strong>Example</strong> · '+esc(s.case)+' '+esc(s.answer)+'</p>')+'</details>'+
 (tool?'<p>Open Studio to check metrics or export a review packet. Start blank to replace the fictional example. For a single result, use the <a class="suite" target="_blank" rel="noopener" href="QuillRatio.html">sentence checker ↗</a>.</p>':'<div class="picks" role="group" aria-label="Choose prompt">'+prompts.map(p=>'<button data-pick="'+p.id+'"><span>'+p.id+'</span>'+esc(p.title)+'</button>').join('')+'</div>')+
 '<label for="text"><b>'+role+(tool?' instructions':' prompt')+'</b></label><textarea id="text" readonly></textarea><div class="actions"><button class="primary" id="copy">'+icon('copy')+'Copy '+(tool?'instructions':'prompt')+'</button><button class="outline" id="download">'+icon('download')+'Download</button><a id="launch" rel="noopener" target="_blank">Open '+(tool?'Studio':s.suite==='Research'?'Library':s.suite)+' ↗</a></div><p id="feedback" role="status"></p><p>Use with an approved assistant. '+(tool?'Supply only authorized sources. Local scripts require the extracted package.':'Fill the brackets with authorized material. Follow course rules and check the response.')+'</p>';
 function choose(p){
  $('inside').querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick===p.id));
  $('text').value=data.roles[s.suite][role]+'\n\n'+(tool?s.instructions:p.text)+(context.text?'\n\n'+context.text:'');
  $('text').scrollTop=0;
  $('launch').href=files[s.suite]+(tool?'':'?role='+role+'#'+p.id);
  $('download').onclick=()=>{
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([$('text').value],{type:'text/plain;charset=utf-8'}));link.download='QuillRatio-'+(p?.id||id)+'-'+role+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  };
  setHash(p?.id||id)
 }
 choose(selected);
 $('inside').querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>choose(prompts[i]));
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('text').value);notice('Copied to clipboard.')}
  catch{$('text').select();notice('Text selected. Use Ctrl+C or Command+C to copy.')}
 };
 $('detail').showModal();$('detail').scrollTop=0;
}
function setHash(value){try{history.replaceState(null,'','#'+value)}catch{}}
$('detail').onclose=()=>{setHash(activePack?'pack-'+activePack.key:'');if(view==='recent')render()};
function deepLink(){
 const id=location.hash.slice(1);
 const s=data.skills.find(s=>s.id===id||s.prompts.some(p=>p.id===id));
 if(s)openSkill(s.id,id)
}
window.addEventListener('hashchange',deepLink);
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const {view:v,tab,open,save}=b.dataset;
 if(b.closest('aside')&&!$('shade').hidden){menu(false);$('menu').focus()}
 if(v)go(v);
 if(tab){suite=tab;refresh();$('tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 if(open)openSkill(open);
 if(save){
  const del=saved.includes(save);
  saved=del?saved.filter(id=>id!==save):[save,...saved];persist();
  if(view==='saved'&&del)render();
  $('nSaved').textContent=saved.length;
  document.querySelectorAll('[data-save="'+save+'"]').forEach(el=>{el.setAttribute('aria-pressed',!del);el.title=del?'Save skill':'Remove from saved'});
 }
 if(b.matches('.close'))b.closest('dialog').close();
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Tab'&&!$('shade').hidden){
  const items=$('rail').querySelectorAll('a,button'),first=items[0],last=items[items.length-1];
  if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
  if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
 }
 if(e.key==='Escape'&&!$('shade').hidden)$('shade').click();
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea,select')){e.preventDefault();menu(false);if(!$('packView').hidden&&!$('discipline'))showPacks();($('discipline')||$('query')).focus()}
});
const initialRole=new URLSearchParams(location.search).get('role');
if(Object.hasOwn(examples,initialRole))role=initialRole;
startContext();setRole();render();deepLink();
