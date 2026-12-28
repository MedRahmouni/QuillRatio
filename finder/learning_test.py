from playwright.sync_api import sync_playwright
from pathlib import Path
import re
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1280,'height':800})
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 base=Path('learn.html').resolve().as_uri()
 for f in Path('classroom').glob('*.html'):
  p.goto(f.resolve().as_uri())
  blob=p.pdf(prefer_css_page_size=True,print_background=True)
  assert len(re.findall(rb'/Type /Page\b',blob))==p.locator('section').count(),f
  print(f,len(re.findall(rb'/Type /Page\b',blob)),p.locator('section').count())
 p.goto(Path('finder.html').resolve().as_uri())
 p.select_option('#role','Student')
 p.click('#first')
 assert p.input_value('#who')=='Student'
 for i in range(6):
  p.goto(base+'?case='+str(i))
  p.select_option('#who',['Researcher','Professor','Student'][i//2])
  p.click('#cases [data-case="'+str(i)+'"]')
  key=p.evaluate('lessons['+str(i)+'][8]')
  p.locator('.choice').nth((key+1)%3).click()
  assert not p.is_visible('#practice')
  p.locator('.choice').nth(key).click()
  p.click('#compare')
  assert not p.is_visible('#worked')
  p.fill('#attempt','Practice response')
  p.click('#compare')
  assert p.is_visible('#worked')
  with p.expect_download() as d:p.click('#saveWork')
  assert 'Practice response' in d.value.path().read_text(encoding='utf8')
  p.click('#worked a.primary')
  assert p.is_visible('#detail') and p.input_value('#role')==['Researcher','Professor','Student'][i//2]
 for w,h in [(1280,800),(375,812)]:
  p.set_viewport_size({'width':w,'height':h})
  p.goto(base+'?width='+str(w))
  assert p.evaluate('document.body.scrollWidth<=innerWidth')
  if w==1280:p.screenshot(path='../studio.png')
  p.click('#present')
  for i in range(9):
   assert p.inner_text('#position')==str(i+1)+' / 9'
   assert p.evaluate('document.querySelector("#stage").scrollWidth<=innerWidth')
   if w==1280:p.screenshot(path='../show'+str(i)+'.png')
   p.click('#toggle')
   assert p.is_visible('#notes')
   p.keyboard.press('ArrowRight')
  p.click('#end')
 p.goto(base+'?print')
 p.evaluate('''() => {
  const out=document.createElement('div');
  for(let i=0;i<show.length;i++){slide(i);out.append($('stage').cloneNode(true))}
  document.body.replaceChildren(out)
 }''')
 p.add_style_tag(content='@page{size:1280px 720px;margin:0}#stage{width:1280px;height:720px;break-after:page;background:#f1edff;font-family:Arial}#stage:last-child{break-after:auto}')
 p.set_viewport_size({'width':1280,'height':720})
 pdf=p.pdf(prefer_css_page_size=True,print_background=True)
 assert len(re.findall(rb'/Type /Page\b',pdf))==9
 p.evaluate('''() => {document.body.style.cssText='display:grid;grid-template-columns:repeat(3,1280px);width:3840px;transform:scale(.3);transform-origin:top left';document.querySelector('body>div').style.display='contents'}''')
 p.screenshot(clip=dict(x=0,y=0,width=1152,height=648))
 assert not errors,errors
 print('Learning checks passed')
 b.close()
