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
 t.goto((d/'Write.html').as_uri()+'#WP180')
 assert t.input_value('#task')=='WP180',errors
 assert t.locator('#list button').count()==60
 assert t.evaluate("""()=>{let n=0;for(const s of db.skills){document.getElementById(s.id).click();for(const p of s.prompts)for(const role in db.roles){$('role').value=role;$('task').value=p.id;$('task').dispatchEvent(new Event('change'));if(!$('prompt').value.includes(p.text)||!$('prompt').value.startsWith(db.roles[role]))throw Error(p.id);n++}}return n}""")==540
 t.fill('#query','voice preservation')
 assert t.inner_text('#name')=='Voice preservation'
 t.select_option('#role','Student')
 with t.expect_download() as ev:t.click('#save')
 assert 'diagnostic question' in ev.value.path().read_text(encoding='utf8')
 t.fill('#query','xxxyyyzzzz')
 assert t.is_hidden('#detail')
 t.click('#reset')
 t.set_viewport_size({'width':375,'height':800})
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.select_option('#depth',index=1)
 assert 'Scope override' in t.input_value('#prompt')
 t.goto((d/'Compare.html').as_uri())
 assert t.locator('article').count()>=4,errors
 t.click('#blank')
 t.fill('#a','We may observe a change [7].')
 t.fill('#b','A change occurred.')
 t.click('#run')
 assert 'Citations' in t.inner_text('#out')
 t.locator('article select').first.select_option('Need source or author')
 t.locator('article textarea').first.fill('Table 2 is missing.')
 with t.expect_download() as ev:t.click('#save')
 report=ev.value.path().read_text(encoding='utf8')
 assert all(s in report for s in ['Whole passage','Table 2 is missing.','Reviewer · Need source or author','Reviewer · Unchecked'])
 t.fill('#a','Wait fell by six days.')
 assert t.is_disabled('#save') and not t.locator('article').count()
 t.fill('#b','Wait fell to six days.')
 t.click('#run')
 assert 'endpoint' in t.inner_text('#status')
 assert t.locator('article').count()==1 and 'Whole passage' in t.inner_text('#out')
 assert t.locator('article select').first.input_value()=='Unchecked'
 assert not t.locator('article textarea').first.input_value()
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert not errors,errors
 b.close()
 print('540 role combinations, deep link, search, reset, download, mobile and network checks passed')
