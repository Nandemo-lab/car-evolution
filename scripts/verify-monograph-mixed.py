#!/usr/bin/env python3
"""Exercise exact old/new HTML against both union asset inventories. Offline browser."""
import argparse,json,mimetypes,pathlib,re
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('composed',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);p.add_argument('--chromium',required=True);a=p.parse_args();root=a.composed.resolve();rows=[]
paths=['/','/index.html','/cars/voxy.html','/cars/n-box.html','/cars/spacia.html','/serena-c27-zenki-kouki.html','/choose-two-vehicles.html','/noah-voxy-90-used-check.html']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage'])
 for htmlKind,assetsKind in [('bridge','bridge'),('bridge','final'),('final','bridge'),('final','final')]:
  for w in [375,390,430,1440]:
   c=b.new_context(viewport={'width':w,'height':844 if w<500 else 960},has_touch=w<500,is_mobile=w<500,service_workers='block');errors=[];missing=[];blocked=set()
   def route(r):
    u=urlsplit(r.request.url)
    if u.netloc!='carvista.jp':blocked.add(u.netloc);return r.abort()
    name=unquote(u.path).lstrip('/') or 'index.html';folder=htmlKind if name.endswith('.html') else assetsKind;file=root/folder/name
    if not file.is_file():missing.append(name);return r.fulfill(status=404,body=(root/folder/'404.html').read_bytes(),content_type='text/html')
    return r.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
   c.route('**/*',route);page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
   for path in paths:
    errors.clear();missing.clear()
    try:
     res=page.goto('https://carvista.jp'+path,wait_until='domcontentloaded',timeout=30000);page.wait_for_timeout(250)
     data=page.evaluate('''()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,guard:window.__carvistaStageGuardReady===true,main:!!document.querySelector('main'),monograph:!!document.querySelector('link[href="/carvista-monograph.css"]'),loader:!!document.querySelector('script[src="/carvista-loader.js"]'),title:document.title,shortcuts:[...document.querySelectorAll('a[href="#year-finder"],a[href="#maker-filter"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getAttribute('href')),brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0).map(i=>i.currentSrc).filter(u=>u.startsWith('https://carvista.jp/'))})''')
     ok=res.status==200 and data['guard'] and data['main'] and bool(data['title']) and not errors and not missing and not data['brokenImages'] and data['scroll']<=data['width']+2 and data['monograph']==(htmlKind=='final') and data['loader']==(htmlKind=='final')
     if htmlKind=='final' and path in ('/','/index.html'):ok=ok and set(data['shortcuts'])=={'#year-finder','#maker-filter'}
     row=dict(html=htmlKind,assets=assetsKind,viewport=w,path=path,pass_=ok,errors=list(errors),missing=list(missing),**data)
    except Exception as e:row=dict(html=htmlKind,assets=assetsKind,viewport=w,path=path,pass_=False,error=str(e))
    rows.append(row)
   c.close();print(htmlKind,assetsKind,w,sum(r['pass_'] for r in rows),len(rows),flush=True)
 b.close()
a.output.write_text(json.dumps({'passed':sum(r['pass_'] for r in rows),'total':len(rows),'failures':[r for r in rows if not r['pass_']],'externalTrafficBlocked':True,'rows':rows},ensure_ascii=False,indent=2));assert all(r['pass_'] for r in rows)
