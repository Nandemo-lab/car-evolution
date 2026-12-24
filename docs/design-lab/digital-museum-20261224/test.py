from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
p=Path(__file__).parent;results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for w in [360,375,390,430,768,1440]:
  page=b.new_page(viewport={'width':w,'height':844 if w<700 else 1000},device_scale_factor=1, reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
  page.goto((p/'index.html').as_uri())
  page.locator('footer').scroll_into_view_if_needed(); page.evaluate('window.scrollTo(0,0)'); page.evaluate("Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>{i.loading='eager'; return i.decode()}))")
  page.screenshot(path=str(p/f'museum-{w}-full.png'),full_page=True);page.screenshot(path=str(p/f'museum-{w}-first.png'))
  assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),w
  assert page.evaluate("[...document.images].filter(i=>i.getAttribute('src')).every(i=>i.complete&&i.naturalWidth>0)"),w
  for g in ['70','80','90']:
   page.locator(f'[data-era="{g}"]').press('Enter');page.wait_for_function("g=>document.querySelector('#generation-name').textContent===g+'系'",arg=g); assert page.locator('#generation-name').inner_text()==g+'系';assert page.locator('#hero-car').get_attribute('src').endswith(g+'-standard-v3.jpg')
  page.evaluate("document.querySelector('[data-era=\"70\"]').click();document.querySelector('[data-era=\"90\"]').click()");page.wait_for_function("document.querySelector('#generation-name').textContent==='90系'")
  for g in ['70','80','90']:
   page.locator(f'[data-zoom="{g}"]').click();assert page.locator('#zoom-panel').is_visible();assert g+'系' in page.locator('#zoom-title').inner_text();page.locator('#close-zoom').click();assert not page.locator('#zoom-panel').is_visible()
  for g in ['70','80']:
   page.locator(f'[data-answer="{g}"]').click(); assert ('正解' if g=='80' else '惜しい') in page.locator('#quiz-result').inner_text()
  page.locator('#query').fill('ヴォクシー'); assert page.locator('.car-card').count()==1
  page.locator('#query').fill('bad query'); assert page.locator('.car-card').count()==0
  page.locator('#query').fill('');page.locator('[data-type="kei"]').click();assert page.locator('.car-card').count()==3
  page.locator('[data-type="all"]').click();assert page.locator('.car-card').count()==6
  page.locator('#expand').click();assert page.locator('.car-card').count()==12
  page.locator('#quick-query').fill('N-BOX');page.locator('#quick-query').press('Enter');assert page.locator('.car-card').count()==1;assert page.evaluate("document.activeElement.id==='catalog-title'")
  assert page.evaluate("Array.from(document.querySelectorAll('.car-card img,.match-pics img')).every(i=>{const r=i.getBoundingClientRect();return Math.abs(r.height/r.width-.75)<.025})"), "image aspect regression"
  assert not errors,errors
  results.append({'width':w,'images_ok':True,'overflow':False,'errors':errors,'generation_switches':3,'quiz_cases':2,'zoom_cases':3,'search_filter_expand_cases':6,'external_requests_allowed':0})
  page.close()
 b.close()
(p/'test-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
