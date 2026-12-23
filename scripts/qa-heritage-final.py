#!/usr/bin/env python3
"""Bounded isolated real-browser sweep, persisted per route.
Reuse only a successful previous observation of byte-identical HTML and
an identical non-HTML payload except the home-specific CSS/JS alias and
stage manifest. Retest all changed, missing and previously crashed pages.
Never issue a real external or affiliate request.
"""
import argparse,asyncio,collections,hashlib,importlib.util,json,time
from pathlib import Path
from urllib.parse import urlsplit
spec=importlib.util.spec_from_file_location('qa',Path(__file__).with_name('qa-heritage-browser.py'))
qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def rel(r):return r.lstrip('/') or 'index.html'
async def run(args):
 root=args.candidate.resolve();output=args.output.resolve();output.mkdir(exist_ok=True,parents=True)
 paths=qa.sitemap(root);omitted=set(json.loads((root/'phase-n-release-manifest.json').read_text())['deferredWithoutRedirect'])
 q=asyncio.Queue();rows={};reused=0;fresh=0;log=output/'final-sweep-rows.jsonl'
 if log.exists():
  for line in log.read_text().splitlines():
   try:
    r=json.loads(line)
    if not r['failures'] and r.get('html_sha256')==sha(root/rel(r['path'])):rows[(r['width'],r['path'])]=r
   except Exception:pass
 baseline=args.prior.resolve() if args.prior else None
 if baseline:
  # All non-HTML assets other than main bundle aliases and manifest must match
  # before reuse can be applied to any route. A changed home HTML is never reused.
  def inventory(d):
   return {str(p.relative_to(d)):sha(p) for p in d.rglob('*') if p.is_file() and not p.name.endswith('.html') and p.name!='phase-n-release-manifest.json' and not (p.parent.name=='assets' and p.name.startswith('main-') and p.suffix in ('.js','.css'))}
  assert inventory(baseline)==inventory(root),'shared assets changed: reuse prohibited'
  for w in (390,1440):
   ledger=args.prior_evidence/f'sweep-{w}-rows.json'
   if not ledger.exists():continue
   for r in json.loads(ledger.read_text()):
    path=r['path']
    if path in paths and not r['failures'] and sha(root/rel(path))==sha(baseline/rel(path)) and (w,path) not in rows:
     rows[(w,path)]={**r,'width':w,'provenance':'prior byte-identical stage','html_sha256':sha(root/rel(path))};reused+=1
 for w in (390,1440):
  for path in paths:
   if (w,path) not in rows:q.put_nowait((w,path))
 print(f'reuse {reused}; retained {len(rows)}; fresh jobs {q.qsize()}',flush=True)
 blocked=collections.Counter();start=time.monotonic()
 with log.open('a') as f:
  for r in rows.values():
   if r.get('provenance')=='prior byte-identical stage':f.write(json.dumps(r,ensure_ascii=False)+'\n')
  f.flush()
  async with qa.async_playwright() as p:
   async def worker():
    nonlocal fresh
    browser=None;context=None;page=None;net=None;last_width=None;batch=0
    async def close():
     nonlocal browser,context,page,net,last_width,batch
     if net:blocked.update(net)
     if context:
      try:await context.close()
      except:pass
     if browser:
      try:await browser.close()
      except:pass
     browser=context=page=net=None;last_width=None;batch=0
    async def ensure(width):
     nonlocal browser,context,page,net,last_width,batch
     if not browser or not browser.is_connected() or last_width!=width or batch>=35:
      await close()
      browser=await p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
      context,net=await qa.context(browser,root,width,844 if width<700 else 960)
      page=await context.new_page();last_width=width
    try:
     while True:
      try:w,path=q.get_nowait()
      except asyncio.QueueEmpty:break
      for attempt in range(3):
       try:
        await ensure(w)
        r=await qa.page_state(page,path,omitted,settle=60);batch+=1
        break
       except Exception as e:
        r={'path':path,'failures':[str(e)[:350]]}
        await close()
        if attempt<2:await asyncio.sleep(.3)
      row={**r,'width':w,'provenance':'fresh Chromium','html_sha256':sha(root/rel(path))}
      rows[(w,path)]=row;f.write(json.dumps(row,ensure_ascii=False)+'\n');f.flush();fresh+=1;q.task_done()
      if fresh%50==0:print(f'fresh {fresh}; total {len(rows)}/{len(paths)*2}; failures {sum(bool(x["failures"]) for x in rows.values())}',flush=True)
    finally:await close()
   await asyncio.gather(*(worker() for _ in range(args.workers)))
 result={'public_paths':len(paths),'expected_observations':len(paths)*2,'observations':len(rows),'reused_byte_identical_successes':reused,'fresh_observations_this_run':fresh,'external_aborted_this_run':dict(blocked),'external_allowed':0,'ad_clicks':0,'elapsed_seconds':round(time.monotonic()-start,1),'by_width':{}}
 for w in (390,1440):
  rr=[r for (width,path),r in rows.items() if width==w];fails=[r for r in rr if r['failures']]
  result['by_width'][str(w)]={'pages':len(rr),'failed':len(fails),'failures':fails,'advertising_anchors':sum(len(r.get('ads',[])) for r in rr),'advertising_anchors_visible':sum(sum(a['visible'] for a in r.get('ads',[])) for r in rr)}
 result['pass']=len(rows)==len(paths)*2 and all(not x['failed'] for x in result['by_width'].values())
 (output/'final-sweep-summary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print(json.dumps(result,ensure_ascii=False)[:5000],flush=True)
 if not result['pass']:raise SystemExit(1)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('candidate',type=Path);p.add_argument('output',type=Path);p.add_argument('--prior',type=Path);p.add_argument('--prior-evidence',type=Path);p.add_argument('--workers',type=int,default=3);p.add_argument('--chromium',default='/tmp/chromium');asyncio.run(run(p.parse_args()))
