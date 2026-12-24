#!/usr/bin/env python3
"""Proposed supplemental gate: immutable production C versus exact candidate.
Never grants release authorization; historical thresholds and locks unchanged.
"""
import argparse, asyncio, base64, hashlib, importlib.util, io, json, mimetypes, pathlib, zlib
from urllib.parse import urlsplit, unquote
from PIL import Image
from playwright.async_api import async_playwright
from studio_floor_guard import assets, canonical, file_under, load_floor, require, sha, stage_digest, verify_stage
from studio_render_compare import compare_art, load_detail_lock, sharpness
spec = importlib.util.spec_from_file_location('original', pathlib.Path(__file__).with_name('verify-studio-rendered-floor.py'))
original = importlib.util.module_from_spec(spec); spec.loader.exec_module(original)
ORIGIN = original.ORIGIN
VISIBILITY_PIN = 'd1e0fb5cb6769a7b0c4390dd59d804624872199e83ae6b1779fb89baa95a909e'
HTTP_PIN = '232ab5a1c5f3fcdea27908b0a4f840d673869fa6060c4fc85e01cad80a33addd'
SOURCE_PINS = {
 'docs/operations/approved-asset-sha256.txt':'e033db346ffc43a151ce1f0ace12895e99207d8e',
 'docs/operations/top-hero-asset-sha256.txt':'8b781c07c0cc2c059121a04f5575f984f4085461',
 'docs/operations/top-reviewed-assets-sha256.txt':'bc14e9fb125041638a9c09a96a9120fa51ee8c47',
 'public/fonts/ZenKakuGothicNew-Bold.woff2':'7bf8ca61320da73b169cd25ea24f5e3fc4e00ede',
 'public/fonts/ZenKakuGothicNew-Medium.woff2':'d3328cf8cd38aa0d765d3b681db12bd96175a560',
 'public/fonts/ZenKakuGothicNew-Regular.woff2':'1af15dd7ac2d84b604f4be0e6829548423e7de19',
}
def write_json_atomic(path,data):
 tmp=path.with_suffix(path.suffix+'.tmp');tmp.write_text(json.dumps(data)+'\n');tmp.replace(path)
def blob(data):
 return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def reference_inventory(a, vehicles):
 raw=a.http.read_bytes(); require(sha(raw)==HTTP_PIN,'approved C HTTP lock changed')
 obj=json.loads(raw); require(obj['runId']==51444245918,'wrong C run')
 entries=obj['entries']; paths={}
 # The C visibility script is generated from the exact 1,018-URL C sitemap,
 # independently fetched from the canonical site and cross-checked against C source.
 visibility=a.reference_visibility.read_bytes();require(sha(visibility)==VISIBILITY_PIN,'C visibility script changed')
 paths['/phase-n-visibility.js']=(a.reference_visibility,VISIBILITY_PIN)
 for path,row in entries.items():
  name='index.html' if path=='/' else path.lstrip('/')
  root=a.reference_html if row['kind']=='html' else a.reference_assets
  data=file_under(root,name).read_bytes()
  require(sha(data) in (row['sha256'],row['rawSha256']),'C HTTP hash mismatch '+path)
  paths['/'+name]=(root/name,sha(data))
 for path,h in assets(vehicles).items():
  p=file_under(a.reference_assets,path); require(sha(p.read_bytes())==h,'C image mismatch '+path)
  paths[path]=(p,h)
 byhash={}
 for p in (a.reference_assets/'assets').iterdir():
  if p.is_file(): byhash.setdefault(sha(p.read_bytes()),[]).append(p)
 for name,git_sha in SOURCE_PINS.items():
  p=file_under(a.reference_source,name); data=p.read_bytes()
  require(blob(data)==git_sha,'C source pin mismatch '+name)
  if name.startswith('public/'):
   served='/'+name.removeprefix('public/'); fp=file_under(a.reference_assets,served)
   require(fp.read_bytes()==data,'C font mismatch '+name)
   paths[served]=(fp,sha(data));continue
  for line in data.decode().splitlines():
   h,source=line.split(maxsplit=1)
   if source.startswith('public/'):
    served='/'+source.removeprefix('public/'); fp=a.reference_assets/served.lstrip('/')
    if fp.is_file() and sha(fp.read_bytes())==h: paths[served]=(fp,h)
   elif source.startswith('src/'):
    for fp in byhash.get(h,[]):paths['/assets/'+fp.name]=(fp,h)
 return paths
def metrics(art, size):
 return ({'size':size,'pixels':base64.b64encode(art.convert('RGB').resize((24,18),Image.Resampling.BOX).tobytes()).decode()},
 {'gray':base64.b64encode(zlib.compress(art.convert('L').resize((48,36),Image.Resampling.BOX).tobytes())).decode(),'edge':sharpness(art)})
def compare_pair(reference, candidate):
 art,data=reference; c,cd=candidate
 # Strict relative geometry; origin/scroll offset is irrelevant.
 for d,e in zip(data['r'][2:],cd['r'][2:]):require(abs(d-e)<=1,'paired frame changed')
 for d,e in zip([data['img'][0]-data['r'][0],data['img'][1]-data['r'][1],*data['img'][2:]],[cd['img'][0]-cd['r'][0],cd['img'][1]-cd['r'][1],*cd['img'][2:]]):require(abs(d-e)<=1,'paired image geometry changed')
 require(data['fit']==cd['fit'],'paired object fit changed')
 ref,detail=metrics(art,data['r'][2:])
 return compare_art(c,ref,cd['r'][2:],detail)
async def capture(page, el, slug, key, vehicle, lock, served,dpr,js):
 await el.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
 await el.locator('img').evaluate("(i)=>i.decode()")
 rows=[]
 for delay in (250,1250):
  await page.wait_for_timeout(delay)
  if js:await asyncio.wait_for(page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"),15)
  else:await asyncio.wait_for(el.evaluate("(e)=>e.getBoundingClientRect().width"),15)
  data=await el.evaluate(original.CHECK_JS)
  require(data.get('valid') and data.get('decoded'),key+' visibility/hit-test')
  require(data['src']==ORIGIN+vehicle['image'] and (data['alt']==lock['labels'][slug] or (not js and key.startswith('hero/') and data['alt']=='')) and data['natural']==lock['natural'][slug],key+' image/label')
  require(vehicle['image'] in served,key+' unverified image response')
  x,y,w,h=data['r'];iw,ih=data['img'][2:]
  require(min(w,h,iw,ih)>0 and abs(iw/ih/(data['natural'][0]/data['natural'][1])-1)<=.015,key+' distortion')
  vp=page.viewport_size
  require(x>=-1 and y>=-1 and x+w<=vp['width']+1 and y+h<=vp['height']+1,key+' outside viewport')
  with Image.open(io.BytesIO(await page.screenshot(animations='allow'))) as viewport:
   box=tuple(round(v*dpr) for v in (x,y,x+w,y+h));require(box[0]>=-dpr and box[1]>=-dpr and box[2]<=viewport.width+dpr and box[3]<=viewport.height+dpr,key+' screenshot bounds')
   art=viewport.crop(box).convert('RGB')
   require(sharpness(art)>0,key+' empty screenshot')
  rows.append((art,data))
 return rows
async def historical_hero(page,key,reference,detail,w):
 # The approved 86 hero PNGs were .hero element screenshots, not viewport
 # crops. Their pinned RGB/gray bytes reproduce exactly from x=0 (mobile)
 # or x=whole.width-art.width (desktop), y=0, with the approved art size.
 # Keep ordinary viewport captures independent, at both prior sample times.
 values=[]
 for delay in (250,1250):
  await page.wait_for_timeout(delay)
  rect=await page.evaluate("""()=>{const a=document.querySelector('.hero').getBoundingClientRect(),b=document.querySelector('.cv-hero-art').getBoundingClientRect();return [b.x-a.x,b.y-a.y,b.width,b.height]}""")
  with Image.open(io.BytesIO(await page.locator('.hero').screenshot(animations='disabled'))) as snap:
   aw,ah=reference['size'];left=0 if w==390 else snap.width-aw
   require(left>=0 and aw<=snap.width and ah<=snap.height,key+' historical crop bounds')
   require(abs(rect[0]-left)<=1 and abs(rect[1])<=1 and abs(rect[2]-aw)<=1 and abs(rect[3]-ah)<=1,key+' historical crop geometry')
   values.append(compare_art(snap.crop((left,0,left+aw,ah)),reference,rect[2:],detail))
 return values
async def context(browser,w,dpr,js,root,ref,hashes,stats):
 ctx=await browser.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=dpr,is_mobile=w<700,has_touch=w<700,java_script_enabled=js,service_workers='block')
 served=set()
 async def route(r):
  u=urlsplit(r.request.url)
  if u.scheme!='https' or u.netloc!='carvista.jp' or r.request.method not in ('GET','HEAD') or u.query or u.fragment:
   stats['blocked']+=1;return await r.abort()
  path=unquote(u.path);path='/index.html' if path=='/' else path
  try:
   if ref is not None:
    fp,h=ref[path];body=fp.read_bytes();require(sha(body)==h,'C reference bytes changed')
   else:fp=file_under(root,path);body=fp.read_bytes()
  except (KeyError,OSError,ValueError):
   stats['missing'].add(path);return await r.fulfill(status=404,body='Not found')
  if path in hashes:
   require(sha(body)==hashes[path],'image changed');served.add(path)
  return await r.fulfill(status=200,content_type=mimetypes.guess_type(fp.name)[0] or 'application/octet-stream',body=body if r.request.method=='GET' else b'')
 await ctx.route('**/*',route)
 if js:await ctx.add_init_script("""(() => {const attempts=[];Object.defineProperty(window,'__cvStudioSWAttempts',{value:attempts});if('ServiceWorkerContainer' in window)Object.defineProperty(ServiceWorkerContainer.prototype,'register',{value:function(...args){attempts.push(String(args[0]));return Promise.reject(new Error('Service workers require separate approval'))},writable:false,configurable:false})})()""")
 return ctx, await ctx.new_page(),served
async def profile(browser,a,vehicles,lock,local,ref,w,dpr,js):
 label=f'{w}-dpr{dpr}-js{int(js)}'; stats=[{'blocked':0,'missing':set()} for _ in range(len(a.stage)+1)]
 roots=[None,*a.stage]; contexts=[]; rows=[]; failures=[]; diagnostics=[]; historical_rows=[]
 try:
  contexts=await asyncio.gather(*(context(browser,w,dpr,js,root,ref if idx==0 else None,assets(vehicles),stats[idx]) for idx,root in enumerate(roots)))
  async def navigate(page,path):
   response=await page.goto(ORIGIN+path,wait_until='load',timeout=30000);require(response and response.status==200,'page HTTP '+path)
   if js:await page.wait_for_timeout(1500)
  def checkpoint(kind,completed):
   # Durable local evidence of progress only. Never a release receipt or a
   # way to resume a formal same-run gate from old partial observations.
   cp=a.output.with_name(a.output.stem+'-'+label+'.checkpoint.json')
   write_json_atomic(cp,{'profile':label,'complete':False,'releaseAllowed':False,'phase':kind,'completedVehicles':completed,'referenceDigest':a.reference_digest,'stageDigests':a.stage_digests,'rows':rows,'failures':failures,'historicalCrossConditionDiagnostics':diagnostics,'historicalHeroRows':historical_rows})
  async def inspect(kind,slug):
   key=f'{kind}/{slug}/{w}'
   els=[]
   for _,page,served in contexts:
    el=page.locator(f'#maker-groups [data-cv-studio-slug="{slug}"]' if kind=='catalogue' else '.cv-hero-art')
    require(await el.count()==1,key+' count')
    if kind=='catalogue':require(await el.evaluate("(e)=>e.closest('a').getAttribute('href')")==f'/cars/{slug}.html',key+' link')
    else:require(await el.locator('img#hero-image').count()==1 and (await page.locator('#hero-title').inner_text()).strip()==lock['labels'][slug],key+' label')
    els.append(el)
   # Capture actual C and candidate viewport separately under identical conditions.
   samples=await asyncio.gather(*(capture(page,el,slug,key,vehicles[slug],lock,served,dpr,js) for (_,page,served),el in zip(contexts,els)),return_exceptions=True)
   oldkey=key if kind=='catalogue' else f'hero/{slug}/{1440 if w>=700 else 390}'
   historical=dict(lock['renders'][oldkey])
   if kind=='hero' and w<700:historical['size']=[w,round(w*.69)]
   matched=js and dpr==1 and (kind=='catalogue' or w in (390,1440))
   for i,s in enumerate(samples):
    if isinstance(s,BaseException):failures.append([key,i,'capture',str(s)]);continue
    for step,(art,data) in enumerate(s):
     try:compare_art(art,historical,data['r'][2:],local[oldkey])
     except ValueError as exc:
      (failures if matched and kind=='catalogue' else diagnostics).append([key,i,step,str(exc)])
   if matched and kind=='hero':
    # Apply the absolute lock using its proven exact capture provenance, not
    # a viewport crop with different fractional pixel rounding. Even when
    # this passes, ordinary viewport paired comparisons remain mandatory.
    checks=await asyncio.gather(*(historical_hero(page,key,lock['renders'][oldkey],local[oldkey],w) for _,page,_ in contexts),return_exceptions=True)
    for i,vv in enumerate(checks):
     if isinstance(vv,BaseException):failures.append([key,i,'historical element capture',str(vv)])
     else:
      for step,value in enumerate(vv):historical_rows.append({'key':key,'candidate':i,'sample':step,**value})
   if isinstance(samples[0],BaseException):return
   for i,s in enumerate(samples[1:],1):
    if isinstance(s,BaseException):continue
    for step,sample in enumerate(s):
     try:row=compare_pair(samples[0][step],sample);rows.append({'key':key,'candidate':i,'sample':step,'matchedHistorical':matched,**row})
     except ValueError as exc:failures.append([key,i,step,str(exc)])
  await asyncio.gather(*(navigate(page,'/') for _,page,_ in contexts))
  for _,page,_ in contexts:
   slugs=await page.locator('#maker-groups .mini-card:not(.mini-card--soon) .cv-studio-card').evaluate_all("(els)=>els.map(e=>e.dataset.cvStudioSlug)")
   require(len(slugs)==len(vehicles) and set(slugs)==set(vehicles),'catalogue inventory')
  selected=a.slug or list(vehicles)
  for n,slug in enumerate(selected,1):
   await inspect('catalogue',slug)
   if n%10==0 or n==len(selected):checkpoint('catalogue',n)
  for _,page,_ in contexts:
   if js:
    await page.wait_for_timeout(2000)
    await original.check_no_worker(page)
   if not a.slug:
    await original.recheck_catalogue(page,vehicles,lock)
   else:
    # A deliberately partial diagnostic may not scroll unrelated lazy cards.
    # Still require the full inventory above and recheck every selected card;
    # partial runs can never report pass or authorize release.
    for slug in a.slug:
     card=page.locator(f'#maker-groups [data-cv-studio-slug="{slug}"]')
     data=await card.evaluate(original.CHECK_JS)
     require(data['src']==ORIGIN+vehicles[slug]['image'] and data['alt']==lock['labels'][slug] and data['natural']==lock['natural'][slug],'selected catalogue drift '+slug)
  for n,slug in enumerate(selected,1):
   await asyncio.gather(*(navigate(page,f'/cars/{slug}.html') for _,page,_ in contexts))
   await inspect('hero',slug)
   if js:
    for _,page,_ in contexts:await original.check_no_worker(page)
   if n%10==0 or n==len(selected):checkpoint('hero',n)
 except Exception as exc:failures.append(['profile',str(exc)])
 finally:
  await asyncio.gather(*(ctx.close() for ctx,_,_ in contexts),return_exceptions=True)
 # Any missing reference dependency is a failure, not a permissive baseline.
 if stats[0]['missing']:failures.append(['unverified C dependencies',sorted(stats[0]['missing'])])
 if any(s['missing'] for s in stats[1:]):failures.append(['candidate missing dependencies',[sorted(s['missing']) for s in stats[1:]]])
 expected=len(a.slug or vehicles)*2*2*len(a.stage)
 if len(rows)!=expected:failures.append(['incomplete samples',len(rows),expected])
 historical_expected=len(a.slug or vehicles)*2*len(roots) if js and dpr==1 and w in (390,1440) else 0
 if len(historical_rows)!=historical_expected:failures.append(['incomplete historical hero samples',len(historical_rows),historical_expected])
 out={'profile':label,'pairedObservations':len(rows),'expected':expected,'failures':failures,'historicalCrossConditionDiagnostics':diagnostics,'historicalHeroObservations':len(historical_rows),'historicalHeroExpected':historical_expected,'historicalHeroRows':historical_rows,'blocked':[s['blocked'] for s in stats],'rows':rows}
 print(label,len(rows),len(failures),len(diagnostics),flush=True)
 return out
async def run(a):
 vehicles,lock=load_floor(a.floor,a.lock);local=load_detail_lock(a.lock.with_name('studio-catalogue-detail-lock-20261224.json'),lock)
 ref=reference_inventory(a,vehicles);ref_digest=sha(canonical(sorted((p,h) for p,(_,h) in ref.items())))
 print('C pinned paths',len(ref),ref_digest,flush=True)
 before=[stage_digest(p) for p in a.stage];a.reference_digest=ref_digest;a.stage_digests=before
 for p in a.stage:verify_stage(p,vehicles,lock)
 profiles=[(w,d,j) for w,d in original.CASES for j in (False,True) if not a.profile or f'{w}-{d}-{int(j)}' in a.profile]
 results=[];sem=asyncio.Semaphore(a.jobs)
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  async def one(w,d,j):
   async with sem:
    result=await profile(browser,a,vehicles,lock,local,ref,w,d,j);results.append(result)
    write_json_atomic(a.output,{'releaseAllowed':False,'complete':False,'referenceDigest':ref_digest,'stageDigests':before,'profiles':results})
  try:await asyncio.gather(*(one(*x) for x in profiles))
  finally:await browser.close()
 require([stage_digest(p) for p in a.stage]==before,'candidate changed during gate')
 for path,(p,h) in ref.items():require(sha(p.read_bytes())==h,'C reference changed '+path)
 complete=not a.slug and len(profiles)==12
 result={'pass':complete and all(not x['failures'] for x in results),'complete':complete,'releaseAllowed':False,'referenceDigest':ref_digest,'stageDigests':before,'externalRequestsAllowed':0,'profiles':results}
 write_json_atomic(a.output,result)
 return result
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for x in ('reference-html','reference-assets','reference-source','reference-visibility','http','floor','lock','output'):p.add_argument('--'+x,type=pathlib.Path,required=True)
 p.add_argument('--stage',type=pathlib.Path,action='append',required=True);p.add_argument('--chromium',required=True);p.add_argument('--jobs',type=int,default=2);p.add_argument('--slug',action='append');p.add_argument('--profile',action='append')
 result=asyncio.run(run(p.parse_args()))
 # A subset/partial/failed run must not succeed as a CI gate.
 raise SystemExit(0 if result['pass'] else 1)
