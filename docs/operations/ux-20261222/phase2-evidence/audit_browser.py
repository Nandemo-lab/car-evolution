#!/usr/bin/env python3
"""CarVista isolated Chromium QA.

No network-backed browser request: only synthetic http://carvista.test requests
are fulfilled from the selected local staged release files. All other requests
abort, service workers blocked, WebSockets closed, Chromium network proxy
points at fail-closed loopback and DNS resolution blocked. No ad links clicked.
"""
import argparse, asyncio, collections, csv, json, mimetypes, os, re, sys, time
from pathlib import Path
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree as ET
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
ORIGIN = "http://carvista.test"
SAFETY_ARGS = [
    "--disable-background-networking", "--proxy-server=http://127.0.0.1:9",
    "--proxy-bypass-list=<-loopback>", "--host-resolver-rules=MAP * ~NOTFOUND",
    "--disable-gpu", "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
    "--disable-sync", "--no-first-run"
]
PERF_INIT = """() => {
  window.__cvMetrics = {lcp:null, cls:0, clsWindow:0, sessionValue:0, sessionStart:null,lastShift:null,events:[]};
  try {new PerformanceObserver(list => { for (const e of list.getEntries()) window.__cvMetrics.lcp=e.startTime; }).observe({type:'largest-contentful-paint', buffered:true});} catch {}
  try {new PerformanceObserver(list => { for (const e of list.getEntries()) if(!e.hadRecentInput) {
    const m=window.__cvMetrics; m.cls += e.value;
    if(m.lastShift!==null && e.startTime-m.lastShift<1000 && e.startTime-m.sessionStart<5000) m.sessionValue+=e.value;
    else {m.sessionStart=e.startTime;m.sessionValue=e.value;}
    m.lastShift=e.startTime;m.clsWindow=Math.max(m.clsWindow,m.sessionValue);
  } }).observe({type:'layout-shift', buffered:true});} catch {}
  try {new PerformanceObserver(list => { for (const e of list.getEntries()) if(e.interactionId) window.__cvMetrics.events.push({duration:e.duration, name:e.name, interactionId:e.interactionId}); }).observe({type:'event', buffered:true, durationThreshold:16});} catch {}
}"""
METRICS = """() => {
  const shown=e=>e.getClientRects().length>0 && getComputedStyle(e).visibility==='visible' && getComputedStyle(e).display!=='none';
  const controls=[...document.querySelectorAll('main button,main input,main select,main textarea,main summary')].filter(shown);
  const getY=e=>Math.round(e.getBoundingClientRect().top+scrollY);
  const firstControl=controls.length?Math.min(...controls.map(getY)):null;
  const main=document.querySelector('main')||document.body;
  const firstAnswer=main.querySelector('.guide-answer,.comparison-answer,.lc-answer,[data-cv-answer],.static-quick-guide,.comparison-intro,.guide-hero p');
  const h1=main.querySelector('h1');
  const compareForm=main.querySelector('#custom-compare');
  const mode=main.querySelector('[data-compare-mode]');
  const ads=[...main.querySelectorAll('[data-referral],[data-partner],[data-managed-affiliate-root],a[href*="px.a8.net"]')];
  const actualAds=[...document.querySelectorAll('a[href*="px.a8.net"]')];
  const disclosure=[...document.querySelectorAll('[data-affiliate-page-disclosure],.comparison-referral,.affiliate-page-disclosure')];
  const within=e=>{const r=e.getBoundingClientRect();return shown(e)&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
  const n=performance.getEntriesByType('navigation')[0];
  const textChars=s=>s.replace(/\\s/g,'').length;
  return {
    canonical:document.querySelector('link[rel=canonical]')?.href||null,
    guardReady:window.__carvistaStageGuardReady===true,
    h1:h1?.innerText||null,h1_y:h1?getY(h1):null,
    first_answer_y:firstAnswer&&shown(firstAnswer)?getY(firstAnswer):null,
    first_control_y:firstControl, compare_form_y:compareForm&&shown(compareForm)?getY(compareForm):null,
    compare_mode_y:mode&&shown(mode)?getY(mode):null,
    viewport_width:innerWidth,viewport_height:innerHeight,screen_width:screen.width,
    scroll_height:document.documentElement.scrollHeight,
    scroll_width:document.documentElement.scrollWidth,
    body_scroll_width:document.body.scrollWidth,
    horizontal_overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    main_text_chars:textChars(main.innerText),
    first_view_text_chars:textChars([...main.querySelectorAll('h1,h2,h3,p,li,summary,label,button')].filter(e=>within(e)&&!e.querySelector('h1,h2,h3,p,li,summary,label,button')).map(e=>e.innerText).join(' ')),
    controls_visible:controls.length, controls_in_view:controls.filter(within).length,
    tappable_under_44:controls.filter(e=>e.getBoundingClientRect().height<43.5).length,
    unlabeled_controls:controls.filter(e=>e.matches('input,select,textarea')&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.name||e.id||e.tagName).slice(0,15),
    actual_ad_anchors:actualAds.length, visible_ad_anchors:actualAds.filter(shown).length,
    actual_ad_anchors_first_view:actualAds.filter(within).length,
    managed_roots:document.querySelectorAll('[data-managed-affiliate-root]').length,
    disclosure_count:disclosure.length,disclosure_visible:disclosure.filter(shown).length,
    ad_roots_in_main:ads.length, noindex:[...document.querySelectorAll('meta[name=robots]')].some(e=>e.content.includes('noindex')),
    missing_image_srcs:[...document.images].filter(e=>e.complete&&e.naturalWidth===0&&e.loading!=='lazy'&&!e.src.includes('a8.net')).map(e=>e.src).slice(0,12),
    lcp_lab_ms:window.__cvMetrics?.lcp,cls_lab_sum:window.__cvMetrics?.cls,cls_lab_max_session:window.__cvMetrics?.clsWindow,
    dom_content_loaded_ms:n?.domContentLoadedEventEnd||null,load_event_ms:n?.loadEventEnd||null,
    interaction_observation:window.__cvMetrics?.events||[]
  }
}"""

def path_for(root,url):
    p=urlsplit(url)
    if p.scheme!='http' or p.netloc!='carvista.test':
        return None
    rel=unquote(p.path).lstrip('/') or 'index.html'
    if any(x in ('..','.') for x in Path(rel).parts):return None
    f=(root/rel).resolve()
    if not f.is_relative_to(root):return None
    return f

def content_type(path):
    if path.suffix in {'.js','.mjs'}:return 'text/javascript; charset=utf-8'
    if path.suffix=='.css':return 'text/css; charset=utf-8'
    if path.suffix=='.html':return 'text/html; charset=utf-8'
    return mimetypes.guess_type(str(path))[0] or 'application/octet-stream'

def sitemap_paths(root):
    tree=ET.parse(root/'sitemap.xml')
    urls=[e.text for e in tree.iter() if e.tag.endswith('loc')]
    paths=[urlsplit(x).path or '/' for x in urls]
    assert len(paths)==len(set(paths))==1018,(len(paths),len(set(paths)))
    return paths

async def open_context(browser,root,width,height):
    stats={'blocked':collections.Counter(),'missing':collections.Counter(),'fulfilled':collections.Counter(),'page_errors':[]}
    ctx=await browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,
        service_workers='block',has_touch=width<500, is_mobile=width<500,locale='ja-JP')
    await ctx.add_init_script(f"({PERF_INIT})()")
    async def route(r):
        u=r.request.url
        p=path_for(root,u)
        if p is None:
            stats['blocked'][urlsplit(u).netloc or urlsplit(u).scheme]+=1
            await r.abort('blockedbyclient')
        elif r.request.method!='GET':
            stats['blocked']['local-non-GET']+=1
            await r.abort('blockedbyclient')
        elif not p.is_file():
            stats['missing'][urlsplit(u).path]+=1
            await r.fulfill(status=404,content_type='text/plain',body='Not found in staged release')
        else:
            stats['fulfilled'][p.suffix]+=1
            await r.fulfill(status=200,path=str(p),content_type=content_type(p))
    await ctx.route('**/*',route)
    async def socket(ws):
        stats['blocked']['websocket']+=1
        await ws.close()
    await ctx.route_web_socket('**/*',socket)
    page=await ctx.new_page()
    page.set_default_timeout(7000)
    page.on('pageerror',lambda e:stats['page_errors'].append(str(e)))
    return ctx,page,stats

async def navigate(page,path,settle=150):
    response=await page.goto(ORIGIN+path,wait_until='load',timeout=30000)
    if response is None or response.status!=200:raise RuntimeError(f'HTTP {response.status if response else None}')
    await page.wait_for_function('window.__carvistaStageGuardReady === true',timeout=10000)
    await page.evaluate("Promise.race([document.fonts.ready, new Promise(resolve=>setTimeout(resolve,1000))])")
    if settle:await page.wait_for_timeout(settle)

def diff_stat(stats,before):
    return {
        'external_blocked':dict(stats['blocked']-before['blocked']),
        'local_missing':dict(stats['missing']-before['missing']),
        'local_fulfilled':dict(stats['fulfilled']-before['fulfilled']),
        'page_errors':stats['page_errors'][len(before['page_errors']):]
    }

def checkpoint(stats):return {k:v.copy() for k,v in stats.items()}

async def one_page(page,path,stats,settle=150):
    start=checkpoint(stats)
    try:
        await navigate(page,path,settle)
        result=await page.evaluate(METRICS)
        result['path']=path
        result['network']=diff_stat(stats,start)
        failures=[]
        if result['canonical']!='https://carvista.jp'+path:failures.append('canonical')
        if not result['guardReady']:failures.append('stage-guard')
        if result['noindex']:failures.append('noindex')
        if result['network']['local_missing']:failures.append('local-assets-missing')
        if result['network']['page_errors']:failures.append('page-error')
        if result['horizontal_overflow']>1:failures.append('horizontal-overflow')
        if not result['h1']:failures.append('h1-missing')
        if result['missing_image_srcs']:failures.append('missing-eager-image')
        result['failures']=failures
        return result
    except Exception as e:
        return {'path':path,'failures':['navigation-error'],'error':str(e),'network':diff_stat(stats,start)}

async def test_purchase_cost(page,finder):
    """Use synthetic local inputs, not an actual price recommendation."""
    rec={}
    try:
        remove=finder.locator('[data-list-remove]')
        while await remove.count():
            await remove.first.click()
        await finder.locator('[name=vehicleQuery]').fill('ヴォクシー')
        fuel=finder.locator('[name=fuelCycle]')
        if not await fuel.is_visible():
            advanced=finder.locator('details.cv-ux-advanced summary')
            if await advanced.count()==1:await advanced.click()
        await fuel.select_option('WLTC',timeout=5000)
        add=finder.locator('[data-verified-add]:not([disabled])')
        await add.first.wait_for(timeout=5000)
        for _ in range(3):
            if not await add.count():break
            await add.first.click()
        rec['shortlist_count']=await finder.locator('[data-list-remove]').count()
        if rec['shortlist_count']<2:raise RuntimeError('less than two WLTC candidates')
        planning=page.locator('#buyer-planning')
        if not await planning.evaluate('(e)=>e.open'):
            await planning.locator('summary').click()
        form=planning.locator('[data-planning-form]')
        fields=await form.locator('fieldset').count();rec['fields']=fields
        for i in range(fields):
            for name,value in [('purchaseYen',3000000+i*200000),('downPaymentYen',3000000+i*200000),('taxYen',35000),('insuranceYen',60000),('maintenanceYen',50000),('resale5Yen',1000000)]:
                await form.locator(f'[name={name}{i}]').fill(str(value))
        button=form.locator('button[type=submit]')
        rec['valid_form']=await form.evaluate('(f)=>f.checkValidity()')
        await button.click()
        result=planning.locator('[data-planning-result]')
        await result.locator('table').wait_for(state='visible',timeout=5000)
        rec['result_text']= (await result.inner_text())[:300]
        rec['passed']=bool(rec['valid_form'] and await result.locator('table').count() and fields==rec['shortlist_count'])
    except Exception as e:
        rec['passed']=False;rec['error']=str(e)
        try:rec['result_text']=(await page.locator('[data-planning-result]').inner_text())[:300]
        except Exception:pass
    return rec

async def interaction(page,out,variant,width):
    record={}
    start=time.monotonic()
    try:
        left=page.locator('[name=leftCar]');right=page.locator('[name=rightCar]')
        await left.select_option('voxy'); await right.select_option('voxy')
        gen1=page.locator('[name=leftGeneration]');gen2=page.locator('[name=rightGeneration]')
        opts=await gen1.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)')
        record['generation_options']=len(opts)
        assert len(opts)>=2
        await gen1.select_option(opts[0]);await gen2.select_option(opts[-1])
        await page.locator('#custom-compare button[type=submit]').click(timeout=8000)
        await page.wait_for_selector('#custom-compare-result table',timeout=8000,state='attached')
        result=page.locator('#custom-compare-result')
        record['result_text_chars']=len(await result.inner_text())
        record['result_images']=await result.locator('img').count()
        record['result_meters']=await result.locator('meter').count()
        await result.locator('h2').scroll_into_view_if_needed()
        await page.wait_for_timeout(200)
        await page.screenshot(path=str(out/f'{variant}-compare-result-{width}.png'))
        detail=result.locator('details.cv-ux-detail summary')
        if await detail.count()==1:
            await detail.click()
            record['detail_table_visible']=await result.locator('table').is_visible()
            await detail.click()
        else:record['detail_table_visible']=await result.locator('table').is_visible()
        first_left=await gen1.input_value();first_right=await gen2.input_value()
        await page.locator('#swap-comparison').click()
        record['swap_ok']=(await gen1.input_value()==first_right and await gen2.input_value()==first_left)
        await page.locator('a[href="#verified-vehicle-finder"]').first.click()
        finder=page.locator('#custom-compare + details.comparison-notebook')
        await finder.wait_for(state='visible',timeout=8000)
        await page.wait_for_function("document.querySelector('#custom-compare + details.comparison-notebook')?.open === true",timeout=5000)
        record['finder_open']=await finder.evaluate('(e)=>e.open')
        record['planning_form_count']=await page.locator('#buyer-planning [data-planning-form]').count()
        record['cost_test']=await test_purchase_cost(page,finder)
        if record['cost_test']['passed']:
            await page.locator('#buyer-planning [data-planning-result]').scroll_into_view_if_needed()
            await page.wait_for_timeout(120)
            await page.screenshot(path=str(out/f'{variant}-purchase-cost-{width}.png'))
        mode=page.locator('[data-compare-mode=purchase]')
        if await mode.count():
            record['purchase_mode_current']=await mode.get_attribute('aria-current')
            genmode=page.locator('[data-compare-mode]:not([data-compare-mode=purchase])')
            if await genmode.count()==1:
                await genmode.click()
                record['finder_collapsed_after_generation']=not await finder.evaluate('(e)=>e.open')
        # Never activate external links. Inspected local calculator controls only.
        record['passed']=bool(record['result_images']>=1 and record['swap_ok'] and record['finder_open'] and record['planning_form_count']>=1 and record['detail_table_visible'] and record['cost_test']['passed'] and record.get('purchase_mode_current','true')=='true' and record.get('finder_collapsed_after_generation',True))
        record['lab_interaction_events']=await page.evaluate('window.__cvMetrics?.events||[]')
        record['elapsed_ms']=round((time.monotonic()-start)*1000)
    except Exception as e:
        record['passed']=False;record['error']=str(e)
    return record

async def capture(browser,root,out,variant,paths,widths):
    records=[]
    for width,height in widths:
        ctx,page,stats=await open_context(browser,root,width,height)
        try:
            for path in paths:
                r=await one_page(page,path,stats,250)
                r.update({'variant':variant,'width':width,'height':height})
                records.append(r)
                print(f"{variant} {width} {path}: scroll={r.get('scroll_height')} controls={r.get('first_control_y')} failures={r.get('failures')}",flush=True)
                if 'h1' not in r:continue
                slug=path.strip('/').replace('/','-').replace('.html','') or 'home'
                await page.screenshot(path=str(out/f'{variant}-{slug}-{width}.png'))
                if path!='/choose-two-vehicles.html' and r.get('visible_ad_anchors'):
                    # Inspection only: never click the affiliate.
                    ad=page.locator('a[href*="px.a8.net"]').first
                    await ad.scroll_into_view_if_needed()
                    await page.wait_for_timeout(120)
                    await page.screenshot(path=str(out/f'{variant}-{slug}-ad-{width}.png'))
                if path=='/choose-two-vehicles.html':
                    r['interaction']=await interaction(page,out,variant,width)
                    print(f"interaction {variant}/{width}: {r['interaction']}",flush=True)
        finally:await ctx.close()
    return records

async def full_sweep(browser,root,out,workers):
    paths=sitemap_paths(root)
    q=asyncio.Queue()
    for path in paths:q.put_nowait(path)
    lock=asyncio.Lock()
    records=[]
    ledger=out/'browser-pages.jsonl'
    async def worker(i):
        ctx,page,stats=await open_context(browser,root,390,844)
        try:
            while True:
                try:path=q.get_nowait()
                except asyncio.QueueEmpty:return
                r=await one_page(page,path,stats,50)
                async with lock:
                    records.append(r)
                    with ledger.open('a') as f:f.write(json.dumps(r,ensure_ascii=False)+'\n')
                    if len(records)%50==0 or len(records)==1:print(f'{len(records)}/1018; failures={sum(bool(x["failures"]) for x in records)}',flush=True)
                q.task_done()
        finally:await ctx.close()
    # New full run must use a fresh destination to avoid double-counting.
    if ledger.exists():raise ValueError(str(ledger)+' already exists; use new --output dir')
    await asyncio.gather(*[worker(i) for i in range(workers)])
    return records

def summary(records,version):
    ctr=collections.Counter(x for r in records for x in r.get('failures',[]))
    ext=collections.Counter()
    for r in records:ext.update(r.get('network',{}).get('external_blocked',{}))
    return {
        'browser':version,'scope':'offline synthetic local staged resource routing; no external request permitted; lab-only LCP and layout-shift sum/max session-window, not CrUX; real-user INP not measured.',
        'pages':len(records),'pages_with_failures':sum(bool(x.get('failures')) for x in records),
        'failure_counts':dict(ctr),'external_requests_aborted':dict(ext),
        'external_requests_permitted':0,'ad_links_clicked':0,
        'actual_ad_anchors':sum(r.get('actual_ad_anchors',0) for r in records),
        'visible_ad_anchors':sum(r.get('visible_ad_anchors',0) for r in records),
        'managed_roots':sum(r.get('managed_roots',0) for r in records),
        'interactions_passed':sum(r.get('interaction',{}).get('passed',False) for r in records),
        'interactions_total':sum('interaction' in r for r in records)
    }

async def main(args):
    out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
    if args.browser:binary=args.browser
    else:binary=Path((HERE/'runtime-path.txt').read_text().strip())/'chromium'
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path=str(binary), headless=True,args=SAFETY_ARGS)
        try:
            if args.full:
                records=await full_sweep(b,args.candidate.resolve(),out,args.workers)
            else:
                paths=['/choose-two-vehicles.html'] if args.compare_only else [
                    '/choose-two-vehicles.html','/','/cars/voxy.html','/voxy-80-zenki-kouki.html','/parking-clearance.html','/car-tax-insurance-maintenance-budget.html']
                widths=[(375,812),(390,844),(430,932),(1440,1000)]
                records=[]
                if args.baseline:records+=await capture(b,args.baseline.resolve(),out,'before',paths,widths)
                records+=await capture(b,args.candidate.resolve(),out,'after',paths,widths)
            report={'summary':summary(records,b.version),'records':records}
            (out/'browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
            print(json.dumps(report['summary'],ensure_ascii=False,indent=2),flush=True)
        finally:await b.close()
    return 0 if report['summary']['pages_with_failures']==0 and report['summary']['interactions_passed']==report['summary']['interactions_total'] else 1

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--baseline',type=Path)
    ap.add_argument('--candidate',type=Path,required=True)
    ap.add_argument('--browser',type=Path)
    ap.add_argument('--output',type=Path,required=True)
    ap.add_argument('--full',action='store_true')
    ap.add_argument('--compare-only',action='store_true')
    ap.add_argument('--workers',type=int,choices=range(1,5),default=3)
    sys.exit(asyncio.run(main(ap.parse_args())))
