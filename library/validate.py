from pathlib import Path
import csv,json,re,collections,sys
d=Path(__file__).resolve().parent
data=json.loads((d/'catalog.json').read_bytes())
assert len(data['roles'])==3
counts=collections.defaultdict(lambda:[0,0])
ids=[];texts=[];slugs=[]
for i,s in enumerate(data['skills'],1):
 assert s['id']==f'S{i:02}'
 slugs.append(s['slug'])
 folder=d/'skills'/s['slug']
 md=(folder/'SKILL.md').read_text(encoding='utf8')
 assert 'name: '+folder.name+'\n' in md and s['answer'] in md
 assert s['case']!=s['exercise'] and s['rubric']
 counts[s['category']][0]+=1
 for p in s['prompts']:
  counts[s['category']][1]+=1
  ids.append(p['id']);texts.append(p['text'])
  assert p['text'] in (folder/'prompts.md').read_text(encoding='utf8')
  assert s['inputs'] in p['text'] and len(p['text'].split())>=90
assert len(set(slugs))==54 and set(slugs)=={f.name for f in (d/'skills').iterdir() if f.is_dir()}
assert len(set(texts))==155 and ids==[f'P{x:03}' for x in range(1,156)]
assert list(counts.values())==[[6,15],[5,15],[5,15],[6,20],[4,10],[7,20],[6,15],[5,15],[5,15],[5,15]]
with (d/'prompts.csv').open(encoding='utf-8-sig') as f:assert [r['prompt'] for r in csv.DictReader(f)]==texts
for f in d.rglob('*.md'):
 for ref in re.findall(r'\]\(([^)]+)\)',f.read_text(encoding='utf8')):
  if not ref.startswith('https:'):assert (f.parent/ref.split('#')[0]).exists(),ref
assert json.loads((d/'Library.html').read_text(encoding='utf8').split('const db=',1)[1].split(', $=id=>',1)[0])==data
print('Catalog, prompts, links and role data passed')
if len(sys.argv)>1:
 sys.path.insert(0,sys.argv[1])
 from quick_validate import validate_skill
 for name in slugs:
  ok,msg=validate_skill(d/'skills'/name)
  assert ok,(name,msg)
 print('54 skill-creator checks passed')
