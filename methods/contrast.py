"""Descriptive paired effects using one vote per test template."""
from statistics import mean
from pathlib import Path
import random,csv,math
def wilson(x):
 n=len(x);p=mean(x); z=1.96; k=1+z*z/n
 c=(p+z*z/(2*n))/k ; h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/k
 return f'{sum(x)}/{n} [{max(0,c-h):.1%}, {min(1,c+h):.1%}]'
def contrast(a,b):
 rng=random.Random(13001)
 d=[int(x)-int(y) for x,y in zip(a,b,strict=True)]
 dist=sorted(100*mean(rng.choices(d,k=len(d))) for _ in range(5000))
 return f'{100*mean(d):+.1f} [{dist[124]:+.1f}, {dist[4874]:+.1f}] pp'
d=Path('methods')
rows=list(csv.DictReader((d/'external.csv').open()))
source=[r for r in csv.DictReader((d/'selections.csv').open(encoding='utf8')) if r['origin']=='test' and r['expected']!='review']
keys=lambda rows:[(r['group'],r['df'],r['expected']) for r in rows]
assert len(set(keys(rows)))==len(rows)==240 and keys(rows)==keys(source)
ids=sorted({r['group'] for r in rows})
assert len(ids)==20
for endpoint in ['conflict','match']:
 samples={}
 for arm in ['scanner','guard','statcheck']:
  groups=[[int(r[arm]) for r in rows if r['group']==name and r['expected']==endpoint] for name in ids]
  assert all(len(q)==6 for q in groups)
  samples[arm]=[(all if endpoint=='conflict' else any)(q) for q in groups]
  print(endpoint,arm,wilson(samples[arm]),contrast(samples['scanner'],samples[arm]))
