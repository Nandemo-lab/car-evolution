import asyncio,importlib.util,json,statistics
from pathlib import Path
from playwright.async_api import async_playwright
spec=importlib.util.spec_from_file_location('qa','candidate-src/scripts/qa-heritage-browser.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
paths=[r['path'] for r in json.load(open('evidence/mobile-rows.json')) if r['cls']>0.1]+['/cars/voxy.html','/choose-two-vehicles.html']
async def main():
 rows=[]
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for rep in range(2):
   for path in paths:
    variants=[('baseline','stage-baseline'),('D','stage-heritage')]
    if rep%2:variants.reverse()
    for var,root in variants:
     c,_=await qa.context(b,Path(root).resolve())
     await c.add_init_script("""window.__shiftDetails=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__shiftDetails.push({value:e.value,sources:e.sources.map(s=>({tag:s.node?.tagName,id:s.node?.id,cls:typeof s.node?.className==='string'?s.node.className:'',prev:s.previousRect,current:s.currentRect}))})}).observe({type:'layout-shift',buffered:true})""")
     p=await c.new_page()
     try:
      r=await qa.page_state(p,path,set(),400);detail=await p.evaluate('window.__shiftDetails');rows.append({'path':path,'rep':rep+1,'variant':var,'cls':r['cls'],'lcp':r['lcp'],'failures':r['failures'],'shift_details':detail})
     except Exception as e:rows.append({'path':path,'rep':rep+1,'variant':var,'failures':[str(e)[:300]]})
     finally:await c.close()
    print(rep+1,path,[(x.get('variant'),x.get('cls'),x.get('lcp')) for x in rows[-2:]],flush=True)
  await b.close()
 summary={}
 for path in paths:
  summary[path]={}
  for v in ['baseline','D']:
   z=[r for r in rows if r['path']==path and r['variant']==v and 'cls' in r]
   summary[path][v]={'max_cls':max(x['cls'] for x in z) if z else None,'median_lcp_ms':statistics.median(x['lcp'] for x in z) if z else None}
 Path('evidence/cls-retest.json').write_text(json.dumps({'scope':'sequential fresh contexts; 390px; 2 alternating pairs; local file-backed routes','rows':rows,'summary':summary},ensure_ascii=False,indent=2))
 print('done',summary,flush=True)
asyncio.run(main())
