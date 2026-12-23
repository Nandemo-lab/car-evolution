#!/usr/bin/env python3
"""Mixed A/B/C static responses: actual Chromium, no write/no external reads.
Bridge keeps A's HTML and all A+C assets. All eventual C HTML is tested
with B assets before credentials are made available."""
import argparse,asyncio,functools,json,pathlib,subprocess,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import unquote,urlsplit
from playwright.async_api import async_playwright
def start(port,html_root,asset_root):
 class Handler(SimpleHTTPRequestHandler):
  def translate_path(self,path):
   path=unquote(urlsplit(path).path)
   if path=='/':path='/index.html'
   root=html_root if path.endswith('.html') else asset_root
   clean=pathlib.PurePosixPath(path.lstrip('/'))
   if '..' in clean.parts:raise ValueError('unsafe mixed request')
   return str(root/clean)
  def log_message(self,*args):pass
 s=ThreadingHTTPServer(('127.0.0.1',port),Handler)
 threading.Thread(target=s.serve_forever,daemon=True).start();return s
async def old_smoke(origin,chromium):
 rows=[]
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for w in (390,1440):
   ctx=await b.new_context(viewport={'width':w,'height':844 if w==390 else 960},device_scale_factor=1,is_mobile=w<700,has_touch=w<700,service_workers='block')
   async def guard(r):
    if r.request.url.startswith(origin+'/') and r.request.method in ('GET','HEAD'):await r.continue_()
    else:await r.abort()
   await ctx.route('**/*',guard)
   for path in ('/','/cars/n-box.html','/cars/spacia.html'):
    page=await ctx.new_page();failures=[]
    try:
     resp=await page.goto(origin+path,wait_until='load',timeout=30000)
     assert resp.status==200
     if path=='/':
      imgs=page.locator('#maker-groups .mini-card:not(.mini-card--soon) img')
      await imgs.evaluate_all("(els)=>els.forEach(i=>i.loading='eager')")
      await page.wait_for_function("()=>[...document.querySelectorAll('#maker-groups .mini-card:not(.mini-card--soon) img')].length===43&&[...document.querySelectorAll('#maker-groups .mini-card:not(.mini-card--soon) img')].every(i=>i.complete&&i.naturalWidth>0)",timeout=20000)
      assert await imgs.count()==43
     else:await page.wait_for_function("()=>document.querySelector('#hero-image')?.naturalWidth>0&&document.querySelector('#hero-title')?.textContent.trim().length>0",timeout=15000)
    except Exception as e:failures.append(str(e)[:300])
    finally:await page.close()
    rows.append({'path':path,'width':w,'failures':failures})
   await ctx.close()
  await b.close()
 return {'pass':len(rows)==6 and all(not x['failures'] for x in rows),'observations':len(rows),'rows':rows,'actualExternalRequests':0}
def main():
 p=argparse.ArgumentParser();p.add_argument('root',type=pathlib.Path);p.add_argument('source',type=pathlib.Path);p.add_argument('chromium');p.add_argument('out',type=pathlib.Path);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 S=lambda name:a.root/(name+'-stage')
 scenarios=[('bridge-html-baseline-assets',8764,S('bridge'),S('baseline')),('baseline-html-bridge-assets',8767,S('baseline'),S('bridge')),('bridge-html-candidate-assets',8768,S('bridge'),S('candidate')),('candidate-html-bridge-assets',8769,S('candidate'),S('bridge'))]
 summary=[]
 for name,port,h,s in scenarios:
  server=start(port,h,s);origin='http://127.0.0.1:'+str(port)
  try:
   if name!='candidate-html-bridge-assets':
    r=asyncio.run(old_smoke(origin,a.chromium));(a.out/(name+'.json')).write_text(json.dumps(r,indent=2));assert r['pass'],name;summary.append({'scenario':name,'pass':True,'observations':6})
   else:
    subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name('browser-catalogue.py')),'--source',str(a.source),'--origin',origin,'--chromium',a.chromium,'--output',str(a.out/'mixed-catalogue.json'),'--screenshots',str(a.out/'mixed-cards'),'--widths','390','1440'],check=True)
    subprocess.run([sys.executable,str(a.source/'scripts/verify-vehicle-hero-browser.py'),'--source',str(a.source),'--origin',origin,'--chromium',a.chromium,'--output',str(a.out/'mixed-detail.json'),'--screenshots',str(a.out/'mixed-details'),'--widths','390','1440'],check=True)
    r=json.loads((a.out/'mixed-catalogue.json').read_text());d=json.loads((a.out/'mixed-detail.json').read_text());assert r['pass'] and d['pass'] and r['observations']==172 and d['observations']==86
    summary.append({'scenario':name,'pass':True,'observations':258})
  finally:server.shutdown();server.server_close()
  print(summary[-1],flush=True)
 result={'pass':True,'scenarios':summary,'total':276,'actualExternalRequests':0,'publicationPerformed':False}
 (a.out/'mixed-summary.json').write_text(json.dumps(result,indent=2)+'\n')
if __name__=='__main__':main()
