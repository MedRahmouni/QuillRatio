"""Assemble static files only. Run from a disposable checkout."""
from pathlib import Path
import shutil,sys,os,tempfile,json,subprocess
base='https://medrahmouni.github.io/QuillRatio/'
patterns="""index.html home.html fr.html ar.html guide.html guide/*.html finder.html world.html Studio.html QuillRatio.html learn.html results.html history.html 404.html
assets/quill.svg landing/mark.svg landing/social.png docs/EN.html docs/FR.html docs/AR.html intl/coverage.json
projects/index.html projects/sheets/*.html projects/keys/*.html projects/manifest.json projects/sources.json library/Library.html teach/Teach.html write/Write.html write/Compare.html
classroom/*.html quality13/learners.html faculty/index.html bench/Bench.html pilot/scorecard.html
citation/index.html citation/quillratio.* citation/software.jsonld NOTICE LICENSE LICENSE-CONTENT CITATION.cff
methods/selections.csv methods/edits.csv search/raw.csv search/strata.csv discovery.json llms.txt sitemap.xml
advanced/summary.json advanced/holdout.csv advanced/development.csv advanced/references.json
library/*.md library/prompts.csv library/skills/*/prompts.md teach/*.md teach/prompts.csv teach/seminar/*.md teach/skills/*/prompts.md write/*.md write/prompts.csv write/skills/*/prompts.md skills/*/references/*.md"""
def main():
 here=Path.cwd();out=here/'_site'
 assert not out.exists(),'Use a fresh directory'
 assert not any(x.is_symlink() for x in here.rglob('*') if '.git' not in x.parts)
 with tempfile.TemporaryDirectory() as temp:
  root=Path(temp)/'work'
  shutil.copytree(here,root,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','.venv','_site','.env*'))
  subprocess.run(['node','build.js'],cwd=root,env=dict(os.environ,QUILLRATIO_BASE_URL=base),check=True)
  for pat in patterns.split():
   matches=list(root.glob(pat));assert matches,pat
   for src in matches:
    assert src.is_file() and src.suffix not in ('.js','.py','.log','.zip','.txt.bak')
    dst=out/src.relative_to(root);dst.parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(src,dst)
    if src.name=='404.html':dst.write_bytes(src.read_bytes().replace(b'href="./',b'href="/QuillRatio/').replace(b'href="index.html"',b'href="/QuillRatio/"'))
  # Supply the catalog documents linked by the static catalog, not any instructor downloads in hidden paths.
  for skill in json.loads((root/'catalog.json').read_text(encoding='utf8')):
   rel=Path(skill['skill'])
   assert rel.parts[0] in {'skills','teach','write','library'} and '..' not in rel.parts and rel.name=='SKILL.md'
   (out/rel).parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(root/rel,out/rel)
  (out/'robots.txt').write_bytes(('User-agent: *\nAllow: /QuillRatio/\nSitemap: '+base+'sitemap.xml\n').encode())
  for p in out.rglob('*.html'):
   s=p.read_text(encoding='utf8')
   if 'rel="canonical"' not in s and '</head>' in s and p.name!='404.html':
    s=s.replace('</head>','<link rel="canonical" href="'+base+p.relative_to(out).as_posix()+'"></head>',1)
    p.write_bytes(s.encode())
  total=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
  assert total<1_000_000_000
  print('Site bytes',total)
if __name__=='__main__':main()
