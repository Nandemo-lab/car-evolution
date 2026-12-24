#!/usr/bin/env python3
"""Isolated real Chromium, exact staged bytes, all 43 vehicles. No live network.

This is the additional minimum gate; it cannot replace the existing full URL,
SEO, feature, ad, browser interaction or independent design review gates.
No production authorization and no deployment command exist here.
"""
import argparse,asyncio,io,json,mimetypes,pathlib
from PIL import Image
from urllib.parse import urlsplit,unquote
from playwright.async_api import async_playwright
from studio_floor_guard import load_floor,verify_stage,stage_digest,assets,require,sha,file_under
from studio_render_compare import compare_art,load_detail_lock
ORIGIN='https://carvista.jp'
# Both SSR and hydrated, three mobile widths, desktop, and high-DPR mobile.
CASES=[(375,1),(390,1),(430,1),(1440,1),(390,2),(390,3)]
CHECK_JS="""(el) => {
 const i=el.tagName==='IMG'?el:el.querySelector('img');
 if(!i)return {error:'missing img'};
 const r=el.getBoundingClientRect(), ir=i.getBoundingClientRect(), st=getComputedStyle(i);
 let valid=true;
 for(let n=i;n;n=n.parentElement){
  const s=getComputedStyle(n);
  if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)<.98||
    s.filter!=='none'||s.contentVisibility==='hidden')valid=false;
 }
 const hit=[.25,.5,.75].every(x=>[.35,.55,.75].every(y=>el.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))));
 return {src:i.currentSrc,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight],r:[r.x,r.y,r.width,r.height],
 img:[ir.x,ir.y,ir.width,ir.height],valid:valid&&hit,decoded:i.complete,fit:st.objectFit};
}"""
async def capture(page,el,slug,key,expected,lock,served,metrics,rows,output,dpr,js,local):
 await el.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
 await el.locator('img').evaluate("(i)=>i.decode()")
 # Repeated sampling catches delayed hydration/overlays; any nonmatching sample fails.
 for step,delay in enumerate((250,1250)):
  await page.wait_for_timeout(delay)
  # Chromium with JavaScript disabled never resolves requestAnimationFrame,
  # including callbacks requested via Playwright's evaluation world. Preserve
  # both real time samples; the SSR path flushes layout synchronously and the
  # actual screenshot below captures the compositor output with scripts off.
  # Hydrated pages still need both animation frames. Any stall fails closed.
  if js:
   await asyncio.wait_for(page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"),timeout=15)
  else:
   await asyncio.wait_for(el.evaluate("(e)=>e.getBoundingClientRect().width"),timeout=15)
  data=await el.evaluate(CHECK_JS)
  require(data.get('valid') and data.get('decoded'),f'{key} visible/hit-test failed')
  require(data['src']==ORIGIN+expected['image'] and (data['alt']==lock['labels'][slug] or (not js and key.startswith('hero/') and data['alt']=='')) and data['natural']==lock['natural'][slug],f'{key} wrong actual image/label')
  require(expected['image'] in served,f'{key} image not served by exact-stage router')
  x,y,w,h=data['r'];iw,ih=data['img'][2:]
  require(w>0 and h>0 and iw>0 and ih>0 and abs(iw/ih/(data['natural'][0]/data['natural'][1])-1)<=.015,f'{key} image distorted')
  # Art must fit viewport. Use ordinary viewport screenshot and crop pixels;
  # do not normalize by changing CSS or replacing the page content.
  viewport=page.viewport_size
  require(x>=-1 and y>=-1 and x+w<=viewport['width']+1 and y+h<=viewport['height']+1,f'{key} image frame outside viewport')
  with Image.open(io.BytesIO(await page.screenshot(animations='allow'))) as snap:
   box=tuple(round(v*dpr) for v in (x,y,x+w,y+h));art=snap.crop(box)
   try:
    result=compare_art(art,metrics,(w,h),local)
   except ValueError as exc:
    raise ValueError(f'{key} DPR{dpr} JS{js} sample{step}: {exc}') from exc
   if output and step==1:
    output.mkdir(parents=True,exist_ok=True)
    art.save(output/(key.replace('/','-')+f'-dpr{dpr}-js{int(js)}.png'))
  rows.append({'key':key,'dpr':dpr,'js':js,'sample':step,'src':data['src'],'cssSize':[w,h],**result})
async def check_no_worker(page):
 data=await page.evaluate("""async()=>({attempts:window.__cvStudioSWAttempts||[],registrations:'serviceWorker' in navigator?(await navigator.serviceWorker.getRegistrations()).length:0,controlled:!!navigator.serviceWorker?.controller})""")
 require(data=={'attempts':[],'registrations':0,'controlled':False},'service worker registration/control requires separate approval')
async def recheck_catalogue(page,vehicles,lock):
 rows=await page.locator('#maker-groups .mini-card:not(.mini-card--soon) .cv-studio-card').evaluate_all("""els=>els.map(e=>{const i=e.querySelector('img');return {slug:e.dataset.cvStudioSlug,src:i?.currentSrc,alt:i?.alt,natural:[i?.naturalWidth,i?.naturalHeight],link:e.closest('a')?.getAttribute('href')}})""")
 require(len(rows)==len(vehicles) and {r['slug'] for r in rows}==set(vehicles),'catalogue drift after screenshots')
 for r in rows:
  sl=r['slug']; require(r['src']==ORIGIN+vehicles[sl]['image'] and r['alt']==lock['labels'][sl] and r['natural']==lock['natural'][sl] and r['link']==f'/cars/{sl}.html','delayed catalogue drift '+sl)
async def run(a):
 vehicles,lock=load_floor(a.floor,a.lock);static=verify_stage(a.stage,vehicles,lock)
 local=load_detail_lock(a.lock.with_name("studio-catalogue-detail-lock-20261224.json"),lock)
 before=stage_digest(a.stage);hashes=assets(vehicles);rows=[];blocked=0
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=a.chromium,headless=True,args=['--disable-dev-shm-usage','--disable-gpu'])
  try:
   for w,dpr in CASES:
    for js in (False,True):
     served=set()
     ctx=await browser.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=dpr,is_mobile=w<700,has_touch=w<700,java_script_enabled=js,service_workers='block')
     async def route(r):
      nonlocal blocked
      u=urlsplit(r.request.url)
      if u.scheme!='https' or u.netloc!='carvista.jp' or r.request.method not in ('GET','HEAD') or u.query or u.fragment:
       blocked+=1;return await r.abort()
      path=unquote(u.path);path='/index.html' if path=='/' else path
      try:fp=file_under(a.stage,path);body=fp.read_bytes()
      except (ValueError,OSError):return await r.fulfill(status=404,body='Not found')
      if path in hashes:
       require(sha(body)==hashes[path],'stage image changed during rendering');served.add(path)
      mime=mimetypes.guess_type(fp.name)[0] or 'application/octet-stream'
      return await r.fulfill(status=200,content_type=mime,body=body if r.request.method=='GET' else b'')
     await ctx.route('**/*',route)
     if js:
      # Never grant a service-worker network bypass. Record and reject even failed registration attempts.
      await ctx.add_init_script("""(() => {
       const attempts=[]; Object.defineProperty(window,'__cvStudioSWAttempts',{value:attempts});
       if ('ServiceWorkerContainer' in window) {
        Object.defineProperty(ServiceWorkerContainer.prototype,'register',{value:function(...args){
         attempts.push(String(args[0])); return Promise.reject(new Error('Service workers require separate approval'));
        },writable:false,configurable:false});
       }
      })()""")
     page=await ctx.new_page()
     response=await page.goto(ORIGIN+'/',wait_until='load',timeout=30000)
     require(response and response.status==200,'home stage HTTP')
     if js:await page.wait_for_timeout(1500)
     cards=page.locator('#maker-groups .mini-card:not(.mini-card--soon) .cv-studio-card')
     slugs=await cards.evaluate_all("(els)=>els.map(e=>e.dataset.cvStudioSlug)")
     require(len(slugs)==len(vehicles) and set(slugs)==set(vehicles),'actual catalogue cardinality')
     for slug in slugs:
      card=page.locator(f'#maker-groups [data-cv-studio-slug="{slug}"]')
      require(await card.evaluate("(e)=>e.closest('a').getAttribute('href')")==f'/cars/{slug}.html','actual card link mismatch')
      key=f'catalogue/{slug}/{w}'
      await capture(page,card,slug,key,vehicles[slug],lock,served,lock['renders'][key],rows,a.screenshots,dpr,js,local[key])
     # Recheck every source together after the slow scrolling pass, so an earlier
     # card reverted by a timer or hydration is not hidden by sequential sampling.
     if js:
      await page.wait_for_timeout(2000)
      await check_no_worker(page)
     await recheck_catalogue(page,vehicles,lock)
     # Per-detail art reference at 390 and 1440. Smaller/larger mobile viewports
     # use the closest same-proportion mobile reference but exact geometry is
     # checked against CSS and aspect, never mistaken for a measured baseline.
     for slug in vehicles:
      response=await page.goto(f'{ORIGIN}/cars/{slug}.html',wait_until='load',timeout=30000)
      require(response and response.status==200,'detail stage HTTP')
      if js:await page.wait_for_timeout(1500)
      art=page.locator('.cv-hero-art')
      require(await art.count()==1 and await art.locator('img#hero-image').count()==1,'actual hero missing/duplicate')
      require((await page.locator('#hero-title').inner_text()).strip()==lock['labels'][slug],'actual hero label mismatch')
      key=f'hero/{slug}/{w}';ref=f'hero/{slug}/{1440 if w>=700 else 390}'
      # 375 and 430 mobile have proportional frames, so normalize reference CSS size to width.
      m=dict(lock['renders'][ref])
      if w<700:m['size']=[w,round(w*.69)]
      await capture(page,art,slug,key,vehicles[slug],lock,served,m,rows,a.screenshots,dpr,js,local[ref])
      if js:await check_no_worker(page)
     await ctx.close()
     print(f'isolated {w}px DPR{dpr} JS{js} all 43 home and detail checked',flush=True)
  finally:await browser.close()
 require(len(rows)==len(CASES)*2*43*2*2,'incomplete actual samples')
 require(stage_digest(a.stage)==before,'stage changed during rendering')
 result={'pass':True,'releaseAllowed':False,'stageInventorySha256':before,'observations':len(rows),'models':43,'profiles':CASES,'samplesPerState':2,'externalRequestsBlocked':blocked,'externalRequestsAllowed':0,'scope':'isolated Chromium on exact staged bytes; no production writes or impressions','rows':rows}
 a.output.write_text(json.dumps(result,indent=2)+'\n')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('stage',type=pathlib.Path);p.add_argument('floor',type=pathlib.Path);p.add_argument('lock',type=pathlib.Path);p.add_argument('--chromium',required=True);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--screenshots',type=pathlib.Path);asyncio.run(run(p.parse_args()))
