// SPDX-License-Identifier: Apache-2.0
// The generated course notes are CC BY 4.0. This page deliberately has no JavaScript.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const text=p=>fs.readFileSync(p,'utf8').trim().replaceAll('\r\n','\n')
const encode=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const words=Object.fromEntries(['lessons','more'].flatMap(x=>text('projects/'+x+'.psv').split('\n')).map(line=>{const [id,...rest]=line.split('|');return [id,rest]}))
const heading=['Learner sheets','Fiches pour les élèves','أوراق المتعلم']
const notice=['Use fictional records. Check course rules before starting. Stop if help is prohibited. Write your own reasoning, cite a detail and mark one uncertainty.','Dossiers fictifs. Vérifiez les règles du cours. Si l’aide est interdite, arrêtez-vous. Justifiez votre réponse, citez un détail et signalez une incertitude.','سجلات خيالية. راجع قواعد المقرر. توقّف إن مُنعت المساعدة. اكتب استدلالك بنفسك واذكر تفصيلًا وحدد موضعًا لعدم اليقين.']
const caveat=['Open a single sheet for practice. The full application contains answers. These public tasks cannot serve as confidential exams.','Ouvrez une fiche pour vous entraîner. L’application complète contient des corrigés. Ces tâches publiques ne conviennent pas à un examen confidentiel. Traduction provisoire.','افتح ورقة واحدة للتدريب. يتضمن التطبيق الكامل الحلول. لا تصلح التدريبات العامة لامتحان سري. الترجمة أولية.']
const print=['Print the sheet or record your attempt separately.','Imprimez la fiche ou notez votre essai séparément.','اطبع الورقة أو سجّل محاولتك في ملف منفصل.']
const locale=['en','fr','ar']
const dir=n=>n===2?'rtl':'ltr'
const body=locale.map((lang,n)=>{
 let links=''
 for(let i=1;i<=6;i++){
  const id='Q0'+i, path='projects/sheets/'+id+'-'+lang+'.html',s=text(path)
  assert.doesNotMatch(s.replace(' onclick="window.print()"',''),/<script|<iframe|<form|<a[\s>]|(?:src|href)\s*=|url\s*\(|@import|\son[a-z]+\s*=|http-equiv(?!="Content-Security-Policy")/i)
  const plain=t=>t.replace(/[\u2066\u2069\u200f]/g,'').replaceAll('&#x27;',"'").replaceAll('&quot;','"')
  for(const k of ['task','material','transfer'])assert.ok(plain(s).includes(plain(encode(words[id+'.'+k][n]))),lang+id+k)
  for(const k of ['key','design','process','final','review'])assert.ok(!plain(s).includes(plain(encode(words[id+'.'+k][n]))),lang+id+k)
  links+='<li><a data-sheet href="../'+path+'"><bdi>'+id+'</bdi> · '+encode(words[id+'.title'][n])+'</a></li>'
 }
 return '<section id="'+lang+'" lang="'+lang+'" dir="'+dir(n)+'"><h2>'+heading[n]+'</h2><p>'+notice[n]+'</p><p>'+caveat[n]+'</p><ul>'+links+'</ul><p>'+print[n]+'</p></section>'
}).join('')
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QuillRatio · Learner sheets · Fiches · أوراق المتعلم</title><style>body{overflow-wrap:anywhere;max-width:64rem;margin:auto;padding:1.5rem;font:1.1rem/1.6 system-ui;color:#242338;background:#faf9ff}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}section{background:white;border:1px solid #cfcde2;border-radius:1rem;padding:1rem}section:target{box-shadow:inset 0 4px #553ac2}a{color:#34227b;display:inline-block;padding-block:.55rem}a:focus-visible{outline:3px solid #006355}ul{padding-inline-start:1rem}h1,h2{font:normal 2rem Georgia,serif}nav{display:flex;gap:1rem;flex-wrap:wrap}footer{margin-top:1.5rem}</style><h1>QuillRatio</h1><nav><a href="#en">English</a><a href="#fr" lang="fr">Français</a><a href="#ar" lang="ar" dir="rtl">العربية</a></nav><main>'+body+'</main><footer>Mohammed Rahmouni-Hassani · QuillRatio · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/</footer></html>'
assert.equal(html.match(/data-sheet href=/g).length,18)
assert.doesNotMatch(html,/key[s]?\//)
if(process.argv.includes('--check'))assert.equal(text('quality13/learners.html'),html)
else fs.writeFileSync('quality13/learners.html',html+'\n')
console.log('18 learner-only links, local print action allowed, no solution references')
