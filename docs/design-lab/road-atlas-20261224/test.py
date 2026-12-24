from playwright.sync_api import sync_playwright
from pathlib import Path
import json
p=Path(__file__).parent
res=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for v in 'ABC':
  for width in [375,390,430,1440]:
   page=b.new_page(viewport={'width':width,'height':844 if width<700 else 1000},device_scale_factor=1)
   page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto((p/f'{v}.html').as_uri());page.screenshot(path=str(p/f'{v}-{width}.png'),full_page=True)
   checks=page.evaluate("""()=>({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),hero:Math.round(document.querySelector('.hero,.exhibit').getBoundingClientRect().top),search:Math.round(document.querySelector('#query').getBoundingClientRect().top),timeline:Math.round(document.querySelector('.history,.exhibit').getBoundingClientRect().top)})""")
   page.locator('#query').fill('ヴォクシー');page.locator('form button').click();assert page.locator('#status a').count()==1
   page.locator('#query').fill('unknown');page.locator('form button').click();assert '試作' in page.locator('#status').inner_text()
   if v=='A':
    for gen in ['70','80','90']:
     page.locator(f'button[data-gen="{gen}"]').click();assert page.locator('#ex-gen').inner_text()==gen+'系';assert page.locator(f'button[data-gen="{gen}"]').get_attribute('aria-pressed')=='true'
    checks['generation_switches']=3
   assert not checks['overflow'] and checks['images'] and not errors
   res.append(dict(variant=v,width=width,**checks,search_cases=2,errors=errors));page.close()
 b.close()
(p/'test-results.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
print(json.dumps(res,ensure_ascii=False))
