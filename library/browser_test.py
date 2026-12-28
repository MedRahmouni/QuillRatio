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
 t.goto((d/'Library.html').as_uri()+'#P155')
 assert t.input_value('#task')=='P155',errors
 assert t.locator('#list button').count()==54
 assert t.evaluate("""()=>{let n=0;for(const s of db.skills){document.getElementById(s.id).click();for(const p of s.prompts)for(const role in db.roles){$('role').value=role;$('task').value=p.id;$('task').dispatchEvent(new Event('change'));if(!$('prompt').value.includes(p.text)||!$('prompt').value.startsWith(db.roles[role]))throw Error(p.id);n++}}return n}""")==465
 t.fill('#query','proof critique')
 assert t.inner_text('#name')=='Proof critique'
 t.select_option('#role','Student')
 with t.expect_download() as ev:t.click('#save')
 assert 'diagnostic question' in ev.value.path().read_text(encoding='utf8')
 t.fill('#query','xxxyyyzzzz')
 assert t.is_hidden('#detail')
 t.click('#reset')
 t.set_viewport_size({'width':375,'height':800})
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert not errors,errors
 b.close()
 print('465 role combinations, deep link, search, reset, download, mobile and network checks passed')
