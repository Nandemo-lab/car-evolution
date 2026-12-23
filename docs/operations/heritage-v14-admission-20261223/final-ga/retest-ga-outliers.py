import importlib.util,json,asyncio,statistics
from pathlib import Path
spec=importlib.util.spec_from_file_location('qa',Path('candidate/scripts/qa-heritage-browser.py'));qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
base=Path('/workspace/scratch/1ad0d09a1f8b/carvista-release-d/stage-heritage-v5-pinned').resolve()
root=Path('stage-v14-ga').resolve();out=Path('director-final-review/ga-browser');data=[json.loads(l) for l in (out/'final-sweep-rows.jsonl').read_text().splitlines()]
r={(x['width'],x['path']):x for x in data}
outliers=[(w,p,x.get('cls',0),x.get('lcp',0)) for (w,p),x in r.items() if (x.get('cls') or 0)>.1 or (x.get('lcp') or 0)>2500 or not x.get('lcp')]
async def run():
 rows=[]
 async with qa.async_playwright() as p:
  b=await p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  try:
   for w,path,cls,lcp in outliers:
    variants=[('ga',root)]
    if cls>.1:variants=[('v5',base),('offline-v14',Path('stage-v14').resolve()),('ga',root),('ga-repeat',root)]
    for var,r in variants:
     c,_=await qa.context(b,r,w,844 if w==390 else 960);page=await c.new_page()
     try:
      s=await qa.page_state(page,path,set(),400)
      row={'width':w,'path':path,'variant':var,'sweep_cls':cls,'sweep_lcp':lcp,'lcp':s['lcp'],'cls':s['cls'],'failures':s['failures']}
     except Exception as e:row={'width':w,'path':path,'variant':var,'failures':[str(e)[:350]]}
     finally:await c.close()
     rows.append(row)
     (out/'outlier-retest-rows.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    if len(rows)%10==0:print('retest observations',len(rows),'of',len(outliers)+36,flush=True)
  finally:await b.close()
 result={'original_outliers':len(outliers),'observations':len(rows),'failures':[r for r in rows if r['failures']],'remaining_ga_cls_gt_0_1':[r for r in rows if r['variant'].startswith('ga') and r.get('cls',0)>.1],'remaining_ga_lcp_gt_2500':[r for r in rows if r['variant'].startswith('ga') and r.get('lcp',0)>2500]}
 (out/'outlier-retest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False),flush=True)
asyncio.run(run())
