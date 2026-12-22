#!/usr/bin/env python3
"""Local-only Home journey checks: year/maker/search/keyboard/navigation.
The browser route guard is imported from audit_browser; no external ad links activated.
"""
import argparse, asyncio, json
from pathlib import Path
import audit_browser as b

WIDTHS=[(375,812),(390,844),(430,932),(1440,1000)]
async def one(browser,root,variant,width,height,out):
    ctx,p,net=await b.open_context(browser,root,width,height)
    result={'variant':variant,'width':width,'height':height}
    try:
        await b.navigate(p,'/',300)
        menu=p.locator('#home-menu-toggle')
        await menu.click()
        assert await menu.get_attribute('aria-expanded')=='true'
        assert await p.locator('#home-menu').is_visible()
        await menu.click()
        assert await menu.get_attribute('aria-expanded')=='false'
        result['menu_toggle']=True
        query=p.locator('#model-query')
        await query.fill('VOXY')
        await p.wait_for_selector('#model-results [role=option]')
        matches=await p.locator('#model-results [role=option]').evaluate_all('(xs)=>xs.map(x=>({text:x.innerText,href:x.getAttribute("href")}))')
        assert len(matches)>0 and matches[0]['href']=='/cars/voxy.html'
        await query.press('ArrowDown')
        active=await query.get_attribute('aria-activedescendant')
        assert active and await p.locator('#'+active).get_attribute('aria-selected')=='true'
        await p.screenshot(path=str(out/(f'{variant}-home-search-{width}.png')))
        await query.press('Enter')
        await p.wait_for_url(b.ORIGIN+'/cars/voxy.html')
        await p.wait_for_function('window.__carvistaStageGuardReady===true')
        result['search_keyboard_destination']='/cars/voxy.html'
        result['search_results']=len(matches)
        await b.navigate(p,'/',300)
        await p.locator('.home-shortcuts [data-open-year]').click()
        details=p.locator('#year-finder')
        assert await details.evaluate('(el)=>el.open')
        assert await p.locator('[data-year-car]').is_visible()
        await p.locator('[data-year-car]').select_option('voxy')
        await p.locator('[data-year-value]').select_option('2014')
        await p.locator('[data-year-finder-form] button[type=submit]').click()
        await p.wait_for_function('document.querySelector("[data-year-result]").innerText.includes("70系") && document.querySelector("[data-year-result]").innerText.includes("80系")')
        result['year_result']=await p.locator('[data-year-result]').inner_text()
        assert '70' in result['year_result'] and '80' in result['year_result']
        await p.locator('[data-year-result]').scroll_into_view_if_needed()
        await p.screenshot(path=str(out/(f'{variant}-home-year-{width}.png')))
        await b.navigate(p,'/',300)
        await p.locator('.home-shortcuts a[href="#maker-filter"]').click()
        makers=p.locator('#maker-filter')
        assert await makers.is_visible()
        target=makers.locator('[data-maker="MITSUBISHI"]')
        await target.click()
        assert await target.get_attribute('aria-pressed')=='true'
        shown=await p.locator('.maker-group:visible .maker-name').all_inner_texts()
        assert shown==['MITSUBISHI'],shown
        result['maker_filter']=shown
        await p.screenshot(path=str(out/(f'{variant}-home-maker-{width}.png')))
        await makers.locator('[data-maker=""]').click()
        result['all_makers_reset_count']=await p.locator('.maker-group:visible .mini-card').count()
        assert result['all_makers_reset_count']==43
        await b.navigate(p,'/',300)
        cta=p.locator('.home-shortcuts a[href="/choose-two-vehicles.html"]')
        if not await cta.count():
            cta=p.locator('.comparison-links-grid > a[href="/choose-two-vehicles.html"]')
            result['compare_cta']='comparison-links-grid'
        else:
            result['compare_cta']='home-shortcuts'
        result['compare_cta_y']=await cta.evaluate('(e)=>Math.round(e.getBoundingClientRect().top+scrollY)')
        await cta.click()
        await p.wait_for_url(b.ORIGIN+'/choose-two-vehicles.html')
        await p.wait_for_function('window.__carvistaStageGuardReady===true')
        result['compare_destination']='/choose-two-vehicles.html'
        result['passed']=True
    except Exception as exc:
        result['passed']=False
        result['error']=f'{type(exc).__name__}: {exc}'
        await p.screenshot(path=str(out/(f'{variant}-home-error-{width}.png')))
    finally:
        result['local_missing']=dict(net['missing'])
        result['page_errors']=net['page_errors']
        result['external_blocked']=dict(net['blocked'])
        result['passed']=result.get('passed',False) and not result['local_missing'] and not result['page_errors']
        await ctx.close()
    return result

async def main(args):
    args.output.mkdir(parents=True,exist_ok=True)
    async with b.async_playwright() as pw:
        binary=Path((b.HERE/'runtime-path.txt').read_text().strip())/'chromium'
        browser=await pw.chromium.launch(executable_path=str(binary),headless=True,args=b.SAFETY_ARGS)
        rows=[]
        try:
            for variant,root in [('before',args.baseline),('after',args.candidate)]:
                for width,height in WIDTHS:
                    row=await one(browser,root.resolve(),variant,width,height,args.output)
                    rows.append(row)
                    print(json.dumps(row,ensure_ascii=False),flush=True)
            report={'rows':rows,'passed':sum(r['passed'] for r in rows),'total':len(rows)}
            (args.output/'home-discovery-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
        finally:
            await browser.close()
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--baseline',required=True,type=Path);p.add_argument('--candidate',required=True,type=Path);p.add_argument('--output',required=True,type=Path)
    asyncio.run(main(p.parse_args()))
