import assert from 'node:assert/strict'
import {qaFirstPartyUrl,validateQaOrigin} from './carvista-qa-network-guard.mjs'
// Native successor to the old audited temporary-script rewrites. Call only
// after installing the proven network guard on a service-worker-blocked context.
export async function navigateQaInteraction({page,origin,url,retries,localWaitUntil='load'}) {
  validateQaOrigin(origin);url=qaFirstPartyUrl(origin,url)
  if(origin!=='https://carvista.jp') {
    const response=await page.goto(url,{waitUntil:localWaitUntil})
    assert.equal(response?.status(),200,url)
    return response
  }
  const path=new URL(url).pathname,width=page.viewportSize().width
  const navigate=()=>page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  let response
  try{response=await navigate()}
  catch(error){
    if(error?.name!=='TimeoutError'||!/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(error.message)||retries.length>=3||retries.some(row=>row.path===path&&row.width===width))throw error
    const row={path,width,reason:'navigation-timeout',passed:false};retries.push(row)
    response=await navigate();row.passed=true
  }
  assert.equal(response?.status(),200,path)
  await page.waitForFunction(()=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded',null,{timeout:10000})
  return response
}
export async function retryGuardedHydration({origin,path,error,inspect,freshPage,retries}){
  const reason=/^page\.waitForFunction: Timeout 10000ms exceeded\.?$/.test(error?.message??'')?'guard-readiness-timeout':
    /^page\.goto: Timeout 20000ms exceeded\.?(?:\n|$)/.test(error?.message??'')?'navigation-timeout':null
  if(origin!=='https://carvista.jp'||error?.name!=='TimeoutError'||!reason||retries.length>=3||retries.some(row=>row.path===path))throw error
  const entry={path,reason,passed:false};retries.push(entry)
  let retryPage
  try{retryPage=await freshPage();await inspect(retryPage);entry.passed=true}
  finally{if(retryPage)await retryPage.close()}
}

export async function openGuardedManagedPage({origin,path,width,page,context,retries,localWaitUntil='load'}){
  const url=qaFirstPartyUrl(origin,path)
  const navigate=target=>target.goto(url,{waitUntil:origin==='https://carvista.jp'?'domcontentloaded':localWaitUntil,timeout:30000})
  try{return {page,response:await navigate(page)}}
  catch(error){
    if(origin!=='https://carvista.jp'||error?.name!=='TimeoutError'||
      !/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(error.message)||
      retries.length>=3||retries.some(row=>row.path===path&&row.width===width))throw error
    const entry={path,width,reason:'navigation-timeout',passed:false};retries.push(entry)
    await page.close();const fresh=await context.newPage()
    try{const response=await navigate(fresh);entry.passed=true;return {page:fresh,response}}
    catch(retryError){await fresh.close();throw retryError}
  }
}
