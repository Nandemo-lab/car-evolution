#!/usr/bin/env python3
"""Exercise GA4 canonical-host activation without sending a network request."""
import argparse, asyncio, importlib.util, json, pathlib
p=argparse.ArgumentParser();p.add_argument('stage',type=pathlib.Path);p.add_argument('source',type=pathlib.Path);p.add_argument('out',type=pathlib.Path);p.add_argument('--chromium',required=True);a=p.parse_args()
root=a.stage.resolve();a.out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('qa',a.source/'scripts/qa-heritage-browser.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
ID='G-0KJP4GT8H8'
async def main():
 results=[]
 async with qa.async_playwright() as p:
  b=await p.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless=True)
  for origin in ['https://carvista.jp','https://carvista.test']:
   qa.ORIGIN=origin
   c,blocked=await qa.context(b,root,390,844);page=await c.new_page()
   r=await qa.page_state(page,'/choose-two-vehicles.html',set(),350)
   assert not r['failures'],r
   await page.wait_for_selector('select[name=leftCar] option[value=voxy]',state='attached')
   await page.locator('select[name=leftCar]').select_option('voxy')
   await page.locator('select[name=rightCar]').select_option('noah')
   for side in ('left','right'):await page.locator(f'select[name={side}Generation]').select_option(index=1)
   await page.locator('#custom-compare button[type=submit]').click()
   await page.wait_for_function('document.querySelector("#custom-compare-result").innerText.length>100')
   data=await page.evaluate('()=>({entries:(window.dataLayer||[]).map(x=>Object.values(x)),scripts:[...document.scripts].map(x=>x.src).filter(x=>x.includes("googletagmanager.com"))})')
   conf=[e for e in data['entries'] if e[0]=='config']
   events=[e for e in data['entries'] if e[0]=='event']
   production=origin=='https://carvista.jp'
   if production:
    assert any(e[1]==ID and e[2].get('send_page_view') is True for e in conf),data
    assert any(e[1]=='compare_custom_generations' for e in events),data
    assert blocked['www.googletagmanager.com']>0,blocked
   else:assert not conf and not events and blocked['www.googletagmanager.com']==0,data
   results.append({'origin':origin,'measurement_configured':bool(conf),'compare_event_queued':any(e[1]=='compare_custom_generations' for e in events),'external_requests_blocked':dict(blocked),'external_requests_allowed':0,'real_ad_clicks':0})
   await c.close()
  await b.close()
 a.out.write_text(json.dumps({'pass':True,'simulated_canonical_host':True,'actual_network_traffic':0,'results':results},indent=2)+'\n')
 print(json.dumps(results))
asyncio.run(main())
