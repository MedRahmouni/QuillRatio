"""Headless local test. Both Chromium channels by default. Optional channel argument."""
from pathlib import Path
import json,re,sys
from playwright.sync_api import sync_playwright
from build import ROOT,read
db,sources=read()
def run(pw,channel):
    b=pw.chromium.launch(channel=channel)
    p=b.new_page(viewport={'width':375,'height':820})
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    url=(ROOT/'index.html').as_uri()
    def fits():
        assert p.evaluate('document.body.scrollWidth<=innerWidth'),p.url
        assert not errors,errors
    p.goto(url+'?lang=fa')
    assert p.locator('html').get_attribute('lang')=='en' and p.is_visible('[role=status]')
    flows=0
    for lang,T in db.items():
        p.goto(url+'?lang='+lang+'&role=Researcher')
        assert p.locator('.card').count()==6
        assert p.locator('html').get_attribute('dir')==('rtl' if lang=='ar' else 'ltr')
        fits()
        p.locator('.card').first.focus();p.keyboard.press('Enter')
        p.wait_for_selector('#notes')
        p.select_option('#twin','fr' if lang=='en' else 'en')
        assert p.locator('p.other').count()>=3
        for role in ['Professor','Student','Researcher']:
            for pid in sources:
                p.goto(url+'?lang='+lang+'&role='+role+'#'+pid)
                p.wait_for_selector('#notes')
                assert p.input_value('#role')==role
                assert p.locator('h1').inner_text()==T[pid+'.title']
                assert p.locator('a[href*="keys/"]').count()==int(role=='Professor')
                assert p.locator('a[href*="sheets/"]').count()==1
                assert p.locator('li').count()==4
                assert p.input_value('#notes')==''
                for i in range(1,5):
                    if i!=1:p.locator('.navBtns button.primary').click()
                    assert p.locator('[aria-current=step]').get_attribute('data-step')==str(i)
                    if i>1:assert p.locator('#priorNote').text_content()==f'#{i-1} <x> باحث'
                    if role=='Student':assert p.locator('#solution').count()==0
                    elif i>1:
                        p.locator('#solution summary').click()
                        assert T[pid+'.'+{2:'process',3:'final',4:'key'}[i]] in p.locator('#solution').text_content()
                    p.fill('#notes',f'#{i} <x> باحث')
                    assert p.locator('x').count()==0
                    assert 'undefined' not in p.inner_text('body')
                    fits()
                if channel=='chrome':
                    with p.expect_download() as req:p.click('#download')
                    content=req.value.path().read_text(encoding='utf8')
                    assert T[pid+'.transfer'] in content and '#1 <x>' in content and '#4 <x>' in content
                    assert all(T[pid+'.'+key] not in content for key in ['design','process','review','final','key'])
                flows+=1
                p.once('dialog',lambda d:d.accept());p.click('#clear')
                assert p.input_value('#notes')==''
        p.select_option('#role','Student')
        p.select_option('#language','ar')
        assert p.input_value('#role')=='Student'
        assert p.input_value('#language')=='ar'
        p.set_viewport_size(dict(width=1360,height=800));fits()
        p.set_viewport_size(dict(width=320,height=780));fits()
        p.set_viewport_size(dict(width=375,height=820))
    pages={}
    for k,expected in [('sheets',2),('keys',2)]:
        for path in sorted((ROOT/k).glob('*.html')):
            p.goto(path.as_uri());fits()
            if channel=='chrome':
                count=len(re.findall(rb'/Type\s*/Page\b',p.pdf(prefer_css_page_size=True,print_background=True)))
                pages[path.name+k]=count
                if count!=expected:print('Check pages',k,path.name,count,flush=True)
    b.close()
    print(channel,flows,'project flows, all languages, roles, worksheet widths and offline behavior passed.',flush=True)
    if channel=='chrome':assert len(pages)==36 and all(v==2 for v in pages.values())
with sync_playwright() as pw:
    for channel in (sys.argv[1:] or ('chrome','msedge')):run(pw,channel)
