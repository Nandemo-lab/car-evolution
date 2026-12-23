import asyncio,importlib.util,json
from pathlib import Path
from playwright.async_api import async_playwright
spec=importlib.util.spec_from_file_location('qa','candidate-src/scripts/qa-heritage-browser.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
async def main():
 root=Path('stage-locked-preview').resolve();paths=[x['path'] for x in json.load(open('evidence/locked-preview.json'))['routes']];results=[]
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  async def one(sub):
   c,_=await qa.context(b,root);p=await c.new_page()
   try:
    for path in sub:
     try:r=await qa.page_state(p,path,set(),100);results.append({'path':path,'kind':r['kind'],'failures':r['failures']+([] if r.get('kind') else ['missing design scope'])})
     except Exception as e:results.append({'path':path,'failures':[str(e)[:300]]})
   finally:await c.close()
  await asyncio.gather(*(one(paths[i::4]) for i in range(4)))
  await b.close()
 report={'scope':'locked design preview only, no release route modified','pages':len(results),'failures':sum(bool(r['failures']) for r in results),'rows':results}
 Path('evidence/locked-preview-browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(report)
asyncio.run(main())
