import asyncio, importlib.util, json, pathlib
spec=importlib.util.spec_from_file_location('qa',pathlib.Path('candidate/scripts/qa-heritage-browser.py'));qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
root=pathlib.Path('stage-v14').resolve();out=pathlib.Path('director-final-review');base=pathlib.Path('/workspace/scratch/1ad0d09a1f8b/carvista-release-d/stage-heritage-v5-pinned')
paths=['/','/cars/voxy.html','/choose-two-vehicles.html','/parking-clearance.html','/voxy-80-zenki-kouki.html','/car-tax-insurance-maintenance-budget.html','/cars/spacia.html']
async def main():
 rows=[]
 async with qa.async_playwright() as p:
  b=await p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  async def one(path,w,variant,r):
   c,net=await qa.context(b,r,w,844 if w<700 else 960);page=await c.new_page()
   try:
    s=await qa.page_state(page,path,set(),350)
    name=path.strip('/').replace('/','-').replace('.html','') or 'home'
    await page.screenshot(path=str(out/f'{variant}-{w}-{name}.png'))
    s.update({'variant':variant,'width':w,'blocked':sum(net.values())})
    rows.append(s)
   finally:await c.close()
  # 14 independent fresh screenshots + two narrow viewport tests, same content.
  for path in paths:
   for w in [390,1440]:
    await one(path,w,'v14',root)
  for path in ['/','/choose-two-vehicles.html','/parking-clearance.html']:
   await one(path,320,'v14',root)
  for path in ['/','/cars/voxy.html','/choose-two-vehicles.html','/parking-clearance.html']:
   await one(path,390,'v5',base)
  await b.close()
 (out/'fresh-screen-review.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 print('screens',len(rows),'failures',[(r['path'],r['width'],r['failures']) for r in rows if r['failures']])
asyncio.run(main())
