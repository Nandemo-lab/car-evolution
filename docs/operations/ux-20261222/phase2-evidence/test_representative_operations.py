#!/usr/bin/env python3
"""Targeted hydrated vehicle and simulator operations, same offline route guard."""
import asyncio,argparse,json
from pathlib import Path
import audit_browser as browser

async def one(browser_instance,root,variant,out):
 ctx,p,net=await browser.open_context(browser_instance,root,390,844)
 result={'variant':variant}
 try:
  await browser.navigate(p,'/cars/voxy.html',250)
  buttons=p.locator('#timeline .timeline-item:not([disabled])')
  assert await buttons.count()>=2
  prior=await p.locator('#detail-title').inner_text()
  chosen=buttons.first
  await chosen.click()
  await p.wait_for_function('(prior)=>document.querySelector("#detail-title").textContent.trim()!==prior',arg=prior,timeout=5000)
  car={'generation_selected':await chosen.get_attribute('aria-current')=='true',
       'prior_title':prior,'new_title':await p.locator('#detail-title').inner_text()}
  nav=p.locator('.cv-ux-vehicle-actions a')
  hrefs=await nav.evaluate_all('(xs)=>xs.map(x=>x.getAttribute("href"))')
  car['quick_links']=hrefs
  car['quick_links_all_targets_present']=await p.evaluate('(xs)=>xs.every(x=>document.getElementById(x.slice(1)))',hrefs)
  if hrefs:
   await nav.filter(has_text='型式・販売期間').click()
   await p.wait_for_function('location.hash==="#detail"')
   car['quick_hash_ok']=True
  more=p.locator('.cv-ux-vehicle-more')
  if await more.count():
   closed=not await more.evaluate('(e)=>e.open')
   await more.locator('summary').click()
   car['more_links_open']=closed and await more.evaluate('(e)=>e.open') and await more.locator('a').count()>0
  car['passed']=bool(car['generation_selected'] and car['quick_links_all_targets_present'] and car.get('quick_hash_ok',True) and car.get('more_links_open',True))
  result['car']=car
  await p.locator('#detail').scroll_into_view_if_needed()
  await p.screenshot(path=str(out/(variant+'-car-generation-result.png')))
  await browser.navigate(p,'/parking-clearance.html',150)
  form=p.locator('#parking-clearance-form')
  for name,v in {'carLength':4700,'carWidth':1800,'carHeight':1800,'spaceLength':5000,'spaceWidth':2200,'limitHeight':2000,'sideMargin':100}.items():
   await form.locator(f'[name={name}]').fill(str(v))
  await form.locator('button[type=submit]').click()
  parking=p.locator('#parking-clearance-result')
  await p.wait_for_function('document.querySelector("#parking-clearance-result").innerText.includes("300")',timeout=5000)
  result['parking']={'text':await parking.inner_text(),'passed':True}
  await parking.scroll_into_view_if_needed();await p.screenshot(path=str(out/(variant+'-parking-result.png')))
  await browser.navigate(p,'/car-tax-insurance-maintenance-budget.html',150)
  form=p.locator('[data-lease-ownership-form]')
  for name,v in {'months':60,'purchaseOutflow':3000000,'purchaseSeparateCosts':600000,'resaleYen':1000000,
                 'leaseUpfront':0,'leaseMonthly':50000,'leaseBonusTotal':0,'leaseSeparateCosts':0,'leaseReturnSettlement':0,
                 'annualKm':10000,'leaseTotalKmLimit':60000}.items():
   await form.locator(f'[name={name}]').fill(str(v))
  await form.locator('button[type=submit]').click()
  lease=p.locator('[data-lease-ownership-result]')
  await p.wait_for_function('document.querySelector("[data-lease-ownership-result]").innerText.includes("2,600,000")',timeout=5000)
  result['lease']={'text':await lease.inner_text(),'passed':True}
  await lease.scroll_into_view_if_needed();await p.screenshot(path=str(out/(variant+'-lease-result.png')))
  result['passed']=all(result[k]['passed'] for k in ('car','parking','lease'))
 except Exception as e:
  result['passed']=False;result['error']=str(e)
 finally:
  result['network']={k:dict(v) if hasattr(v,'items') else v for k,v in net.items()}
  await ctx.close()
 return result

async def main(args):
 args.output.mkdir(exist_ok=True,parents=True)
 async with browser.async_playwright() as pw:
  binary=Path((browser.HERE/'runtime-path.txt').read_text().strip())/'chromium'
  b=await pw.chromium.launch(executable_path=str(binary),headless=True,args=browser.SAFETY_ARGS)
  try:
   results=[await one(b,args.baseline.resolve(),'before',args.output),await one(b,args.candidate.resolve(),'after',args.output)]
   comparison={}
   if all('parking' in x and 'lease' in x for x in results):
    comparison={k+'_calculation_identical':results[0][k]['text']==results[1][k]['text'] for k in ('parking','lease')}
   report={'results':results,'comparison':comparison,'pass':all(r['passed'] for r in results) and all(comparison.values())}
   (args.output/'operation-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
   print(json.dumps(report,ensure_ascii=False,indent=2))
  finally:await b.close()

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--baseline',required=True,type=Path);p.add_argument('--candidate',required=True,type=Path);p.add_argument('--output',required=True,type=Path)
 asyncio.run(main(p.parse_args()))
