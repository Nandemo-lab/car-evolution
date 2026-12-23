// Isolated DOM ad contract check, no clicks, no external traffic.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright'
const [origin,contract,report]=process.argv.slice(2)
if(!origin || !contract || !report) throw Error('usage: node stage-ad-gate.mjs LOCAL_ORIGIN AD_CONTRACT_JSON REPORT')
const url=new URL(origin)
assert.equal(url.protocol,'http:');assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname) && url.port && !url.username && !url.password && url.pathname==='/' && !url.search && !url.hash,'loopback only')
const base=url.origin
const bytes=await readFile(contract)
assert.equal(createHash('sha256').update(bytes).digest('hex'),'a606ae8fcc22d5058acfc64d860aa9b7fa65114a9974c25207a3f9684cc756f0','known approved ad contract')
const expected=JSON.parse(bytes)
assert.equal(Object.keys(expected).length,64)
const work=Object.keys(expected).flatMap(path=>[390,1440].map(width=>({path,width})))
const browser=await chromium.launch({headless:true})
const rows=[]
let blocked=0,localRequests=0,completed=0
try{
 async function worker(){
  while(work.length){
   const {path,width}=work.shift()
   const context=await browser.newContext({viewport:{width,height:width<700?844:960},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,serviceWorkers:'block'})
   await context.route('**/*',route=>{
     const request=route.request()
     // All third-party connections blocked before making outbound requests.
     if(request.url().startsWith(base+'/') && ['GET','HEAD'].includes(request.method())){localRequests++;return route.continue()}
     blocked++;return route.abort()
   })
   const page=await context.newPage(), errors=[]
   let ads=[]
   try{
     const response=await page.goto(base+path,{waitUntil:'load',timeout:20000})
     if(response?.status()!==200)errors.push('HTTP '+response?.status())
     await page.waitForFunction(()=>window.__carvistaStageGuardReady===true,{},{timeout:5000})
     await page.waitForTimeout(120)
     const getAds=()=>page.evaluate(()=>[...document.querySelectorAll('a[href]')].filter(a=>/a8\.net/i.test(a.href)).map(a=>({href:a.href,visible:!!a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'})))
     ads=await getAds()
     if(JSON.stringify(ads)!==JSON.stringify(expected[path])){await page.waitForTimeout(800);ads=await getAds()}
     if(JSON.stringify(ads)!==JSON.stringify(expected[path]))errors.push('approved href or visibility differs')
   }catch(e){errors.push(String(e).slice(0,350))}
   finally{await context.close()}
   rows.push({path,width,ads,expected:expected[path],failures:errors})
   if(++completed%16===0)console.log('approved ad browser rows',completed,'/128')
  }
 }
 await Promise.all([worker(),worker()])
}finally{await browser.close()}
const failures=rows.filter(r=>r.failures.length)
const result={origin:base,expectedRoutes:64,actualRows:rows.length,expectedRows:128,externalRequestsBlocked:blocked,localRequests,realAdClicks:0,outboundExternalAllowed:0,pass:rows.length===128&&!failures.length,releaseAllowed:false,failures,rows}
await mkdir(dirname(report),{recursive:true});await writeFile(report,JSON.stringify(result,null,2))
console.log(JSON.stringify({actualRows:rows.length,pass:result.pass,externalRequestsBlocked:blocked,failures:failures.length}))
if(!result.pass)process.exitCode=1
