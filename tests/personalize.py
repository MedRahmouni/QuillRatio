"""Python Playwright. Run with chrome or msedge. No storage beyond the fresh test context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as service:
 channel=sys.argv[1] if len(sys.argv)>1 else 'chrome'
 b=service.chromium.launch(channel=channel)
 page=b.new_page(viewport={'width':1360,'height':850})
 page.set_default_timeout(4000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 def visit(path):page.goto(Path(path).resolve().as_uri())
 visit('finder.html')
 for w in (320,375,490,570,640,768,840,1024,1360):
  page.set_viewport_size(dict(width=w,height=840))
  assert page.evaluate('document.body.scrollWidth<=innerWidth'),w
  page.focus('#tune');page.keyboard.press('Enter')
  assert page.evaluate('profile.scrollWidth<=profile.clientWidth'),w
  page.keyboard.press('Escape')
 page.click('#tune')
 page.select_option('#ctx-level','Advanced')
 page.select_option('#ctx-field',index=1)
 page.select_option('#ctx-method','Mixed methods')
 page.fill('#ctx-specialty','Urban forestry <test>')
 page.click('#apply')
 assert 'Urban forestry' not in page.evaluate('JSON.stringify(localStorage)')
 page.fill('#query','WP001')
 page.click('#suggest [data-recommend]')
 assert 'Urban forestry <test>' in page.input_value('#text')
 assert 'rival models' in page.input_value('#text')
 with page.expect_download() as d:page.click('#download')
 assert 'Urban forestry' in d.value.path().read_text(encoding='utf8')
 page.keyboard.press('Escape')
 page.click('#routeChoice')
 assert 'Urban forestry' in page.locator('#packView textarea').first.input_value()
 page.click('#tune');page.click('#pause')
 assert 'Urban forestry' not in page.locator('#packView textarea').first.input_value()
 page.click('#tune');page.click('#wipe')
 page.click('#tune');assert page.input_value('#ctx-specialty')==''
 page.keyboard.press('Escape')
 visit('Studio.html')
 page.select_option('#lens','Humanities')
 with page.expect_download() as d:page.click('#packet')
 assert 'chronology' in d.value.path().read_text(encoding='utf8')
 page.fill('#text','Unadjusted two-sided t(1) = 1.00, p = .50')
 page.locator('summary').nth(2).click()
 page.locator('#text').select_text()
 page.click('#mapOne')
 assert not page.is_disabled('#acceptMap')
 assert not page.inner_text('#manualResult')
 page.click('#acceptMap')
 assert 'match' in page.inner_text('#manualResult')
 page.fill('#text','Draft edited')
 assert page.is_disabled('#acceptMap') and not page.inner_text('#manualResult')
 page.fill('#text','Draft edited');assert page.is_disabled('#packet')
 visit('write/Compare.html')
 page.fill('#a','Sales rose by 4');page.fill('#b','Sales rose to 4');page.click('#run')
 assert 'endpoint' in page.inner_text('#status')
 visit('learn.html');page.locator('[data-case]').first.click()
 assert page.locator('.choice').count()==3
 assert not errors,errors
 print(channel,b.version,'9 widths, keyboard, context isolation, export, route and review flows passed')
 b.close()
