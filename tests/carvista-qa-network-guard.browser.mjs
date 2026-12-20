import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { chromium } from 'playwright'
import { qaNetworkAction, validateQaOrigin, installQaNetworkGuard } from '../scripts/carvista-qa-network-guard.mjs'
let externalHits = 0, writes = 0
const start = async handler => {
  const server = createServer(handler)
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  return { server, origin: 'http://127.0.0.1:' + server.address().port }
}
const external = await start((req,res)=>{ externalHits++; res.end('unexpected') })
const local = await start((req,res)=>{
  if (req.method !== 'GET' && req.method !== 'HEAD') {writes++; res.end('unexpected'); return}
  if(req.url==='/bounce'){res.writeHead(302,{location:external.origin+'/redirect'});res.end();return}
  if(req.url==='/asset.js'){res.setHeader('Content-Type','application/javascript');res.end('window.firstParty=1');return}
  res.setHeader('Content-Type','text/html')
  res.end('<meta name="viewport" content="width=device-width, initial-scale=1"><script src="/asset.js"></script><img src="https://www10.a8.net/0.gif?fixture=1"><img src="https://www19.a8.net/0.gif?fixture=1"><img src="https://www15.a8.net/0.gif?fixture=1"><img src="https://www12.a8.net/0.gif?fixture=1"><img src="'+external.origin+'/pixel"><img src="/bounce"><script src="https://www.googletagmanager.com/gtag/js?fixture=1"></script><a href="https://px.a8.net/fixture">never click</a><script>fetch("/write",{method:"POST"}).catch(()=>{});fetch("'+external.origin+'/analytics").catch(()=>{});try{new WebSocket("'+external.origin.replace('http','ws')+'/socket")}catch{}</script>')
})
const browser = await chromium.launch({headless:true, args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'], executablePath:process.env.CARVISTA_BROWSER_BIN || undefined})
try {
  assert.equal(validateQaOrigin('https://carvista.jp'),'https://carvista.jp')
  for(const bad of ['https://carvista.jp.evil.invalid','https://carvista.jp/','http://carvista.jp','https://evil.invalid']) assert.throws(()=>validateQaOrigin(bad))
  assert.equal(qaNetworkAction(local.origin,'https://px.a8.net/fixture','GET','document'),'deny')
  assert.equal(qaNetworkAction(local.origin,'https://www12.a8.net/0.gif','GET','image'),'pixel')
  assert.equal(qaNetworkAction(local.origin,'https://www12.a8.net.evil.invalid/0.gif','GET','image'),'deny')
  assert.equal(qaNetworkAction(local.origin,local.origin+'/write','POST','fetch'),'deny')
  let total=0
  for(const width of [375,390,430]){
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:844},isMobile:true,hasTouch:true})
    const stats=await installQaNetworkGuard(ctx,local.origin)
    const page=await ctx.newPage()
    for(const path of ['/first','/second','/second']){
      const response=await page.goto(local.origin+path,{waitUntil:'load'})
      assert.equal(response.status(),200)
      assert.equal(await page.evaluate(()=>window.firstParty),1)
      assert.equal(await page.locator('img').count(),6)
      total++
    }
    assert.equal(stats.mockedPixel,12)
    assert.equal(stats.mockedScript,3)
    assert.equal(stats.deniedRedirect,3)
    assert.ok(stats.denied>=9)
    assert.equal(stats.fetchFailure,0)
    await ctx.close()
  }
  assert.equal(externalHits,0)
  assert.equal(writes,0)
  console.log(JSON.stringify({browserVisits:total,widths:[375,390,430],mockedPixels:36,mockedScripts:9,blockedRedirects:9,externalServerHits:externalHits,firstPartyWrites:writes}))
}finally{await browser.close(); await Promise.all([new Promise(r=>local.server.close(r)),new Promise(r=>external.server.close(r))])}
