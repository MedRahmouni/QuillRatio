"""Local observational comparison using the already-scored held test. No tuning.
Run from repo root with the exact installed distributions. Per row, an alert for
the predeclared t/p arithmetic flag is a positive prediction. No read is negative.
Exclude unsupported templates identically for all arms. Do not ship tool outputs.
"""
import io,csv,json,contextlib,subprocess,tempfile
from pathlib import Path
from importlib.metadata import version
from manuscript_guard.cli import main
from statcheck.st import statcheck
for lib,v in [('statcheck','0.0.7'),('manuscript-guard','0.2.568')]:
 assert version(lib)==v
d=Path('methods')
with (d/'selections.csv').open(encoding='utf8',newline='') as f:
 rows=[r for r in csv.DictReader(f) if r['origin']=='test' and r['expected']!='review']
assert len(rows)==240
snips=[r['text'] for r in rows]
js="""const v=require('./skills/quillratio/scripts/verify');
const data=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(data.map(s=>v.run('source,metric,value,level,low,high',s).filter(x=>x.metric==='t-test').map(x=>x.status))))"""
status=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(snips).encode()))
sc=statcheck(snips,messages=False)[0]
scrows=[[] for _ in rows]
for x in json.loads(sc.to_json(orient='records')):
 i=int(x['Source'])
 assert ' '.join(x['Raw'].lower().split()) in ' '.join(snips[i].lower().split())
 scrows[i].append(x)
scores=[]
with tempfile.TemporaryDirectory() as tmp:
 f=Path(tmp)/'report.md'
 for r,internal,other in zip(rows,status,scrows,strict=True):
  f.write_text(r['text'],encoding='utf8')
  buf=io.StringIO()
  with contextlib.redirect_stdout(buf):main(['audit',str(f),'--json'])
  out=json.loads(buf.getvalue())
  guard=any(x.get('section')=='Arithmetic' and x.get('code')=='does-not-fit' for x in out['findings'])
  scores.append(dict(group=r['group'],df=r['df'],expected=r['expected'],scanner=int('conflict' in internal),guard=int(guard),statcheck=int(any(x['Error'] for x in other)),scanner_read=int(bool(internal)),statcheck_read=int(bool(other))))
with (d/'external.csv').open('w',encoding='utf8',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(scores[0]),lineterminator='\n')
 w.writeheader()
 w.writerows(scores)
for arm in ['scanner','guard','statcheck','scanner_read','statcheck_read']:
 for expected in ['conflict','match']:
  selected=[r for r in scores if r['expected']==expected]
  counts=[sum(r[arm] for r in selected if r['group']==g) for g in sorted({r['group'] for r in selected})]
  print(arm,expected,'alerts / rows',sum(counts),len(selected),'all six',counts.count(6),'any',sum(bool(n) for n in counts))
