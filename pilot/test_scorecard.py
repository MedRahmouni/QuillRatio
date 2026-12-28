"""Optional smoke test. Run python pilot/test_scorecard.py with Playwright and Chrome."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as driver:
 browser=driver.chromium.launch(channel="chrome")
 page=browser.new_page(viewport={'width':375,'height':780})
 page.set_default_timeout(3500)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','blob:')) else None)
 page.on('dialog',lambda d:d.accept())
 page.goto(Path(__file__).with_name('scorecard.html').as_uri())
 def download():
  with page.expect_download() as item:page.click('#export')
  return json.loads(item.value.path().read_text(encoding='utf8'))
 for mode,n in [('blind',8),('issue',1),('use',3)]:
  page.select_option('#mode',mode)
  assert page.locator('#task option').count()==n
  for i in range(n):
   page.select_option('#task',index=i)
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   assert page.inner_text('#taskText')
  assert not download()['complete']
  page.fill('#code','K07')
  page.fill('#observation','Synthetic test')
  page.fill('#suggestion','Keep this')
  page.select_option('#severity',index=1)
  if mode=='blind':
   for i in range(7):page.select_option(f'#r{i}','2')
   page.select_option('#decision',index=1)
   page.select_option('#recognition',index=1)
   page.select_option('#r5','0')
   assert download()['hold']
   page.select_option('#r5','2')
  if mode=='use':
   for i in range(4):page.select_option(f'#u{i}','4')
   for field in ['device','outcome','fit']:page.select_option('#'+field,index=1)
   page.fill('#seconds','301')
   assert not download()['complete']
   page.fill('#seconds','137')
  data=download()
  assert data['complete'] and not data['hold'] and data['type']==mode
  assert ('Accuracy' in data['record'])==(mode=='blind')
  assert ('seconds' in data['record'])==(mode=='use')
  page.select_option('#severity',index=4)
  assert download()['hold']
  page.set_viewport_size({'width':1200,'height':850})
  pdf=page.pdf(format='A4',display_header_footer=False)
  assert pdf.startswith(b'%PDF') and page.locator('.paper').count()>5
  page.set_viewport_size({'width':375,'height':780})
 page.click('#clear')
 assert not page.input_value('#code') and not errors,errors
 page.set_viewport_size({'width':1366,'height':800})
 home=Path(__file__).resolve().parents[1].joinpath('finder.html').as_uri()
 page.goto(home)
 page.select_option('#role','Researcher')
 page.fill('#query','P016')
 page.locator('#cards [data-open="S07"]').click()
 assert 'P016' in page.url and 'abstract' in page.input_value('#text').lower()
 page.keyboard.press('Escape')
 page.select_option('#role','Professor')
 page.click('#learn')
 link=page.locator('#activities a[href*="activity-3.html"]')
 assert link.inner_text()=='Learner worksheet' and Path(__file__).resolve().parents[1].joinpath(link.get_attribute('href')).read_bytes().startswith(b'<!doctype html>')
 with page.expect_navigation():link.click()
 assert 'Individual work' in page.inner_text('body') and 'Exit ticket' in page.inner_text('body')
 assert page.pdf(prefer_css_page_size=True).startswith(b'%PDF')
 page.goto(home)
 page.select_option('#role','Student')
 page.click('#learn')
 page.click('#cases [data-case="5"]')
 page.click('#lesson summary')
 page.click('[data-answer="2"]')
 page.fill('#attempt','I get 41 times 43, so this one is composite.')
 page.click('#compare')
 assert 'some nonnegative integer' in page.inner_text('#worked') and not page.locator('#worked details').evaluate('e=>e.open')
 assert not errors,errors
 browser.close()
 print('Passed 12 task cards, mode changes, critical holds, partial records, JSON, A4, mobile and offline checks.')
