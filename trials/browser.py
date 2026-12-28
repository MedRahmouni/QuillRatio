"""Run locally from project root with Python Playwright and installed Chrome or Edge."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
def check(ch,service):
 b=service.chromium.launch(channel=ch)
 p=b.new_page(viewport={'width':1280,'height':920},accept_downloads=True);p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 path=Path('world.html').resolve().as_uri()
 def down(btn):
  with p.expect_download() as d:p.click('#'+btn)
  return d.value.path().read_text(encoding='utf8')
 def fits():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(p.url,p.viewport_size,p.evaluate('document.documentElement.scrollWidth'))
 def tab(v):p.click('#tab-'+v);fits()
 p.goto(path+'?lang=fa')
 assert not errors,errors
 assert p.is_visible('#fallback') and p.locator('html').get_attribute('lang')=='en'
 for lang in ('en','fr','ar'):
  p.goto(path+'?lang='+lang+'&role=Student#P016')
  assert not errors,errors
  assert p.input_value('#task')=='P016' and p.locator('html').get_attribute('dir')==('rtl' if lang=='ar' else 'ltr')
  if '--capture' in sys.argv:p.screenshot(path='../workspace-'+lang+'.png')
  for w in [320,375,768,1280]:
   p.set_viewport_size(dict(width=w,height=920))
   for page in ['path','projects','studio','edits','review','help','find']:tab(page)
   p.click('#preferences summary');fits();p.click('#preferences summary')
  assert p.evaluate('Array.from(document.querySelectorAll("[data-t]")).every(n=>n.textContent.trim())')
  p.click('#preferences summary');p.select_option('#opt-method','qual');p.select_option('#opt-field','history')
  p.fill('#opt-specialty','∆ <example> تجريبي');p.click('#preferences summary')
  assert '∆ <example>' in p.input_value('#preview')
  p.check('#mini');assert 'Field —' not in p.input_value('#preview') and 'P016' not in p.input_value('#preview')
  assert '∆ <example>' in down('download');p.uncheck('#mini')
  p.select_option('#ranking','prior');p.fill('#query','S23');assert 'S23' in p.inner_text('#title')
  p.select_option('#ranking','multi');assert 'S23' in p.inner_text('#title')
  p.fill('#query','<img src=x onerror=alert(42)>');assert not p.locator('#results img').count()
  assert not p.evaluate("catalog.packs.some(p=>p.checkpoint)")
  for role in ['Professor','Student','Researcher']:
   p.select_option('#role',role);p.click('#demo');p.fill('#query','WP001')
   assert p.input_value('#task')=='WP001'
   prompt=down('download')
   assert '<example>' in prompt
   if role=='Student':assert 'stop without hints' in prompt.lower() or 'prohibited' in prompt.lower(),prompt[:640]
   tab('projects')
   assert p.locator('#gallery a').count()==6
   assert 'lang='+lang+'&role='+role in p.get_attribute('#openProjects','href')
   tab('path');assert p.locator('#steps article').count()==5
   p.locator('#steps textarea').first.fill('A · 36.3 kg');assert 'A · 36.3 kg' in down('saveSteps')
   p.locator('#steps button').first.click();assert p.is_visible('#preview')
  tab('path');p.select_option('#lang','ar' if lang!='ar' else 'fr')
  assert p.locator('#steps textarea').first.input_value()=='A · 36.3 kg'
  p.select_option('#lang',lang)
  tab('studio');p.click('#loadTest');p.click('#map')
  assert p.input_value('#df')=='23' and not p.inner_text('#decision'),errors
  p.fill('#location','A1');p.click('#confirm');assert not p.is_visible('#saveCheck');p.check('#checkedSource');p.click('#confirm');assert '0.3091' in down('saveCheck')
  p.fill('#excerpt','Two-sided unadjusted t(23) = 1.04. Other endpoint p = .01')
  assert not p.inner_text('#decision');p.click('#map');assert not p.input_value('#df')
  p.fill('#excerpt','Unadjusted two-sided test of a score gave t(23) = 1.04, p = 0.3091.')
  p.click('#map');assert not p.input_value('#df')
  for name,i in [('stat','1'),('df','0'),('p','2')]:p.select_option('#assign-'+name,i)
  p.fill('#location','A1');p.check('#checkedSource');p.click('#confirm');assert 'A1' in down('saveCheck')
  for k,value in [('location','A1'),('stat','1.04'),('df','23'),('p','0.3092')]:p.fill('#'+k,value)
  p.check('#checkedSource');p.click('#confirm');assert not p.is_visible('#saveCheck')
  p.fill('#p','0.3091');p.check('#checkedSource');p.click('#confirm');assert 'A1' in down('saveCheck')
  p.fill('#excerpt','Résultat à examiner');p.click('#map');assert not p.input_value('#df')
  p.click('#sampleCSV');p.click('#scan');assert 'conflict' in down('exportCSV')
  for k,x in zip(['TP','FN','FP','TN'],[8,2,1,19]):p.fill('#'+k,str(x))
  p.click('#calc');assert '0.800000' in p.inner_text('#metrics')
  p.click('#manuscript');assert 'quillratio-review' in p.inner_text('#title')
  tab('edits');p.click('#loadEdit');p.click('#compare')
  assert 'endpoint' in p.inner_text('#comparison')
  p.fill('#judgment','A1');assert 'A1' in down('saveEdit')
  p.fill('#a','new');assert p.is_disabled('#saveEdit')
  tab('review');p.fill('#code','R12');p.select_option('#opt-meaning','0')
  with p.expect_download() as d:p.click('#rating button.primary')
  r=json.loads(d.value.path().read_bytes());assert r['lang']==lang and r['ratings']['meaning']==0 and r['ratings']['access'] is None
  tab('help');p.click('#wrong');v=p.inner_text('#feedback');p.click('#right');assert p.inner_text('#feedback')!=v
  p.focus('#main');p.keyboard.press('/');assert p.evaluate("document.activeElement.id==='query'")
  p.keyboard.press('Escape');p.fill('#query','S45');assert 'S45' in p.inner_text('#title')
  p.click('#reset');assert p.input_value('#opt-specialty')==p.input_value('#code')==p.input_value('#query')==''
  assert p.evaluate('localStorage.length+sessionStorage.length')==0
  assert not errors,errors
  print(ch,b.version,lang,'workspace, 4 widths, 3 roles, keyboard, exported files, checks and reset passed',flush=True)
 b.close()
with sync_playwright() as pw:
 for ch in ([sys.argv[1]] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else ['chrome','msedge']):check(ch,pw)
