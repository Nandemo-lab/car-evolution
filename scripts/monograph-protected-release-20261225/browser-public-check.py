#!/usr/bin/env python3
"""POST-approval verification, no external ad/analytics requests or real ad clicks.
Use exact already reconstructed assets as local DOM reference; compare live DOM."""
import argparse, json, mimetypes, pathlib, sys
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright
P=pathlib.Path
ORIGIN='https://carvista.jp'
def must(v,msg):
 if not v:raise RuntimeError(msg)
def main():
 a=argparse.ArgumentParser();a.add_argument('root',type=P);a.add_argument('contract',type=P);a.add_argument('output',type=P);a.add_argument('--live-owner-approved',action='store_true');a.add_argument('--local-rehearsal',action='store_true');a.add_argument('--chromium');q=a.parse_args()
 must(q.live_owner_approved != q.local_rehearsal,'choose exactly one explicit postrelease or local rehearsal mode')
 must(not q.chromium or q.local_rehearsal,'custom Chromium only in local rehearsal')
 contract=json.loads(q.contract.read_text());must(contract['receiptCount']==64,'ad receipt count')
 slots=[]
 for key,size in [('usedCarSearch',48),('valuation',12),('insuranceQuote',4)]:
  rec=contract['programs'][key]
  must(rec['state']=='verified-active' and rec['materialIdentityMatch'] and rec['submittedPathMatch'] and len(rec['registeredPaths'])==size,'contract drift')
  slots.extend((key,path) for path in rec['registeredPaths'])
 must(len(set(path for _,path in slots))==64,'ad route duplicate')
 root=q.root.resolve();inventory={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()}
 must('phase-n-release-manifest.json' not in inventory,'private metadata')
 allowed=inventory-{'_headers','_redirects'}
 counts={'ad':0,'ui':0,'externalNetworkAllowed':0,'realAdClicks':0}
 def context(b,w,live):
  c=b.new_context(viewport={'width':w,'height':844 if w<500 else 960},has_touch=w<500,is_mobile=w<500,service_workers='block')
  def route(r):
   u=urlsplit(r.request.url); n=unquote(u.path).lstrip('/') or 'index.html'
   if u.scheme!='https' or u.netloc!='carvista.jp' or u.query or u.fragment or r.request.method!='GET' or n not in allowed:
    return r.abort()
   if live:return r.continue_()
   f=root/n;return r.fulfill(status=200,body=f.read_bytes(),content_type=mimetypes.guess_type(n)[0] or 'application/octet-stream')
  c.route('**/*',route)
  if hasattr(c,'route_web_socket'):c.route_web_socket('**/*',lambda ws:ws.close())
  return c
 def visit(page,path):
  err=[];h=lambda e:err.append(str(e));page.on('pageerror',h)
  try:
   res=page.goto(ORIGIN+path,wait_until='domcontentloaded',timeout=30000)
   must(res and res.status==200,'browser HTTP')
   page.wait_for_function('window.__carvistaStageGuardReady===true',timeout=12000)
   return err,h
  except Exception:page.remove_listener('pageerror',h);raise
 def ad_snapshot(page,key,path):
  errors,h=visit(page,path)
  try:
   sel='[data-managed-program="'+key+'"]'+(',[data-referral="valuation"]' if key=='valuation' else '')
   loc=page.locator(sel);loc.first.wait_for(state='visible',timeout=15000);must(loc.count()==1,'ad placement count')
   data=loc.evaluate('''node=>({program:node.getAttribute('data-managed-program')||node.getAttribute('data-referral'),partner:node.getAttribute('data-partner'),anchors:[...node.querySelectorAll('a[href]')].map(x=>({href:x.getAttribute('href'),visible:x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0})),pixels:[...node.querySelectorAll('img[src]')].map(x=>x.getAttribute('src')),disclosure:!!(node.previousElementSibling?.textContent||'').includes('PR・広告')||((node.parentElement?.textContent||'').includes('PR・広告')),width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})''')
   must(data['program']==key and len(data['anchors'])==1 and data['anchors'][0]['visible'] and data['anchors'][0]['href'].startswith('https://px.a8.net/') and len(data['pixels'])>=1 and data['disclosure'] and data['scroll']<=data['width']+2 and not errors,'ad DOM, disclosure or overflow')
   return data
  finally:page.remove_listener('pageerror',h)
 def ui_snapshot(page,path):
  errors,h=visit(page,path)
  try:
   page.wait_for_timeout(350)
   d=page.evaluate('''()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,main:!!document.querySelector('main'),monograph:!!document.querySelector('link[href="/carvista-monograph.css"]'),loader:!!document.querySelector('script[src="/carvista-loader.js"]'),title:document.title,shortcuts:[...document.querySelectorAll('a[href="#year-finder"],a[href="#maker-filter"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getAttribute('href')),broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0&&i.currentSrc.startsWith('https://carvista.jp/')).length})''')
   must(d['main'] and d['monograph'] and d['loader'] and d['title'] and not d['broken'] and d['scroll']<=d['width']+2 and not errors,'UI guard or render mismatch')
   if path=='/':must(set(d['shortcuts'])=={'#year-finder','#maker-filter'},'home shortcuts')
   return d
  finally:page.remove_listener('pageerror',h)
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'],**({'executable_path':q.chromium} if q.chromium else {}))
  for w in (375,390,430,1440):
   local=context(b,w,False);live=context(b,w,True) if q.live_owner_approved else None;l=local.new_page();r=live.new_page() if live else None
   try:
    for path in ('/','/cars/voxy.html','/cars/n-box.html','/cars/spacia.html','/serena-c27-zenki-kouki.html','/choose-two-vehicles.html','/noah-voxy-90-used-check.html'):
     x=ui_snapshot(l,path);y=ui_snapshot(r,path) if r else x;must(x['title']==y['title'] and x['shortcuts']==y['shortcuts'],'live UI reference mismatch');counts['ui']+=1
    if w in (390,1440):
     for key,path in slots:
      x=ad_snapshot(l,key,path);y=ad_snapshot(r,key,path) if r else x
      for k in ('program','partner','anchors','pixels','disclosure'):must(x[k]==y[k],'live ad reference mismatch')
      counts['ad']+=1
   finally:
    local.close()
    if live:live.close()
  b.close()
 must(counts['ad']==128 and counts['ui']==28,'incomplete observations')
 result={'status':'LIVE_BROWSER_PASS' if q.live_owner_approved else 'LOCAL_BROWSER_REHEARSAL_PASS',**counts};q.output.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
if __name__=='__main__':
 try:main()
 except Exception as e:
  print('HOLD: production browser check failed: '+(str(e) if type(e) is RuntimeError else type(e).__name__),file=sys.stderr);sys.exit(2)
