from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    page=b.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.goto(Path('Studio.html').resolve().as_uri())
    assert 'conflict 4' in page.inner_text('#totals'),errors
    with page.expect_download() as d:page.click('#packet')
    assert 'counterevidence' in d.value.path().read_text(encoding='utf8')
    page.locator('summary').nth(1).click()
    for k,x in zip(['TP','FN','FP','TN'],[16,4,1,19]):page.fill('#'+k,str(x))
    page.click('#calc')
    assert '0.950000' in page.inner_text('#calcOut')
    page.click('#blank')
    assert page.is_disabled('#save')
    page.fill('#text','Dice 0.65')
    page.click('#run')
    assert 'unknown 1' in page.inner_text('#totals')
    page.set_viewport_size({'width':375,'height':812})
    assert page.evaluate('document.body.scrollWidth<=innerWidth')
    assert not errors,errors
    b.close()
    print('Browser passed')
