#!/usr/bin/env python3
"""Independent approved-reference vs actual local workerd/HTTPS edge art. Never deploys.
Two visual samples at each of 12 browser states, 43 catalogue and hero images.
The reference MUST be an independently pinned clean Site checkout, not candidate files.
"""
import argparse,asyncio,hashlib,json,io,mimetypes,threading,subprocess,base64,zlib,http.client
from pathlib import Path
from urllib.parse import unquote,urlsplit
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from PIL import Image,ImageChops,ImageStat,ImageFilter
from playwright.async_api import async_playwright
REF='fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42'
REFERENCE_DIGEST='9ad0aeb9694add15c5fc517c694dd83767ba6dd9f4ffa3ee02d1a6aac9f44096'
STAGE_DIGEST='876fe8ea5360800e7a2154db41394229ba527950fbcbfd5471fe0425152c014c'
FLOOR_HASH='4ae8837d8f387e2c66d79c2a49ae8ba32f97453446f81e70c4b6172dd00e572e'
STATES=[(375,1),(390,1),(430,1),(1440,1),(390,2),(390,3)]
FILTER={'catalogue':'none','detail':'brightness(1.19) contrast(0.94)'}
def sha(b):return hashlib.sha256(b).hexdigest()
def req(ok,msg):
 if not ok:raise ValueError(msg)
def crop_metric(im):
 rgb=im.resize((24,18),Image.Resampling.BOX).tobytes()
 gray=im.convert('L').resize((48,36),Image.Resampling.BOX).tobytes()
 edge=im.convert('L').resize((96,72),Image.Resampling.BOX).filter(ImageFilter.FIND_EDGES).crop((1,1,95,71))
 return {'rgb':base64.b64encode(zlib.compress(rgb)).decode(),'gray':base64.b64encode(zlib.compress(gray)).decode(),'edge':ImageStat.Stat(edge).mean[0]}
def local_error(a,b,width,height,channels,tile):
 d=[abs(x-y) for x,y in zip(a,b)]
 return max(sum(d[(y*width+x)*channels+c] for y in range(yy,min(yy+tile,height)) for x in range(xx,min(xx+tile,width)) for c in range(channels))/(min(tile,height-yy)*min(tile,width-xx)*channels) for yy in range(0,height,tile) for xx in range(0,width,tile))
def compare(ref,can,kind,expected):
 a,im=ref;b,jm=can
 req(a['src']==b['src']==expected['image'] and a['natural']==b['natural'] and a['alt']==b['alt'],'image source or alt mismatch')
 req(a['filter']==b['filter']==FILTER[kind] and a['valid'] and b['valid'] and a['hit'] and b['hit'] and a['decoded'] and b['decoded'],'filter/visibility/hit mismatch')
 req(a['ancestorFilters']==b['ancestorFilters']==[FILTER[kind]] if FILTER[kind]!='none' else a['ancestorFilters']==b['ancestorFilters']==[],'ancestor filter drift')
 geometry=max(abs(x-y) for x,y in zip(a['frame']+a['image'],b['frame']+b['image']))
 ratio=abs(b['image'][0]/b['image'][1]/(b['natural'][0]/b['natural'][1])-1)
 req(geometry<=1 and ratio<=.015 and im.size==jm.size,'frame / aspect drift')
 mae=sum(ImageStat.Stat(ImageChops.difference(im,jm)).mean)/3
 req(mae<=1,'full pixel mismatch: '+str(mae))
 m,n=crop_metric(im),crop_metric(jm)
 decode=lambda x:zlib.decompress(base64.b64decode(x))
 rgb=[abs(x-y) for x,y in zip(decode(m['rgb']),decode(n['rgb']))];gray=[abs(x-y) for x,y in zip(decode(m['gray']),decode(n['gray']))]
 patch=local_error(decode(m['gray']),decode(n['gray']),48,36,1,6);tile=local_error(decode(m['rgb']),decode(n['rgb']),24,18,3,3)
 edge=n['edge']/m['edge'] if m['edge']>0 else 0
 req(sum(rgb)/len(rgb)<=5 and sorted(rgb)[int(.95*len(rgb))]<=18 and sum(x>18 for x in rgb)/len(rgb)<=.05 and tile<=18 and sum(gray)/len(gray)<=5 and patch<=17 and .80<=edge<=1.35,'localized/sharpness drift')
 return {'mae':mae,'geometry':geometry,'aspectError':ratio,'localRGB':tile,'localGray':patch,'edgeRatio':edge,'reference':a,'candidate':b,'referenceMetric':m}
def serve(root):
 class Handler(BaseHTTPRequestHandler):
  def do_GET(self):
   name=unquote(urlsplit(self.path).path).lstrip('/') or 'index.html';p=root/name
   if not p.is_file() or not p.resolve().is_relative_to(root):self.send_error(404);return
   b=p.read_bytes();self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(p.name)[0] or 'application/octet-stream');self.send_header('Content-Length',len(b));self.send_header('Cache-Control','public,max-age=3600');self.end_headers()
   try:self.wfile.write(b)
   except (BrokenPipeError,ConnectionResetError):pass
  def log_message(self,*args):pass
 s=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=s.serve_forever,daemon=True).start();return s,'http://127.0.0.1:'+str(s.server_port)
def private_http_proxy(origins,blocked):
 # An independent deny-by-default HTTP proxy avoids Playwright's fatal interception
 # race while maintaining real request isolation. It cannot connect to any non-loopback host.
 allowed={urlsplit(u).netloc for u in origins}
 stats={'forwardedLocal':0,'blockedExternal':0,'blockedMethod':0}
 hop={'connection','proxy-connection','keep-alive','transfer-encoding','te','trailer','upgrade','proxy-authenticate','proxy-authorization'}
 class Proxy(BaseHTTPRequestHandler):
  def reject(self,host,method=False):
   blocked.add(host);stats['blockedMethod' if method else 'blockedExternal']+=1
   self.send_error(403,'private QA proxy blocked')
  def do_CONNECT(self):self.reject(self.path)
  def do_POST(self):self.reject(self.path,True)
  def do_PUT(self):self.reject(self.path,True)
  def do_DELETE(self):self.reject(self.path,True)
  def do_OPTIONS(self):self.reject(self.path,True)
  def do_PATCH(self):self.reject(self.path,True)
  def do_GET(self):self.forward()
  def do_HEAD(self):self.forward()
  def forward(self):
   u=urlsplit(self.path)
   if u.scheme!='http' or u.netloc not in allowed or u.hostname!='127.0.0.1' or not u.port:
    self.reject(u.netloc or self.path);return
   conn=http.client.HTTPConnection('127.0.0.1',u.port,timeout=25)
   try:
    path=u.path or '/'
    if u.query:path+='?'+u.query
    headers={k:v for k,v in self.headers.items() if k.lower() not in hop|{'host'}}
    conn.request(self.command,path,headers=headers)
    r=conn.getresponse();body=r.read();stats['forwardedLocal']+=1
    self.send_response_only(r.status,r.reason)
    for k,v in r.getheaders():
     if k.lower() not in hop|{'content-length'}:self.send_header(k,v)
    self.send_header('Content-Length',str(len(body)) if self.command!='HEAD' else (r.getheader('Content-Length') or '0'))
    self.end_headers()
    if self.command!='HEAD':self.wfile.write(body)
   except (BrokenPipeError,ConnectionResetError):pass
   except Exception:
    try:self.send_error(502,'local forwarding failed')
    except (BrokenPipeError,ConnectionResetError):pass
   finally:conn.close()
  def log_message(self,*args):pass
 proxy=ThreadingHTTPServer(('127.0.0.1',0),Proxy);threading.Thread(target=proxy.serve_forever,daemon=True).start()
 return proxy,'http://127.0.0.1:'+str(proxy.server_port),stats
CHECK="""e=>{const i=e.querySelector('img'),r=e.getBoundingClientRect(),ir=i.getBoundingClientRect(),a=[];for(let n=i;n;n=n.parentElement){const s=getComputedStyle(n);a.push({filter:s.filter,visibility:s.visibility,opacity:s.opacity,display:s.display,cv:s.contentVisibility})}return {src:new URL(i.currentSrc).pathname,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight],frame:[r.width,r.height],image:[ir.width,ir.height],filter:getComputedStyle(i).filter,ancestorFilters:a.filter(s=>s.filter!=='none').map(s=>s.filter),valid:a.every(s=>s.visibility==='visible'&&s.display!=='none'&&Number(s.opacity)>=.98&&s.cv!=='hidden'),hit:[.25,.5,.75].every(x=>[.35,.55,.75].every(y=>e.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)))),decoded:i.complete}}"""
async def position(page,sel):
 el=page.locator(sel)
 req(await el.count()==1,'missing/duplicate frame '+sel)
 await el.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
 await el.locator('img').evaluate('(i)=>i.decode()',timeout=10000)
 return el
async def capture(el,page,foreground=False):
 if foreground:await page.bring_to_front()
 # Only capture a settled painted viewport; scrollIntoView can be invalidated by
 # lazy layout/scroll anchoring after the initial decode. No CSS or page geometry is changed.
 v=page.viewport_size
 for settle in range(6):
  await el.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
  await asyncio.sleep(.08)
  box1=await el.bounding_box()
  await asyncio.sleep(.06)
  box2=await el.bounding_box()
  a=await el.evaluate(CHECK)
  if box1 and box2 and max(abs(box1[k]-box2[k]) for k in ('x','y','width','height'))<=.5 and box2['x']>=-1 and box2['y']>=-1 and box2['x']+box2['width']<=v['width']+1 and box2['y']+box2['height']<=v['height']+1 and a['hit']:
   break
 else:
  raise ValueError('frame outside viewport or unsettled; '+str(box2)+' / '+str(a.get('hit')))
 # Viewport-only capture avoids giant surfaces for a long catalogue.
 box=box2
 req(box is not None,'no frame bounds')
 v=page.viewport_size
 req(box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=v['width']+1 and box['y']+box['height']<=v['height']+1,'frame outside viewport')
 if foreground:
  # Background catalogue tabs may return a stale/blank compositor surface.
  # Capture the actual foreground viewport without Playwright's animation toggle.
  session=await page.context.new_cdp_session(page)
  try:
   capture_result=await session.send('Page.captureScreenshot',{'format':'png','fromSurface':True,'captureBeyondViewport':False})
   raw=base64.b64decode(capture_result['data'])
  finally:await session.detach()
 else:raw=await page.screenshot(animations='disabled',timeout=12000,full_page=False)
 after=await el.bounding_box()
 req(after is not None and max(abs(after[k]-box[k]) for k in ('x','y','width','height'))<=.5,'capture moved frame')
 screen=Image.open(io.BytesIO(raw)).convert('RGB')
 scale=screen.width/v['width']
 im=screen.crop((round(box['x']*scale),round(box['y']*scale),round((box['x']+box['width'])*scale),round((box['y']+box['height'])*scale)))
 req(max(ImageStat.Stat(im).stddev)>=4,'decoded image frame not painted')
 return a,im
def inventory(root):
 rows=[]
 for p in sorted(root.rglob('*')):
  req(not p.is_symlink(),'symlink')
  if p.is_file():rows.append([p.relative_to(root).as_posix(),p.stat().st_size,sha(p.read_bytes())])
 return sha(json.dumps(rows,separators=(',',':'),ensure_ascii=False).encode())
async def main(a):
 ref=a.preview.resolve();stage=a.stage.resolve();out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
 if (ref.parent/'.git').exists():
  req(subprocess.check_output(['git','-C',str(ref.parent),'rev-parse','HEAD'],text=True).strip()==REF,'wrong reference commit')
  req(not subprocess.check_output(['git','-C',str(ref.parent),'status','--porcelain'],text=True).strip(),'reference checkout dirty')
 floor=a.floor.read_bytes();req(sha(floor)==FLOOR_HASH,'old static floor changed')
 vehicles=json.loads(floor)['vehicles'];req(len(vehicles)==43,'43 vehicles required')
 stageDigest=inventory(stage);refDigest=inventory(ref)
 req(stageDigest==STAGE_DIGEST and refDigest==REFERENCE_DIGEST,'independently pinned payload/reference digest drift')
 for root in (ref,stage):
  for slug,r in vehicles.items():req(sha((root/r['image'].lstrip('/')).read_bytes())==r['sha256'],'image source drift '+slug)
 server,refurl=serve(ref);origin=a.origin.rstrip('/');u=urlsplit(origin)
 req((u.scheme=='http' and u.hostname=='127.0.0.1') or (u.scheme=='https' and u.hostname and u.hostname.endswith('.workers.dev') and a.edge_authorized),'candidate requires local runtime or explicitly authorized isolated workers.dev')
 jobs=[]
 for w,dpr in STATES:
  for js in (False,True):
   jobs.extend(('catalogue',w,dpr,js,tuple(list(vehicles)[i:i+4])) for i in range(0,43,4))
   for slug in vehicles:jobs.append(('detail',w,dpr,js,slug))
 # Optional independent shard covers disjoint cases; final admission must verify complete coverage.
 jobs=[job for i,job in enumerate(jobs) if i%a.shards==a.shard]
 key=lambda r:(r['kind'],r['width'],r['dpr'],r['js'],r['slug'],r['sample'])
 rows=[];attempts=[];blocked=set()
 proxy,proxy_url,proxy_stats=private_http_proxy((origin,refurl),blocked) if u.scheme=='http' else (None,None,None)
 if a.resume:
  rows=[json.loads(x) for x in (out/'rows.ndjson').read_text().splitlines()]
  req(all(r['passed'] for r in rows) and len(set(map(key,rows)))==len(rows),'checkpoint contains failed or duplicate observations')
  attempts=[json.loads(x) for x in (out/'failed-attempts.ndjson').read_text().splitlines()]
 done=set(map(key,rows))
 req(all(r.get('passed') is True and r.get('reference',{}).get('src')==vehicles[r['slug']]['image'] for r in rows),'checkpoint source evidence invalid')
 q_cat=asyncio.Queue();q_detail=asyncio.Queue()
 for k,w,dpr,js,g in jobs:
  slugs=list(g) if k=='catalogue' else [g]
  missing=[s for s in slugs if not all((k,w,dpr,js,s,i) in done for i in (0,1))]
  if missing:
   req(not any((k,w,dpr,js,s,i) in done for s in missing for i in (0,1)),'partial checkpoint row')
   (q_cat if k=='catalogue' else q_detail).put_nowait((k,w,dpr,js,tuple(missing) if k=='catalogue' else missing[0]))
 nd=open(out/'rows.ndjson','a' if a.resume else 'w');fail_log=open(out/'failed-attempts.ndjson','a' if a.resume else 'w')
 async with async_playwright() as p:
  async def runner(catalogue_worker):
   async def launch():
    opts={'executable_path':a.chromium,'ignore_default_args':['--disable-dev-shm-usage'],'args':['--no-sandbox','--disable-gpu','--force-webrtc-ip-handling-policy=disable_non_proxied_udp']}
    if proxy_url:
     opts['proxy']={'server':proxy_url,'bypass':'<-loopback>'}
    return await p.chromium.launch(**opts)
   browser=await launch();jobs_done=0
   try:
    while True:
     q=q_cat if catalogue_worker and not q_cat.empty() else q_detail
     try:kind,w,dpr,js,slug=q.get_nowait()
     except asyncio.QueueEmpty:break
     slugs=list(slug) if kind=='catalogue' else [slug]
     if jobs_done>=6 or not browser.is_connected():
      if browser.is_connected():await browser.close()
      browser=await launch();jobs_done=0
     jobs_done+=1
     for attempt in range(2):
      ctx=None;local=[]
      try:
       ctx=await browser.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=dpr,is_mobile=w<700,has_touch=w<700,java_script_enabled=js,service_workers='block')
       async def route(r):
        x=urlsplit(r.request.url)
        if r.request.method not in ('GET','HEAD') or f'{x.scheme}://{x.netloc}' not in (origin,refurl):
         blocked.add(x.netloc);await r.abort()
        else:await r.continue_()
       if not proxy_url:await ctx.route('**/*',route)
       if js:await ctx.add_init_script("""(()=>{const a=[];Object.defineProperty(window,'__cvSWAttempts',{value:a});if('ServiceWorkerContainer' in window)Object.defineProperty(ServiceWorkerContainer.prototype,'register',{value:function(...x){a.push(String(x[0]));return Promise.reject(Error('SW forbidden'))},configurable:false,writable:false})})()""")
       async def late(page):
        if kind=='catalogue':
         actual=await page.locator('#maker-groups [data-cv-studio-slug]').evaluate_all("""els=>els.map(e=>({slug:e.dataset.cvStudioSlug,src:new URL(e.querySelector('img').currentSrc).pathname,href:e.closest('a').getAttribute('href')}))""")
         req(len(actual)==43 and {x['slug'] for x in actual}==set(vehicles),'late all-card inventory drift')
         for r in actual:req(r['src']==vehicles[r['slug']]['image'] and r['href']==f"/cars/{r['slug']}.html",'late card source/link drift')
        if js:
         state=await page.evaluate("""async()=>({attempts:window.__cvSWAttempts||[],registrations:'serviceWorker' in navigator?(await navigator.serviceWorker.getRegistrations()).length:0,controlled:!!navigator.serviceWorker?.controller})""")
         req(state=={'attempts':[],'registrations':0,'controlled':False},'unauthorized service worker')
       if kind=='catalogue':
        # One live catalogue page at a time: the full 43-model bitmap inventory
        # previously caused renderer crashes when reference and candidate coexisted.
        # Both independently execute the same early/late, visible-hit and inventory gates.
        captures=[]
        for base in (refurl,origin):
         page=await ctx.new_page()
         try:
          response=await page.goto(base+'/',wait_until='domcontentloaded',timeout=25000)
          req(response.status==200,'runtime page HTTP')
          if js:await asyncio.wait_for(page.evaluate('document.fonts.ready'),10)
          results={}
          for sample in range(2):
           if sample==1:await asyncio.sleep(1.25)
           for s in slugs:
            el=await position(page,f'#maker-groups [data-cv-studio-slug="{s}"]')
            await asyncio.sleep(.25 if sample==0 else .05)
            results[(s,sample)]=await capture(el,page,foreground=True)
          await late(page)
          captures.append(results)
         finally:await page.close()
        for sample in range(2):
         for s in slugs:
          row=compare(captures[0][(s,sample)],captures[1][(s,sample)],kind,vehicles[s]);row.update(slug=s,kind=kind,width=w,dpr=dpr,js=js,sample=sample,passed=True);local.append(row)
       else:
        rp,cp=await ctx.new_page(),await ctx.new_page()
        path='/cars/'+slug+'.html'
        rr,cr=await asyncio.gather(rp.goto(refurl+path,wait_until='domcontentloaded',timeout=25000),cp.goto(origin+path,wait_until='domcontentloaded',timeout=25000))
        req(rr.status==cr.status==200,'runtime page HTTP')
        if js:await asyncio.gather(asyncio.wait_for(rp.evaluate('document.fonts.ready'),10),asyncio.wait_for(cp.evaluate('document.fonts.ready'),10))
        for sample in range(2):
         if sample==1:await asyncio.sleep(1.25)
         re,ce=await asyncio.gather(position(rp,'.cv-hero-art'),position(cp,'.cv-hero-art'))
         await asyncio.sleep(.25 if sample==0 else .05)
         r,c=await asyncio.gather(capture(re,rp),capture(ce,cp))
         row=compare(r,c,kind,vehicles[slug]);row.update(slug=slug,kind=kind,width=w,dpr=dpr,js=js,sample=sample,passed=True);local.append(row)
        await asyncio.gather(late(rp),late(cp))
       for r in local:rows.append(r);nd.write(json.dumps(r,ensure_ascii=False)+'\n')
       nd.flush();break
      except Exception as e:
       record={'kind':kind,'width':w,'dpr':dpr,'js':js,'slug':slug,'attempt':attempt+1,'error':str(e)}
       attempts.append(record);fail_log.write(json.dumps(record,ensure_ascii=False)+'\n');fail_log.flush()
       # Retry only documented paint/transport/browser infrastructure error, never appearance/source mismatch.
       if attempt==0 and any(s in str(e).lower() for s in ('not painted','capture moved frame','timeout','target closed','target crashed','page crashed','unable to capture screenshot','element is not attached','net::err')):
        if ctx:
         try:await ctx.close()
         except Exception:pass
         ctx=None
        if browser.is_connected():await browser.close()
        browser=await launch();jobs_done=0
        continue
       for s in slugs:
        for sample in range(2):
         row={'slug':s,'kind':kind,'width':w,'dpr':dpr,'js':js,'sample':sample,'passed':False,'error':str(e)};rows.append(row);nd.write(json.dumps(row)+'\n')
       nd.flush();break
      finally:
       if ctx:await ctx.close()
     if proxy:
      (out/'proxy-checkpoint.json').write_text(json.dumps({'localForwarded':proxy_stats['forwardedLocal'],'blockedExternal':proxy_stats['blockedExternal'],'blockedMethod':proxy_stats['blockedMethod'],'externalForwarded':0,'blockedHosts':sorted(blocked),'observations':len(rows)},indent=2)+'\n')
     print('art',a.shard,len(rows), 'fails',sum(not x['passed'] for x in rows),flush=True)
   finally:await browser.close()
  await asyncio.gather(*(runner(i==0) for i in range(a.workers)))
 nd.close();fail_log.close();server.shutdown()
 if proxy:proxy.shutdown();req(proxy_stats['forwardedLocal']>0,'private proxy not used')
 expected=sum((len(j[4]) if j[0]=='catalogue' else 1)*2 for j in jobs)
 req(inventory(stage)==stageDigest and inventory(ref)==refDigest,'payload changed during gate')
 report={'referenceCommit':REF,'referenceDigest':refDigest,'stageDigest':stageDigest,'candidateOrigin':origin,'shard':a.shard,'shards':a.shards,'expected':expected,'observations':len(rows),'passed':sum(x['passed'] for x in rows),'failedAttempts':attempts,'resumedLocalCheckpoint':a.resume,'externalHostsBlocked':sorted(blocked),'externalAllowed':0,'localPrivateProxy':proxy_stats,'releaseAllowed':False,'publicationPerformed':False}
 (out/'receipt.json').write_text(json.dumps(report,indent=2)+'\n')
 print(report,flush=True);req(len(rows)==expected and report['passed']==expected,'incomplete art gate')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--stage',type=Path,required=True);p.add_argument('--preview',type=Path,required=True);p.add_argument('--floor',type=Path,required=True);p.add_argument('--origin',required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--chromium',required=True);p.add_argument('--workers',type=int,default=2);p.add_argument('--shards',type=int,default=1);p.add_argument('--shard',type=int,default=0);p.add_argument('--edge-authorized',action='store_true');p.add_argument('--resume',action='store_true');a=p.parse_args();req(0<=a.shard<a.shards and 1<=a.workers<=4,'invalid shard');asyncio.run(main(a))
