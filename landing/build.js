'use strict';
const fs=require('node:fs'),path=require('node:path');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8').replaceAll('\r\n','\n').trim();
const langs=['en','fr','ar'],pages=['home.html','fr.html','ar.html'];
const rows=read('copy.txt').split('\n').map(line=>line.split('|'));
if(rows.some(r=>r.length!==4||r.some(x=>!x.trim()))||rows.length!==new Set(rows.map(r=>r[0])).size)throw Error('Landing copy');
const base=process.env.QUILLRATIO_BASE_URL||'';
if(base&&!/^https:\/\/[\w.-]+(\/[\w.-]+)*\/$/.test(base))throw Error('Invalid site root');
const project='https://github.com/MedRahmouni/QuillRatio';
const icons=[
'M3 19V6h5l3 3h10v10z M3 13h18',
'M4 16L16 4l4 4L8 20H4z M13 7l4 4',
'M14 17H5V3h13v6 M8 7h6 M8 11h3 M18.8 18.8L22 22 M20 16a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14',
'M3 20V4 M3 20h18 M8 16v-4 M13 16V5 M18 16V9',
'M5 5h14v11h-8l-5 4v-4H3V5z M8 10l2 2 4-4'
];
const icon=d=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const arrow='<span class="arr" aria-hidden="true">→</span>';
function build(output=process.cwd()){
 const {version_doi:doi,publication_date:date,title,version}=JSON.parse(read('../citation/record.json'));
 if(doi&&!/^10\.\d+\/zenodo\.\d+$/.test(doi))throw Error('Unverified DOI shape');
 const src=JSON.parse(read('../projects/sources.json')).Q01.rows;
 if(src.map(r=>r.join(':')).join()!= 'N1:9/10,S1:18/90,N2:72/90,S2:1/10')throw Error('Review Q01 example');
 langs.forEach((lang,i)=>{
 const t=Object.fromEntries(rows.map(r=>[r[0],esc(r[i+1])]));
 const pathFor=l=>base+(l?pages[l]:'');
 const w='world.html?lang='+lang, p='projects/index.html?lang='+lang;
 const langLinks=['EN','FR','عربي'].map((label,j)=>`<a href="${pages[j]}" lang="${langs[j]}" hreflang="${langs[j]}" ${j===i?'aria-current="page"':''}>${label}</a>`).join('');
 const cards=[w+'#path',w+'#edits',w+'#quillratio-review',p+'&amp;role=Professor',w+'#studio',w+'#help'].map((href,j)=>`<a class="card" href="${href}">${icon(icons[j])}<h3>${t['tool'+(j+1)]} ${arrow}</h3><span>${t['use'+(j+1)]}</span></a>`).join('');
 const nav=`<a href="#tools">${t.explore}</a><a href="#about">${t.support}</a><a href="#credit">${t.cite}</a>`;
 const brand=`<a class="brand" href="${pages[i]}" dir="ltr"><img alt="" src="landing/mark.svg" width="39" height="39">QuillRatio</a>`;
 const download=base?`<a class="btn" href="${project}/releases/download/v1.0.0/QuillRatio-1.0.0.zip">${t.zip} ↓</a>`:'';
 const github=base?`<a class="btn" href="${project}">${t.code} ${arrow}</a>`:'';
 const bars=[[27,73],[90,80],[20,10]],fractions=[['27/100','73/100'],['9/10','72/90'],['18/90','1/10']];
 const panels=bars.map((group,n)=>`<div class="plot" ${n?'hidden':''}>
 ${group.map((value,j)=>`<div class="barrow"><div><span>${t.month} ${j+1}</span><bdi dir="ltr">${fractions[n][j]}</bdi></div><div class="track"><div style="width:${value}%"></div></div><strong dir="ltr">${value}%</strong></div>`).join('')}
 <p>${[t.combined,t.nDetail,t.sDetail][n]}</p></div>`).join('');
 const sidemeta=base?`<link rel="canonical" href="${pathFor(i)}">
 ${langs.map((l,k)=>`<link rel="alternate" hreflang="${l}" href="${pathFor(k)}">`).join('')}
 <link rel="alternate" hreflang="x-default" href="${base}">
 <meta property="og:url" content="${pathFor(i)}"><meta property="og:image" content="${base}landing/social.png"><meta property="og:image:alt" content="QuillRatio"><meta name="twitter:card" content="summary_large_image">`:'';
 const schema={'@context':'https://schema.org','@type':'SoftwareApplication',name:'QuillRatio',softwareVersion:version,...(date?{datePublished:date}:{}),...(doi?{identifier:'https://doi.org/'+doi}:{}),applicationCategory:'EducationalApplication',operatingSystem:'Web',inLanguage:lang,description:rows.find(a=>a[0]==='sub')[i+1],author:{'@type':'Person',name:'Mohammed Rahmouni-Hassani',sameAs:'https://orcid.org/0009-0001-3369-2459'},...(base?{url:pathFor(i),mainEntityOfPage:pathFor(i),
  downloadUrl:project+'/releases/download/v1.0.0/QuillRatio-1.0.0.zip',
  sameAs:project, image:base+'landing/social.png'}:{})};
 const ownership=base==='https://medrahmouni.github.io/QuillRatio/' && lang==='en'
  ? '<meta name="google-site-verification" content="_QBvecLPqXXkbYnjuewrBP5oXxSq7VxsDhF3EqPaW_U" />\n<meta name="msvalidate.01" content="971D65230B6D737E586729F30596CEED" />\n'
  : '';
 const out=`<!doctype html>
<html lang="${lang}" dir="${i===2?'rtl':'ltr'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${ownership}<title>QuillRatio · ${t.title}</title>
<meta name="description" content="${t.sub}"><meta property="og:type" content="website"><meta property="og:title" content="QuillRatio · ${t.title}"><meta property="og:description" content="${t.sub}">
<link rel="icon" type="image/svg+xml" href="landing/mark.svg">${sidemeta}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script>if(/^(?:#(?:[stw]?p?\\d{2,3}|pack-[\\w-]+|quillratio(?:-review)?))$/i.test(location.hash)||new URLSearchParams(location.search).has('role'))location.replace('finder.html'+location.search+location.hash)</script>
<style>${read('style.css')}</style></head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header><div class="wrap flex">${brand}<nav aria-label="${t.menu}">${nav}</nav>
<div class="controls"><nav dir="ltr" aria-label="${t.languages}">${langLinks}</nav>
<button type="button" id="theme" aria-label="${t.theme}" title="${t.theme}" hidden>${icon('M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z')}</button></div></div></header>
<main id="main" tabindex="-1">
<div class="wrap hero">
<div class="lead"><div class="label">${t.kicker}</div>
<h1>${t.headline} <em>${t.accent}</em></h1><p>${t.intro}</p>
<div class="buttons"><a class="btn primary" href="${w}#find">${t.start} ${arrow}</a><a class="line" href="${p}">${t.try}</a></div><small>${t.tag}</small></div>
<article aria-labelledby="question"><div class="case"><div class="label"><bdi>Q01</bdi> / ${t.fiction}</div><h2 id="question">${t.question}</h2>
<div class="desc">${t.legend}</div>
<div class="segments" role="group" aria-label="${t.group}" hidden>${[t.all,t.north,t.south].map((txt,k)=>`<button type="button" aria-pressed="${k===0}">${txt}</button>`).join('')}</div>
<div aria-live="polite" aria-atomic="true">${panels}</div>
<a class="line" href="${p}#Q01">${t.caseLink} ${arrow}</a>
<div class="buttons"><a href="projects/sheets/Q01-${lang}.html" hreflang="${lang}">${t.caseSheet}</a>
<a href="faculty/index.html" hreflang="en">${t.caseGuide}</a></div></div></article>
</div>
<div class="stats wrap">${[166,485,36,108].map((n,j)=>`<div><strong>${n}</strong> ${t['count'+(j+1)]}</div>`).join('')}</div>
<section class="wrap" id="tools"><div class="flex"><h2>${t.actions}</h2><a href="${w}">${t.workspace} ${arrow}</a></div><div class="cards">${cards}</div><p style="margin-top:1.4rem"><a href="quality13/learners.html">${t.worksheets} ${arrow}</a></p></section>
<section id="about" class="wrap faq"><div><h2>${t.support}</h2><a href="docs/${lang.toUpperCase()}.html">${t.guide} ${arrow}</a></div><div>${['local','limits','offline','contribute'].map((k,n)=>`<details ${n?'':'open'}><summary>${t[k]}</summary><p>${t[k+'Body']}</p></details>`).join('')}</div></section></main>
<footer id="credit"><div class="wrap"><h2>${t.citation}</h2><p dir="ltr">Rahmouni-Hassani, M. ${date?"("+esc(date.slice(0,4))+") ":""}<i>${esc(title)}</i> (v${esc(version)}) [Software]. ${doi?`<a href="https://doi.org/${doi}">${doi}</a>`:''}</p>
 ${date?'<p dir="ltr">'+date+' · <a href="https://doi.org/'+JSON.parse(read('../citation/record.json')).concept_doi+'">Concept DOI</a></p>':doi?'<p>'+({en:'DOI reserved at packaging. Check Zenodo before citing.',fr:'DOI réservé lors de la préparation. Vérifiez Zenodo avant de citer.',ar:'حُجز المعرّف عند إعداد الحزمة. تحقّق من Zenodo قبل الاستشهاد.'})[lang]+'</p>':base?'':`<p>${t.pending}</p>`}<div class="buttons"><a class="btn" href="citation/index.html">${t.cite} ↗</a>${github}${download}<a href="https://orcid.org/0009-0001-3369-2459">ORCID</a><a href="mailto:mohammed.rahmouni.hassani@gmail.com">${t.contact}</a></div><small>${t.license}</small></div></footer>
<script>
const html=document.documentElement,theme=document.querySelector('#theme'),buttons=document.querySelectorAll('.segments button');
theme.hidden=false;
theme.onclick=()=>{html.dataset.scheme=getComputedStyle(html).colorScheme==='dark'?'light':'dark'};
document.querySelector('.segments').hidden=false;
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(k=>k.setAttribute('aria-pressed',k===b));
 document.querySelectorAll('.plot').forEach((p,j)=>p.hidden=j!==i)
});
</script></body></html>
`;
 fs.writeFileSync(path.join(output,pages[i]),out)
 })
}
module.exports=build;
if(require.main===module)build();
