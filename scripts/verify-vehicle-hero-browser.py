#!/usr/bin/env python3
"""Hydrated real Chromium geometry check; no external traffic. Can run against
the isolated loopback Worker. Source bounds are visual estimates, not specs."""
import argparse, asyncio, json, math, pathlib, statistics
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
async def main(a):
 profiles=json.loads((a.source/'docs/operations/vehicle-hero-framing-20261223.json').read_text())['vehicles']
 targets={'voxy','noah','prius','kicks','stepwgn','vezel','cr-v','insight','super-one','delica-mini','pajero','solio','legacy'}
 edge_targets=targets|{'n-box','move','tanto','jimny','hustler','roox','spacia','e-sky'}
 widths=a.widths or [390,1440,375,430,320,700,768,1024,1120]
 rows=[]; blocked=0
 async with async_playwright() as p:
  for w in widths:
   b=await p.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
   ctx=await b.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=1,is_mobile=w<700,has_touch=w<700,service_workers='block')
   async def guard(route):
    nonlocal blocked
    q=route.request
    if q.url.startswith(a.origin+'/') and q.method in ('GET','HEAD'):return await route.continue_()
    blocked+=1;return await route.abort()
   await ctx.route('**/*',guard)
   await ctx.add_init_script("""(()=>{window.cvLcp=0;window.cvCls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) window.cvLcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.cvCls+=e.value}).observe({type:'layout-shift',buffered:true})})()""")
   async def check(slug,pf):
    page=await ctx.new_page()
    r={'slug':slug,'width':w,'failures':[]}
    try:
     res=await page.goto(a.origin+'/cars/'+slug+'.html',wait_until='load',timeout=30000)
     await page.wait_for_function("""()=>document.querySelector('#hero-image')?.naturalWidth>0&&document.querySelector('#hero-title')?.textContent.trim().length>0&&document.querySelector('#tagline')?.textContent.trim().length>0&&document.querySelector('#detail-title')?.textContent.trim().length>0&&document.querySelector('.generation-quick-facts')""",timeout=15000)
     await page.wait_for_timeout(100)
     d=await page.evaluate("""(bounds)=>{const im=document.getElementById('hero-image'),art=im.closest('.cv-hero-art'),copy=document.querySelector('.hero-copy'),root=document.querySelector('#car-page'),I=im.getBoundingClientRect(),A=art.getBoundingClientRect(),C=copy.getBoundingClientRect(),[l,t,r,b]=bounds;const box={left:I.left+I.width*l,top:I.top+I.height*t,right:I.left+I.width*r,bottom:I.top+I.height*b};const overlap= Math.max(0,Math.min(C.right,box.right)-Math.max(C.left,box.left))*Math.max(0,Math.min(C.bottom,box.bottom)-Math.max(C.top,box.top));return{src:new URL(im.currentSrc).pathname,originalSrc:im.getAttribute('src'),alt:im.alt,preloads:[...document.querySelectorAll('link[rel=preload][as=image]')].map(x=>x.getAttribute('href')),natural:[im.naturalWidth,im.naturalHeight],aspect:I.width/I.height,bodyWidth:(box.right-box.left)/A.width,bodyPixels:box.right-box.left,bodyHeight:box.bottom-box.top,artWidth:A.width,artHeight:A.height,centerError:(box.left+box.right)/2-(A.left+A.right)/2,wheelAnchor:(box.bottom-A.top)/A.height,wheelPixels:box.bottom-A.top,clearance:[box.left-A.left,box.top-A.top,A.right-box.right,A.bottom-box.bottom],overlap,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,lcp:window.cvLcp,cls:window.cvCls,heroImageEntries:performance.getEntriesByType('resource').filter(x=>x.name===im.currentSrc).length,canonical:document.querySelector('link[rel=canonical]')?.href,timeline:document.querySelectorAll('.timeline-item').length,detailTitle:document.querySelector('#detail-title')?.textContent.trim(),detailCode:document.querySelector('#detail-code')?.textContent.trim(),quickFacts:document.querySelector('.generation-quick-facts')?.textContent.trim(),heroHeight:im.closest('.hero').getBoundingClientRect().height}}""",pf['bounds'])
     r.update(d)
     if res.status!=200:r['failures'].append('HTTP')
     if d['src']!=pf['image'] or d['originalSrc']!=pf['originalImage'] or d['preloads']!=[pf['image']]:r['failures'].append('source/preload drift')
     if d['natural']!=[pf['width'],pf['height']] or abs(d['aspect']-pf['aspect'])>.01:r['failures'].append('source aspect distorted')
     if min(d['clearance'])<12:r['failures'].append('vehicle near image boundary')
     if abs(d['bodyWidth']-(pf['targetMobile'] if w<700 else pf['targetDesktop']))>.005:r['failures'].append('vehicle optical-scale target mismatch')
     if abs(d['centerError'])>1 or abs(d['wheelAnchor']-.85)*d['artHeight']>1:r['failures'].append('center or wheel baseline drift')
     if d['heroImageEntries']!=1:r['failures'].append('initial image request not singular')
     if d['overlap']>0:r['failures'].append('text on vehicle')
     if d['documentWidth']>d['viewport']+1:r['failures'].append('horizontal overflow')
     if d['canonical']!='https://carvista.jp/cars/'+slug+'.html' or not d['alt'] or not d['detailTitle'] or not d['detailCode'] or not d['quickFacts']:r['failures'].append('SEO, alt or functionality')
     if a.screenshots and w in (390,1440):
      a.screenshots.mkdir(parents=True,exist_ok=True)
      await page.locator('.hero').screenshot(path=str(a.screenshots/f'{slug}-{w}.png'),animations='disabled')
    except Exception as e:r['failures'].append(str(e)[:250])
    rows.append(r)
    await page.close()
   group=[(slug,pf) for slug,pf in profiles.items() if w in (390,1440,375,430) or slug in edge_targets]
   for i in range(0,len(group),2):
    await asyncio.gather(*(check(slug,pf) for slug,pf in group[i:i+2]))
   await ctx.close()
   await b.close()
   print(f"Completed viewport {w}: {len(rows)} observations",flush=True)
 rows.sort(key=lambda r:(widths.index(r['width']),r['slug']))
 for w in widths:
  group=[r for r in rows if r['width']==w and 'artWidth' in r]
  ref=next((r for r in group if r['slug']=='voxy'),None)
  if not ref:continue
  for r in group:
   if r['slug'] in {'noah','stepwgn','serena','esquire'} and abs(r['bodyHeight']/ref['bodyHeight']-1)>.08:r['failures'].append('same-class full-size minivan body height mismatch')
   if abs(r['artWidth']-ref['artWidth'])>1 or abs(r['artHeight']-ref['artHeight'])>1 or abs(r['wheelPixels']-ref['wheelPixels'])>1:r['failures'].append('same-viewport art frame/baseline not equal to Voxy')
 failures=[r for r in rows if r['failures']]
 expected=sum(43 if w in (390,1440,375,430) else len(edge_targets) for w in widths)
 result={'pass':len(rows)==expected and not failures,'observations':len(rows),'failures':failures,'externalRequestsBlocked':blocked,'actualExternalRequests':0,'physicalDeviceTest':False,'scope':'loopback real Chromium, not field CWV','rows':rows}
 a.output.write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps({k:v for k,v in result.items() if k!='rows'},indent=2))
 if not result['pass']:raise SystemExit(1)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--source',type=pathlib.Path,required=True);p.add_argument('--origin',required=True);p.add_argument('--chromium',required=True);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--screenshots',type=pathlib.Path);p.add_argument('--widths',type=int,nargs='+');asyncio.run(main(p.parse_args()))
