import { chromium } from 'playwright'
const entry='https://www.suzuki.co.jp/release/'
const host=new URL(entry).hostname
const okay=u=>{try{const a=new URL(u);return a.protocol==='https:'&&a.hostname===host&&!a.port&&!a.username&&!a.password}catch{return false}}
async function load(url,max=1000000){
  const res=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'manual',headers:{'user-agent':'CarVista Trend Radar (public news metadata check)'}})
  if(!res.ok)return {status:res.status,text:''}
  const rd=res.body.getReader();let size=0,chunks=[]
  while(true){let x=await rd.read();if(x.done)break;size+=x.value.length;if(size>max){await rd.cancel();return {status:res.status,text:'',oversize:true}}chunks.push(x.value)}
  return {status:res.status,text:Buffer.concat(chunks).toString('utf8')}
}
const html=await load(entry);const scripts=[...new Set([...html.text.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(x=>new URL(x[1],entry).href))].filter(okay)
const results=[]
for(const url of scripts.filter(u=>!/jquery|bootstrap|gtm|analytics|swiper|slick|polyfill/i.test(u)).slice(0,8)){
  try{const f=await load(url,600000);const literals=[...new Set([...f.text.matchAll(/["'`](?:[^"'`\s]{1,180})(?:\.json|\.csv|\.xml|\.php)(?:\?[^"'`\s]{0,100})?["'`]/gi)].map(m=>m[0].slice(1,-1)))].filter(x=>/release|news|list|data|archive|year/i.test(x)).slice(0,12);results.push({path:new URL(url).pathname,status:f.status,literals})}catch(e){results.push({path:new URL(url).pathname,error:String(e.message).slice(0,100)})}
}
console.log(JSON.stringify({listingStatus:html.status,scriptPaths:scripts.map(x=>new URL(x).pathname).slice(0,20),results}))
const browser=await chromium.launch({headless:true})
try{
 const page=await browser.newPage({serviceWorkers:'block'});const failed=[],external=new Set(),responses=[],errors=[]
 await page.route('**/*',route=>{const u=route.request().url();if(okay(u)&&['GET','HEAD'].includes(route.request().method()))return route.continue();try{external.add(new URL(u).hostname)}catch{};return route.abort()})
 page.on('requestfailed',q=>{if(okay(q.url()))failed.push({path:new URL(q.url()).pathname,error:q.failure()?.errorText})})
 page.on('response',q=>{if(okay(q.url())&&['xhr','fetch','script'].includes(q.request().resourceType()))responses.push({path:new URL(q.url()).pathname,status:q.status(),type:q.request().resourceType()})})
 page.on('pageerror',e=>errors.push(String(e.message).slice(0,130)))
 await page.goto(entry,{waitUntil:'domcontentloaded',timeout:30000})
 await page.locator('dl a[href*="/release/"]').first().waitFor({timeout:12000}).catch(()=>{})
 console.log(JSON.stringify({links:await page.locator('dl a[href*="/release/"]').count(),failed:failed.slice(0,12),external:[...external].slice(0,12),responses:responses.slice(0,24),errors:errors.slice(0,8)}))
}finally{await browser.close()}
