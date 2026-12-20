import { installQaNetworkGuard } from './carvista-qa-network-guard.mjs'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

// Local fixture only. Test credentials and URL identifiers never appear in
// deployable configuration. ALL non-local requests are intercepted.
const fixture=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/managed-affiliate.css"><main style="margin:auto;max-width:48rem;padding:16px"><h1>購入判断テスト</h1><div id="ad" data-managed-affiliate-root></div></main><script type="module">
import {mountManagedAffiliate} from '/src/managed-affiliate.js';
const path='/noah-80-used-check.html';
const start=Date.parse('2026-12-17T00:00:00Z');
let current=start;
const cutoff=Date.parse('2026-12-18T00:00:00Z');
const record={state:'verified-active',partner:'a8_idom_stock_inquiry_04_0916',evidence:'test-fixture',
 verifiedAt:'2026-12-16T00:00:00Z',reviewBy:'2026-12-18T00:00:00Z',expiresAt:null,approvedMat:'fixture',
 creativeHtml:'<a href="https://px.a8.net/svt/ejp?a8mat=fixture" rel="nofollow">中古車検索（試験用）</a><img width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=fixture" alt="">',
 scope:{paths:[path],autoIntents:[]}};
const events=[];
const root=document.getElementById('ad');
const mounted=mountManagedAffiliate(root,path,(name,parameters)=>events.push({name,parameters}),
 {campaigns:{usedCarSearch:record},now:()=>current,schedule:()=>1,cancel:()=>{}});
window.fixture={mounted,events,expire:()=>{current=cutoff}};
</script></html>`
const allowed=new Set(['/src/managed-affiliate.js','/src/affiliate.js','/src/managed-affiliate.css'])
const files=Object.fromEntries(await Promise.all([...allowed].map(async path=>[path,await readFile('.'+path)])))
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname
  if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fixture)}
  else if(allowed.has(path)){res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript');res.end(files[path])}
  else{res.statusCode=404;res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({headless:true})
let blocked=0
try{
  for(const width of [375,390,430]){
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width,height:844}})
    await installQaNetworkGuard(context,origin,action=>{if(action!=='first-party'&&action!=='fetch-failure')blocked++})
    const page=await context.newPage()
    await page.goto(origin,{waitUntil:'load'})
    await page.waitForFunction(()=>window.fixture?.mounted===true)
    const state=await page.evaluate(()=>{
      const ad=document.querySelector('[data-managed-program]')
      const a=ad.querySelector('a')
      return {count:document.querySelectorAll('[data-managed-program]').length,
        disclosure:ad.previousElementSibling?.innerText.includes('PR・広告'),height:a.getBoundingClientRect().height,
        overflow:document.documentElement.scrollWidth>innerWidth+1}
    })
    assert.deepEqual({count:state.count,disclosure:state.disclosure,overflow:state.overflow},{count:1,disclosure:true,overflow:false},String(width))
    assert.ok(state.height>=44,`${width}: tap target`)
    const events=await page.evaluate(()=>{
      const a=document.querySelector('[data-managed-program] a')
      a.addEventListener('click',ev=>ev.preventDefault(),{capture:true})
      a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))
      window.fixture.expire()
      const stale=new MouseEvent('click',{bubbles:true,cancelable:true})
      const allowed=a.dispatchEvent(stale)
      return {events:window.fixture.events,staleAllowed:allowed,remaining:document.querySelectorAll('[data-managed-program]').length}
    })
    assert.equal(events.events.length,1)
    assert.equal(events.events[0].name,'click_used_car_search')
    assert.equal(events.staleAllowed,false)
    assert.equal(events.remaining,0)
    assert.doesNotMatch(JSON.stringify(events.events),/a8mat|https:\/\//)
    await context.close()
  }
  console.log(JSON.stringify({mobileConditions:3,fixtureOnly:true,externalRequestsIntercepted:blocked,outboundAdvertisingRequests:0,staleNavigationBlocked:true}))
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
