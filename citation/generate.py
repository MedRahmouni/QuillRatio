"""Generate local software citation files. No network or publication."""
from pathlib import Path
import json,datetime,re,html
root=Path(__file__).resolve().parent.parent
p=root/'citation'
record=json.loads((p/'record.json').read_text(encoding='utf8'))
title=record['title'];version=record['version'];date=record['publication_date'];doi=record['version_doi']
assert version=='1.0.0'
author=record['creators'][0];assert len(record['creators'])==1
name=author['family-names']+', '+author['given-names']
assert name=='Rahmouni-Hassani, Mohammed' and author['orcid']=='https://orcid.org/0009-0001-3369-2459'
if doi:assert re.fullmatch(r'10\.5281/zenodo\.[1-9]\d*',doi)
if date:assert datetime.date.fromisoformat(date).isoformat()==date
year=date[:4] if date else None
status='DOI reserved at packaging. Confirm registration and publication date on Zenodo before citing.' if doi else 'Working citation · no DOI or publication date supplied'
def put(n,s): (root/n).write_bytes((s.strip()+'\n').encode())
def pretty(d):return json.dumps(d,ensure_ascii=False,indent=2)
cff={'cff-version':'1.2.0','message':'DOI reserved at packaging. Confirm registration and publication date on Zenodo before citing. See NOTICE for the component license scope.','type':'software','title':title,'version':version,'authors':record['creators'],'abstract':record['description'],'keywords':record['keywords'],'license':['Apache-2.0','CC-BY-4.0']}
if doi:cff['doi']=doi
if date:
 status='Published '+date+' · Version DOI '+doi
 cff['message']='Cite this software version. See NOTICE for component licenses.'
if date:cff['date-released']=date
if record.get('repository'):cff['repository-code']=record['repository']
put('CITATION.cff','\n'.join(k+': '+json.dumps(v,ensure_ascii=False) for k,v in cff.items()))
link='https://doi.org/'+doi if doi else ''
apa='Rahmouni-Hassani, M. '+('('+year+'). ' if year else '')+title+' (Version '+version+') [Computer software]. Zenodo. '+link
van='Rahmouni-Hassani M. '+title+' [computer software]. Version '+version+'. Zenodo'+('; '+year if year else '')+'. '+link
for ext,typ in [('bib','misc'),('biblatex','software')]:
 fields=dict(title='{'+title+'}',author=name,version=version,publisher='Zenodo',year=year,doi=doi)
 if typ=='misc':fields.update(howpublished='Zenodo',note='Computer software, version '+version)
 put('citation/quillratio.'+ext,'@'+typ+'{RahmouniHassaniQuillRatio,\n'+',\n'.join('  '+k+' = {'+v+'}' for k,v in fields.items() if v)+'\n}')
put('citation/quillratio.ris','\n'.join(k+'  - '+v for k,v in [('TY','COMP'),('AU',name),('TI',title),('PB','Zenodo'),('PY',year),('ET',version),('DO',doi)] if v)+'\nER  -')
put('citation/README.md','# Cite QuillRatio\n\n'+status+'\n\n## APA\n\n'+apa+'\n\n## Vancouver\n\n'+van+'\n\n[BibTeX](quillratio.bib) · [BibLaTeX](quillratio.biblatex) · [RIS](quillratio.ris) · [Terms](../NOTICE)\n\nCite the release you used and describe the skill ID, source material, assistant, date of use and human checks where relevant. Attribution when redistributing content is separate from citing software in a paper. Check local AI disclosure requirements.')
put('citation/index.html','''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cite QuillRatio</title><style>body{max-width:43rem;margin:auto;padding:6%;font:18px/1.65 system-ui;color:#172d38;background:#fcfaf4;overflow-wrap:anywhere}a{color:#005550}h1{font:2.7em Georgia}</style><main><a href="../index.html">QuillRatio</a><h1>Cite this version</h1><p>'''+status+'''</p><p>Mohammed Rahmouni-Hassani · <a href="'''+author['orcid']+'''">ORCID</a></p><h2>APA</h2><p>'''+html.escape(apa)+'''</p><h2>Vancouver</h2><p>'''+html.escape(van)+'''</p><a download href="quillratio.bib">BibTeX</a> · <a download href="quillratio.biblatex">BibLaTeX</a> · <a download href="quillratio.ris">RIS</a><h2>Reuse</h2><p>Code under Apache-2.0. Original learning material under CC BY 4.0 where rights apply. Credit the creator and describe changes. See <a href="../NOTICE">scope and exclusions</a>.</p><p lang="fr">Citez la version utilisée. Vérifiez l’enregistrement du DOI avant de citer.</p><p lang="ar" dir="rtl">اذكر الإصدار المستخدم وتحقق من تسجيل المعرّف قبل الاستشهاد.</p></main></html>''')
put('citation/software.jsonld',pretty({'@context':'https://schema.org','@type':'SoftwareSourceCode','name':title,'author':{'@type':'Person','name':'Mohammed Rahmouni-Hassani','@id':author['orcid']},'version':version,'programmingLanguage':['JavaScript','Python'],'license':'https://www.apache.org/licenses/LICENSE-2.0','hasPart':{'@type':'CreativeWork','name':'Eligible original academic and teaching material','license':'https://creativecommons.org/licenses/by/4.0/'},'description':record['description'],**({'identifier':link} if doi else {}),**({'datePublished':date} if date else {})}))
print(status)
