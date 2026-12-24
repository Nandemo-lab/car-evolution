"""Dual-source rendering: immutable production bytes + independent approved preview appearance.
No old floor edits; no production/network. Compare exact locked preview, not candidate-derived baseline."""
import argparse,asyncio,hashlib,json,io,mimetypes,threading,re,subprocess
from pathlib import Path
from urllib.parse import unquote,urlsplit
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from PIL import Image,ImageChops,ImageStat
from playwright.async_api import async_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--stage',type=Path,required=True)
parser.add_argument('--preview',type=Path,required=True,help='dist directory in the separately pinned approved Site checkout')
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--chromium',required=True)
args=parser.parse_args()
C=args.stage.resolve();P=args.preview.resolve();E=args.output.resolve();E.mkdir(parents=True,exist_ok=True)
assert subprocess.check_output(['git','-C',str(P.parent),'rev-parse','HEAD'],text=True).strip()=='fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42'
v=json.load(open(Path(__file__).resolve().parent.parent/'docs/operations/studio-catalogue-release-floor.json'))['vehicles']
assert len(v)==43
for root in [P,C]:
 for slug,r in v.items():
  assert hashlib.sha256((root/r['image'].lstrip('/')).read_bytes()).hexdigest()==r['sha256'],(root,slug)
def serve(root):
 class Handler(BaseHTTPRequestHandler):
  def do_GET(self):
   path=unquote(urlsplit(self.path).path).lstrip('/') or 'index.html';f=root/path
   if not f.is_file():self.send_error(404);return
   b=f.read_bytes();self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(f.name)[0] or 'application/octet-stream');self.send_header('Content-Length',len(b));self.send_header('Cache-Control','public,max-age=3600');self.end_headers()
   try:self.wfile.write(b)
   except (BrokenPipeError,ConnectionResetError):pass
  def log_message(self,*args):pass
 s=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=s.serve_forever,daemon=True).start();return f'http://127.0.0.1:{s.server_port}'
po,co=serve(P),serve(C)
data=[]; blocked=set();out=open(E/'approved-art-recert.ndjson','w')
async def frame(page,selector,slug):
 el=page.locator(selector).first
 await el.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
 for _ in range(60):
  if await el.locator('img').evaluate('(i)=>i.complete && i.naturalWidth>0'): break
  await page.wait_for_timeout(100)
 else: raise RuntimeError('Image not decoded')
 await page.wait_for_timeout(80)  # Host-side clock: page rAF never resolves with scripts disabled.
 a=await el.evaluate('''e=>{const i=e.querySelector('img'),r=e.getBoundingClientRect(),ir=i.getBoundingClientRect(),a=[];for(let n=i;n;n=n.parentElement){const s=getComputedStyle(n);a.push({filter:s.filter,visibility:s.visibility,opacity:s.opacity,display:s.display})}return {src:new URL(i.currentSrc).pathname,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight],frame:[r.width,r.height],image:[ir.width,ir.height],filter:getComputedStyle(i).filter,valid:a.every(s=>s.visibility==='visible'&&s.display!=='none'&&Number(s.opacity)>=.98),hit:[.25,.5,.75].every(x=>[.35,.55,.75].every(y=>e.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)))),decoded:i.complete}}''')
 # crop exactly rendered frame; pixel comparison against separately pinned preview
 raw=await el.screenshot(animations='disabled',timeout=15000)
 return a,Image.open(io.BytesIO(raw)).convert('RGB')
def compare(slug,width,kind,ref,cand,dpr,js):
 a,im=ref;b,jm=cand
 # no source substitution, stretching, hidden image, or CSS filter change allowed.
 same=a['src']==b['src']==v[slug]['image'] and a['natural']==b['natural'] and a['filter']==b['filter'] and a['valid'] and b['valid'] and a['hit'] and b['hit'] and a['decoded'] and b['decoded']
 geometry=max(abs(x-y) for x,y in zip(a['frame']+a['image'],b['frame']+b['image']))
 ratio=abs(b['image'][0]/b['image'][1]/(b['natural'][0]/b['natural'][1])-1)
 # Candidate and approved image-frame screenshot comparison: same pixel-size required.
 mae=None
 if im.size==jm.size:mae=sum(ImageStat.Stat(ImageChops.difference(im,jm)).mean)/3
 passed=same and geometry<=1 and ratio<=.015 and mae is not None and mae<=1
 return dict(slug=slug,width=width,dpr=dpr,js=js,kind=kind,pass_=bool(passed),geometry=geometry,aspectError=ratio,mae=mae,preview=a,candidate=b,previewSize=im.size,candidateSize=jm.size)
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * 127.0.0.1, EXCLUDE localhost'])
  jobs=[]
  # All vehicles at mobile and desktop, catalogue plus detail; additional responsive and DPR catalogue.
  for w,dpr,js in [(375,1,True),(390,1,True),(430,1,True),(1440,1,True),(390,3,True),(390,1,False)]:
   jobs.append(('catalogue',w,dpr,js,None))
  for w,dpr,js in [(390,1,True),(1440,1,True),(390,3,True),(390,1,False)]:
   for slug in v:jobs.append(('detail',w,dpr,js,slug))
  q=asyncio.Queue()
  for job in jobs:q.put_nowait(job)
  async def worker():
   contexts={}
   try:
    while not q.empty():
     try:kind,w,dpr,js,slug=q.get_nowait()
     except asyncio.QueueEmpty:break
     key=(w,dpr,js)
     if key not in contexts:
      c=await b.new_context(viewport={'width':w,'height':844 if w<700 else 960},device_scale_factor=dpr,is_mobile=w<700,has_touch=w<700,java_script_enabled=js,service_workers='block')
      async def block(r):blocked.add(urlsplit(r.request.url).netloc);await r.abort()
      await c.route(re.compile(r'^https?://(?!127\.0\.0\.1:)'),block)
      contexts[key]=(c,await c.new_page(),await c.new_page())
     c,ref,can=contexts[key]
     path='/' if kind=='catalogue' else '/cars/'+slug+'.html'
     try:
      await asyncio.gather(ref.goto(po+path,wait_until='domcontentloaded',timeout=45000),can.goto(co+path,wait_until='domcontentloaded',timeout=45000))
      if js:
       await asyncio.gather(asyncio.wait_for(ref.evaluate('document.fonts.ready'),15),asyncio.wait_for(can.evaluate('document.fonts.ready'),15))
      else:
       await asyncio.gather(ref.wait_for_timeout(250),can.wait_for_timeout(250))
      for s in ([slug] if slug else list(v)):
       sel=f'#maker-groups [data-cv-studio-slug="{s}"]' if kind=='catalogue' else '.cv-hero-art'
       try:
        r,z=await asyncio.gather(frame(ref,sel,s),frame(can,sel,s))
        row=compare(s,w,kind,r,z,dpr,js)
       except Exception as e:row=dict(slug=s,width=w,dpr=dpr,js=js,kind=kind,pass_=False,error=str(e))
       data.append(row);out.write(json.dumps(row,ensure_ascii=False)+'\n');out.flush()
       if len(data)%25==0:print('recert',len(data),'fail',sum(not x['pass_'] for x in data),flush=True)
     except Exception as e:
      row=dict(slug=slug,width=w,dpr=dpr,js=js,kind=kind,pass_=False,error=str(e));data.append(row);out.write(json.dumps(row)+'\n');out.flush()
   finally:
    for c,*_ in contexts.values():await c.close()
  await asyncio.gather(*(worker() for _ in range(2)))
  await b.close()
 result=dict(total=len(data),passCount=sum(r['pass_'] for r in data),failures=[r for r in data if not r['pass_']],previewCommit='fa21c1e037106b2171c8dd45d9cdb9f4e6a49d42',externalBlocked=sorted(blocked),rows=data)
 (E/'approved-art-recert.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('FINAL',len(data),result['passCount'],len(result['failures']),flush=True)
 if len(data)!=430 or result['passCount']!=430:raise SystemExit(1)
asyncio.run(main())
