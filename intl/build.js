'use strict';
const fs=require('fs'),crypto=require('crypto');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n').trim();
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
const lines=name=>read('intl/'+name+'.txt').split('\n').map(l=>l.split('|'));
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
function build(pin=false){
 const {skills,packs,roles}=require('../finder/build')(),messages={},keys={},lex={},opts={},boost={},fallback={};
 const locales={en:{dir:'ltr',index:0},fr:{dir:'ltr',index:1},ar:{dir:'rtl',index:2},fa:{dir:'rtl',fallback:'en',enabled:false}};
 function put(key,...v){
  if(Object.hasOwn(messages,key)||!key||v.length!==3||v.some(x=>!x?.trim()))throw Error('Duplicate or incomplete key '+key);
  const tokens=s=>(s.match(/\{[^}]+\}|\d+(?:\.\d+)?%?/g)||[]).sort().join(' ');
  if(v.some(x=>tokens(x.replace(/(\d) %/g,'$1%'))!==tokens(v[0])))throw Error('Check numeric or placeholder fidelity '+key);
  messages[key]=v;keys[key]=Object.fromEntries(['en','fr','ar'].map((l,i)=>[l,digest(v[i])]));
 }
 for(const line of [...lines('messages'),...lines('support')])put(...line);
 let group;
 for(const [id,en,fr,ar,ids] of lines('options')){
  if(!en){group=id;opts[id]=[];continue}
  put(id,en,fr,ar);opts[group].push(id);boost[id]=ids?ids.split(' '):[];
 }
 for(const [key,fr,ar,...example] of lines('fields')){
  const p=packs.find(x=>x.key===key);
  put('field.'+key,p.name,fr,ar);put('case.'+key,...example);
  fallback['packet.'+key]=digest(JSON.stringify([p.question,p.sample,p.materials,p.check,p.goal,p.transfer,p.checkpoint]));
 }
 for(const [id,...values] of lines('skills')){
  const s=skills.find(x=>x.id===id);
  if(!s||values.length!==5||values.some(x=>!x.trim()))throw Error(id);
  put('skill.'+id,s.name,values[0],values[1]);lex[id]=values;
  for(const p of s.prompts)fallback['prompt.'+p.id]=digest(p.text);
  if(s.instructions)fallback['tool.'+id]=digest(s.instructions)
 }
 if(Object.keys(lex).length!==166||Object.keys(fallback).length!==523||packs.some(p=>!messages['field.'+p.key]))throw Error('Incomplete inventory');
 const template=read('intl/template.html');
 for(const m of template.matchAll(/data-t="([^"]+)"/g))if(!messages[m[1]])throw Error(m[1]);
 const docs={};
 for(const lang of ['en','fr','ar']){
  const file='docs/'+lang.toUpperCase(),md=read(file+'.md');
  docs[lang]=digest(md);
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const link=s=>escape(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,title,url)=>'<a href="'+url.replace(/^(EN|FR|AR)\.md$/,'$1.html')+'">'+title+'</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  const chunks=md.split('\n\n').map(x=>x.startsWith('# ')?'<h1>'+link(x.slice(2))+'</h1>':x.startsWith('## ')?'<h2>'+link(x.slice(3))+'</h2>':x.startsWith('1. ')?'<ol>'+x.split('\n').map(line=>'<li>'+link(line.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>':'<p>'+link(x)+'</p>');
  fs.writeFileSync(file+'.html','<!doctype html><html lang="'+lang+'" dir="'+locales[lang].dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(md.split('\n')[0].slice(2))+'</title><style>body{font:18px/1.75 system-ui;color:#292248;background:#faf9ff;max-width:48em;padding:4%;margin:auto}a{color:#503299}h1{font-size:clamp(1.6rem,4vw,2.4rem)}li{margin-block:1em}a:focus-visible{outline:3px solid #9a4e08}</style></head><body><main>'+chunks.join('\n')+'</main></body></html>\n')
 }
 for(const [suite,rs] of Object.entries(roles))for(const [role,val] of Object.entries(rs))fallback['role.'+suite+'.'+role]=digest(val);
 const pins='intl/pins.json',manifest=JSON.stringify({keys,docs,fallback},null,2)+'\n';
 if(pin)fs.writeFileSync(pins,manifest);
 if(read(pins)!==manifest.trim())throw Error('Review changed sources and translations before refreshing pins');
 const summary={languages:locales,missing:{en:[],ar:[],fr:[],fa:'all'},documentHashes:docs,reviewer:null,fallbackLanguage:'en',draftKeys:Object.keys(keys),nativeReviewed:[],sourceOnly:Object.keys(fallback),pinsSHA256:digest(manifest)};
 fs.writeFileSync('intl/coverage.json',JSON.stringify(summary,null,2)+'\n');
 const code=['finder/concepts.js','finder/search.js','intl/rank.js','intl/related.js','intl/discover.js','intl/guided.js','quality13/checks.js','skills/quillratio/scripts/verify.js','skills/quillratio/scripts/single.js','intl/confirmed.js','intl/revised.js','write/priority.js','methods/selected.js','methods/bound.js','intl/companion.js','intl/safeguards.js'].map(read);
 code.push(read('write/compare.js').split("if(typeof module!=='object')")[0]);
 const cards={};
 for(const [id,fr,ar,...rest] of lines('cards')){
  if(rest.length||cards[id]||!fallback['prompt.'+id]||!fr?.trim()||!/[ء-ي]/.test(ar||''))throw Error('Check card '+id);
  cards[id]=[fr,ar]
 }
 if(Object.keys(cards).length!==485)throw Error('Missing local task cards');
 for(let i=0;i<2;i++)if(new Set(Object.values(cards).map(pair=>pair[i])).size!==485)throw Error('Duplicate translated task');
 if(digest(read('intl/cards.txt'))!==read('intl/cards.sha256'))throw Error('Review task edits');
 const payload={cards,skills:skills.map(({answer,...s})=>s),packs:packs.map(({checkpoint,...p})=>p),roles,messages,opts,boost,lex,locales};
 code.push('const catalog='+json(payload),read('intl/app.js'));
 const html=template.replace('@@css@@',()=>read('intl/styles.css')).replace('@@js@@',()=>code.join('\n;\n'));
 fs.writeFileSync('world.html',html+'\n');
 console.log(Object.keys(keys).length,'trilingual keys,',Object.keys(fallback).length,'source records, no native approval')
}
if(require.main===module)build(process.argv.includes('--pin'));
module.exports=build;
