const fs=require('node:fs');
const write=(path,body)=>fs.writeFileSync(path,body.trim().replaceAll('\r\n','\n')+'\n');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
module.exports=()=>{
 fs.copyFileSync('release/report.html','results.html');
 const {skills,packs}=require('../finder/build')(),raw=require('../catalog.json');
 const assets='assets';fs.mkdirSync(assets,{recursive:true});fs.mkdirSync('guide',{recursive:true});
 const version='1.0.0',description='Offline academic research, scientific writing and teaching toolkit with 166 skills, 485 prompts, 36 discipline packs and printable classroom activities.';
 const catalog=skills.map(s=>({id:s.id,name:s.name,suite:s.suite,description:s.desc,category:s.category,source:raw.find(x=>x.id===s.id).skill,url:'index.html#'+s.id,prompts:s.prompts.map(p=>({id:p.id,title:p.title,url:'index.html#'+p.id}))}));
 const names=Object.fromEntries(skills.map(s=>[s.id,s.name]));
 const pages=[];
 const groups={Research:'Research methods and literature review',Write:'Academic writing and peer review responses',Teach:'Teaching, assessment and student practice',Check:'Manuscript review and numerical checks'};
 const style='body{margin:auto;padding:38px 5%;max-width:930px;color:#26223e;background:#faf9ff;font:17px/1.55 system-ui}a{color:#5336af;text-underline-offset:3px}nav{display:flex;flex-wrap:wrap;gap:16px}h1{font:clamp(32px,5vw,54px)/1.1 Georgia}h2{font-size:23px;margin-bottom:10px}section{padding:18px 0;border-top:1px solid #dcd7ed}p{margin:.55em 0}li{margin:.55em 0}summary{cursor:pointer;color:#5336af}section:target{background:#f0ebff}';
 function page(path,title,desc,body){
  let rel=path.includes('/')?'../':'';
  pages.push({path,title,desc});
  write(path,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | QuillRatio</title><style>'+style+'</style></head><body><nav><a href="'+rel+'index.html">QuillRatio</a><a href="'+rel+'guide.html">Field guide</a><a href="'+rel+'learn.html">Learning Studio</a><a href="'+rel+'results.html">Benchmarks</a></nav><main><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+body+'</main></body></html>');
 }
 const md=['# QuillRatio skill directory','Browse the skill instructions directly. Copy a task from the linked prompt files or enter its identifier in the offline finder. The two checking tools have separate instructions.'];
 const links=[];
 for(const [key,title] of Object.entries(groups)){
  const path='guide/'+key.toLowerCase()+'.html',entries=skills.filter(s=>s.suite===key);
  links.push('<li><a href="'+path+'">'+title+'</a> ('+entries.length+')</li>');
  md.push('## '+title,'| Skill | Purpose | Base prompts |\n|---|---|---|\n'+entries.map(s=>{
   const c=catalog.find(x=>x.id===s.id);
   return '| ['+s.id+' · '+s.name+'](../'+c.source+') | '+s.desc+' | '+(s.prompts.length?'['+s.prompts.map(p=>p.id).join(', ')+'](../'+c.source.replace('SKILL.md','prompts.md')+')':'[Studio](../Studio.html)')+' |'
  }).join('\n'));
  page(path,title,'Explore '+entries.length+' QuillRatio skills. Choose a task to open its instructions in the offline finder.',entries.map(s=>'<section id="'+s.id+'"><h2>'+esc(s.name)+'</h2><p>'+esc(s.desc)+'</p><p><b>Bring</b> '+esc(s.inputs)+'.</p><p>'+esc(s.method||s.output)+'</p><a href="../index.html#'+s.id+'">Open '+s.id+'</a><ul>'+s.prompts.map(p=>'<li><a href="../index.html#'+p.id+'">'+esc(p.title)+'</a></li>').join('')+'</ul></section>').join(''));
 }
 write('docs/SKILLS.md',md.join('\n\n'));
 const fields=[];
 for(const group of new Set(packs.map(p=>p.group))){
  const path='guide/'+group.toLowerCase().replace(/[^a-z]+/g,'-')+'.html';
  fields.push('<li><a href="'+path+'">'+esc(group)+'</a></li>');
  page(path,group+' starter packs','Six fictional cases with research methods, quality checks and role-specific teaching activities. Replace all practice evidence for real projects.',packs.filter(p=>p.group===group).map(p=>'<section id="'+p.key+'"><h2>'+esc(p.name)+'</h2><b>'+esc(p.question)+'</b><p>'+esc(p.sample)+'</p><p><b>Quality check</b> · '+esc(p.check)+'</p><p><b>Try next</b> · '+esc(p.transfer)+'</p>'+Object.entries(p.routes).map(([role,ids])=>'<details><summary>'+role+' workflow</summary><ol>'+ids.map(id=>'<li><a href="../index.html?role='+role+'#'+id+'">'+esc(names[id])+'</a></li>').join('')+'</ol></details>').join('')+'<p><a href="../index.html#pack-'+p.key+'">Open the full workflow</a></p></section>').join(''))
 }
 page('guide.html','Academic skills and discipline guide',description,'<section><h2>Find a method</h2><ul>'+links.join('')+'</ul></section><section><h2>Try a fictional research case</h2><ul>'+fields.join('')+'</ul></section><section><h2>Teach without an AI account</h2><p>Use the <a href="learn.html#present">seminar</a> and <a href="classroom/activities.html">six printable exercises</a>. Share the learner pages separately from the <a href="classroom/instructor.html">answer keys</a>.</p><h2>How does QuillRatio use AI?</h2><p>The English finder matches catalog terms locally. Practice cases use prepared feedback. Copy prompts into a separate approved assistant for generation. Never upload confidential evidence without authorization.</p><p>Read the <a href="results.html">evaluation and limitations</a> before interpreting automated flags.</p></section>');
 pages.unshift({path:'world.html',title:'QuillRatio · Research workspace',desc:'English, Arabic and French pilot with six fictional projects, localized search, 108 workflows and source checks.'},{path:'finder.html',title:'QuillRatio | Academic research, writing and teaching skills',desc:description},{path:'learn.html',title:'QuillRatio Learning Studio',desc:'Practice research reasoning with six offline cases, instructor notes and printable student worksheets.'},{path:'results.html',title:'QuillRatio Bench',desc:'Inspect synthetic numerical comparisons, editing errors and the limits of instruction-level AI pilots.'});
 const base=process.env.QUILLRATIO_BASE_URL||'';
 if(base&&(!/^https:\/\/[a-z0-9.-]+(?:\/[\w.-]+)*\/$/i.test(base)||new URL(base).href!==base))throw Error('Use an absolute, normalized HTTPS directory URL ending in /');
 const url=p=>base+(p==='index.html'&&base?'':p);
 for(const {path,title,desc} of pages){
  const rel=path.includes('/')?'../':'';
  const meta={'og:title':title,'og:description':desc,'og:type':'website','og:site_name':'QuillRatio'};
  if(base)Object.assign(meta,{'og:url':url(path),'og:image':base+'landing/social.png','og:image:alt':'QuillRatio academic research, writing and teaching toolkit'});
  const schema={'@context':'https://schema.org','@type':path==='finder.html'?'WebApplication':'WebPage',name:path==='finder.html'?'QuillRatio':title,description:desc,inLanguage:path==='world.html'?['en','fr','ar']:'en',...(base?{url:url(path)}:{}),...(path==='finder.html'?{applicationCategory:'EducationalApplication',operatingSystem:'Any modern web browser',softwareVersion:version}:{})};
  const tags=Object.entries(meta).map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('')+'<link rel="icon" href="'+rel+'assets/quill.svg">'+(base?'<link rel="canonical" href="'+url(path)+'"><meta name="twitter:card" content="summary_large_image">':'')+'<meta name="description" content="'+esc(desc)+'"><script type="application/ld+json">'+JSON.stringify(schema)+'</script>';
  const src=fs.readFileSync(path,'utf8').replace(/<meta name="description"[^>]*>/g,'');
  write(path,src.includes('</head>')?src.replace('</head>',tags+'</head>'):src.replace('</title>','</title>'+tags))
 }
 if(base)write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+url(p.path)+'</loc></url>').join('')+'</urlset>');
 else if(fs.existsSync('sitemap.xml'))throw Error('Use a fresh checkout for offline builds after generating a sitemap.');
 write('discovery.json',JSON.stringify({name:'QuillRatio',version,description,language:'en',pilotLanguages:['en','fr','ar'],workspace:'world.html',projects:'projects/index.html',languageCoverage:'intl/coverage.json',urlBase:base||'./',roles:['Researcher','Professor','Student'],pages,benchmarks:'results.html',currentTrial:'search/README.md',selectionGate:'methods/results.md',audit:'quality13/README.md',citation:'CITATION.cff',catalog,fields:packs.map(p=>({name:p.name,group:p.group,question:p.question,url:'index.html#pack-'+p.key,routes:p.routes}))},null,2));

 const logo=fs.readFileSync('finder/template.html','utf8').match(/<svg.*?<\/svg>/)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#6045cc');
 write('assets/quill.svg',logo);

};
