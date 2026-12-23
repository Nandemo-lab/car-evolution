#!/usr/bin/env python3
"""Real Chromium catalogue/hero source and rendering gate. No external I/O."""
import argparse, asyncio, json, pathlib, math, io
from PIL import Image, ImageStat
from urllib.parse import urlsplit
from playwright.async_api import async_playwright

async def main(a):
 profiles=json.loads((a.source/'docs/operations/vehicle-hero-framing-20261223.json').read_text())['vehicles']
 rows=[]; errors=[]; blocks=0; interactions=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for w in a.widths:
   for js in [False,True]:
    context=await browser.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=1,is_mobile=w<700,has_touch=w<700,java_script_enabled=js,service_workers='block')
    async def route(r):
     nonlocal blocks
     if r.request.url.startswith(a.origin+'/') and r.request.method in ('GET','HEAD'):return await r.continue_()
     blocks+=1;return await r.abort()
    await context.route('**/*',route)
    page=await context.new_page()
    resp=await page.goto(a.origin+a.path,wait_until='load',timeout=45000)
    if resp.status!=200:errors.append([w,js,'HTTP',resp.status])
    if js: await page.wait_for_timeout(1000)
    locator=page.locator('#maker-groups .mini-card:not(.mini-card--soon) .cv-studio-card')
    count=await locator.count()
    if count!=len(profiles):errors.append([w,js,'card count',count])
    # Force all lazy images to load without affecting the end-user implementation.
    await locator.locator('img').evaluate_all("(imgs)=>imgs.forEach(i=>i.loading='eager')")
    await page.wait_for_function("()=>[...document.querySelectorAll('#maker-groups .cv-studio-card img')].every(i=>i.complete&&i.naturalWidth>0)",timeout=30000)
    data=await locator.evaluate_all("""(els,profiles)=>els.map(el=>{
      const slug=el.dataset.cvStudioSlug,p=profiles[slug],i=el.querySelector('img'),a=el.getBoundingClientRect(),b=i.getBoundingClientRect();
      if(!p)return {slug,unknown:true};
      const [l,t,r,bt]=p.bounds,box=[b.left+b.width*l-a.left,b.top+b.height*t-a.top,a.right-(b.left+b.width*r),a.bottom-(b.top+b.height*bt)];
      return {slug,source:new URL(i.currentSrc).pathname,frame:[a.width,a.height],natural:[i.naturalWidth,i.naturalHeight],rendered:[b.width,b.height],bodyWidth:b.width*(r-l)/a.width,bodyHeight:b.height*(bt-t)/a.height,center:(box[0]-box[2])/2,ground:1-box[3]/a.height,clearance:box,alt:i.alt,href:el.closest('a').getAttribute('href')}
    })""",profiles)
    seen=set()
    for d in data:
     slug=d['slug'];pf=profiles.get(slug);fails=[]
     if not pf or slug in seen: errors.append([w,js,slug,'unknown/duplicate']);continue
     seen.add(slug)
     if d['source']!=pf['image']:fails.append('different asset from vehicle hero')
     if d['natural']!=[pf['width'],pf['height']] or abs(d['rendered'][0]/d['rendered'][1]-pf['aspect'])>.015:fails.append('distorted or wrong image')
     if abs(d['frame'][0]/d['frame'][1]-4/3)>.025:fails.append('different catalogue frame')
     if abs(d['bodyWidth']-min(.92,pf['targetMobile']*1.13))>.006:fails.append('vehicle framing')
     if abs(d['center'])>1 or abs(d['ground']-.84)>.009 or min(d['clearance'])<3:fails.append('cropped, miscentered or ground line drift')
     if d['href']!='/cars/'+slug+'.html' or not d['alt']:fails.append('broken link or alt')
     if fails:errors.append([w,js,slug,fails])
     rows.append({'width':w,'js':js,**d,'failures':fails})
    if seen!=set(profiles):errors.append([w,js,'missing',sorted(set(profiles)-seen)])
    ref=next((d for d in data if d['slug']=='voxy'),None)
    if ref:
     for d in data:
      if abs(d['frame'][0]-ref['frame'][0])>1.5 or abs(d['frame'][1]-ref['frame'][1])>1.5:errors.append([w,js,d['slug'],'inconsistent actual card dimensions'])
      if d['slug'] in ('noah','stepwgn','esquire','serena') and abs(d['bodyHeight']/ref['bodyHeight']-1)>.08:errors.append([w,js,d['slug'],'same-class minivan size'])
    if a.screenshots and js:
     a.screenshots.mkdir(parents=True,exist_ok=True)
     # Scroll in actual displayed document order (the user browsing flow), not the
     # alphabetical profile order which jumps between distant maker sections.
     ordered=await locator.evaluate_all('(els)=>els.map(e=>e.dataset.cvStudioSlug)')
     assert len(ordered)==len(profiles) and set(ordered)==set(profiles)
     for slug in ordered:
      card=page.locator(f'[data-cv-studio-slug="{slug}"]')
      # Actual scrolling, not hiding UI, disabling reveal CSS or replacing
      # images. Centre the card clear of sticky controls, allow Intersection-
      # Observer/reveal transitions and asynchronous image decode to finish.
      await card.evaluate("(el)=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
      await card.locator('img').evaluate("(img)=>img.decode()")
      await page.wait_for_function("""(slug)=>{
       const el=document.querySelector('[data-cv-studio-slug="'+slug+'"]'),r=el.getBoundingClientRect();
       for(let n=el;n;n=n.parentElement){let s=getComputedStyle(n);if(Number(s.opacity)<.98||s.visibility!=='visible'||s.display==='none')return false}
       // A visible card must have unobstructed hit-testing through its central
       // body region; merely having naturalWidth is not sufficient.
       return [.25,.5,.75].every(x=>[.35,.55,.75].every(y=>el.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))))
      }""",arg=slug,timeout=8000)
      # Capture ordinary viewport pixels. The element-screenshot operation
      # itself can scroll/re-tile the compositor; never use an invisible
      # element or a post-hoc reconstructed image as visual evidence.
      await page.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))')
      await page.wait_for_timeout(250)
      dest=a.screenshots/f'{slug}-{w}.png'
      rect=await card.evaluate("(el)=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}")
      with Image.open(io.BytesIO(await page.screenshot(animations='allow'))) as viewport:
       assert rect[0]>=-1 and rect[1]>=-1 and rect[2]<=viewport.width+1 and rect[3]<=viewport.height+1, (slug,rect)
       snap=viewport.crop(tuple(round(v) for v in rect)).convert('RGB')
       snap.save(dest)
       spread=max(ImageStat.Stat(snap).stddev)
       # Two independent ordinary viewport captures; either blank fails.
       await page.wait_for_timeout(250)
       rect2=await card.evaluate("(el)=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}")
       assert max(abs(a-b) for a,b in zip(rect,rect2))<=1, (slug,rect,rect2)
       with Image.open(io.BytesIO(await page.screenshot(animations='allow'))) as viewport2:
        snap2=viewport2.crop(tuple(round(v) for v in rect2)).convert('RGB')
        spread2=max(ImageStat.Stat(snap2).stddev)
        if spread2<5: viewport2.save(a.screenshots/f'viewport-second-failure-{slug}-{w}.png')
       if min(spread,spread2)<5:
        errors.append([w,js,slug,'blank viewport pixels despite decoded source',spread,spread2])
        viewport.save(a.screenshots/f'viewport-failure-{slug}-{w}.png')
        diagnostic=await card.evaluate("""el=>{let a=[];for(let n=el;n;n=n.parentElement){let s=getComputedStyle(n);a.push({tag:n.tagName,id:n.id,cls:n.className,transform:s.transform,filter:s.filter,opacity:s.opacity,overflow:s.overflow,contentVisibility:s.contentVisibility,contain:s.contain,clipPath:s.clipPath,zIndex:s.zIndex,position:s.position})}let i=el.querySelector('img'),s=getComputedStyle(i);return {scrollY,rect:el.getBoundingClientRect().toJSON(),image:i.getBoundingClientRect().toJSON(),imgStyle:{display:s.display,visibility:s.visibility,filter:s.filter,transform:s.transform,opacity:s.opacity},ancestors:a}}""")
        (a.screenshots/f'viewport-failure-{slug}-{w}.json').write_text(json.dumps(diagnostic,indent=2))
     await page.locator('#maker-groups').screenshot(path=str(a.screenshots/f'catalogue-{w}.png'),animations='disabled')
    if js:
     try:
      # Exercise the actual existing search, manufacturer filter and card
      # navigation after capturing screenshots (no synthetic event dispatch).
      q=page.locator('#model-query')
      await q.fill('VOXY')
      await page.locator('#model-results a[href="/cars/voxy.html"]').wait_for(state='visible',timeout=8000)
      await q.fill('')
      filter_=page.locator('#maker-filter')
      honda=filter_.locator('button[data-maker="HONDA"]')
      if not await honda.is_visible():
       toggle=filter_.locator('button.maker-filter-toggle')
       await toggle.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
       await toggle.click(timeout=8000)
      await honda.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
      await honda.click(timeout=8000)
      await page.wait_for_function("()=>[...document.querySelectorAll('.maker-group:not([hidden])')].every(el=>el.querySelector('.maker-name').textContent.trim()==='HONDA')",timeout=8000)
      assert await page.locator('.maker-group:not([hidden])').count()==1
      assert await page.locator('.maker-group:not([hidden]) [data-cv-studio-slug="n-box"]').count()==1
      card=page.locator('[data-cv-studio-slug="n-box"]')
      await card.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
      await card.click(timeout=8000)
      await page.wait_for_url('**/cars/n-box.html',timeout=10000)
      await page.wait_for_function("()=>document.querySelector('#hero-image')?.naturalWidth>0",timeout=15000)
      actual=await page.locator('#hero-image').evaluate("(i)=>new URL(i.currentSrc).pathname")
      assert actual==profiles['n-box']['image'],actual
      interactions.append({'width':w,'search':'pass','makerFilter':'pass','cardNavigationAndSharedHero':'pass'})
     except Exception as e: errors.append([w,js,'real home interactions',str(e)[:300]])
    await context.close()
   print(f'{w}px: {len(profiles)} static + {len(profiles)} hydrated card checks',flush=True)
  await browser.close()
 result={'pass':not errors,'observations':len(rows),'failures':errors,'externalRequestsBlocked':blocks,'interactions':interactions,'rows':rows,'scope':'real Chromium, selected catalogue page; visual judgments are separate'}
 a.output.write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps({k:v for k,v in result.items() if k!='rows'},indent=2))
 if errors:raise SystemExit(1)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--source',type=pathlib.Path,required=True);p.add_argument('--origin',required=True);p.add_argument('--chromium',required=True);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--screenshots',type=pathlib.Path);p.add_argument('--path',default='/');p.add_argument('--widths',type=int,nargs='+',default=[375,390,430,1440]);asyncio.run(main(p.parse_args()))

