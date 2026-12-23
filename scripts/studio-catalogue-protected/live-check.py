#!/usr/bin/env python3
"""Read-only exact public package check. No external browser requests, no ad clicks."""
import argparse, asyncio, collections, concurrent.futures, gzip, hashlib, importlib.util, json, pathlib, re, time, urllib.error, urllib.request
from urllib.parse import quote,urlsplit
SOURCE='f6a8ec3643e0db5c3c9acefd41e8782f04b53f8b'
BASE='de64090f01a3f55bc449d6ba1bad2280bf117dc6'
CANON='https://carvista.jp'
EDGE_BEACON_SHA='a746035b354c9c2434238cb8f6f39c527d954c64656502f95bcf84c0fcba3de8'
EDGE_BEACON_BYTES=367
EDGE_RE=re.compile(rb'<script\b[^>]*\bsrc=["\']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[^"\'<>\s]+)?["\'][^>]*>\s*</script>',re.I)
def sha(b):return hashlib.sha256(b).hexdigest()
def must(v,m):
 if not v:raise ValueError(m)
def rel(p):return p.lstrip('/') or 'index.html'
def load_inventory(path,mode):
 rows=json.loads(gzip.decompress(path.read_bytes()))
 count=1638 if mode=='baseline' else 1686
 must(len(rows)==count and len({x[0] for x in rows})==count,'inventory count/duplicate')
 return {p:(size,h) for p,size,h in rows}
def inventory(root):
 return {p.relative_to(root).as_posix():(p.stat().st_size,sha(p.read_bytes())) for p in root.rglob('*') if p.is_file() and p.name!='phase-n-release-manifest.json'}
def payload_hash(inv):
 h=hashlib.sha256()
 for p in sorted(inv,key=lambda p:pathlib.PurePosixPath(p).parts):
  n,d=inv[p];h.update(f'{p}\t{n}\t{d}\n'.encode())
 return h.hexdigest()
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
def http(origin,path):
 # No redirects (including for unexpected 30x), credentials, cookies or ad endpoints.
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
 req=urllib.request.Request(origin+quote(path,safe='/.-_~'),headers={'Accept-Encoding':'identity','User-Agent':'CarVista protected release verification'})
 try:r=op.open(req,timeout=30)
 except urllib.error.HTTPError as e:r=e
 with r:return (r.status,{k.lower():v for k,v in r.headers.items()},r.read())
def strip_verified_edge_beacon(body,expected_sha=EDGE_BEACON_SHA,expected_bytes=EDGE_BEACON_BYTES):
 # Only the independently observed, exact existing Cloudflare RUM tag is
 # admissible. Never trim arbitrary scripts, whitespace, or normalize HTML.
 matches=list(EDGE_RE.finditer(body));must(len(matches)==1,'expected exactly one existing Cloudflare edge beacon')
 m=matches[0];found=[]
 for start in range(max(0,m.start()-3),m.start()+1):
  for end in range(m.end(),min(len(body),m.end()+3)+1):
   if end-start!=expected_bytes or body[start:m.start()].strip() or body[m.end():end].strip():continue
   removed=body[start:end]
   if sha(removed)==expected_sha and body[end:].lstrip().lower().startswith(b'</body>'):found.append(body[:start]+body[end:])
 must(len(found)==1,'Cloudflare edge beacon does not match exact diagnostic SHA or position')
 return found[0]
def observed_body(origin,path,body,is_html):
 return strip_verified_edge_beacon(body) if origin==CANON and is_html else body
def run_http(root,inv,origin,out,mode):
 m=json.loads((root/'phase-n-release-manifest.json').read_text())
 must(m['candidateSha']==(SOURCE if mode=='candidate' else BASE),'source mismatch')
 paths={x['path'] for x in m['evidence']}; held=set(m['deferredWithoutRedirect'])
 must(len(paths)==1018 and len(held)==25 and not paths&held,'route count')
 public={p:rel(p) for p in paths}
 excluded={'404.html','_headers','_redirects'}
 extra={('/'+name):name for name in inv if name not in set(public.values())|excluded}
 assets=617 if mode=='baseline' else 665
 must(len(extra)==assets,'asset count')
 jobs=[(p,n,200) for p,n in sorted((public|extra).items())]+[(p,'404.html',404) for p in sorted(held|{'/phase-n-release-manifest.json'})]
 def check(job):
  p,n,want=job
  try:
   status,headers,body=http(origin,p)
   raw_digest=sha(body);e=[]
   html=(p in paths or p in held or p=='/phase-n-release-manifest.json')
   normalized=observed_body(origin,p,body,html);digest=sha(normalized)
   if status!=want:e.append('status '+str(status)+' != '+str(want))
   if (len(normalized),digest)!=inv[n]:e.append('content bytes drift after exact documented edge handling')
   if p in paths or p in held or p=='/phase-n-release-manifest.json':
    if headers.get('x-content-type-options')!='nosniff' or headers.get('x-frame-options')!='DENY' or 'content-security-policy-report-only' not in headers:e.append('essential headers drift')
   return {'path':p,'status':status,'sha256':digest,'bytes':len(normalized),'rawSha256':raw_digest,'rawBytes':len(body),'verifiedEdgeBeacon':html and origin==CANON,'failures':e}
  except Exception as e:return {'path':p,'failures':[str(e)[:300]]}
 rows=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
  for r in pool.map(check,jobs):
   rows.append(r)
   if len(rows)%250==0:print('exact HTTP',mode,len(rows),'/',len(jobs),'failures',sum(bool(x['failures']) for x in rows),flush=True)
 redirects=[]
 for line in (root/'_redirects').read_text().splitlines():
  parts=line.split()
  if len(parts)==3 and parts[2]=='308':
   p,d,_=parts;status,h,_=http(origin,p);actual=h.get('location','');u=urlsplit(actual)
   redirects.append({'path':p,'target':d,'status':status,'actual':actual,'pass':status==308 and u.path==d and not u.query and not u.fragment and (not u.netloc or u.netloc==urlsplit(origin).netloc)})
 fails=[r for r in rows if r['failures']]
 result={'origin':origin,'mode':mode,'source':m['candidateSha'],'payload':payload_hash(inv),'public':1018,'assets':assets,'held':25,'privateManifest':404,'observations':len(rows),'verifiedEdgeBeaconCount':sum(bool(r.get('verifiedEdgeBeacon')) for r in rows),'edgeBeaconSha256':EDGE_BEACON_SHA if origin==CANON else None,'redirects':redirects,'failures':fails,'pass':len(rows)==1044+assets and len(redirects)==4 and all(r['pass'] for r in redirects) and not fails and (origin!=CANON or sum(bool(r.get('verifiedEdgeBeacon')) for r in rows)==1044)}
 (out/'http.json').write_text(json.dumps(result,indent=2));(out/'http-rows.json').write_text(json.dumps(rows,separators=(',',':')))
 print(json.dumps(result)[:2500],flush=True)
 must(result['pass'],'HTTP exact live package failed')
 return result
async def run_browser(root,source,contract,origin,out,chromium,mode):
 spec=importlib.util.spec_from_file_location('qa',source/'scripts/qa-heritage-browser.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa);qa.ORIGIN=origin
 m=json.loads((root/'phase-n-release-manifest.json').read_text());held=set(m['deferredWithoutRedirect'])
 must(sha(contract.read_bytes())=='a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0','ad contract altered')
 expected=json.loads(contract.read_text());must(len(expected)==64,'ad route count')
 blocked=collections.Counter();allowed_external=0
 async def context(b,root,width=390,height=844):
  c=await b.new_context(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<700,has_touch=width<700,service_workers='block')
  async def guard(route):
   req=route.request
   if req.url.startswith(origin+'/') and req.method in ('GET','HEAD'):return await route.continue_()
   blocked[urlsplit(req.url).hostname or 'external']+=1
   return await route.abort()
  await c.route('**/*',guard); await c.add_init_script('('+qa.INIT+')()')
  return c,blocked
 qa.context=context
 jobs={(p,w) for p in (set(expected)| (set(qa.LAB) if mode=='candidate' else set())) for w in (390,1440)}
 q=asyncio.Queue()
 for row in sorted(jobs):q.put_nowait(row)
 rows=[];interactions=[];ga_proof=None
 async with qa.async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  async def worker():
   while not q.empty():
    try:p,w=q.get_nowait()
    except asyncio.QueueEmpty:break
    c,_=await context(b,root,w,844 if w<700 else 960)
    try:
     page=await c.new_page()
     if mode=='candidate':
      r=await qa.page_state(page,p,held,150)
     else:
      resp=await page.goto(origin+p,wait_until='load',timeout=30000)
      await page.wait_for_function('window.__carvistaStageGuardReady===true',timeout=15000)
      data=await page.evaluate("""()=>({canonical:document.querySelector('link[rel=canonical]')?.href,ads:[...document.querySelectorAll('a[href]')].filter(a=>/a8\\.net/i.test(a.href)).map(a=>({href:a.href,visible:!!a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'}))})""")
      r={'path':p,'ads':data['ads'],'failures':[] if resp.status==200 and data['canonical']==CANON+p else ['baseline canonical or HTTP']}
     if r.get('ads')!=expected.get(p,[]):r['failures'].append('ad href or visibility drift')
    except Exception as e:r={'path':p,'failures':[str(e)[:300]]}
    finally:await c.close()
    rows.append({**r,'width':w})
    if len(rows)%20==0:print('live browser',mode,len(rows),'/',len(jobs),flush=True)
  await asyncio.gather(*(worker() for _ in range(2)))
  if mode=='candidate':
   await qa.interactions(b,root,out)
   interactions=json.loads((out/'interactions.json').read_text())
   c,_=await context(b,root,390,844)
   try:
    page=await c.new_page()
    r=await qa.page_state(page,'/choose-two-vehicles.html',held,150);must(not r['failures'],'GA check page')
    await page.wait_for_selector('select[name=leftCar] option[value=voxy]',state='attached')
    await page.locator('select[name=leftCar]').select_option('voxy');await page.locator('select[name=rightCar]').select_option('noah')
    for side in ('left','right'):await page.locator(f'select[name={side}Generation]').select_option(index=1)
    await page.locator('#custom-compare button[type=submit]').click()
    await page.wait_for_function('document.querySelector("#custom-compare-result").innerText.length>100')
    entries=await page.evaluate('()=> (window.dataLayer||[]).map(x=>Object.values(x))')
    configured=any(len(e)>2 and e[0]=='config' and e[1]=='G-0KJP4GT8H8' and e[2].get('send_page_view') is True for e in entries)
    queued=any(len(e)>1 and e[0]=='event' and e[1]=='compare_custom_generations' for e in entries)
    ga_proof={'configuration':configured,'compare_event':queued,'blocked_ga_requests':blocked['www.googletagmanager.com'],'actual_ga_transmissions':0}
    must(configured and queued and ga_proof['blocked_ga_requests']>0 if origin==CANON else not configured and not queued,'canonical GA activation/isolation drift')
   finally:await c.close()
  await b.close()
 counts={str(w):sum(len(r.get('ads',[])) for r in rows if r['width']==w) for w in (390,1440)}
 result={'origin':origin,'mode':mode,'observations':len(rows),'ad_routes':64,'ads_per_width':counts,'interaction_checks':sum(len(r['checks']) for r in interactions),'ga_proof':ga_proof,'failures':[r for r in rows if r['failures']]+[r for r in interactions if r['failures']],'external_requests_blocked':dict(blocked),'external_requests_allowed':allowed_external,'real_ad_clicks':0}
 result['pass']=len(rows)==len(jobs) and counts=={'390':64,'1440':64} and not result['failures'] and (mode!='candidate' or result['interaction_checks']==28)
 (out/'browser.json').write_text(json.dumps(result,indent=2));(out/'browser-rows.json').write_text(json.dumps(rows,separators=(',',':')))
 print(json.dumps(result)[:2500],flush=True);must(result['pass'],'live browser check failed')
def main():
 p=argparse.ArgumentParser();p.add_argument('--stage',type=pathlib.Path,required=True);p.add_argument('--inventory',type=pathlib.Path,required=True);p.add_argument('--source',type=pathlib.Path,required=True);p.add_argument('--contract',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--chromium',required=True);p.add_argument('--mode',choices=['baseline','bridge','candidate'],required=True);p.add_argument('--http-only',action='store_true');p.add_argument('--loopback-port',type=int);a=p.parse_args()
 root=a.stage.resolve();out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
 inv=load_inventory(a.inventory,a.mode);must(inv==inventory(root),'local stage differs from officially fixed inventory')
 origin=CANON if not a.loopback_port else f'http://127.0.0.1:{a.loopback_port}'
 run_http(root,inv,origin,out,a.mode)
 if not a.http_only:asyncio.run(run_browser(root,a.source,a.contract,origin,out,a.chromium,a.mode))
if __name__=='__main__':main()

