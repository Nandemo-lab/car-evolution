#!/usr/bin/env python3
"""Representative phase2/final alternating single-worker cold-context lab rerun."""
import argparse,asyncio,json,statistics
from pathlib import Path
import audit_browser as b
PAGES=['/','/about.html','/choose-two-vehicles.html','/cars/voxy.html','/voxy-80-zenki-kouki.html','/parking-clearance.html','/car-tax-insurance-maintenance-budget.html']
async def main(args):
    args.output.mkdir(exist_ok=True,parents=True)
    rows=[]
    async with b.async_playwright() as pw:
        binary=Path((b.HERE/'runtime-path.txt').read_text().strip())/'chromium'
        browser=await pw.chromium.launch(executable_path=str(binary),headless=True,args=b.SAFETY_ARGS)
        try:
            for rep in range(args.repetitions):
                for path in PAGES:
                    variants=[('phase2',args.baseline),('phase3',args.candidate)]
                    if rep%2: variants.reverse()
                    for variant,root in variants:
                        ctx,p,net=await b.open_context(browser,root.resolve(),390,844)
                        try:
                            r=await b.one_page(p,path,net,settle=250)
                            r.update({'variant':variant,'repeat':rep+1})
                            rows.append(r)
                            print(variant,rep+1,path,r.get('lcp_lab_ms'),r.get('cls_lab_sum'),r.get('failures'),flush=True)
                            with (args.output/'runs.jsonl').open('a') as f:f.write(json.dumps(r,ensure_ascii=False)+'\n')
                        finally:
                            await ctx.close()
        finally:
            await browser.close()
    summary={}
    for path in PAGES:
        summary[path]={}
        for variant in ('phase2','phase3'):
            records=[r for r in rows if r['path']==path and r['variant']==variant]
            values=[r['lcp_lab_ms'] for r in records if r.get('lcp_lab_ms') is not None]
            cls=[r['cls_lab_max_session'] for r in records if r.get('cls_lab_max_session') is not None]
            summary[path][variant]={'lcp_samples_ms':values,'lcp_median_ms':statistics.median(values) if values else None,'cls_samples':cls,'cls_max':max(cls) if cls else None,'failures':sum(bool(r.get('failures')) for r in records)}
    report={'scope':'Sequential single-worker, alternating candidate order, fresh browser contexts, same 390x844, 250ms settle, local-only synthetic route guard. Not field LCP/CLS; not CPU guarantees for other host activity; representative subset only; does not overturn full-sweep observation. INP not measured.','samples':len(rows),'repetitions':args.repetitions,'pages':summary,'gate_failures':sum(bool(r.get('failures')) for r in rows)}
    (args.output/'performance-summary.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(report,ensure_ascii=False,indent=2))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--baseline',type=Path,required=True);p.add_argument('--candidate',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--repetitions',type=int,default=3)
    asyncio.run(main(p.parse_args()))
