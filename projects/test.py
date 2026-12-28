"""Static handoff and calculation tests. Includes no human ratings."""
import json,re
from html.parser import HTMLParser
from fractions import Fraction
from statistics import mean
from build import ROOT,read,load,digest,keys

db,s=read()
class Plain(HTMLParser):
    def __init__(self):
        super().__init__();self.parts=[]
    def handle_data(self,d):self.parts.append(d)
def extract(doc):
    o=Plain();o.feed(doc)
    return ' '.join(o.parts)
manifest=json.loads(load('manifest.json'))
for path,expected in manifest['source'].items():assert digest(load(path))==expected,path
assert not manifest['missing']
for lang,T in db.items():
    for key,text in T.items():
        assert digest(text)==manifest['strings'][key][lang],key
    for pid,lesson in s.items():
        learner=load('sheets/'+pid+'-'+lang+'.html')
        guide=load('keys/'+pid+'-'+lang+'.html')
        for text in learner,guide:
            assert 'src=' not in text and 'href=' not in text and '<script' not in text
        body,answer=extract(learner),extract(guide)
        t=lambda key:T[pid+'.'+key]
        for key in ['question','material','task','draft','transfer']:
            assert t(key) in body and t(key) in answer,(lang,pid,key)
        for key in ['design','process','review','final','key']:
            assert t(key) in answer and t(key) not in learner,(lang,pid,key)
        for row in lesson['rows']:
            assert all(value in body for value in row),row
        assert all(id in body for id in lesson['skills'])
        assert T['studentMode'] in body and T['professorMode'] in answer
        assert 'undefined' not in body
# Q01: aggregate actual counts first, then change just the fixed weights.
n1,s1,n2,s2=[Fraction(*(map(int,row[1].split('/')))) for row in s['Q01']['rows']]
counts=[list(map(int,r[1].split('/'))) for r in s['Q01']['rows']]
crude=lambda rows:Fraction(sum(r[0] for r in rows),sum(r[1] for r in rows))
assert [crude(counts[:2])*100,crude(counts[2:])*100]==[27,73]
weighted=lambda w:[(a*w+b*(1-w))*100 for a,b in [(n1,s1),(n2,s2)]]
assert weighted(Fraction(1,2))==[55,45] and weighted(Fraction(1,4))==[37.5,27.5]
# Q02: a reproducible mapping is possible from the packet. Interpretations remain contestable.
quotes=dict(s['Q02']['rows'])
trace={'M1':['pace'],'M2':['timed out'],'M3':['choose','guard'],'M4':['prefer','ask']}
assert trace.keys()==quotes.keys()
for q,words in trace.items():assert all(w in quotes[q] for w in words)
# Q03: exact resimulation including majority fallback within each fold.
devices={k:tuple(map(int,y.split(' · '))) for k,y in s['Q03']['rows']}
def score(training,target):
    rates=[value for f in training.values() for value in f]
    return sum(int(mean(training.get(i,rates))>.5)==y for i,f in target.items() for y in f)
assert score({k:[v[0]] for k,v in devices.items()},{k:[v[1]] for k,v in devices.items()})==4
assert score({k:devices[k] for k in 'AB'},{k:devices[k] for k in 'CD'})==2
assert sum(score({k:v for k,v in devices.items() if k!=held},{held:devices[held]}) for held in devices)==0
# Q04: experimental units and estimand.
panel=lambda values:mean(map(int,values.split(', ')))
differences=[panel(f)-panel(b) for k,side,f,b in s['Q04']['rows']]
assert differences==[2,1,-1,2] and mean(differences)==1 and mean([*differences,4-8])==0
# Q05: independent count check and quoted interview links.
mixed=dict(s['Q05']['rows'])
assert Fraction(mixed['D'])-Fraction(mixed['E'])==Fraction(3,5)
assert 'guide' in mixed['D1'] and 'guide' in mixed['E1'] and 'finish alone' in mixed['E1']
# Q06: the material explicitly states the textual dependency. Validate against raw witnesses.
witness={k:(int(date),line) for k,date,line in s['Q06']['rows']}
assert witness['C'][1]==witness['B'][1] and witness['A'][1].replace('shall','may')==witness['B'][1]
assert witness['A'][0]<1901<witness['B'][0]<witness['C'][0]<witness['D'][0]
for pid,values in [('Q01',['27/100','73/100','55','45']),('Q03',['4/4','2/4']),('Q04',['+1','−1','+2']),('Q05',['8/10','2/10','60']),('Q06',['1898','1902','1903','1905'])]:
    for locale,T in db.items():
        assert all(v in T[pid+'.process']+T[pid+'.final'] for v in values),(locale,pid)
print('All six source packets, calculations/interpretation traces, localization hashes, 18 learner sheets and 18 instructor keys passed.')
