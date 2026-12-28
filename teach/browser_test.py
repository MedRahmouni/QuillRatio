from playwright.sync_api import sync_playwright
from pathlib import Path
import json
d=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 t.goto((d/'Teach.html').as_uri()+'#TP150')
 assert t.input_value('#task')=='TP150',errors
 assert t.locator('#list button').count()==50
 assert t.evaluate("""()=>{let n=0;for(const s of db.skills){document.getElementById(s.id).click();for(const p of s.prompts)for(const role in db.roles){$('role').value=role;$('task').value=p.id;$('task').dispatchEvent(new Event('change'));if(!$('prompt').value.includes(p.text)||!$('prompt').value.startsWith(db.roles[role]))throw Error(p.id);n++}}return n}""")==450
 t.fill('#query','graduated hints')
 assert t.inner_text('#name')=='Graduated hints'
 t.select_option('#role','Student')
 with t.expect_download() as ev:t.click('#save')
 assert 'diagnostic question' in ev.value.path().read_text(encoding='utf8')
 t.fill('#query','xxxyyyzzzz')
 assert t.is_hidden('#detail')
 t.click('#reset')
 t.set_viewport_size({'width':375,'height':800})
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.select_option('#depth',index=1)
 assert 'Session format' in t.input_value('#prompt')
 t.click('#add')
 t.fill('#query','evidence debate')
 t.click('#add')
 assert t.locator('#plan .case').count()==2
 t.fill('#limit','20')
 assert t.is_disabled('#learner')
 t.fill('#limit','25')
 t.locator('#plan .case').nth(1).get_by_text('Earlier').click()
 assert t.locator('#plan strong').first.inner_text().endswith('Evidence debate')
 for k in ['learner','teacher']:
  with t.expect_download() as dl:t.click('#'+k)
  content=dl.value.path().read_text(encoding='utf8')
  assert 'Exit ticket' in content and 'T44' in content
  assert ('Compare facts, relevant passages' in content)==(k=='teacher')
  assert ('Look for' in content)==(k=='teacher')
 t.click('#empty')
 assert t.is_disabled('#teacher')
 assert not errors,errors
 b.close()
 print('450 prompts, search, deep link, download, mobile, budget, reordering, key separation and offline checks passed')
