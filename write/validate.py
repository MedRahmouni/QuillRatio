from pathlib import Path
import collections,json,csv,sys,re
d=Path(__file__).resolve().parent
db=json.loads((d/'catalog.json').read_bytes())
s=db['skills']
assert len(s)==60 and len({v['slug'] for v in s})==60
assert list(collections.Counter(v['category'] for v in s).values())==[5,4,5,4,5,5,5,6,5,5,5,6]
assert {v['slug'] for v in s}=={p.name for p in (d/'skills').iterdir() if p.is_dir()}
ps=[p for v in s for p in v['prompts']]
assert [p['id'] for p in ps]==[f'WP{i:03}' for i in range(1,181)]
assert len(set(p['title'] for p in ps))==len(set(p['text'] for p in ps))==180
assert len(set(v['exercise'] for v in s))==60
with (d/'prompts.csv').open(encoding='utf-8-sig') as f:assert [r['prompt'] for r in csv.DictReader(f)]==[p['text'] for p in ps]
for i,v in enumerate(s,1):
 f=d/'skills'/v['slug']
 assert v['id']==f'W{i:02}' and len(v['prompts'])==3
 assert v['answer'] in (f/'SKILL.md').read_text(encoding='utf8')
 for p in v['prompts']:
  assert p['text'] in (f/'prompts.md').read_text(encoding='utf8')
  assert all(x in p['text'] for x in (v['method'],v['inputs'],v['output'],'Do not invent','optional preferences'))
for f in d.rglob('*.md'):
 for link in re.findall(r'\]\(([^)]+)\)',f.read_text(encoding='utf8')):
  if not link.startswith('https:'):assert (f.parent/link.split('#')[0]).exists(),link
assert db==json.loads((d/'Write.html').read_text(encoding='utf8').split('const db=',1)[1].split(', $=id=>',1)[0])
assert (d/'compare.js').read_text(encoding='utf8') in (d/'Compare.html').read_text(encoding='utf8')
print('60 skills, 180 prompts, 60 transfer cases, links and builds OK')
if len(sys.argv)>1:
 sys.path.insert(0,sys.argv[1])
 from quick_validate import validate_skill
 for v in s:
  ok,msg=validate_skill(d/'skills'/v['slug'])
  assert ok,(v['slug'],msg)
 print('60 skill checks passed')
