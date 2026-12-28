"""Build a reviewed live projection from an immutable ZIP. No network access.
Run in an empty staging area, never in the archived or installed copy.
External verification and owner permission are prerequisites. This checks
record consistency, not whether declarations are truthful.
"""
import datetime,hashlib,json,os,re,sys,subprocess,zipfile,stat
from pathlib import Path as P
REPO='https://github.com/MedRahmouni/QuillRatio'
SITE='https://medrahmouni.github.io/QuillRatio/'
DOI='10.5281/zenodo.25668395'
def require(value,msg):
 if not value:raise ValueError(msg)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def validate(f,archive_hash,source):
 require(set(f)=={'date','version_doi','concept_doi','version','repository','archive_sha256','tag_commit','registration_verified','restricted_verified','launch_approved','asset_verified','repository_verified'},'Use only the documented public fields')
 for k in ('registration_verified','restricted_verified','launch_approved','asset_verified','repository_verified'):
  require(f[k] is True,k)
 require(f['version']=='1.0.0' and f['repository']==REPO and f['version_doi']==DOI,'Wrong release')
 require(re.fullmatch(r'10\.5281/zenodo\.[1-9]\d*',f['concept_doi']) and f['concept_doi']!=DOI,'Need separate verified concept identifier')
 require(re.fullmatch(r'[a-f0-9]{64}',archive_hash) and f['archive_sha256']==archive_hash,'Archive mismatch')
 require(re.fullmatch(r'[a-f0-9]{40}',source) and f['tag_commit']==source,'Source mismatch')
 date=datetime.date.fromisoformat(f['date'])
 require(f['date']==date.isoformat() and datetime.date(2026,12,27)<=date<=datetime.date.today(),'Need actual publication date')
def check(root,expected,source):
 f=json.loads((root/'publication.json').read_text(encoding='utf8'))
 validate(f,expected,source)
 rec=json.loads((root/'citation/record.json').read_text(encoding='utf8'))
 require(rec.get('publication_date')==f['date'] and rec.get('repository')==REPO and rec.get('version_doi')==DOI and rec.get('concept_doi')==f['concept_doi'],'Record mismatch')
 for path in ['index.html','fr.html','ar.html','citation/index.html','README.md','CITATION.cff','discovery.json','llms.txt','docs/FR.html','docs/EN.html','docs/AR.html']:
  s=(root/path).read_text(encoding='utf8')
  require(DOI in s and 'DOI reserved at packaging' not in s and 'DOI réservé lors' not in s and 'حُجز المعرّف' not in s,path)
  if path!='CITATION.cff':require(f['date'] in s,path)
def stage(archive,attest,output,expected,source):
 require(archive.name=='QuillRatio-1.0.0.zip' and digest(archive)==expected,'Wrong ZIP')
 f=json.loads(attest.read_text(encoding='utf8'))
 validate(f,expected,source)
 output.mkdir(exist_ok=False)
 with zipfile.ZipFile(archive) as z:
  require(len(z.namelist())==len(set(z.namelist())) and all(x.filename.startswith('QuillRatio/') and '..' not in x.filename.split('/') and not any(c in x.filename for c in ('\\',':')) and not stat.S_ISLNK(x.external_attr>>16) for x in z.infolist()),'Invalid members')
  z.extractall(output)
 root=output/'QuillRatio'
 require(digest(root/'live.py')==digest(P(__file__)),'Use matching release script')
 def write(p,s):(root/p).write_bytes(s.encode())
 def data(p,x):write(p,json.dumps(x,ensure_ascii=False,indent=2)+'\n')
 rec=json.loads((root/'citation/record.json').read_text(encoding='utf8'))
 require(rec['version_doi']==DOI and rec['publication_date'] is None and not rec['repository'],'Wrong base')
 rec.update(publication_date=f['date'],repository=REPO,concept_doi=f['concept_doi'])
 data('citation/record.json',rec)
 data('publication.json',f)
 for lang,prefix in [('EN','Published'),('FR','Publication'),('AR','تاريخ النشر')]:
  p='docs/'+lang+'.md'
  lines=(root/p).read_text(encoding='utf8').strip().splitlines()
  require(lines[-1].endswith(DOI),'Check citation line')
  write(p,'\n'.join(lines[:-1]+[prefix+' · '+f['date']+' · DOI '+DOI])+'\n')
 readme=(root/'README.md').read_text(encoding='utf8').strip().splitlines()
 require(readme[-1].endswith(DOI),'Check README')
 banner=f"[Open QuillRatio]({SITE}) · [Download ZIP]({REPO}/releases/download/v1.0.0/QuillRatio-1.0.0.zip) · Published {f['date']} · [{DOI}](https://doi.org/{DOI}) · [All versions](https://doi.org/{f['concept_doi']})"
 write('README.md','\n'.join(readme[:2]+[banner,'']+readme[2:-1]).rstrip()+'\n')
 for cmd in [['node','intl/build.js','--pin'],[sys.executable,'rebuild.py']]:
  subprocess.run(cmd,cwd=root,check=True)
 old=json.loads(zipfile.ZipFile(archive).read('QuillRatio/intl/pins.json'))
 new=json.loads((root/'intl/pins.json').read_text(encoding='utf8'))
 require(set(old)==set(new) and all(old[k]==new[k] for k in old if k!='docs'),'Localization drift')
 check(root,expected,source)
 require(digest(archive)==expected,'Archive changed')
if __name__=='__main__':
 if len(sys.argv)==6:stage(P(sys.argv[1]),P(sys.argv[2]),P(sys.argv[3]),sys.argv[4],sys.argv[5])
 elif sys.argv[1:]==['--check']:
  sha=os.environ['APPROVED_ARCHIVE']
  source=subprocess.check_output(['git','rev-parse','refs/tags/v1.0.0^{commit}']).decode().strip()
  require(subprocess.check_output(['git','rev-parse','HEAD^']).decode().strip()==source,'Expected a direct snapshot child')
  require(digest(P('publication.json'))==os.environ['APPROVED_RECORD'],'Unapproved publication data')
  check(P.cwd(),sha,source)
 else:raise SystemExit('Use ZIP, attestation JSON, new directory, verified ZIP SHA-256 and frozen commit, or --check in the protected workflow.')
