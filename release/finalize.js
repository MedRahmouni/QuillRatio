'use strict';
const fs=require('node:fs');
module.exports=()=>{
 const base=process.env.QUILLRATIO_BASE_URL||'',rec=require('../citation/record.json');
 const d=JSON.parse(fs.readFileSync('discovery.json','utf8'));
 for(const [path,lang] of [['index.html','en'],['fr.html','fr'],['ar.html','ar'],['projects/index.html','en'],['citation/index.html','en'],['faculty/index.html','en'],['quality13/learners.html','en']]){
  const s=fs.readFileSync(path,'utf8'),title=s.match(/<title>(.*?)<\/title>/)?.[1]||'QuillRatio';
  d.pages.push({path,title,lang,desc:title});
 }
 const url=p=>base+(base&&p==='index.html'?'':p);
 const id=rec.version_doi?'https://doi.org/'+rec.version_doi:'';
 if(id){d.identifier=id;if(rec.publication_date)Object.assign(d,{datePublished:rec.publication_date,codeRepository:rec.repository,conceptDOI:rec.concept_doi});else d.doiStatusAtFreeze=rec.doi_status_at_freeze;}
 for(const page of ['world.html','docs/FR.html','docs/EN.html','docs/AR.html']){
  let s=fs.readFileSync(page,'utf8');
  if(id&&!s.includes(rec.version_doi))s=s.replace('</main>','<p dir="ltr">'+(rec.publication_date||'')+' · Version DOI · <a href="'+id+'">'+id+'</a></p></main>');
  fs.writeFileSync(page,s)
 }
 fs.writeFileSync('discovery.json',JSON.stringify(d,null,2)+'\n');
 fs.writeFileSync('llms.txt',['# QuillRatio',d.description,'Source prompts are English. French and Arabic translations are drafts. Scientific and statistical checks can fail. AI generation requires a separate assistant.',rec.publication_date?rec.publication_date+' · '+id:id?'DOI reserved at packaging. Verify registration before citation. '+id:'',...d.pages.map(p=>'- ['+p.title+']('+url(p.path)+')'),'- [Catalog]('+url('discovery.json')+')','- [Citation]('+url('CITATION.cff')+')'].join('\n')+'\n');
 if(base)fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+d.pages.map(p=>'<url><loc>'+url(p.path)+'</loc></url>').join('')+'</urlset>\n');
};
