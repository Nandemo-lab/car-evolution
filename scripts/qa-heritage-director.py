#!/usr/bin/env python3
"""Real Chromium with offline file-backed HTTP routing; no external calls or ad clicks."""
import argparse, asyncio, collections, json, mimetypes, statistics, time
from pathlib import Path
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
from playwright.async_api import async_playwright
ORIGIN='https://carvista.test'
LAB=['/','/about.html','/choose-two-vehicles.html','/cars/voxy.html','/voxy-80-zenki-kouki.html','/parking-clearance.html','/car-tax-insurance-maintenance-budget.html']
def sitemap(root):return [urlsplit(i.text).path for i in ET.parse(root/'sitemap.xml').iter() if i.tag.endswith('loc')]
INIT="""()=>{window.__cvLcp=0;window.__cvCls=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__cvLcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cvCls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}}"""
async def context(b,root,width=390,height=844):
 c=await b.new_context(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<700,has_touch=width<700,service_workers='block')
 blocked=collections.Counter()
 async def serve(r):
  if not r.request.url.startswith(ORIGIN+'/'):
   blocked[urlsplit(r.request.url).hostname or 'external']+=1
   return await r.abort()
  rel=unquote(urlsplit(r.request.url).path).lstrip('/') or 'index.html'
  f=(root/rel).resolve()
  if not f.is_relative_to(root) or not f.is_file():return await r.fulfill(status=404,body='404')
  return await r.fulfill(path=str(f),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
 await c.route('**/*',serve)
 await c.add_init_script('('+INIT+')()')
 return c,blocked
async def page_state(page,path,omitted,settle=80):
 resp=await page.goto(ORIGIN+path,wait_until='domcontentloaded',timeout=25000)
 await page.wait_for_function('window.__carvistaStageGuardReady===true',timeout=15000)
 await page.wait_for_load_state('load',timeout=20000)
 if settle:await page.wait_for_timeout(settle)
 state=await page.evaluate("""()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,canonical:document.querySelector('link[rel=canonical]')?.href,noindex:[...document.querySelectorAll('meta[name=robots]')].some(m=>/noindex/i.test(m.content)),h1:document.querySelector('h1')?.innerText,kind:document.querySelector('main')?.dataset.cvUx,ads:[...document.querySelectorAll('a[href]')].filter(a=>/a8\.net/i.test(a.href)).map(a=>({href:a.href,visible:!!a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'})),hrefs:[...document.querySelectorAll('a[href]')].map(a=>a.href),lcp:window.__cvLcp,cls:window.__cvCls})""")
 failures=[]
 if resp.status!=200:failures.append('http '+str(resp.status))
 if state['scroll']>state['width']+1:failures.append('horizontal overflow '+str(state['scroll']))
 if state['canonical']!='https://carvista.jp'+path:failures.append('canonical')
 if state['noindex']:failures.append('noindex')
 if not state['h1']:failures.append('missing h1')
 if any(urlsplit(h).hostname in ('carvista.test','carvista.jp') and urlsplit(h).path in omitted for h in state.pop('hrefs')):failures.append('deferred link')
 if any(not x['visible'] for x in state['ads']):failures.append('hidden ad')
 return {'path':path,'failures':failures,**state}
async def sweep(b,root,out,workers,width):
 paths=sitemap(root);manifest=json.loads((root/'phase-n-release-manifest.json').read_text());omitted=set(manifest['deferredWithoutRedirect'])
 q=asyncio.Queue()
 for path in paths:q.put_nowait(path)
 rows=[];blocked=collections.Counter();start=time.monotonic()
 async def worker():
  c,net=await context(b,root,width,844 if width<700 else 960);p=await c.new_page()
  try:
   while not q.empty():
    try:path=q.get_nowait()
    except asyncio.QueueEmpty:break
    try:r=await page_state(p,path,omitted)
    except Exception as e:r={'path':path,'failures':[str(e)[:300]]}
    rows.append(r)
    if len(rows)%50==0:print('sweep',len(rows),'/',len(paths),'failures',sum(bool(x['failures']) for x in rows),flush=True)
  finally:blocked.update(net);await c.close()
 await asyncio.gather(*(worker() for _ in range(workers)))
 failures=[r for r in rows if r['failures']]
 report={'browser':b.version,'width':width,'pages':len(rows),'failed':len(failures),'failures':failures,'external_blocked':dict(blocked),'external_allowed':0,'ad_clicks':0,'ad_anchors':sum(len(x.get('ads',[])) for x in rows),'visible_ad_anchors':sum(sum(a['visible'] for a in x.get('ads',[])) for x in rows),'elapsed_seconds':round(time.monotonic()-start,1)}
 (out/f'browser-{width}-1018.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(out/f'browser-{width}-rows.json').write_text(json.dumps(rows,ensure_ascii=False))
 print('sweep done',json.dumps(report,ensure_ascii=False)[:2000],flush=True)
async def interactions(b,root,out):
 rows=[]
 for width in [375,390,430,1440]:
  c,net=await context(b,root,width,844 if width<700 else 960);p=await c.new_page();row={'width':width,'checks':[],'failures':[]}
  try:
   await page_state(p,'/',set(),250)
   await p.screenshot(path=str(out/f'home-{width}.png'))
   assert await p.locator('[data-gallery-mode=single]').get_attribute('aria-pressed')==('true' if width<700 else 'false')
   await p.locator('[data-gallery-mode=single]').click()
   y=p.locator('[data-gallery-index="2"]');await y.click();assert await y.get_attribute('aria-pressed')=='true'
   await p.locator('[data-gallery-index="0"]').press('Enter');assert await p.locator('[data-gallery-index="0"]').get_attribute('aria-pressed')=='true'
   await p.locator('[data-cv-heritage-zoom]').click();assert await p.locator('.home-evolution-grid').evaluate("(e)=>e.classList.contains('heritage-gallery-zoomed')")
   await p.wait_for_timeout(220);assert await p.locator('.home-evolution-photo img').first.evaluate("(e)=>getComputedStyle(e).transform!=='none'")
   await p.locator('[data-cv-heritage-zoom]').click()
   await p.locator('[data-gallery-mode=all]').click();assert await p.locator('[data-gallery-mode=all]').get_attribute('aria-pressed')=='true'
   row['checks'].append('chronology modes, keyboard, equal zoom')

   menu=p.locator('#home-menu-toggle');await menu.click();assert await menu.get_attribute('aria-expanded')=='true';await menu.click();assert await menu.get_attribute('aria-expanded')=='false';row['checks'].append('menu')
   q=p.locator('#model-query');await q.fill('VOXY');await p.wait_for_selector('#model-results [role=option]');await q.press('ArrowDown');assert await q.get_attribute('aria-activedescendant');await q.press('Enter');await p.wait_for_url(ORIGIN+'/cars/voxy.html');row['checks'].append('search keyboard')
   await page_state(p,'/cars/voxy.html',set(),350);prev=await p.locator('.timeline-item[aria-current=true]').get_attribute('aria-current');await p.locator('.timeline-item').first.click();assert await p.locator('.timeline-item').first.get_attribute('aria-current')=='true';row['checks'].append('vehicle generation')
   await page_state(p,'/',set(),200);await p.locator('.home-shortcuts [data-open-year]').click();assert await p.locator('#year-finder').evaluate('(e)=>e.open')
   await p.locator('[data-year-car]').select_option('voxy');await p.locator('[data-year-value]').select_option('2014');await p.locator('[data-year-finder-form] button[type=submit]').click();await p.wait_for_function('document.querySelector("[data-year-result]").innerText.includes("70系")&&document.querySelector("[data-year-result]").innerText.includes("80系")');row['checks'].append('year boundary')
   await page_state(p,'/',set(),200);await p.locator('.home-shortcuts a[href="#maker-filter"]').click();await p.locator('#maker-filter [data-maker="MITSUBISHI"]').click();assert await p.locator('.maker-group:visible .maker-name').all_inner_texts()==['MITSUBISHI'];await p.locator('#maker-filter [data-maker=""]').click();assert await p.locator('.maker-group:visible .mini-card').count()==43;row['checks'].append('maker filter')
   await p.locator('.home-shortcuts a[href="/choose-two-vehicles.html"]').click();await p.wait_for_url(ORIGIN+'/choose-two-vehicles.html');await p.wait_for_selector('select[name=leftCar] option[value=voxy]',state='attached');await p.locator('select[name=leftCar]').select_option('voxy');await p.locator('select[name=rightCar]').select_option('noah')
   for side in ('left','right'):
    s=p.locator(f'select[name={side}Generation]');await s.select_option(index=1)
   await p.locator('#custom-compare button[type=submit]').click();await p.wait_for_function('document.querySelector("#custom-compare-result").innerText.length>100');row['checks'].append('compare calculation')
   await page_state(p,'/parking-clearance.html',set(),200)
   opts=await p.locator('select option').count();assert opts==61,opts
   row['checks'].append('parking initial 61 options')
   for field,v in {'carLength':'4695','carWidth':'1730','carHeight':'1895','spaceLength':'5000','spaceWidth':'2500','limitHeight':'2000','sideMargin':'0'}.items():await p.locator(f'[name="{field}"]').fill(v)
   await p.locator('#parking-clearance-form button[type=submit]').click()
   assert await p.locator('.heritage-dimension-values strong').all_inner_texts()==['305 mm','770 mm','385 mm','105 mm']
   row['checks'].append('parking exact dimensions and visual result')
   await page_state(p,'/car-tax-insurance-maintenance-budget.html',set(),150)
   idx=p.locator('.heritage-section-index');assert await idx.count()==1
   await idx.locator('summary').click();first=idx.locator('a').first
   target=await first.get_attribute('href');await first.click();assert await p.locator(target).count()==1
   row['checks'].append('long calculation article index')

  except Exception as e:row['failures'].append(str(e)[:500])
  finally:await c.close()
  rows.append(row);print('interactions',row,flush=True)
 (out/'interactions.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
async def performance(b,baseline,root,out):
 rows=[]
 for rep in range(3):
  for path in LAB:
   variants=[('baseline',baseline),('D',root)]
   if rep%2:variants.reverse()
   for v,r in variants:
    c,_=await context(b,r);p=await c.new_page()
    try:
     result=await page_state(p,path,set(),300);rows.append({'variant':v,'path':path,'rep':rep+1,'lcp':result['lcp'],'cls':result['cls'],'failures':result['failures']})
    except Exception as e:rows.append({'variant':v,'path':path,'rep':rep+1,'failures':[str(e)[:300]]})
    finally:await c.close()
  print('performance round',rep+1,flush=True)
 summary={}
 for path in LAB:
  summary[path]={}
  for v in ('baseline','D'):
   z=[r for r in rows if r['path']==path and r['variant']==v and 'lcp' in r]
   summary[path][v]={'median_lcp_ms':round(statistics.median([x['lcp'] for x in z]),1) if z else None,'max_cls':round(max(x['cls'] for x in z),4) if z else None,'samples':len(z)}
 (out/'performance.json').write_text(json.dumps({'scope':'local file-backed routes; cold contexts, 390px, 3 alternating repetitions; LCP/CLS lab only, not real connection or INP','summary':summary,'rows':rows},ensure_ascii=False,indent=2))
 print('performance done',summary,flush=True)
async def main(args):
 root=args.candidate.resolve();out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  try:
   if args.mode=='sweep':await sweep(b,root,out,args.workers,args.width)
   elif args.mode=='interactions':await interactions(b,root,out)
   else:await performance(b,args.baseline.resolve(),root,out)
  finally:await b.close()
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('mode',choices=['sweep','interactions','performance']);p.add_argument('candidate',type=Path);p.add_argument('output',type=Path);p.add_argument('--baseline',type=Path);p.add_argument('--chromium',default='/tmp/chromium');p.add_argument('--workers',default=7,type=int);p.add_argument('--width',default=390,type=int);asyncio.run(main(p.parse_args()))
