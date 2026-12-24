#!/usr/bin/env python3
"""Read-only isolated stage browser regression for the 2026-12-24 release.
Never visit a live site or click an advertisement. All network routes intercepted.
Requires Python playwright and an installed Chromium executable.
"""
import argparse
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("mode", choices=["ads","editorial"])
parser.add_argument("--stage",required=True)
parser.add_argument("--chromium",required=True)
parser.add_argument("--output",required=True)
parser.add_argument("--contract",default="docs/operations/a8-contract-reverification-20261224.json")
opts=parser.parse_args()

if opts.mode=="ads":
    from pathlib import Path
    import asyncio,json,mimetypes,urllib.parse
    from playwright.async_api import async_playwright
    root=Path(opts.stage).resolve()
    e=json.loads(Path(opts.contract).read_text())
    expected={p:k for k,v in e['programs'].items() for p in v['registeredPaths']}
    legacy={'/cars/noah.html','/cars/voxy.html','/cars/tanto.html','/noah-80-vs-90.html','/voxy-80-zenki-kouki.html','/tanto-la600s-vs-la650s.html'}
    origin='https://carvista.jp'
    async def main():
     rows=[];blocked=0
     async with async_playwright() as pw:
      browser=await pw.chromium.launch(executable_path=opts.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
      async def batch(items,width):
       nonlocal blocked
       context=await browser.new_context(viewport={'width':width,'height':844},service_workers='block')
       async def route(r):
        nonlocal blocked
        u=urllib.parse.urlsplit(r.request.url)
        if u.scheme!='https' or u.netloc!='carvista.jp':
         blocked+=1;await r.abort();return
        f=(root/urllib.parse.unquote(u.path).lstrip('/')).resolve()
        if f.is_dir():f=f/'index.html'
        if not f.is_relative_to(root) or not f.is_file():await r.fulfill(status=404,body='Not found');return
        typ=mimetypes.guess_type(f)[0] or 'application/octet-stream'
        if f.suffix=='.js':typ='application/javascript'
        await r.fulfill(status=200,content_type=typ,body=f.read_bytes())
       await context.route('**/*',route)
       page=await context.new_page()
       for p in items:
        errors=[]
        def err(x):errors.append(str(x))
        page.on('pageerror',err)
        try:
         resp=await page.goto(origin+p,wait_until='load',timeout=30000)
         selector='[data-referral="valuation"]' if p in legacy else '[data-managed-program]'
         await page.locator(selector).first.wait_for(timeout=8000)
         state=await page.evaluate('''([selector,key])=>{const ads=[...document.querySelectorAll(selector)];const node=ads[0];const a=node?.matches('a')?node:node?.querySelector('a');return {count:ads.length,program:node?.dataset?.managedProgram||'valuation',link:!!a?.getAttribute('href')?.includes('a8mat='),overflow:document.documentElement.scrollWidth>innerWidth+1,disclosure:!!document.querySelector('[data-affiliate-page-disclosure]')}}''',[selector,expected[p]])
         ok=resp.status==200 and state['count']==1 and state['program']==expected[p] and state['link'] and state['disclosure'] and not state['overflow'] and not errors
         rows.append({'path':p,'width':width,'pass':ok,'state':state,'errors':errors})
        except Exception as ex:rows.append({'path':p,'width':width,'pass':False,'error':str(ex)[:250]})
        finally:page.remove_listener('pageerror',err)
       await context.close()
      items=list(expected)
      await asyncio.gather(*(batch(items[i::4],390) for i in range(4)))
      if all(x['pass'] for x in rows):
       sample=['/noah-80-used-check.html','/cars/noah.html','/inspection-before-replacement-repair-or-sell.html','/seven-seat-compact-vs-minivan-total-budget.html']
       await asyncio.gather(*(batch(sample,w) for w in [375,430,1440]))
      await browser.close()
     result={'observations':len(rows),'passed':sum(x['pass'] for x in rows),'failures':[x for x in rows if not x['pass']],'blockedExternal':blocked,'externalRequestsAllowed':0,'realClicks':0}
     Path(opts.output).write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='failures'}));print('failed',[(x['path'],x['width'],x.get('error',x.get('state'))) for x in result['failures'][:4]])
    asyncio.run(main())
    raise SystemExit(0 if json.loads(Path(opts.output).read_text())['passed']==76 else 1)

else:
    from pathlib import Path
    import asyncio,json,mimetypes,urllib.parse
    from playwright.async_api import async_playwright
    root=Path(opts.stage).resolve()
    routes={'/cars/pajero.html':['2026年12月17日','3DA-LH3W'],'/spacia-mk53s-vs-mk94s.html':['161万2,600円','5万5,000円'],'/vezel-2024-vs-2026.html':['343万9,700円','39万500円'],'/choose-two-vehicles.html?leftCar=pajero&leftGeneration=4&rightCar=pajero&rightGeneration=4':[]}
    async def main():
     rows=[];blocked=0
     async with async_playwright() as pw:
      browser=await pw.chromium.launch(executable_path=opts.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
      async def batch(width):
       ctx=await browser.new_context(viewport={'width':width,'height':900},service_workers='block')
       async def route(r):
        nonlocal blocked
        u=urllib.parse.urlsplit(r.request.url)
        if u.scheme!='https' or u.netloc!='carvista.jp':blocked+=1;await r.abort();return
        f=(root/urllib.parse.unquote(u.path).lstrip('/')).resolve()
        if f.is_dir():f=f/'index.html'
        if not f.is_relative_to(root) or not f.is_file():await r.fulfill(status=404,body='Not found');return
        await r.fulfill(status=200,content_type='application/javascript' if f.suffix=='.js' else mimetypes.guess_type(f)[0] or 'application/octet-stream',body=f.read_bytes())
       await ctx.route('**/*',route);page=await ctx.new_page()
       for path,terms in routes.items():
        errors=[]
        def err(e):errors.append(str(e))
        page.on('pageerror',err)
        try:
         r=await page.goto('https://carvista.jp'+path,wait_until='load',timeout=30000)
         await page.evaluate("document.fonts.ready")
         await page.evaluate("()=>{for(const d of document.querySelectorAll('main details'))d.open=true}")
         state=await page.evaluate("""(terms)=>({missing:terms.filter(t=>!document.body.innerText.includes(t)),overflow:document.documentElement.scrollWidth>innerWidth+1,canonical:document.querySelector('link[rel=canonical]')?.href,grades:[...document.querySelectorAll('select')].map(s=>[...s.options].filter(x=>x.value.startsWith('mitsubishi-2026')&&x.value.includes('pajero')).length).filter(Boolean)})""",terms)
         ok=r.status==200 and not state['missing'] and not state['overflow'] and not errors and state['canonical']=='https://carvista.jp'+path.split('?')[0]
         if path.startswith('/choose-'):ok=ok and state['grades']==[4,4]
         rows.append({'path':path,'width':width,'pass':ok,'state':state,'errors':errors})
        except Exception as ex:rows.append({'path':path,'width':width,'pass':False,'error':str(ex)[:250]})
        finally:page.remove_listener('pageerror',err)
       await ctx.close()
      await asyncio.gather(*(batch(w) for w in [375,390,430,1440]));await browser.close()
     result={'observations':len(rows),'passed':sum(x['pass'] for x in rows),'failures':[x for x in rows if not x['pass']],'blockedExternal':blocked,'externalRequestsAllowed':0,'realClicks':0}
     Path(opts.output).write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False)[:1300])
    asyncio.run(main())
    raise SystemExit(0 if json.loads(Path(opts.output).read_text())['passed']==16 else 1)

