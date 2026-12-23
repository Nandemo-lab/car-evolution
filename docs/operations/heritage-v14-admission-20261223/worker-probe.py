#!/usr/bin/env python3
"""Point only at a loopback Wrangler server; no external requests, no real ad traffic."""
import argparse, asyncio, concurrent.futures, hashlib, importlib.util, json, pathlib, time, urllib.request, urllib.error
from collections import Counter
from urllib.parse import urlsplit
p=argparse.ArgumentParser();p.add_argument('stage',type=pathlib.Path);p.add_argument('evidence',type=pathlib.Path);p.add_argument('source',type=pathlib.Path);p.add_argument('out',type=pathlib.Path);p.add_argument('--port',type=int,default=4174);p.add_argument('--chromium',required=True);a=p.parse_args()
root=a.stage.resolve(); out=a.out.resolve();out.mkdir(parents=True,exist_ok=True); origin=f'http://127.0.0.1:{a.port}'
manifest=json.loads((root/'phase-n-release-manifest.json').read_text())
paths=[x['path'] for x in manifest['evidence']];held=manifest['deferredWithoutRedirect']
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def get(path):
 try:r=opener.open(origin+path,timeout=25)
 except urllib.error.HTTPError as e:r=e
 with r:return r.status,dict((k.lower(),v) for k,v in r.headers.items()),r.read()
def rel(path):return path.lstrip('/') or 'index.html'
def sha(data):return hashlib.sha256(data).hexdigest()
def check(path):
 try:
  expected=200 if path in public else 404
  status,headers,body=get(path)
  e=[]
  if status!=expected:e.append(f'HTTP {status}, expected {expected}')
  if expected==200 and body!=(root/rel(path)).read_bytes():e.append('body drift')
  if expected==404 and body!=(root/'404.html').read_bytes():e.append('404 body drift')
  if headers.get('x-content-type-options')!='nosniff':e.append('nosniff missing')
  if headers.get('x-frame-options')!='DENY':e.append('frame policy missing')
  if 'content-security-policy-report-only' not in headers:e.append('CSP report-only missing')
  return {'path':path,'status':status,'sha256':sha(body),'failures':e}
 except Exception as e:return {'path':path,'failures':[str(e)]}
public=set(paths)
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool: rows=list(pool.map(check, paths+held))
red=[]
for line in (root/'_redirects').read_text().splitlines():
 parts=line.split()
 if len(parts)==3 and parts[2]=='308':
  src,dest,_=parts; status,headers,_=get(src); actual=headers.get('location','');red.append({'path':src,'expected':dest,'status':status,'actual':actual,'pass':status==308 and urlsplit(actual).path==dest})
http={'source':manifest['candidateSha'],'runtime':'Wrangler 4.169.0 loopback dev','routes':len(rows),'public':len(paths),'held':len(held),'failures':[r for r in rows if r['failures']],'redirects':red}
http['pass']=not http['failures'] and all(r['pass'] for r in red)
(out/'worker-http.json').write_text(json.dumps(http,ensure_ascii=False,indent=2));(out/'worker-http-rows.json').write_text(json.dumps(rows,ensure_ascii=False))
print('HTTP worker',json.dumps(http,ensure_ascii=False)[:1500],flush=True)
if not http['pass']:raise SystemExit(1)
# Existing real-browser checker, changing only transport to actual loopback Worker.
spec=importlib.util.spec_from_file_location('qa',a.source/'scripts/qa-heritage-browser.py')
qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa);qa.ORIGIN=origin
async def context(b,root,width=390,height=844):
 c=await b.new_context(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<700,has_touch=width<700,service_workers='block')
 blocked=Counter()
 async def guard(route):
  url=route.request.url
  if url.startswith(origin+'/'):return await route.continue_()
  blocked[urlsplit(url).hostname or 'external']+=1;return await route.abort()
 await c.route('**/*',guard);await c.add_init_script('('+qa.INIT+')()')
 return c,blocked
qa.context=context
contract=pathlib.Path(__file__).with_name('ad-paths.json')
assert sha(contract.read_bytes())=='a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0'
contract_paths=json.loads(contract.read_text())
assert len(contract_paths)==64
expected={(path,width):ads for path,ads in contract_paths.items() for width in (390,1440)}
async def main():
 q=asyncio.Queue();results=[];blocked=Counter()
 # Every ad route at both desktop and mobile + representative principal experiences.
 jobs=set(expected)|{(r,w) for r in qa.LAB for w in (390,1440)}
 for job in sorted(jobs):q.put_nowait(job)
 async with qa.async_playwright() as pw:
  browser=await pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  async def worker():
   while not q.empty():
    try:path,width=q.get_nowait()
    except asyncio.QueueEmpty:break
    c,counts=await context(browser,root,width,844 if width<700 else 960)
    try:
     page=await c.new_page();r=await qa.page_state(page,path,set(held),120)
     if r.get('ads',[])!=expected.get((path,width),[]):r['failures'].append('advertisement exact href/visibility drift')
    except Exception as e:r={'path':path,'failures':[str(e)[:500]]}
    finally:blocked.update(counts);await c.close()
    results.append({**r,'width':width})
    if len(results)%20==0:print('browser worker',len(results),'/',len(jobs),flush=True)
  await asyncio.gather(*(worker() for _ in range(5)))
  await qa.interactions(browser,root,out)
  await browser.close()
 interactions=json.loads((out/'interactions.json').read_text())
 report={'source':manifest['candidateSha'],'runtime':'Wrangler 4.169.0 loopback dev','observations':len(results),'expected_observations':len(jobs),'ad_routes':len(expected)//2,'ads_by_width':{str(w):sum(len(r.get('ads',[])) for r in results if r['width']==w) for w in (390,1440)},'failures':[r for r in results if r['failures']],'interactions':interactions,'external_blocked':dict(blocked),'external_allowed':0,'real_ad_clicks':0}
 report['pass']=len(results)==len(jobs) and not report['failures'] and all(not r['failures'] and len(r['checks'])==7 for r in interactions)
 (out/'worker-browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(out/'worker-browser-rows.json').write_text(json.dumps(results,ensure_ascii=False))
 print('browser worker result',json.dumps(report,ensure_ascii=False)[:2500],flush=True)
 if not report['pass']:raise SystemExit(1)
asyncio.run(main())
