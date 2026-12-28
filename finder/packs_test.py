from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 page=b.new_page(viewport={'width':1400,'height':960})
 page.set_default_timeout(3500)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 page.goto(Path('finder.html').resolve().as_uri())
 page.click('#packBanner')
 assert page.locator('[data-pack]').count()==36
 page.screenshot(path='../packs.png')
 page.select_option('#groups',index=1)
 assert page.locator('[data-pack]').count()==6
 page.select_option('#groups',index=0)
 page.fill('#discipline','radiology')
 page.click('[data-pack=medicine]')
 page.click('.step input')
 page.reload()
 assert page.inner_text('#done')=='1/5 done'
 page.select_option('#role','Student')
 assert page.inner_text('#done')=='0/5 done'
 page.click('.copyStep')
 page.wait_for_selector('#status:not(:empty)')
 page.click('.step [data-open]')
 page.keyboard.press('Escape')
 page.wait_for_selector('#detail',state='hidden')
 with page.expect_download() as d:page.click('#plan')
 content=d.value.path().read_text(encoding='utf8')
 assert content.count('For permitted work, ask one diagnostic question')==5
 page.wait_for_selector('#status:empty',state='attached')
 page.set_viewport_size({'width':375,'height':820})
 page.screenshot(path='../route.png')
 for role in ['Researcher','Professor','Student']:
  page.select_option('#role',role)
  count=page.evaluate("""() => {
   let count=0;
   for(const p of data.packs){
    showPacks(p);
    const rows=document.querySelectorAll('.step');
    if(rows.length!==5||!document.getElementById('checkpoint').textContent.includes(p.checkpoint)) throw Error(p.name);
    rows.forEach((el,i)=>{
      el.querySelector('details').open=true;
      const t=el.querySelector('textarea').value;
      const s=skills.get(p.routes[role][i]);
      if(!t.includes(s.decision)||t.includes(p.checkpoint)||!t.includes(p.sample)||!t.includes(p.check)||!t.includes(s.method)||!t.includes(data.roles[s.suite][role])||!s.decision||!s.method||!s.inputs||!s.output||t.replace(s.decision,'').includes('undefined'))throw Error(p.name+' '+role+' '+s.id);
      count++;
    });
    if(document.body.scrollWidth>innerWidth)throw Error('width '+p.name)
   }
   return count
  }""")
  assert count==180
 page.click('#backPacks')
 page.click('#menu')
 page.click('[data-view=finder]')
 assert page.is_visible('#query') and not errors,errors
 print('Passed 108 routes, 540 steps, phone layout, filtering, progress, copy control, prompt access and export.')
 b.close()
