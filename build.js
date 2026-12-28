const fs=require('node:fs');
require('node:child_process').execFileSync(process.execPath,['finder/build.js'],{stdio:'inherit'});
const read=p=>fs.readFileSync(p,'utf8').trim();
const sample={csv:read('examples/evidence.csv'),a:read('examples/draft.txt'),b:read('examples/revision.txt')};
const html=read('web/template.html').replace('@@ENGINE@@',()=>read('skills/quillratio/scripts/check.js')).replace('@@SAMPLE@@',()=>JSON.stringify(sample).replaceAll('<','\\u003c')).replace('@@PROMPT@@',()=>read('prompts/check-my-result.md').replaceAll('&','&amp;').replaceAll('<','&lt;'));
fs.writeFileSync('QuillRatio.html',html);
const data={text:read('examples/manuscript.txt'),csv:read('examples/metrics.csv'),prompt:read('skills/quillratio-review/SKILL.md').split('---').slice(2).join('---').trim()};
fs.writeFileSync('Studio.html',read('web/studio.html').replace('@@SINGLE@@',()=>read('skills/quillratio/scripts/single.js')+'\n'+read('skills/quillratio/scripts/selection-policy.js')+'\n'+read('intl/confirmed.js')).replace('@@VERIFY@@',()=>read('skills/quillratio/scripts/verify.js')).replace('@@DATA@@',()=>JSON.stringify(data).replaceAll('<','\\u003c')));

require('./intl/build')();
const nav='<div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap;padding:10px;background:#f2f0fd;color:#472d98;font:600 15px system-ui"><a href="world.html?lang=en">Multilingual workspace</a><a lang="fr" href="world.html?lang=fr">Français</a><a lang="ar" dir="rtl" href="world.html?lang=ar">العربية</a><a href="projects/index.html">6 projects</a></div>';
fs.writeFileSync('index.html',read('index.html').replace('</header>',()=>'</header>'+nav));
fs.copyFileSync('index.html','finder.html');
require('./release/site')();

require('./landing/build')();

fs.copyFileSync('home.html','index.html');
require('./release/finalize')();
