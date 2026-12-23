import asyncio,importlib.util,json,pathlib,statistics
p=pathlib.Path('candidate/scripts/qa-heritage-browser.py');s=importlib.util.spec_from_file_location('qa',p);qa=importlib.util.module_from_spec(s);s.loader.exec_module(qa)
roots={'v5':pathlib.Path('/workspace/scratch/1ad0d09a1f8b/carvista-release-d/stage-heritage-v5-pinned').resolve(),'offline-v14':pathlib.Path('stage-v14').resolve(),'ga':pathlib.Path('stage-v14-ga').resolve()}
async def main():
 rows=[]
 async with qa.async_playwright() as p:
  b=await p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for i in range(3):
   for v in list(roots)[::(-1 if i%2 else 1)]:
    c,_=await qa.context(b,roots[v],390,844);page=await c.new_page();r=await qa.page_state(page,'/cars/prius.html',set(),500);await c.close()
    rows.append({'variant':v,'run':i+1,'lcp':r['lcp'],'cls':r['cls'],'failures':r['failures']})
  await b.close()
 out={'scope':'isolated quiet local Chromium','rows':rows,'medians':{v:statistics.median(r['lcp'] for r in rows if r['variant']==v) for v in roots},'failures':[r for r in rows if r['failures']]}
 pathlib.Path('director-final-review/ga-browser/prius-retest.json').write_text(json.dumps(out,indent=2));print(json.dumps(out))
asyncio.run(main())
