from pathlib import Path
import json,csv,subprocess
def rows(f):return list(csv.DictReader(open('search/'+f+'.csv',encoding='utf-8-sig')))
tests=rows('held-search')
for arm in 'ACD':
 expected=[x for x in rows('raw') if x['arm']==arm]
 got=json.loads(subprocess.check_output(['node','--expose-gc','search/measure.js',arm],input=json.dumps(tests).encode()))
 assert len(tests)==len(got['preds'])==len(expected)==108
 for row,pred,old in zip(tests,got['preds'],expected,strict=True):
  ids=[a for a,b in pred]
  assert all(row[k]==old[k] for k in row) and old['top5']==' '.join(ids[:5])
  assert int(old['rank'])==next((i+1 for i,k in enumerate(ids) if k in row['expected'].split()),0)
 print(arm,'108 exact replays')
