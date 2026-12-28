"""Python + Playwright + Chrome. Set --capture to refresh the static social card."""
import os, subprocess, sys, shutil, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    root=Path(tmp)
    (root/'landing').mkdir()
    shutil.copy(src/'mark.svg',root/'landing')
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    for base in ('','https://medrahmouni.github.io/QuillRatio/'):
        subprocess.run(['node','-e',"require('./landing/build')(process.argv[1])",str(root)],check=True,cwd=src.parent,env={**os.environ,'QUILLRATIO_BASE_URL':base})
        for doc,lang in [('home','en'),('fr','fr'),('ar','ar')]:
            p=root/(doc+'.html')
            page.goto(p.as_uri())
            assert page.locator('html').get_attribute('lang')==lang
            if base:assert 'Private preview' not in page.content() and 'Aperçu privé' not in page.content() and 'معاينة خاصة' not in page.content()
            assert page.locator('html').get_attribute('dir')==('rtl' if lang=='ar' else 'ltr')
            assert page.locator('link[rel=canonical]').count()==bool(base)
            assert page.locator('a[href$=".zip"]').count()==bool(base)
            assert page.evaluate('Array.from(document.querySelectorAll("[id]")).every((el,i,arr)=>arr.filter(x=>x.id===el.id).length===1)')
            assert page.locator('a[href$="learners.html"]').count()==1
            assert page.locator('.card').count()==6
            for w in (320,390,768,980,1280,1536):
                page.set_viewport_size(dict(width=w,height=850))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(doc,w)
            for mode in ('light','dark'):
                page.emulate_media(color_scheme=mode)
                page.reload()
                before=page.evaluate('getComputedStyle(document.documentElement).colorScheme')
                assert before==mode
                page.locator('#theme').click()
                assert page.evaluate('getComputedStyle(document.documentElement).colorScheme')!=before
                page.keyboard.press('Tab')
                assert page.evaluate('document.activeElement.getAttribute("href").startsWith("#main")||document.activeElement.tagName=="A"')
                for i,expected in enumerate([['27%','73%'],['90%','80%'],['20%','10%']]):
                    page.locator('.segments button').nth(i).click()
                    assert page.locator('.plot:visible strong').all_text_contents()==expected
            if '--review' in sys.argv:
                page.reload()
                page.set_viewport_size(dict(width=1280 if doc=='home' else 390,height=870))
                page.screenshot(path=str(src/(doc+'.png')))
            print('PASS',doc,'hosted' if base else 'offline')
    assert not errors,errors
    if '--capture' in sys.argv:
        page.emulate_media(color_scheme='light')
        page.set_viewport_size(dict(width=1200,height=630))
        page.goto((root/'home.html').as_uri())
        page.add_style_tag(content="""
         header, .stats,section,footer,.buttons,.lead small,article a{display:none!important}
         body {padding:70px 0 0}.hero{padding:0;margin-top:17px;gap:4%;width:92%}
         .lead .brand{font-size:52px;color:var(--ink);text-decoration:none;margin-bottom:50px}
         .lead .brand img{width:60px;height:60px}
         .lead h1{font-size:57px}
         .lead p{font-size:22px}
         article{margin-top:32px}.case{padding:34px}
         """)
        page.evaluate("document.querySelector('.lead').prepend(document.querySelector('.brand'))")
        page.screenshot(path=str(src/'social.png'))
    browser.close()
