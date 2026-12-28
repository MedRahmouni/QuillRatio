from pathlib import Path
import json,sys,csv,re,collections
d=Path(__file__).resolve().parent
db=json.loads((d/'catalog.json').read_bytes())
skills=db['skills']
assert len(skills)==50 and len(db['roles'])==3
assert list(collections.Counter(s['category'] for s in skills).values())==[5]*10
assert {s['slug'] for s in skills}=={p.name for p in (d/'skills').iterdir() if p.is_dir()}
prompts=[]
for i,s in enumerate(skills,1):
 assert s['id']==f'T{i:02}' and len(s['prompts'])==3
 folder=d/'skills'/s['slug']
 md=(folder/'SKILL.md').read_text(encoding='utf8')
 assert s['answer'] in md and s['method'].split('.')[0] in md
 assert s['exercise'] in (d/'Exercises.md').read_text(encoding='utf8')
 assert s['rubric'] not in (d/'Exercises.md').read_text(encoding='utf8')
 assert s['rubric'] in (d/'Instructor.md').read_text(encoding='utf8')
 for p in s['prompts']:
  assert p['text'] in (folder/'prompts.md').read_text(encoding='utf8')
  assert s['method'] in p['text'] and len(p['text'].split())>=120
  prompts.append(p)
assert [p['id'] for p in prompts]==[f'TP{i:03}' for i in range(1,151)]
assert len(set(p['text'] for p in prompts))==len(set(p['title'] for p in prompts))==150
assert len(set(s['exercise'] for s in skills))==50
with (d/'prompts.csv').open(encoding='utf-8-sig') as f:assert [r['prompt'] for r in csv.DictReader(f)]==[p['text'] for p in prompts]
for f in d.rglob('*.md'):
 for link in re.findall(r'\]\(([^)]+)\)',f.read_text(encoding='utf8')):
  if not link.startswith('https:'):assert (f.parent/link.split('#')[0]).exists(),link
page=(d/'Teach.html').read_text(encoding='utf8')
assert json.loads(page.split('const db=',1)[1].split(', $=id=>',1)[0])==db
assert (d/'planner.js').read_text(encoding='utf8') in page
print('50 skills, 150 tasks, 50 exercises, catalog, links and planner passed')
if len(sys.argv)>1:
 sys.path.insert(0,sys.argv[1])
 from quick_validate import validate_skill
 for s in skills:
  ok,msg=validate_skill(d/'skills'/s['slug'])
  assert ok,(s['slug'],msg)
 print('50 skill checks passed')
