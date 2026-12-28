"""Build projects from three-column keyed strings. No web or package dependency."""
from pathlib import Path
from html import escape as h
from hashlib import sha256
import json, re, sys

ROOT=Path(__file__).resolve().parent
LANG={'en':('English','ltr'),'ar':('العربية','rtl'),'fr':('Français','ltr')}
keys='kind title question material legend task design process draft review final transfer key'.split()
files=['interface.psv','lessons.psv','more.psv']
def load(file):
    return (ROOT/file).read_text(encoding='utf-8-sig')
def write(file,value):
    target=ROOT/file
    target.parent.mkdir(exist_ok=True,parents=True)
    target.write_text(value+'\n',encoding='utf-8',newline='\n')
def digest(value):
    return sha256(value.encode()).hexdigest()
def isolate_math(value):
    # Keep expressions and signed values in left-to-right reading order in Arabic lines.
    expr=r'(?:[A-Z]\d?(?:, [A-Z]\d)? → )?[+−(]?\d(?:[\d,.()% +−×/=]*[\d)%])?(?: W)?'
    return re.sub(r'(?<![A-Za-z0-9])'+expr,lambda match:'\u2066'+match[0]+'\u2069',value).replace('\u200f','')
def read():
    db={lang:{} for lang in LANG}
    for path in files:
        for row in load(path).splitlines():
            if not row.strip():continue
            k,en,fr,ar=row.split('|')
            assert k not in db['en'] and all(x.strip() and '<' not in x and '>' not in x for x in (en,fr,ar)),k
            for lang,v in [('en',en),('fr',fr),('ar',ar)]:
                db[lang][k]=isolate_math(v) if lang=='ar' else v
                assert sorted(re.findall(r'\d+',v))==sorted(re.findall(r'\d+',en)),(k,lang)
    sources=json.loads(load('sources.json'))
    expected=set()
    catalog={s['id'] for s in json.loads(load('../catalog.json'))}
    assert list(sources)==['Q0'+str(i) for i in range(1,7)]
    for pid,s in sources.items():
        expected.update(pid+'.'+k for k in keys)
        assert len(s['rows'])==len({r[0] for r in s['rows']})==4
        assert len(s['skills'])==3 and set(s['skills'])<=catalog
        for r in s['rows']:
            if s['mark'] in ('quotes','history') or len(r[-1])>15:
                k=pid+'.'+r[0]
                expected.add(k)
                assert db['en'][k]==r[-1],k
    assert {k for k in db['en'] if '.' in k}==expected
    return db,sources

def evidence(pid,s,lang,T):
    rows=[]
    mark=s['mark']
    def token(v):
        return f'<bdi dir="ltr">{h(v)}</bdi>'
    def bar(p):
        assert 0<=p<=100
        return f'<span aria-hidden="true" class="track"><i style="inline-size:{p}%"></i></span>'
    for k,*v in s['rows']:
        label=f'<bdi class="id" dir="ltr">{h(k)}</bdi>'
        if pid+'.'+k in T:
            body=f'<blockquote lang="en" dir="ltr">{h(v[-1])}</blockquote>'
            if lang!='en':body+=f'<p>{h(T[pid+"."+k])}</p>'
            if len(v)>1:label+=' '+token(v[0])
        elif mark=='paired':
            label+=' '+token(v[0])
            body='<div class="measures">'
            for key,n in zip(['control','blank'],v[1:]):
                body+=f'<div>{h(T[key])} {token(n+" W")}'+bar(sum(map(int,n.split(', ')))*5)+'</div>'
            body+='</div>'
        elif mark=='pairs':
            body='<div dir="ltr">'+'·'.join(f'<span class="sq n{x}">{x}</span>' for x in v[0].split(' · '))+'</div>'
        else:
            n,d=map(int,v[0].split('/'))
            body=token(v[0])+bar(100*n/d)
        rows.append(f'<li><span>{label}</span><div>{body}</div></li>')
    caption=T[pid+'.legend']
    if lang!='en' and mark in ('quotes','history','mixed'):caption+=' '+T['translation']
    return f'<figure class="{mark}"><figcaption>{h(caption)}</figcaption><ol class="rows">{"".join(rows)}</ol></figure>'

def paper(pid,s,lang,T,teacher,figure):
    dir=LANG[lang][1]
    t=lambda k:h(T[k])
    p=lambda k:t(pid+'.'+k)
    title=t('key' if teacher else 'sheet')
    skills=' · '.join(s['skills'])
    doc=f'''<!doctype html><html lang="{lang}" dir="{dir}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';base-uri 'none'">
    <title>{title} · {p('title')} · QuillRatio</title><style>{load('style.css')}</style>
    <body class="paper"><main><button onclick="window.print()">{t('print')}</button>
    <div class="eyebrow"><bdi dir="ltr">QuillRatio · {pid}</bdi> / {title}</div>
    <h1>{p('title')}</h1><p class="brief">{p('question')}</p>
    <p>{t('fiction')} {t('reviewer') if lang!='en' else ''}</p>'''
    if teacher:
        doc+=f'<p>{t("professorMode")}</p>'
        for i,pairs in enumerate([[('evidence','material')],[('plan','design'),('steps','process')],[('comments','review'),('product','final')],[('answer','key')]],1):
            if i==2:doc+=f'<div class="new eyebrow"><bdi dir="ltr">QuillRatio · {pid}</bdi> / {title} · {p("title")}</div>'
            doc+=f'<section><h2>{i} · {t("stage"+str(i))}</h2><p>{t("fac"+str(i))}</p>'
            for head,key in pairs:doc+=f'<p><b>{t(head)}</b> · {p(key)}</p>'
            if i==1:doc+=figure+f'<p>{p("task")}</p>'
            if i==3:doc+=f'<p><b>{t("draft")}</b> · {p("draft")}</p>'
            if i==4:doc+=f'<p>{p("transfer")}</p>'
            if i==3:
                ids=' · '.join(r[0] for r in s['rows'])
                doc+=f'<small>{t("cited")} · <bdi dir="ltr">{ids}</bdi></small>'
            doc+='</section>' 
        doc+=f'<aside>{t("criteria")}</aside>'
    else:
        doc+=f'''<p>{t("studentMode")}</p><h2>1 · {t("stage1")}</h2><p>{p("material")}</p>{figure}
        <p>{t("inputs")}</p><div class="write"></div><section class="new"><h2>2 · {t("stage2")}</h2>
        <p>{p("task")}</p><p>{t("reason")}</p><div class="write long"></div></section>
        <section><h2>3 · {t("stage3")}</h2><p><b>{t("draft")}</b> · {p("draft")}</p>
        <p>{t("revise")}</p><div class="write long"></div></section>
        <section><h2>4 · {t("stage4")}</h2><p>{p("transfer")}</p><p>{t("retest")}</p><div class="write long"></div></section>
        <small>{t("sharing")}</small>'''
    return doc+f'<footer>{t("related")} · <bdi dir="ltr">{skills}</bdi></footer></main></body></html>'
def build():
    db,sources=read()
    # Pin English copy to the last translation pass. A changed source must be rechecked.
    refs={k:digest(v) for k,v in db['en'].items()}
    if '--mark-drafted' in sys.argv:
        write('translation-source.json',json.dumps(refs,indent=1))
    expected=json.loads(load('translation-source.json'))
    stale=sorted(k for k in refs.keys()|expected.keys() if refs.get(k)!=expected.get(k))
    if stale:raise ValueError('Check translations for changed English keys before marking drafted '+str(stale))
    manifest={'source':{f:digest(load(f)) for f in files+['sources.json','style.css','show.js']},
              'status':{'en':'original fictional teaching material','fr':'draft · no human review','ar':'draft · no human review'},
              'missing':[], 'reviewers':[], 'strings':{k:{lang:digest(db[lang][k]) for lang in LANG} for k in db['en']}}
    write('manifest.json',json.dumps(manifest,indent=1,ensure_ascii=False))
    for pid,s in sources.items():
        s['figures']={}
        for lang,T in db.items():
            figure=evidence(pid,s,lang,T)
            s['figures'][lang]=figure
            for teacher in [True,False]:
                write(('keys/' if teacher else 'sheets/')+pid+'-'+lang+'.html',paper(pid,s,lang,T,teacher,figure))
    payload=json.dumps([LANG,db,sources],ensure_ascii=False).replace('<',r'\u003c')
    html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';base-uri 'none'">
    <title>QuillRatio · {db['en']['tag']}</title><style>{load('style.css')}</style></head>
    <body><a id="skip" href="#main"></a><header><div id="toolbar"></div></header><main id="main" tabindex="-1"></main>
    <noscript>{''.join('<p lang="'+k+'" dir="'+LANG[k][1]+'">'+db[k]['nojs']+'</p>' for k in LANG)}</noscript>
    <script>const [languages,dictionaries,cases]={payload};\n{load('show.js')}</script></body></html>'''
    write('index.html',html)
    print(len(db['en']),'keys,',len(sources),'cases, 18 learner sheets, 18 keys.')
if __name__=='__main__':build()
