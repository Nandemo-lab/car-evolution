import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sitemapPaths,assertAbsentPaths,replaceOnce} from './phase-v-1018-production-gate.mjs'

export const PIN=Object.freeze({
  source:'8a0403000a41ab84d26572967abc05c43baec275',
  previousSource:'aa8d507aeabefc3369767f179f21037f254c2432',
  selectionCandidate:'fda53b802c242b32d4abc0fde8de3f7c460ac88c',
  previousHead:'3755cb41a0d8ec36f2bbcb330e91bf4994cff209',
  gate:'cb7843e098b5b19b2c54cb9e7fc2077b644863cf',
  stageRun:50172006445, stageArtifact:17171716968,
  previousRun:50033161767, previousArtifact:17108352359,
  previousWorker:'9a7c8a98-398f-4bfe-8a55-b3bcc9621ad4',
  stageBranch:'codex/carvista-60-value-stage-20261217',
  stagePath:'.github/workflows/affiliate-growth-1018-stage-only.yml',
  artifactName:'carvista-1018-60-batched-value-kpi-seo-evidence',
  pathHash:'98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6',
  reviewUntil:'2026-12-30T23:09:00Z',
  published:1018, held:25,
  selectionSource:'c71255f5b5817ab9a6f8faffbddb744d86b00751',
})
const hash=paths=>createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')
const exact=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort())
const json=path=>JSON.parse(readFileSync(path,'utf8'))
export function validateDispatch({ref,sha,expectedSha,worker,run,attempt='1',now=Date.now()}){
  assert.equal(ref,'refs/heads/main')
  assert.equal(attempt,'1','Do not rerun an old protected workflow; dispatch a new reviewed run')
  assert.match(expectedSha??'',/^[0-9a-f]{40}$/)
  assert.equal(sha,expectedSha)
  assert.equal(worker,PIN.previousWorker)
  assert.equal(run,String(PIN.stageRun))
  assert(now<Date.parse(PIN.reviewUntil),'A8 review expired; revalidate before publishing')
}
export function checkRuns(stage,prior,artifact,priorArtifact){
  assert.equal(stage.id,PIN.stageRun)
  assert.equal(stage.head_sha,PIN.gate)
  assert.equal(stage.head_branch,PIN.stageBranch)
  assert.equal(stage.path,PIN.stagePath)
  assert.equal(stage.event,'push')
  assert.equal(prior.id,PIN.previousRun)
  assert.equal(prior.head_branch,'main')
  assert.equal(prior.path,'.github/workflows/affiliate-growth-1018-production.yml')
  assert.equal(prior.head_sha,PIN.previousHead)
  assert.equal(prior.event,'workflow_dispatch')
  for(const run of [stage,prior]){
    assert.equal(run.status,'completed')
    assert.equal(run.conclusion,'success')
  }
  assert.equal(artifact.id,PIN.stageArtifact)
  assert.equal(artifact.name,PIN.artifactName)
  assert.equal(artifact.expired,false)
  assert(artifact.size_in_bytes>0)
  assert.equal(priorArtifact.id,PIN.previousArtifact)
  assert.equal(priorArtifact.name,'carvista-1018-affiliate-growth-production-evidence')
  assert(priorArtifact.size_in_bytes>0)
  assert.equal(priorArtifact.expired,false)
}
export function checkPackage(baselineXml,stageXml,manifest,selection,diff,reviewedXml,reviewedManifest){
  const live=sitemapPaths(baselineXml)
  const staged=sitemapPaths(stageXml)
  const reviewed=sitemapPaths(reviewedXml)
  assert.equal(live.length,PIN.published)
  assert.equal(new Set(live).size,PIN.published)
  assert.equal(hash(live),PIN.pathHash)
  exact(live,staged);exact(staged,reviewed)
  assert.equal(selection.sourceCandidateSha,PIN.selectionCandidate)
  assert.equal(selection.deferred.length,PIN.held)
  assert.equal(new Set(selection.deferred).size,PIN.held)
  for(const m of [manifest,reviewedManifest]){
    assert.equal(m.candidateSha,PIN.source)
    assert.equal(m.releaseType,'production-repair')
    assert.equal(m.approvalState,'OWNER_APPROVAL_REQUIRED')
    assert.equal(m.publicationPerformed,false)
    assert.equal(m.indexingPerformed,false)
    assert.equal(m.liveUrlCount,PIN.published)
    assert.equal(m.stagedUrlCount,PIN.published)
    assert.equal(m.addedUrlCount,0)
    assert.equal(m.deferredUrlCount,PIN.held)
    assert.equal(m.deferredRedirects,0)
    exact(m.selectedPaths,[])
    exact(m.deferredWithoutRedirect,selection.deferred)
    assert(m.deferredWithoutRedirect.every(path=>!live.includes(path)))
    exact(m.evidence.map(row=>row.path),live)
    for(const flag of ['liveUrlsPreserved','selfCanonical','noNoindex','localImagesPresent','runtimeDeferredLinksFiltered'])assert.equal(m.checks[flag],true,flag)
  }
  assert.equal(diff.previousUrlCount,PIN.published)
  assert.equal(diff.candidateUrlCount,PIN.published)
  assert.equal(diff.newUrlCount,0)
  assert.deepEqual(diff.removed,[])
  assert.deepEqual(diff.indexingQueue,[])
}
export function validateAdReport(report,stock,additional,insurance=0){
  assert(Number.isSafeInteger(insurance)&&insurance>=0,'Explicit reviewed insurance count')
  assert.equal(report.authorizedInsurancePages??0,insurance)
  assert.equal(report.authorizedStockPages,stock)
  assert.equal(report.authorizedAdditionalValuationPages,additional)
  assert.equal(report.legacyValuationPages,6)
  assert.equal(report.mobileConditions,(stock+additional+insurance+6)*3)
  assert.equal(report.realAdClicks,0)
  assert.equal(report.realImpressions,0)
}
export function validateDecisionReport(report){
  const ownership=['/voxy-90-gas-vs-hybrid-choice.html','/sienta-10-gas-vs-hybrid-choice.html','/stepwgn-2022-gas-vs-ehev-choice.html','/serena-c28-gas-vs-epower-choice.html','/nbox-jf5-na-vs-turbo-choice.html','/freed-2024-gas-vs-ehev-choice.html','/yaris-2020-gas-vs-hybrid-choice.html','/corolla-cross-2025-z-vs-gr-sport.html','/aqua-2021-ff-vs-efour-choice.html']
  const family='/freed-2024-seats-used-check.html',parking='/rav4-50-vs-60.html'
  const widths=[375,390,1440]
  assert.equal(report.realAdClicks,0)
  assert.equal(report.externalRequestsAllowed,0)
  assert.equal(report.checked.length,33)
  const expected=[...ownership,family,parking].flatMap(path=>widths.map(width=>path+'|'+width))
  exact(report.checked.map(row=>row.path+'|'+row.width),expected)
  for(const row of report.checked){
    assert.equal(row.invalidInputRejected,true)
    if(row.path===family) assert.equal(row.conditions,true)
    else if(row.path===parking) assert.equal(row.parkingEnvelope,true)
    else {assert.equal(row.ownership,true);assert.equal(row.ownershipCrossover,true);assert.equal(row.hubLink,true);assert.equal(row.horizons,true);assert.equal(row.usageEvent,true)}
  }
  assert.equal(report.handoffChecked.length,3)
  exact(report.handoffChecked.map(row=>String(row.width)),widths.map(String))
  for(const row of report.handoffChecked)for(const k of ['sharedUsageRetained','privateQuoteNotTransferred','gradeReplacementScoped','noOverflow'])assert.equal(row[k],true,k)
  const phev=['/prius-60-hev-vs-phev-choice.html','/rav4-50-hybrid-vs-phv-choice.html','/harrier-80-hev-vs-phev-2022.html']
  assert.equal(report.phevChecked.length,9)
  exact(report.phevChecked.map(row=>row.path+'|'+row.width),phev.flatMap(path=>widths.map(width=>path+'|'+width)))
  for(const row of report.phevChecked)for(const k of ['energyCosts','incompleteNetRefused','invalidInputRejected','noOverflow'])assert.equal(row[k],true,k)
}
const legacySources=Object.freeze(['/voxy-70-80-90.html','/voxy-generations.html'])
const legacyTarget='/cars/voxy.html'
export function validateLegacyRedirectReport(report){
  exact(report.sources,legacySources)
  assert.equal(report.target,legacyTarget)
  assert.equal(report.status,308)
  assert.equal(report.configOnly,true)
  assert.equal(report.canonicalInSitemap,true)
  assert.equal(report.aliasesOutsideSitemap,true)
}
// The previous reviewed Worker deliberately lacks the newly repaired alias.
// Keep old-state checks and new-state checks distinct: neither permits drift.
export async function verifyLegacyBaseline(origin,fetcher=fetch){
  assert.equal(origin,'https://carvista.jp','Unsafe legacy baseline origin')
  const existing=legacySources[0], newlyRepaired=legacySources[1]
  const prior=await fetcher(new URL(existing,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)})
  assert.equal(prior.status,308,existing)
  const location=prior.headers.get('location')
  assert(location,existing+' missing location')
  assert.equal(new URL(location,origin).href,new URL(legacyTarget,origin).href,existing+' wrong redirect destination')
  const absent=await fetcher(new URL(newlyRepaired,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)})
  assert.equal(absent.status,404,newlyRepaired+' must be absent on reviewed previous Worker')
  return {existing,existingStatus:308,target:legacyTarget,newlyRepaired,previousStatus:404,origin,verifiedHttp:true}
}
export async function verifyLegacyAliases(origin,fetcher=fetch){
  assert(['http://127.0.0.1:4183','https://carvista.jp'].includes(origin),'Unsafe legacy redirect origin')
  const target=new URL(legacyTarget,origin).href
  for(const source of legacySources){
    const response=await fetcher(new URL(source,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)})
    assert.equal(response.status,308,source)
    const location=response.headers.get('location')
    assert(location,source+' missing location')
    assert.equal(new URL(location,origin).href,target,source+' wrong redirect destination')
  }
  return {sources:legacySources,target:legacyTarget,status:308,origin,verifiedHttp:true}
}
export function validateFundingReport(report){
  const loan='/car-loan-three-five-ten-year-ownership.html', lease='/car-tax-insurance-maintenance-budget.html'
  assert.equal(report.externalRequestsAllowed,0)
  assert.equal(report.realAdClicks,0)
  assert.equal(report.checked.length,8)
  exact(report.checked.map(row=>row.path+'|'+row.width),[loan,lease].flatMap(path=>[375,390,430,1440].map(width=>path+'|'+width)))
  for(const row of report.checked){
    for(const key of ['missingInputRejected','privateInputsExcludedFromEvent','noOverflow'])assert.equal(row[key],true,key)
    const flags=row.path===loan?['validCalculation','returnVsSale','invalidBalloonRejected']:['leaseCompare','excessKm','unknownLimit']
    for(const key of flags)assert.equal(row[key],true,key)
  }
}
export function validateVisibilityReport(report){
  const cases=[
    ['/rav4-50-x-gas-ff-vs-4wd-used.html','view_managed_affiliate','guide-decision'],
    ['/noah-70-used-check.html','view_managed_affiliate','guide-decision'],
    ['/cars/noah.html','view_legacy_affiliate','car-before-back-home'],
    ['/noah-80-vs-90.html','view_legacy_affiliate','comparison-before-more']
  ]
  assert.equal(report.decisionContextChecked,true)
  assert.equal(report.checked.length,12)
  for(const k of ['externalRequestsAllowed','realAdClicks','realAdImpressions'])assert.equal(report[k],0,k)
  const expected=cases.flatMap(([path,event,slot])=>[375,390,1440].map(width=>[path,width,event,slot].join('|')))
  exact(report.checked.map(r=>[r.path,r.width,r.eventName,r.slot].join('|')),expected)
  for(const row of report.checked){assert.equal(row.localDwellEvents,1);assert.equal(row.localClickEvents,0)}
}
export function validateKeepReplaceReport(report) {
  assert.equal(report.path,'/inspection-before-replacement-repair-or-sell.html')
  assert.equal(report.externalRequestsAllowed,0);assert.equal(report.realAdClicks,0)
  assert.equal(report.checked.length,4)
  exact(report.checked.map(row=>row.width),[375,390,430,1440])
  for(const row of report.checked){
    for(const key of ['valid','priorCashForm','staleCleared','emptyBlocked','noOverflow','touchTargets'])assert.equal(row[key],true,key)
    assert.equal(row.formTransfers,0)
  }
}
export function validateHandoffReport(report) {
  assert.equal(report.externalRequestsAllowed,0);assert.equal(report.realAdClicks,0)
  assert.equal(report.checked.length,4)
  exact(report.checked.map(row=>row.path+'|'+row.width),['/cars/sienta.html','/cars/vezel.html'].flatMap(path=>[390,1440].map(width=>path+'|'+width)))
  for(const row of report.checked) {
    assert.equal(row.links,2);assert.equal(row.noOverflow,true)
  }
}
export function validateSeoHubReport(report,origin) {
  assert(['http://127.0.0.1:4182','https://carvista.jp'].includes(origin))
  assert.equal(report.origin,origin)
  for(const k of ['externalRequestsAllowed','realAdClicks','realImpressions'])assert.equal(report[k],0,k)
  const paths=['prius','cx-5','hustler','solio','vellfire'].map(name=>'/cars/'+name+'.html')
  const expected=paths.flatMap(path=>[390,1440].map(width=>path+'|'+width))
  exact(report.checked.map(row=>row.path+'|'+row.width),expected)
  for(const row of report.checked){
    assert.equal(row.terms,3);assert.equal(row.links,2)
    for(const k of ['metadata','canonical','noOverflow'])assert.equal(row[k],true,k)
  }
  assert(Array.isArray(report.navigationRetries)&&report.navigationRetries.length<=3)
  if(origin!=='https://carvista.jp')assert.equal(report.navigationRetries.length,0)
  const seen=new Set()
  for(const row of report.navigationRetries){
    const key=row.path+'|'+row.width
    assert(expected.includes(key)&&!seen.has(key));seen.add(key)
    assert.equal(row.reason,'navigation-timeout');assert.equal(row.passed,true)
  }
  return report.checked.length
}
export function validateStagePurchaseEvidence(dir,pin=PIN) {
  const manifest=json(join(dir,'phase-n-release-manifest.json'))
  assert.equal(manifest.candidateSha,pin.source)
  const xml=readFileSync(join(dir,'staged-sitemap.xml'),'utf8')
  const paths=sitemapPaths(xml),diff=json(join(dir,'release-diff.json'))
  assert.equal(paths.length,pin.published);assert.equal(new Set(paths).size,pin.published)
  assert.equal(hash(paths),pin.pathHash)
  assert.equal(manifest.releaseType,'production-repair');assert.equal(manifest.approvalState,'OWNER_APPROVAL_REQUIRED')
  assert.equal(manifest.publicationPerformed,false);assert.equal(manifest.indexingPerformed,false)
  assert.equal(manifest.liveUrlCount,pin.published);assert.equal(manifest.stagedUrlCount,pin.published)
  assert.equal(manifest.deferredUrlCount,pin.held);assert.equal(manifest.addedUrlCount,0)
  assert.equal(manifest.deferredWithoutRedirect.length,pin.held)
  assert.equal(new Set(manifest.deferredWithoutRedirect).size,pin.held)
  assert(manifest.deferredWithoutRedirect.every(path=>!paths.includes(path)))
  exact(manifest.evidence.map(row=>row.path),paths)
  for(const k of ['liveUrlsPreserved','selfCanonical','noNoindex','localImagesPresent','runtimeDeferredLinksFiltered'])assert.equal(manifest.checks[k],true,k)
  assert.equal(diff.previousPathsSha256,pin.pathHash);assert.equal(diff.previousUrlCount,pin.published)
  assert.equal(diff.candidateUrlCount,pin.published);assert.equal(diff.newUrlCount,0);exact(diff.removed,[]);exact(diff.indexingQueue,[])
  const http=json(join(dir,'staged-http.json')),browser=json(join(dir,'staged-browser.json'))
  assert.equal(http.published,pin.published);assert.equal(http.excluded,pin.held);assert.equal(http.checked,pin.published+pin.held)
  assert.equal(http.failureCount,0);exact(http.failures,[])
  assert.equal(browser.stagedPages,pin.published);assert.equal(browser.deferredPages,pin.held)
  assert.equal(browser.failureCount,0);exact(browser.browserFailures,[])
  validateAdReport(json(join(dir,'staged-managed-ads.json')),48,6)
  const legacy=json(join(dir,'staged-legacy-ads.json'))
  assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0)
  validateDecisionReport(json(join(dir,'staged-decision-interactions.json')))
  validateVisibilityReport(json(join(dir,'staged-affiliate-visibility.json')))
  validateFundingReport(json(join(dir,'staged-funding-interactions.json')))
  validateLegacyRedirectReport(json(join(dir,'staged-legacy-redirects.json')))
  const keep=json(join(dir,'staged-keep-replace-interactions.json'))
  validateKeepReplaceReport(keep)
  const vezel=json(join(dir,'staged-vezel-purchase-links.json'))
  assert.equal(vezel.path,'/cars/vezel.html');assert.equal(vezel.realAdClicks,0);assert.equal(vezel.externalRequestsAllowed,0)
  assert.equal(vezel.checked.length,2);exact(vezel.checked.map(row=>row.width),[390,1440])
  for(const row of vezel.checked){assert.equal(row.links,2);assert.equal(row.noOverflow,true)}
  const sienta=json(join(dir,'staged-sienta-withheld-annual.json'))
  assert.equal(sienta.withheldStillExcluded,true);assert.equal(sienta.realAdClicks,0);assert.equal(sienta.externalRequestsAllowed,0)
  assert.equal(sienta.checked.length,2);exact(sienta.checked.map(row=>row.width),[390,1440])
  for(const row of sienta.checked){
    assert.equal(row.sientaLinks,2)
    for(const k of ['withheld404','sourceOnlyAnnualBoundary','noOverflow','staleCleared'])assert.equal(row[k],true,k)
  }
  const seoBytes=readFileSync(join(dir,'staged-seo-hubs.json'))
  const seoHubWidths=validateSeoHubReport(JSON.parse(seoBytes),'http://127.0.0.1:4182')
  return {sourceSha:pin.source,keepReplaceWidths:keep.checked.length,hubWidths:vezel.checked.length+sienta.checked.length,withheldStillExcluded:true,seoHubWidths,seoReportSha256:createHash('sha256').update(seoBytes).digest('hex')}
}
// Live-only direct GET navigations: the default load wait is not a readiness
// contract. Preserve context/session and QA hooks; never retry a user action,
// HTTP failure, calculator assertion or a missing explicit readiness signal.
export async function navigateLiveInteraction({page,url,retries}) {
  const target=new URL(url)
  assert(target.origin==='https://carvista.jp'&&!target.search&&!target.hash)
  assert(/^\/[a-zA-Z0-9._/-]+\.html$/.test(target.pathname))
  const width=page.viewportSize().width, path=target.pathname
  const navigate=()=>page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  let response
  try{response=await navigate()}
  catch(error){
    if(error?.name!=='TimeoutError'||!/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(error.message)||retries.length>=3||retries.some(row=>row.path===path&&row.width===width))throw error
    const row={path,width,reason:'navigation-timeout',passed:false}
    retries.push(row)
    response=await navigate()
    row.passed=true
  }
  assert.equal(response?.status(),200,path)
  await page.waitForFunction(()=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded',null,{timeout:10000})
}
const withLiveNavigation=(source,expectedCount)=>{
  let count=0
  const patched=source.replace(/await page\.goto\((origin[^)\n]+)\)/g,(_,url)=>{
    count++
    return 'await navigateLiveInteraction({page,url:'+url+',retries:navigationRetries})'
  })
  assert.equal(count,expectedCount,'Unexpected reviewed interaction navigation count')
  // Leave all semantic assertions, route rules and user actions unchanged.
  return 'const navigationRetries=[]\n'+navigateLiveInteraction.toString()+'\n'+patched
}
export function prepareLiveKeepReplace(candidate) {
  const script='staged-keep-replace-interactions.mjs'
  const original=readFileSync(join(candidate,'scripts',script),'utf8')
  let live=replaceOnce(original,"const origin='http://127.0.0.1:4182'","const origin='https://carvista.jp'")
  live=replaceOnce(live,"if(route.request().method()!=='GET'||Object.keys(inputs).some(key=>new URL(url).searchParams.has(key))) formTransfers++","if(route.request().method()!=='GET'||[...Object.keys(inputs),...Object.keys(oldInputs)].some(key=>new URL(url).searchParams.has(key))){formTransfers++;return route.abort()}")
  live=replaceOnce(live,"await page.goto(origin+path,{waitUntil:'networkidle'})","await page.goto(origin+path)")
  live=withLiveNavigation(live,1)
  live=replaceOnce(live,'realAdClicks:0','realAdClicks:0,navigationRetries')
  writeFileSync(join(candidate,'scripts','live-'+script),live)
}
export function prepareLiveReviewers(candidate){
  for(const base of ['staged-decision-interactions','staged-affiliate-visibility-gate','staged-balloon-loan-interactions']){
    const original=readFileSync(join(candidate,'scripts',base+'.mjs'),'utf8')
    // Never edit the source package; reviewed browser copies retain their
    // exact origin-only routes and only substitute the host being audited.
    // The funding reviewer intentionally accepts only localhost when used
    // in isolation. Its production copy must opt into the one audited
    // production origin, never an environment-provided arbitrary target.
    let live=base==='staged-balloon-loan-interactions'
      ?replaceOnce(replaceOnce(original,"const origin=process.env.CARVISTA_TEST_ORIGIN||'http://127.0.0.1:4182'","const origin='https://carvista.jp'"),"if(!/^http:\\/\\/(127\\.0\\.0\\.1|localhost):[0-9]+$/.test(origin)) throw Error('Local origin required')","if(origin!=='https://carvista.jp') throw Error('Exact production review origin required')")
      :replaceOnce(original,"const origin='http://127.0.0.1:4182'","const origin='https://carvista.jp'")
    live=withLiveNavigation(live,{'staged-decision-interactions':5,'staged-affiliate-visibility-gate':3,'staged-balloon-loan-interactions':2}[base])
    if(base==='staged-decision-interactions'){
      live=replaceOnce(live,'await page.waitForURL(origin+path)',"await page.waitForURL(origin+path,{waitUntil:'domcontentloaded',timeout:30000})")
      live=replaceOnce(live,"await page.waitForURL(origin+'/choose-two-vehicles.html#buyer-planning')","await page.waitForURL(origin+'/choose-two-vehicles.html#buyer-planning',{waitUntil:'domcontentloaded',timeout:30000})")
    }
    // Record the bounded attempts in the post-publish evidence, if any.
    live=replaceOnce(live,'realAdClicks:0','realAdClicks:0,navigationRetries')
    writeFileSync(join(candidate,'scripts','live-'+base+'.mjs'),live)
  }
}
// One fresh, fully checked browser attempt only for a live hydration-wait timeout.
// HTTP failures, bad canonicals, noindex, deferred links and systemic timeouts never pass.
export async function retryHydrationOnce({origin,path,error,inspect,freshPage,retries}){
  const reason=/^page\.waitForFunction: Timeout 10000ms exceeded\.?$/.test(error?.message??'')?'guard-readiness-timeout':
    /^page\.goto: Timeout 20000ms exceeded\.?(?:\n|$)/.test(error?.message??'')?'navigation-timeout':null
  if(origin!=='https://carvista.jp'||error?.name!=='TimeoutError'||!reason||retries.length>=3||retries.some(row=>row.path===path))throw error
  const entry={path,reason,passed:false}
  retries.push(entry)
  let retryPage
  try{
    retryPage=await freshPage()
    await inspect(retryPage)
    entry.passed=true
  }catch(retryError){
    entry.retryFailure=String(retryError?.message??retryError).slice(0,240)
    throw retryError
  }finally{if(retryPage)await retryPage.close()}
}
// A load event is not a reliable readiness signal for live advertising
// layouts. Navigate to DOMContentLoaded and then run every original mount,
// exact-link, disclosure, analytics, size, and canonical assertion. Only an
// actual navigation timeout on the exact live host merits one fresh page.
export async function openManagedPage({origin,path,width,page,context,retries}) {
  const navigate=target=>target.goto(origin+path,{waitUntil:'domcontentloaded',timeout:30000})
  try {return {page,response:await navigate(page)}}
  catch(error) {
    if(origin!=='https://carvista.jp'||error?.name!=='TimeoutError'||
      !/^page\.goto: Timeout 30000ms exceeded\.?(?:\n|$)/.test(error.message)||
      retries.length>=3||retries.some(row=>row.path===path&&row.width===width)) throw error
    const entry={path,width,reason:'navigation-timeout',passed:false}
    retries.push(entry)
    await page.close()
    const fresh=await context.newPage()
    try {
      const response=await navigate(fresh)
      entry.passed=true
      return {page:fresh,response}
    } catch(retryError) {await fresh.close();throw retryError}
  }
}
export function prepareManagedNavigation(candidate,expectedBlob='6bbe58cfcbd2d0938fb2243fa201c5f3194b1dc0') {
  assert(['6bbe58cfcbd2d0938fb2243fa201c5f3194b1dc0','788dcadbb8acf6f67d59104e1e7aa27f194b5749'].includes(expectedBlob),'Unreviewed managed reviewer blob pin')
  const path=join(candidate,'scripts','managed-affiliate-authorized-gate.mjs')
  let source=readFileSync(path,'utf8')
  // Both reviewed old and candidate copies are the exact same blob. Refuse
  // any unreviewed script shape before modifying the temporary audit copy.
  const blobHash=createHash('sha1').update('blob '+Buffer.byteLength(source)+'\0').update(source).digest('hex')
  assert.equal(blobHash,expectedBlob,'Unexpected managed reviewer blob')
  source=replaceOnce(source,'let mobile=0,blocked=0','let mobile=0,blocked=0\nconst navigationRetries=[]\n'+openManagedPage.toString())
  source=replaceOnce(source,'    const page=await context.newPage()','    let page=await context.newPage()')
  source=replaceOnce(source,"      const response=await page.goto(origin+offer.pagePath,{waitUntil:'load',timeout:30000})", "      const opened=await openManagedPage({origin,path:offer.pagePath,width,page,context,retries:navigationRetries});page=opened.page;const response=opened.response")
  source=replaceOnce(source,"      const response=await page.goto(origin+path,{waitUntil:'load'})", "      const opened=await openManagedPage({origin,path,width,page,context,retries:navigationRetries});page=opened.page;const response=opened.response\n      await page.waitForFunction(()=>Boolean(document.querySelector('[data-affiliate-page-disclosure]'))&&window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded',null,{timeout:10000})")
  source=replaceOnce(source,"()=>document.querySelectorAll('[data-managed-program]').length===1", "()=>document.querySelectorAll('[data-managed-program]').length===1&&window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded'")
  source=replaceOnce(source,'blockedExternalRequests:blocked,realAdClicks:0,realImpressions:0','blockedExternalRequests:blocked,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0,navigationRetries')
  writeFileSync(path,source)
}
// The remaining six-placement check previously waited for networkidle on
// the live Noah hub. Use explicit runtime readiness while retaining every
// original placement, disclosure, exact-link and event assertion.
export function prepareLegacyNavigation(candidate) {
  const path=join(candidate,'scripts','affiliate-dom-gate.mjs')
  let source=readFileSync(path,'utf8')
  source=replaceOnce(source,'const browser = await chromium.launch','const navigationRetries=[]\n'+openManagedPage.toString()+'\nconst browser = await chromium.launch')
  source=replaceOnce(source,'    const page = await context.newPage()','    let page = await context.newPage()')
  source=replaceOnce(source,"      const response = await page.goto(new URL(path, origin).href, { waitUntil: 'networkidle', timeout: 30000 })",`      const opened=await openManagedPage({origin,path,width:390,page,context,retries:navigationRetries});page=opened.page;const response=opened.response
      await page.waitForFunction(expected=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded'&&document.querySelectorAll('[data-referral="valuation"]').length===Number(expected),expectedValuation,{timeout:10000})`)
  source=replaceOnce(source,'duplicatePlacements: 0, gulliverPlacements: 0','duplicatePlacements: 0, gulliverPlacements: 0, externalRequestsAllowed:0, realAdClicks:0, realImpressions:0, navigationRetries')
  writeFileSync(path,source)
}
export function prepareOfficialNavigation(candidate) {
  const path=join(candidate,'scripts','phase-v-1018-release-browser.mjs')
  let source=readFileSync(path,'utf8')
  source=replaceOnce(source,'const browser = await chromium.launch','const navigationRetries=[]\n'+openManagedPage.toString()+'\nconst browser = await chromium.launch')
  source=replaceOnce(source,"  const page=await browser.newPage({viewport:{width,height:844}})","  const context=await browser.newContext({viewport:{width,height:844}});let page=await context.newPage()")
  source=replaceOnce(source,"await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())","await context.route('**/*',route=>route.request().url().startsWith(origin+'/')&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort())")
  source=replaceOnce(source,"      const response=await page.goto(origin+path,{waitUntil:'load'})",`      const opened=await openManagedPage({origin,path,width,page,context,retries:navigationRetries});page=opened.page;const response=opened.response
      await page.waitForFunction(()=>window.__carvistaStageGuardReady===true&&document.fonts.status==='loaded'&&[...document.querySelectorAll('main img')].filter(img=>img.loading!=='lazy').every(img=>img.complete),null,{timeout:10000})`)
  source=replaceOnce(source,'} finally {await page.close()}','} finally {await context.close()}')
  source=replaceOnce(source,'failures:0,externalRequestsBlocked:true','failures:0,externalRequestsBlocked:true,externalRequestsAllowed:0,navigationRetries')
  writeFileSync(path,source)
}
function validateReadOnlyNavigation(report,paths,expectedWidth) {
  assert.equal(report.externalRequestsAllowed,0)
  assert(Array.isArray(report.navigationRetries)&&report.navigationRetries.length<=3)
  const keys=new Set()
  for(const r of report.navigationRetries){
    assert(paths.includes(r.path));assert.equal(r.width,expectedWidth)
    assert.equal(r.reason,'navigation-timeout');assert.equal(r.passed,true)
    assert(!keys.has(r.path));keys.add(r.path)
  }
}
function validateManagedPreflight(report,paths) {
  validateAdReport(report,48,6)
  assert.equal(report.externalRequestsAllowed,0)
  assert(Array.isArray(report.navigationRetries)&&report.navigationRetries.length<=3)
  const keys=new Set()
  for(const row of report.navigationRetries) {
    assert(paths.includes(row.path));assert([375,390,430].includes(row.width))
    assert.equal(row.reason,'navigation-timeout');assert.equal(row.passed,true)
    assert(!keys.has(row.path+'|'+row.width));keys.add(row.path+'|'+row.width)
  }
}
// Bind the advertising and prior official-fact checks as well as the entire
// public browser inventory. A report from another run or a partial check
// cannot satisfy the protected step, even if the page-count proof is valid.
export function makeCompletePreapprovalProof(reportBytes,sitemap,extra,context,pin=PIN) {
  const proof=makePreapprovalProof(reportBytes,sitemap,context,pin)
  assert.deepEqual(Object.keys(extra).sort(),['legacy','managed','official','stage'])
  const paths=sitemapPaths(sitemap)
  validateManagedPreflight(JSON.parse(extra.managed),paths)
  const legacy=JSON.parse(extra.legacy),official=JSON.parse(extra.official)
  const stage=JSON.parse(extra.stage)
  assert.match(stage.seoReportSha256??'',/^[a-f0-9]{64}$/)
  assert.deepEqual(stage,{sourceSha:pin.source,keepReplaceWidths:4,hubWidths:4,withheldStillExcluded:true,seoHubWidths:10,seoReportSha256:stage.seoReportSha256})
  assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0)
  assert.equal(legacy.realAdClicks,0);assert.equal(legacy.realImpressions,0)
  validateReadOnlyNavigation(legacy,paths,390)
  validateReadOnlyNavigation(official,paths,390)
  assert.equal(official.origin,'https://carvista.jp');assert.equal(official.selectedMobileConditions,0)
  assert.equal(official.officialRenderedPages,7);assert.equal(official.failures,0);assert.equal(official.externalRequestsBlocked,true)
  return {...proof,preflightVersion:4,extraSha256:Object.fromEntries(Object.entries(extra).map(([key,bytes])=>[key,createHash('sha256').update(bytes).digest('hex')]))}
}
export function verifyCompletePreapprovalProof(reportBytes,sitemap,extra,proof,context,pin=PIN) {
  assert.deepEqual(proof,makeCompletePreapprovalProof(reportBytes,sitemap,extra,context,pin),'Complete preapproval proof does not match this protected run')
}
const preflightExtra=dir=>Object.fromEntries(['managed','legacy','official','stage'].map(name=>[name,readFileSync(join(dir,'preflight-'+name+'.json'))]))

// The read-only browser proof is bound to this workflow run, source, old Worker
// and exact public paths. The protected job revalidates the active Worker and
// current sitemap before trusting the proof; unrelated/failed runs cannot pass.
export function makePreapprovalProof(reportBytes,sitemap,{workflowSha,runId},pin=PIN){
  assert.match(workflowSha??'',/^[a-f0-9]{40}$/)
  assert.match(runId??'',/^[0-9]+$/)
  const paths=sitemapPaths(sitemap)
  assert.equal(paths.length,pin.published)
  assert.equal(new Set(paths).size,pin.published)
  assert.equal(hash(paths),pin.pathHash)
  const report=JSON.parse(reportBytes)
  assert.equal(report.stagedPages,pin.published)
  assert.equal(report.deferredPages,pin.held)
  assert.equal(report.failureCount,0)
  assert.deepEqual(report.browserFailures,[])
  assert.deepEqual(report.selectedInbound,{})
  assert(Array.isArray(report.browserRetries)&&report.browserRetries.length<=3)
  assert.equal(new Set(report.browserRetries.map(row=>row.path)).size,report.browserRetries.length)
  for(const row of report.browserRetries){
    assert(paths.includes(row.path));assert(['guard-readiness-timeout','navigation-timeout'].includes(row.reason));assert.equal(row.passed,true)
    assert(!('retryFailure' in row))
  }
  return {workflowSha,runId,candidateSha:pin.source,previousWorker:pin.previousWorker,pathHash:pin.pathHash,
    reportSha256:createHash('sha256').update(reportBytes).digest('hex')}
}
export function verifyPreapprovalProof(reportBytes,sitemap,proof,context,pin=PIN){
  assert.deepEqual(proof,makePreapprovalProof(reportBytes,sitemap,context,pin),'Preapproval proof does not match this protected run')
}
export function prepareBrowserHydrationRetry(candidate){
  const path=join(candidate,'scripts','staged-release-browser-gate.mjs')
  let source=readFileSync(path,'utf8')
  source=replaceOnce(source,'const failures = []','const failures = []\nconst browserRetries = []\n'+retryHydrationOnce.toString())
  source=replaceOnce(source,`  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.route('**/*', route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())
  for (const path of paths) {
    try {`,`  const freshPage = async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    try {
      await page.route('**/*', route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())
      return page
    } catch (error) { await page.close(); throw error }
  }
  const page = await freshPage()
  for (const path of paths) {
    const inspect = async page => {`)
  source=replaceOnce(source,"    } catch (error) { failures.push(path + ': ' + error.message) }",`    }
    try { await inspect(page) }
    catch (error) {
      try { await retryHydrationOnce({origin,path,error,inspect,freshPage,retries:browserRetries}) }
      catch (retryError) { failures.push(path + ': ' + retryError.message) }
    }`)
  source=replaceOnce(source,'browserFailures: failures.slice(0, 20), failureCount: failures.length','browserFailures: failures.slice(0, 20), failureCount: failures.length, browserRetries')
  writeFileSync(path,source)
}
export function blockExternal(candidate){
  const edits=[
    ['staged-release-browser-gate.mjs',"if (origin.startsWith('http://127.0.0.1:')) await page.route","await page.route"],
    ['affiliate-dom-gate.mjs','  // The test inspects the approved markup',"  await context.route('**/*', route => route.request().url().startsWith(origin+'/') && ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort())\n  // The test inspects the approved markup"],
  ]
  for(const [file,before,after] of edits){
    const path=join(candidate,'scripts',file)
    writeFileSync(path,replaceOnce(readFileSync(path,'utf8'),before,after))
  }
}
async function dependencies(){
  assert(process.env.GH_TOKEN)
  const get=async path=>{
    const res=await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution'+path,{
      headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},
      signal:AbortSignal.timeout(15000)})
    assert(res.ok,'Unable to read reviewed GitHub evidence')
    return res.json()
  }
  const [head,...rows]=await Promise.all([get('/git/ref/heads/main'),get('/actions/runs/'+PIN.stageRun),get('/actions/runs/'+PIN.previousRun),get('/actions/artifacts/'+PIN.stageArtifact),get('/actions/artifacts/'+PIN.previousArtifact)])
  assert.equal(head.object?.sha,process.env.GITHUB_SHA,'Workflow is not the latest main head; use a new reviewed dispatch')
  checkRuns(...rows)
}
async function main(){
  const [command,...args]=process.argv.slice(2)
  if(command==='dispatch')validateDispatch({ref:process.env.GITHUB_REF,sha:process.env.GITHUB_SHA,expectedSha:process.env.EXPECTED_SHA,worker:process.env.EXPECTED_WORKER,run:process.env.STAGE_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT??''})
  else if(command==='dependencies')await dependencies()
  else if(command==='reviewers'){blockExternal(args[0]);prepareBrowserHydrationRetry(args[0]);prepareLegacyNavigation(args[0])}
  else if(command==='official-navigation')prepareOfficialNavigation(args[0])
  else if(command==='package'){
    const [live,staged,manifest,selection,diff,reviewed,reviewedManifest]=args
    checkPackage(readFileSync(live,'utf8'),readFileSync(staged,'utf8'),json(manifest),json(selection),json(diff),readFileSync(reviewed,'utf8'),json(reviewedManifest))
  }else if(command==='absent')await assertAbsentPaths(json(args[0]).deferred,args[1])
  else if(command==='decisions')validateDecisionReport(json(args[0]))
  else if(command==='funding')validateFundingReport(json(args[0]))
  else if(command==='alias-config')validateLegacyRedirectReport(json(args[0]))
  else if(command==='alias-baseline')console.log(JSON.stringify(await verifyLegacyBaseline(args[0])))
  else if(command==='alias-http')console.log(JSON.stringify(await verifyLegacyAliases(args[0])))
  else if(command==='preapproval-write')writeFileSync(args[2],JSON.stringify(makeCompletePreapprovalProof(readFileSync(args[0]),readFileSync(args[1],'utf8'),preflightExtra(args[3]),{workflowSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID})))
  else if(command==='preapproval-verify')verifyCompletePreapprovalProof(readFileSync(args[0]),readFileSync(args[1],'utf8'),preflightExtra(args[3]),json(args[2]),{workflowSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID})
  else if(command==='managed-navigation')prepareManagedNavigation(args[0],args[1])
  else if(command==='visibility')validateVisibilityReport(json(args[0]))
  else if(command==='live-reviewers')prepareLiveReviewers(args[0])
  else if(command==='live-keep-replace')prepareLiveKeepReplace(args[0])
  else if(command==='keep-replace')validateKeepReplaceReport(json(args[0]))
  else if(command==='handoff')validateHandoffReport(json(args[0]))
  else if(command==='seo-hubs')validateSeoHubReport(json(args[0]),args[1])
  else if(command==='stage-purchase')console.log(JSON.stringify(validateStagePurchaseEvidence(args[0])))
  else if(command==='ads')validateAdReport(json(args[0]),Number(args[1]),Number(args[2]),Number(args[3]??0))
  else throw new Error('Unknown protected affiliate release command')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error(error.message);process.exitCode=1})


