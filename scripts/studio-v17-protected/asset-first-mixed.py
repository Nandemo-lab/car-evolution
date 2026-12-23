#!/usr/bin/env python3
"""Cross-version browser/HTTP harness, using only actual local Wrangler Workers."""
import argparse,asyncio,json,pathlib,threading,urllib.request,urllib.error,subprocess,sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
HERE=pathlib.Path(__file__).parent
CONTRACT=json.loads((HERE/'asset-first-contract.json').read_text())
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
def start_proxy(port,html_port,asset_port):
 class Proxy(BaseHTTPRequestHandler):
  def do_GET(self):
   path=urlsplit(self.path).path
   target=html_port if path=='/' or path.endswith('.html') else asset_port
   op=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
   req=urllib.request.Request('http://127.0.0.1:'+str(target)+self.path,headers={'Accept-Encoding':'identity'})
   try:r=op.open(req,timeout=20)
   except urllib.error.HTTPError as e:r=e
   with r:
    body=r.read();self.send_response(r.status)
    for k,v in r.headers.items():
     if k.lower() not in ('content-length','transfer-encoding','connection','server','date'):self.send_header(k,v)
    self.send_header('Content-Length',str(len(body)));self.end_headers()
    self.wfile.write(body)
  def log_message(self,*args):pass
 server=ThreadingHTTPServer(('127.0.0.1',port),Proxy)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 return server
async def old_smoke(origin,chromium,source):
 paths=['/'+r[0] for r in CONTRACT['changedHTML']]
 rows=[]; blocked=0
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for w in (390,1440):
   ctx=await b.new_context(viewport={'width':w,'height':844 if w==390 else 960},device_scale_factor=1,is_mobile=w<700,has_touch=w<700,service_workers='block')
   async def guard(route):
    nonlocal blocked
    if route.request.url.startswith(origin+'/') and route.request.method in ('GET','HEAD'):return await route.continue_()
    blocked+=1;return await route.abort()
   await ctx.route('**/*',guard)
   async def check(path):
    page=await ctx.new_page();e=[]
    try:
     res=await page.goto(origin+path,wait_until='load',timeout=30000)
     await page.wait_for_function("document.querySelector('#hero-image')?.naturalWidth>0 && document.querySelector('#hero-title')?.textContent.trim().length>0",timeout=15000)
     info=await page.evaluate("""()=>({image:document.querySelector('#hero-image').currentSrc,natural:document.querySelector('#hero-image').naturalWidth,canonical:document.querySelector('link[rel=canonical]')?.href,overflow:document.documentElement.scrollWidth>innerWidth+1})""")
     if res.status!=200 or info['natural']<=0 or info['canonical']!='https://carvista.jp'+path or info['overflow']:e.append(str(info))
    except Exception as err:e.append(str(err)[:300])
    finally:await page.close()
    return {'path':path,'width':w,'failures':e}
   for i in range(0,len(paths),4):rows.extend(await asyncio.gather(*(check(x) for x in paths[i:i+4])))
   await ctx.close()
  await b.close()
 return {'observations':len(rows),'pass':len(rows)==86 and all(not r['failures'] for r in rows),'externalRequestsBlocked':blocked,'actualExternalRequests':0,'rows':rows}
def main():
 p=argparse.ArgumentParser();p.add_argument('candidate',type=pathlib.Path);p.add_argument('chromium');p.add_argument('output',type=pathlib.Path);a=p.parse_args()
 a.output.mkdir(parents=True,exist_ok=True)
 scenarios=[('bridge-html-baseline-assets',8764,8765,8763),('baseline-html-bridge-assets',8767,8763,8765),('bridge-html-candidate-assets',8768,8765,8766),('candidate-html-bridge-assets',8769,8766,8765)]
 servers=[];summary=[]
 try:
  for label,port,h,j in scenarios:
   srv=start_proxy(port,h,j);servers.append(srv);origin='http://127.0.0.1:'+str(port)
   if label=='candidate-html-bridge-assets':
    out=a.output/(label+'.json')
    subprocess.run([sys.executable,str(a.candidate/'scripts/verify-vehicle-hero-browser.py'),'--source',str(a.candidate),'--origin',origin,'--chromium',a.chromium,'--output',str(out),'--widths','390','1440','--screenshots',str(a.output/'mixed-screenshots')],check=True)
    result=json.loads(out.read_text())
   else:
    result=asyncio.run(old_smoke(origin,a.chromium,a.candidate))
    (a.output/(label+'.json')).write_text(json.dumps(result,indent=2))
   summary.append({'scenario':label,'pass':result['pass'],'observations':result['observations'],'external':result['actualExternalRequests']})
   print(summary[-1],flush=True)
   if not result['pass'] or result['observations']!=86 or result['actualExternalRequests']!=0:raise ValueError('cross-version browser failure')
  (a.output/'mixed-summary.json').write_text(json.dumps({'pass':True,'scenarios':summary,'total':344,'actualExternalRequests':0},indent=2))
 finally:
  for s in servers:s.shutdown();s.server_close()
if __name__=='__main__':main()
