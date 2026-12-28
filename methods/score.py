"""From repository root run node methods/validation.js and python methods/score.py.
Independent numerical oracle requires SciPy. Fixture inclusion and grouping are fixed.
"""
from pathlib import Path
import json,csv,subprocess,hashlib,sys,random,math
from statistics import mean
from scipy.stats import t as student
root=Path('methods')
def load(path):
 return json.loads(Path(path).read_text(encoding='utf-8-sig'))
def dump(file,rows):
 with (root/file).open('w',newline='',encoding='utf8') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
  w.writeheader()
  w.writerows(rows)
def sha(path):
 return hashlib.sha256(Path(path).read_bytes()).hexdigest()
previous=['blind/controls-test','blind/controls-validation','second/controls-test','third/inputs/controls-dev','third/inputs/controls-test','gate/controls']
inputs=['methods/'+f for f in 'stat.json edit.json PLAN.md score.py selected.js validation.js check.js'.split()]+['trials/'+p+'.json' for p in previous]+['intl/confirmed.js','intl/revised.js','write/priority.js','write/compare.js','skills/quillratio/scripts/verify.js','skills/quillratio/scripts/single.js']
frozen=root/'freeze.json'
lock={f:sha(f) for f in inputs}
if '--freeze' in sys.argv:
 assert not frozen.exists()
 frozen.write_bytes((json.dumps(lock,indent=2)+'\n').encode())
 print('Source and cases frozen',sha(frozen))
 sys.exit()
assert lock==load(frozen),'Frozen files differ'
rows=[]
prior=set()
pairs=set()
for path in previous:
 old=load('trials/'+path+'.json')
 pairs.update((r['original'],r['revision']) for r in old['edits'])
 for key in ['valid','unsafe']:
  for i,s in enumerate(old[key]):
   prior.add(s)
   rows.append(dict(group=path+'/'+key+str(i+1),text=s,safe=key=='valid',origin='regression'))
templates=load(inputs[0]); edits=load(inputs[1])
assert len(templates)==len({s['text'] for s in templates})==45
assert len(edits)==len({(r['before'],r['after']) for r in edits})==60
assert sum(x['safe'] for x in templates)==20 and sum(x['changed'] for x in edits)==30
same=sum(x['text'] in prior for x in templates)
pair_same=sum((x['before'],x['after']) in pairs for x in edits)
for j,record in enumerate(templates):rows.append(dict(group='T'+str(j+1),text=record['text'],safe=record['safe'],origin='test'))
spot=[dict(df=df,t=stat) for df in [1,2,3,4,19,200,500,1999,2000] for stat in [0.,0.01,0.45,1.,1.95,2.45,4.2,6.,7.35,12.1,21.,-1.4]]
data=[]
for item in rows:
 for df,t in [(7,'-1.32'),(16,'2.24'),(41,'1.06'),(99,'-2.85'),(225,'3.08'),(1150,'-1.89')]:
  x=abs(float(t))
  exact=2*student.sf(x,df)
  assert round(exact*.23,5)+.000005<2*student.sf(x+.005,df)
  for multiplier in [1,.23]:
   v=dict(df=str(df),t=t,p=f'{exact*multiplier:.5f}')
   s=item['text']
   for k,w in v.items():s=s.replace('{'+k+'}',w)
   data.append(dict(origin=item['origin'],group=item['group'],expected=('match' if multiplier==1 else 'conflict') if item['safe'] else 'review',text=s,**v))
out=json.loads(subprocess.check_output(['node','methods/check.js'],input=json.dumps(dict(rows=data,edits=edits,spot=spot)).encode()))
assert len(out['mapping'])==len(data) and len(out['alerts'])==60 and len(out['arithmetic'])==len(spot)
diff=max(abs(p-2*student.sf(abs(c['t']),c['df'])) for c,p in zip(spot,out['arithmetic']))
print('Max absolute error',diff)
assert diff<1e-10
for row,values in zip(data,out['mapping']):
 for prefix,v in zip(['prior','candidate'],values):
  for k,val in v.items():row[prefix+'_'+k]=val
for row,(a,b,literal) in zip(edits,out['alerts']):
 row.update(prior=' | '.join(a),candidate=' | '.join(b),literal=' | '.join(literal))
dump('selections.csv',data)
dump('edits.csv',edits)
def ci(v):
 n=len(v);p=mean(v);q=1.96**2
 z=(p+q/(2*n))/(1+q/n)
 h=1.96*math.sqrt(p*(1-p)/n+q/(4*n*n))/(1+q/n)
 return f'{sum(v)}/{n} [{max(0,z-h):.1%}, {min(1,z+h):.1%}]'
def change(a,b):
 v=[int(y)-int(x) for x,y in zip(a,b)]
 rng=random.Random(13001)
 boot=sorted(100*mean(rng.choices(v,k=len(v))) for i in range(5000))
 return f'{100*mean(v):+.1f} [{boot[124]:+.1f}, {boot[4874]:+.1f}]'
def measure(origin,arm):
 groups={}
 for r in data:
  if r['origin']==origin:groups.setdefault(r['group'],[]).append(r)
 valid=[g for g in groups.values() if g[0]['expected']!='review']
 unsafe=[g for g in groups.values() if g[0]['expected']=='review']
 return [
  [all(x[arm+'_proposed'] and not x[arm+'_wrong'] for x in g) for g in valid],
  [all(x[arm+'_conditional']=='conflict' and not x[arm+'_wrong'] for x in g if x['expected']=='conflict') for g in valid],
  [any(x[arm+'_conditional']=='conflict' for x in g if x['expected']=='match') for g in valid],
  [any(x[arm+'_wrong'] for x in g) for g in valid],
  [any(x[arm+'_proposed'] for x in g) for g in unsafe],
  [any(x[arm+'_manual'] for x in g) for g in unsafe]]
summary=['# Selected reports and draft triage','',
'[Protocol](PLAN.md) · [Source lock](freeze.json) · [Mappings](selections.csv) · [Cues](edits.csv)','',
f'Exact repeats from earlier trials retained and counted here. Templates {same}, edit pairs {pair_same}. The source mappings are proposals, with arithmetic conditioned on explicit attestation. A true manual flag records only that the supplied numbers would pass the source check. All 108 numerical spot checks agreed with SciPy to within 1e-10 absolute error.','','Outcome | Phase 12 | Candidate | Change in percentage points','---|---|---|---']
safe=True
for origin in ['test','regression']:
 a,b=[measure(origin,m) for m in ['prior','candidate']]
 for k,(label,left,right) in enumerate(zip(['Exact proposals','Conditional detection','False conflicts','Wrong fields','Unsupported proposals','Unsupported manual pathway'],a,b)):
  if 2<=k<=5 and any(right):safe=False
  summary.append(f'{origin} · {label} | {ci(left)} | {ci(right)} | '+change(left,right))
 if origin=='test':improved=sum(b[1])>sum(a[1])
values=[]
for key in [True,False]:
 left,right=[[bool(r[m]) for r in edits if r['changed']==key] for m in ['prior','candidate']]
 summary.append(('Material edit alerted' if key else 'Benign alerted')+f' | {ci(left)} | {ci(right)} | '+change(left,right))
 values.append(sum(right)-sum(left))
print('Reader eligible',safe and improved,'Editorial eligible',values[0]>=0 and values[1]<=0 and values!=[0,0])
summary+=['','Intervals are descriptive 95% Wilson bounds over independent scoring units and paired percentile changes. Shared author styles and near duplicates can reduce effective sample size. The regression rows use new values on familiar templates. They do not supply additional independent evidence. A zero-width change interval for identical decisions cannot establish population equivalence. No human transcription, adoption or learning outcomes were measured.']
(root/'results.md').write_bytes(('\n'.join(summary)+'\n').encode())
print('\n'.join(summary))
