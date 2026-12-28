"""Extra keyboard, language and link checks. This is not an assistive technology audit."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as service:
 for channel in ('chrome','msedge'):
  b=service.chromium.launch(channel=channel);p=b.new_page(viewport={'width':320,'height':820})
  errors=[]
  p.on('pageerror',lambda ex:errors.append(str(ex)))
  p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
  p.set_default_timeout(3500)
  for lang in ('en','fr','ar'):
   p.goto(Path('world.html').resolve().as_uri()+'?lang='+lang)
   p.keyboard.press('Tab');assert p.evaluate("document.activeElement.classList.contains('skip')")
   p.keyboard.press('Enter');assert p.evaluate("document.activeElement.id==='main'")
   p.focus('#preferences summary');p.keyboard.press('Enter')
   assert p.locator('#preferences').get_attribute('open') is not None
   assert p.evaluate('Array.from(document.querySelectorAll("#options label>span")).every(s=>s.innerText.trim())')
   for view in ['find','projects','edits','path','studio','review','help']:
    p.focus('#tab-'+view);p.keyboard.press('Enter')
    assert p.evaluate("document.activeElement.id==='main'")
    missing=p.evaluate("""()=>{
      const all=[...document.querySelectorAll('input,textarea,select,button,a,summary')].filter(n=>n.getClientRects().length);
      return all.filter(n=>!(n.labels?.[0]?.textContent?.trim()||n.getAttribute('aria-label')||n.innerText?.trim())).map(n=>n.outerHTML.slice(0,80));
    }""")
    assert not missing,(view,missing)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
   p.click('#tab-projects')
   assert len(p.locator('#gallery a').all())==6
   p.locator('#gallery a').first.click()
   assert p.locator('html').get_attribute('lang')==lang
   p.click('#home');assert p.input_value('#lang')==lang
   p.click('#docs');assert p.locator('html').get_attribute('lang')==lang
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.locator('li').count()==4
   for dest in p.locator('a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))'):
    assert Path('docs',dest.split('?')[0].split('#')[0]).is_file(),dest
   print(channel,lang,'navigation, visible labels, keyboard, directional guides, project return and links passed',flush=True)
  assert not errors,errors
  b.close()
