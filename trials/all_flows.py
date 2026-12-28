"""Check every generated role/language/task variant and every five-step handoff via the browser DOM."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as service:
 for channel in (sys.argv[1:] or ['chrome','msedge']):
  b=service.chromium.launch(channel=channel)
  p=b.new_page()
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
  p.goto(Path('world.html').resolve().as_uri())
  for lang in ['en','ar','fr']:
   for role in ['Professor','Researcher','Student']:
    p.select_option('#lang',lang);p.select_option('#role',role)
    result=p.evaluate("""([l,role])=>{
      const el=id=>document.getElementById(id);
      function choose(id,v){
        if(!v)throw Error('Missing choice');
        el(id).value=v;el(id).dispatchEvent(new Event('change',{bubbles:true}));
      }
      const msg=k=>catalog.messages[k][catalog.locales[l].index];
      let tasks=0,steps=0,practice=0;
      for(const s of catalog.skills){
        choose('directory',s.id);
        el('mini').click();
        const short=el('preview').value;
        if(!short.includes(msg('practice'))||!short.includes(msg('rule'+role))||!short.includes(msg('skill.'+s.id))||short.includes(msg('source')))throw Error(s.id);
        practice++;
        el('mini').click();
        for(const a of (s.prompts.length?s.prompts:[{text:s.instructions}])){
          if(a.id) choose('task',a.id);
          const preview=el('preview').value;
          for(const x of [msg('rule'+role),catalog.roles[s.suite][role],a.text,msg('guard')]){
            if(!preview.includes(x))throw Error('Broken instruction '+s.id+' '+a.id)
          }
          if(s.answer||JSON.stringify(s).includes('projects/keys/'))throw Error('Leaked key');
          tasks++;
        }
      }
      for(const pack of catalog.packs){
        choose('discipline',pack.key);
        const actions=[...el('steps').querySelectorAll('button')];
        for(const [i,id] of pack.routes[role].entries()){
          actions[i].click();
          if(el('directory').value!==id||!el('preview').value.includes(msg('rule'+role)))throw Error(pack.key+id)
          steps++;
        }
      }
      return [tasks,steps,practice];
    }""",[lang,role])
    assert result==[487,180,166] and not errors,(lang,role,result,errors)
    print(channel,lang,role,result,flush=True)
  b.close()
