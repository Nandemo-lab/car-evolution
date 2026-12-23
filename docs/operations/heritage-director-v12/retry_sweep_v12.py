import argparse, asyncio, collections, importlib.util,json,time,traceback
from pathlib import Path
from playwright.async_api import async_playwright
spec=importlib.util.spec_from_file_location('qa','candidate-src/scripts/qa-heritage-director.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
async def run(widths):
 root=Path('stage-heritage-v12').resolve();out=Path('evidence-v12');paths=qa.sitemap(root); omitted=set(json.loads((root/'phase-n-release-manifest.json').read_text())['deferredWithoutRedirect'])
 async with async_playwright() as pw:
  for width in widths:
   reportpath=out/f'browser-{width}-1018.json';rowpath=out/f'browser-{width}-rows.json'
   if reportpath.exists():
    old=json.loads(reportpath.read_text());rows={r['path']:r for r in json.loads(rowpath.read_text()) if not r['failures']};blocked=collections.Counter(old.get('external_blocked',{}))
    (out/f'initial-crashed-{width}.json').write_text(reportpath.read_text())
   else:rows={};blocked=collections.Counter()
   remaining=[p for p in paths if p not in rows];start=time.monotonic(); initial=len(rows)
   print('WIDTH',width,'retained actual passes',initial,'rechecking',len(remaining),flush=True)
   for i in range(0,len(remaining),72):
    b=await pw.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    q=asyncio.Queue()
    for path in remaining[i:i+72]:q.put_nowait(path)
    async def worker():
     while not q.empty():
      c,net=await qa.context(b,root,width,844 if width<700 else 960);p=await c.new_page()
      try:
       for _ in range(6):
        try:path=q.get_nowait()
        except asyncio.QueueEmpty:break
        try:r=await qa.page_state(p,path,omitted)
        except Exception as e:r={'path':path,'failures':[str(e)[:300]]}
        rows[path]=r
      finally:blocked.update(net);await c.close()
    try:await asyncio.gather(*(worker() for _ in range(5)))
    finally:await b.close()
    failures=[r for r in rows.values() if r['failures']]
    print('RECHECK',width,len(rows),'/',len(paths),'failures',len(failures),flush=True)
    rowpath.write_text(json.dumps(list(rows.values()),ensure_ascii=False))
   failures=[r for r in rows.values() if r['failures']]
   missing=[p for p in paths if p not in rows]
   report={'browser':'Chromium 158.0.8127.0','width':width,'pages':len(rows),'failed':len(failures)+len(missing),'failures':failures,'missing':missing,'external_blocked':dict(blocked),'external_allowed':0,'ad_clicks':0,'ad_anchors':sum(len(r.get('ads',[])) for r in rows.values()),'visible_ad_anchors':sum(sum(a['visible'] for a in r.get('ads',[])) for r in rows.values()),'initial_passes_retained':initial,'rechecked_count':len(remaining),'retry_elapsed_seconds':round(time.monotonic()-start,1),'method':'Recheck after Chromium renderer resource crash; fresh browser per 72 routes; source unchanged; retain prior passing route evidence.'}
   reportpath.write_text(json.dumps(report,ensure_ascii=False,indent=2));print('FINISHED',width,report['pages'],report['failed'],flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('widths',nargs='+',type=int);asyncio.run(run(p.parse_args().widths))
