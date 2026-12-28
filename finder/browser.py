"""Run from the release root with Playwright and Chrome installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as driver:
    b=driver.chromium.launch(channel='chrome',headless=True)
    page=b.new_page(viewport={'width':1440,'height':935})
    page.set_default_timeout(4500)
    errors=[]
    b.contexts[0].on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    url=Path('finder.html').resolve().as_uri()
    page.goto(url)
    def fits():
        assert page.evaluate('document.body.scrollWidth<=innerWidth && [...document.querySelectorAll("dialog[open]")].every(x=>x.scrollWidth<=x.clientWidth)')
    def count(n):
        assert page.inner_text('#total')==str(n)
    count(166)
    for suite,n in [('Write',60),('Teach',50),('Research',54),('Check',2),('All',166)]:
        page.click('[data-tab='+suite+']')
        count(n)
    page.click('#more')
    assert page.locator('article').count()==24
    page.select_option('#sort','az')
    page.select_option('#sort','best')
    page.click('[data-save=S07]')
    page.reload()
    page.click('[data-view=saved]')
    count(1)
    page.click('[data-view=finder]')
    for role,pid in [('Professor','TP100'),('Student','P001'),('Researcher','WP010')]:
        page.select_option('#role',role)
        page.fill('#query',pid)
        count(1)
        page.click('h3 button')
        fits()
        val=page.input_value('#text')
        assert page.url.endswith('#'+pid)
        with page.expect_popup() as popup:page.click('#launch')
        companion=popup.value
        companion.wait_for_selector('#prompt')
        assert companion.input_value('#role')==role
        assert companion.input_value('#prompt')==val
        companion.close()
        page.click('.picks button:last-child')
        with page.expect_download() as d:page.click('#download')
        assert d.value.path().read_text(encoding='utf8')==page.input_value('#text')
        page.click('#copy')
        page.wait_for_selector('#feedback:not(:empty)')
        page.keyboard.press('Escape')
    page.click('[data-view=recent]')
    count(3)
    page.click('#forget')
    count(0)
    page.click('[data-view=finder]')
    page.fill('#query','zzqxyzq')
    count(0)
    page.click('#clear')
    page.click('#examples button')
    page.click('h3 button')
    assert page.inner_text('#skillName')=='Gap mapping'
    page.keyboard.press('Escape')
    page.click('#clear')
    for width in [320,375,390,540,740,840,1024,1280,1720]:
        page.set_viewport_size({'width':width,'height':850})
        fits()
        if width<=1010:page.click('#menu')
        page.click('nav [data-open=quillratio-review]')
        assert page.inner_text('#skillName')=='Review'
        fits()
        page.click('#detail .close')
    page.goto(url+'#WP024')
    assert page.locator('[data-pick=WP024]').get_attribute('aria-pressed')=='true'
    page.keyboard.press('Escape')
    page.click('#help')
    page.click('#guide .close')
    assert not errors,errors
    b.close()
    print('Passed filters, saves, recent history, search, deep links, role transfers, downloads, copy control, tools, nine layout widths and offline checks.')
