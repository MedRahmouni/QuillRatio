"""Local verification. No network operations."""
from pathlib import Path as P
import hashlib,sys,re,json,subprocess,datetime
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def data(p):return json.loads(P(p).read_text(encoding='utf8'))
def read(p):return P(p).read_text(encoding='utf8')
def run(*args):subprocess.run(args,check=True)
def check():
 assert __debug__
 files={p.as_posix() for p in P('.').rglob('*') if p.is_file() and all(x not in p.parts for x in ['.git','_site','__pycache__'])}
 for path,h in data('methods/freeze.json').items():assert sha(P(path))==h,path
 rec=data('citation/record.json')
 cff={k:json.loads(v) for k,v in (l.split(': ',1) for l in read('CITATION.cff').splitlines())}
 assert cff['authors']==rec['creators'] and cff['version']==rec['version']=='1.0.0'
 assert cff['license']==['Apache-2.0','CC-BY-4.0']
 assert rec['title']==cff['title'] and len(cff['authors'])==1
 for file in ['quillratio.bib','quillratio.biblatex','quillratio.ris','README.md','software.jsonld','index.html']:
  s=read('citation/'+file)
  assert 'Rahmouni-Hassani' in s and rec['title'] in s and rec['version'] in s,file
  if rec['version_doi']:assert rec['version_doi'] in s
 if '--schema' in sys.argv:
  import yaml,jsonschema
  schema=P(sys.argv[sys.argv.index('--schema')+1])
  assert sha(schema)=='0b8d22140da702d766df318dcff3a91af2f39521298dcf36d76315fd99cc169b'
  assert yaml.safe_load(read('CITATION.cff'))==cff
  jsonschema.Draft7Validator(data(schema),format_checker=jsonschema.FormatChecker()).validate(cff)
  print('CFF passed pinned official 1.2.0 schema')
 if '--private-freeze' in sys.argv:
  assert rec['doi_status_at_freeze']=='reserved' and rec['intended_first_publication']=='2026-12-28'
  assert rec['version_doi']==cff['doi']=='10.5281/zenodo.25668395'
  assert not rec['publication_date'] and 'date-released' not in cff and not rec['repository']
  assert 'datePublished' not in data('citation/software.jsonld')
  for name in ['README.md','index.html','home.html','fr.html','ar.html','world.html','discovery.json','llms.txt',*[f'docs/{l}.{e}' for l in ['EN','FR','AR'] for e in ['md','html']]]:
   assert cff['doi'] in read(name),name
  print('Private version DOI and citation checks passed')
 if '--release' in sys.argv:
  if not P('publication.json').exists():raise SystemExit('Release blocked. Verified live projection required.')
  from live import check as check_live
  proof=data('publication.json')
  check_live(P.cwd(),proof['archive_sha256'],proof['tag_commit'])
  if not rec.get('version_doi') or not rec.get('publication_date') or not rec.get('repository'):
   raise SystemExit('Release blocked. Verified version DOI, date and repository required.')
  assert re.fullmatch(r'10\.5281/zenodo\.[1-9]\d*',rec['version_doi'])
  assert datetime.date.fromisoformat(rec['publication_date'])<=datetime.date.today()
  assert cff.get('doi')==rec['version_doi'] and cff.get('date-released')==rec['publication_date']
  assert rec['repository']=='https://github.com/MedRahmouni/QuillRatio'
  for f in ['README.md','home.html','fr.html','ar.html','world.html','docs/EN.html','docs/FR.html','docs/AR.html','discovery.json','llms.txt']:
   assert rec['version_doi'] in read(f),f
 for path in ['library','write','teach']:run(sys.executable,path+'/validate.py')
 run(sys.executable,'projects/test.py')
 for script in ['quality13/audit.js','quality13/learners.js']:run('node',script,'--check')
 run('node','methods/validation.js');run('node','methods/deployment.js')
 run('node','--test','finder/finder.test.js','intl/tests.js',*[p.as_posix() for p in sorted(P('tests').glob('*.test.js'))])
 class Document(HTMLParser):
  def handle_starttag(self,tag,attrs):
   for k,v in attrs:
    if k in ('href','src','poster') and v:
     urls.append(v)
     if k=='src':assert not v.startswith(('//','http:','https:')),v
 errors=[];count=0
 base=P('.').resolve()
 for f in sorted(files):
  if not f.endswith(('.html','.md')):continue
  if f.endswith('template.html') or f in ('finder/learn.html','web/studio.html','release/report.html'):continue
  body=read(f);urls=[]
  if f.endswith('.html'):
   doc=Document();doc.feed(body)
  else:urls=re.findall(r'\]\(([^)\s]+)\)',body)
  for url in urls:
   u=urlsplit(url)
   if u.scheme or not u.path:continue
   target=(P(f).parent/unquote(u.path)).resolve()
   if not target.is_relative_to(base) or target.relative_to(base).as_posix() not in files:errors.append((f,url))
   count+=1
 print('Local references',count,'broken',len(errors))
 assert not errors,errors[:24]
 assert sha(P('index.html'))==sha(P('home.html'))
 for f in ['index.html','fr.html','ar.html','finder.html','world.html','results.html','guide.html']:
  s=read(f);schemas=re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)
  assert schemas and all(json.loads(x)['@type'] for x in schemas),f
 print('PASS software integrity and local citation surfaces')
if __name__=='__main__':check()
