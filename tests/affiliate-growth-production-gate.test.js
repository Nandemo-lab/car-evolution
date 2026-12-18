import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PIN, validateDispatch, checkRuns, validateAdReport, validateDecisionReport, validateFundingReport, validateVisibilityReport, prepareLiveReviewers, blockExternal, checkPackage, validateLegacyRedirectReport, verifyLegacyAliases, verifyLegacyBaseline, retryHydrationOnce, prepareBrowserHydrationRetry, makePreapprovalProof, verifyPreapprovalProof,openManagedPage,prepareManagedNavigation,makeCompletePreapprovalProof,verifyCompletePreapprovalProof,validateStagePurchaseEvidence,validateKeepReplaceReport,validateHandoffReport,prepareLiveKeepReplace,prepareLegacyNavigation,prepareOfficialNavigation,validateSeoHubReport,navigateLiveInteraction } from '../scripts/affiliate-growth-production-gate.mjs'

const sha='a'.repeat(40)
const dispatch={ref:'refs/heads/main',sha,expectedSha:sha,worker:PIN.previousWorker,run:String(PIN.stageRun),now:Date.parse('2026-12-17T12:00:00+09:00')}
test('fixed reviewed main dispatch and deadline',()=>{
  validateDispatch(dispatch)
  for(const patch of [{ref:'refs/heads/test'},{sha:'b'.repeat(40)},{expectedSha:'abc'},{worker:'wrong'},{run:'12'},{attempt:'2'},{now:Date.parse(PIN.reviewUntil)}]){
    assert.throws(()=>validateDispatch({...dispatch,...patch}))
  }
})
const passed={status:'completed',conclusion:'success'}
const stage={...passed,id:PIN.stageRun,head_sha:PIN.gate,head_branch:PIN.stageBranch,path:PIN.stagePath,event:'push'}
const prior={...passed,id:PIN.previousRun,head_branch:'main',path:'.github/workflows/affiliate-growth-1018-production.yml',head_sha:PIN.previousHead,event:'workflow_dispatch'}
const artifact={id:PIN.stageArtifact,name:PIN.artifactName,expired:false,size_in_bytes:27568}
const old={id:PIN.previousArtifact,name:'carvista-1018-affiliate-growth-production-evidence',size_in_bytes:10000,expired:false}
test('stage evidence must be the precise successful isolated run and prior release',()=>{
  checkRuns(stage,prior,artifact,old)
  for(const patch of [{id:1},{head_sha:'b'.repeat(40)},{status:'in_progress'},{conclusion:'failure'},{head_branch:'main'}])assert.throws(()=>checkRuns({...stage,...patch},prior,artifact,old))
  assert.throws(()=>checkRuns(stage,{...prior,conclusion:'failure'},artifact,old))
  assert.throws(()=>checkRuns(stage,{...prior,head_sha:'b'.repeat(40)},artifact,old))
  assert.throws(()=>checkRuns(stage,prior,{...artifact,expired:true},old))
  assert.throws(()=>checkRuns(stage,prior,artifact,{...old,id:1}))
})
test('60-slot ad reports and rejection of count drift must be exact, no real advertiser calls',()=>{
  const report={authorizedStockPages:48,authorizedAdditionalValuationPages:6,legacyValuationPages:6,mobileConditions:180,realAdClicks:0,realImpressions:0}
  validateAdReport(report,48,6)
  validateAdReport({...report,authorizedStockPages:38,authorizedAdditionalValuationPages:6,mobileConditions:150},38,6)
  for(const patch of [{mobileConditions:179},{realAdClicks:1},{realImpressions:1},{authorizedStockPages:38},{legacyValuationPages:5}])assert.throws(()=>validateAdReport({...report,...patch},48,6))
})
test('abort all non-origin traffic, require exact audited code edits',()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-growth-'))
  try{
    mkdirSync(join(dir,'scripts'))
    const browser=join(dir,'scripts','staged-release-browser-gate.mjs')
    const affiliate=join(dir,'scripts','affiliate-dom-gate.mjs')
    writeFileSync(browser,"if (origin.startsWith('http://127.0.0.1:')) await page.route('**/*', handler)")
    writeFileSync(affiliate,'  // The test inspects the approved markup')
    blockExternal(dir)
    assert.equal(readFileSync(browser,'utf8'),"await page.route('**/*', handler)")
    assert.match(readFileSync(affiliate,'utf8'),/route\.abort\(\)/)
    assert.throws(()=>blockExternal(dir))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('empty or different live baseline cannot pass',()=>{
  assert.throws(()=>checkPackage('<urlset/>','<urlset/>',{}, {}, {},'<urlset/>',{}))
  assert.throws(()=>checkPackage('<loc>https://evil.example/</loc>','',{}, {}, {},'',{}))
})


test('reviewed decision report must contain each exact page and width with zero external traffic',()=>{
  const paths=['/voxy-90-gas-vs-hybrid-choice.html','/sienta-10-gas-vs-hybrid-choice.html','/stepwgn-2022-gas-vs-ehev-choice.html','/serena-c28-gas-vs-epower-choice.html','/nbox-jf5-na-vs-turbo-choice.html','/freed-2024-gas-vs-ehev-choice.html','/yaris-2020-gas-vs-hybrid-choice.html','/corolla-cross-2025-z-vs-gr-sport.html','/aqua-2021-ff-vs-efour-choice.html','/freed-2024-seats-used-check.html','/rav4-50-vs-60.html']
  const checked=paths.flatMap(path=>[375,390,1440].map(width=>({path,width,invalidInputRejected:true,...(path==='/freed-2024-seats-used-check.html'?{conditions:true}:path==='/rav4-50-vs-60.html'?{parkingEnvelope:true}:{ownership:true,ownershipCrossover:true,hubLink:true,horizons:true,usageEvent:true})})))
  const handoffChecked=[375,390,1440].map(width=>({width,sharedUsageRetained:true,privateQuoteNotTransferred:true,gradeReplacementScoped:true,noOverflow:true}))
  const phevChecked=['/prius-60-hev-vs-phev-choice.html','/rav4-50-hybrid-vs-phv-choice.html','/harrier-80-hev-vs-phev-2022.html'].flatMap(path=>[375,390,1440].map(width=>({path,width,energyCosts:true,incompleteNetRefused:true,invalidInputRejected:true,noOverflow:true})))
  const report={checked,handoffChecked,phevChecked,realAdClicks:0,externalRequestsAllowed:0}
  validateDecisionReport(report)
  for(const patch of [{handoffChecked:handoffChecked.slice(1)},{handoffChecked:[{...handoffChecked[0],privateQuoteNotTransferred:false},...handoffChecked.slice(1)]},{phevChecked:phevChecked.slice(1)},{phevChecked:[{...phevChecked[0],energyCosts:false},...phevChecked.slice(1)]}])assert.throws(()=>validateDecisionReport({...report,...patch}))
  assert.throws(()=>validateDecisionReport({...report,checked:checked.slice(1)}))
  assert.throws(()=>validateDecisionReport({...report,externalRequestsAllowed:1}))
  assert.throws(()=>validateDecisionReport({...report,checked:[{...checked[0],hubLink:false},...checked.slice(1)]}))
  assert.throws(()=>validateDecisionReport({...report,checked:[{...checked[0],ownershipCrossover:false},...checked.slice(1)]}))
  assert.throws(()=>validateDecisionReport({...report,checked:[...checked.slice(1),checked[1]]}))
})

test('visibility proof is exact and rejects duplicate, omitted, real or bad-scope evidence',()=>{
  const rows=[
    ['/rav4-50-x-gas-ff-vs-4wd-used.html','view_managed_affiliate','guide-decision'],
    ['/noah-70-used-check.html','view_managed_affiliate','guide-decision'],
    ['/cars/noah.html','view_legacy_affiliate','car-before-back-home'],
    ['/noah-80-vs-90.html','view_legacy_affiliate','comparison-before-more']
  ].flatMap(([path,eventName,slot])=>[375,390,1440].map(width=>({path,width,eventName,slot,localDwellEvents:1,localClickEvents:0})))
  const report={checked:rows,decisionContextChecked:true,externalRequestsAllowed:0,realAdClicks:0,realAdImpressions:0}
  validateVisibilityReport(report)
  for(const patch of [{decisionContextChecked:false},{realAdClicks:1},{realAdImpressions:1},{externalRequestsAllowed:1},{checked:rows.slice(1)},{checked:[{...rows[0],slot:'forged'},...rows.slice(1)]},{checked:[{...rows[0],localDwellEvents:2},...rows.slice(1)]}])assert.throws(()=>validateVisibilityReport({...report,...patch}))
})
test('live reviewer copies handle the distinct real funding origin and reject drift',()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-visibility-live-'))
  try{
    mkdirSync(join(dir,'scripts'))
    const ordinary="const origin='http://127.0.0.1:4182'\n// external traffic always aborted"
    const funding="const origin=process.env.CARVISTA_TEST_ORIGIN||'http://127.0.0.1:4182'\nif(!/^http:\\/\\/(127\\.0\\.0\\.1|localhost):[0-9]+$/.test(origin)) throw Error('Local origin required')"+"\n// external traffic always aborted"
    const nav=(count)=>'\n'+Array(count).fill('await page.goto(origin+path)').join('\n')+'\nconst report={realAdClicks:0}'
    const decision=ordinary+nav(5)+"\nawait page.waitForURL(origin+path)\nawait page.waitForURL(origin+'/choose-two-vehicles.html#buyer-planning')"
    const reviewed=new Map([['staged-decision-interactions',decision],['staged-affiliate-visibility-gate',ordinary+nav(3)],['staged-balloon-loan-interactions',funding+nav(2)]])
    for(const [base,original] of reviewed)writeFileSync(join(dir,'scripts',base+'.mjs'),original)
    prepareLiveReviewers(dir)
    for(const [base,original] of reviewed){
      assert.equal(readFileSync(join(dir,'scripts',base+'.mjs'),'utf8'),original)
      const live=readFileSync(join(dir,'scripts','live-'+base+'.mjs'),'utf8')
      assert.match(live,/const origin='https:\/\/carvista\.jp'/)
      assert.match(live,/external traffic always aborted/)
      assert.match(live,/navigateLiveInteraction\(\{page,url:origin\+path,retries:navigationRetries\}\)/)
      assert.match(live,/realAdClicks:0,navigationRetries/)
      assert.doesNotMatch(live,/await page.goto\(origin\+path\)/)
      if(base==='staged-balloon-loan-interactions')assert.match(live,/Exact production review origin required/)
      if(base==='staged-decision-interactions')assert.match(live,/page.waitForURL\(origin\+path,\{waitUntil:'domcontentloaded'/)
    }
    // A changed, missing or duplicated guard must fail BEFORE deployment.
    const file=join(dir,'scripts','staged-balloon-loan-interactions.mjs')
    for(const invalid of [funding.replace('Local origin required','other'),funding+'\n'+"if(!/^http:\\/\\/(127\\.0\\.0\\.1|localhost):[0-9]+$/.test(origin)) throw Error('Local origin required')",ordinary]){
      writeFileSync(file,invalid)
      assert.throws(()=>prepareLiveReviewers(dir),/Unexpected reviewer utility code/)
    }
  }finally{rmSync(dir,{recursive:true,force:true})}
})

test('funding proof requires exact eight safe browser cases and all evidence flags',()=>{
  const paths=['/car-loan-three-five-ten-year-ownership.html','/car-tax-insurance-maintenance-budget.html']
  const checked=paths.flatMap((path,i)=>[375,390,430,1440].map(width=>({path,width,missingInputRejected:true,privateInputsExcludedFromEvent:true,noOverflow:true,...(i?{leaseCompare:true,excessKm:true,unknownLimit:true}:{validCalculation:true,returnVsSale:true,invalidBalloonRejected:true})})))
  const report={checked,realAdClicks:0,externalRequestsAllowed:0}
  validateFundingReport(report)
  for(const patch of [{realAdClicks:1},{externalRequestsAllowed:1},{checked:checked.slice(1)},{checked:[{...checked[0],privateInputsExcludedFromEvent:false},...checked.slice(1)]},{checked:[checked[1],...checked.slice(1)]}])assert.throws(()=>validateFundingReport({...report,...patch}))
})

test('legacy alias checks are exact, prohibit arbitrary origin and reject wrong or external targets',async()=>{
  const sources=['/voxy-70-80-90.html','/voxy-generations.html']
  const report={sources,target:'/cars/voxy.html',status:308,configOnly:true,canonicalInSitemap:true,aliasesOutsideSitemap:true}
  validateLegacyRedirectReport(report)
  for(const patch of [{sources:[sources[0]]},{status:301},{target:'/cars/noah.html'},{aliasesOutsideSitemap:false}])assert.throws(()=>validateLegacyRedirectReport({...report,...patch}))
  const origin='http://127.0.0.1:4183',calls=[]
  const result=await verifyLegacyAliases(origin,async(url,opts)=>{calls.push([url.pathname,opts.redirect]);return new Response(null,{status:308,headers:{location:'/cars/voxy.html'}})})
  assert.equal(result.verifiedHttp,true)
  assert.deepEqual(calls,sources.map(src=>[src,'manual']))
  await assert.rejects(verifyLegacyAliases('https://wrong.example',()=>{throw Error('must not fetch')}),/Unsafe legacy redirect origin/)
  await assert.rejects(verifyLegacyAliases(origin,async()=>new Response(null,{status:308,headers:{location:'https://wrong.example/cars/voxy.html'}})))
  await assert.rejects(verifyLegacyAliases(origin,async()=>new Response(null,{status:404})))
})


test('legacy baseline verifies old 308 and new 404, while candidate requires both 308',async()=>{
  const origin='https://carvista.jp', existing='/voxy-70-80-90.html', next='/voxy-generations.html'
  const redir=()=>new Response(null,{status:308,headers:{location:'/cars/voxy.html'}})
  const old=async(u,opts)=>{assert.equal(opts.redirect,'manual');return u.pathname===existing?redir():new Response(null,{status:404})}
  const result=await verifyLegacyBaseline(origin,old)
  assert.equal(result.existing,existing);assert.equal(result.newlyRepaired,next);assert.equal(result.previousStatus,404)
  await assert.rejects(verifyLegacyAliases(origin,old),/voxy-generations/)
  await verifyLegacyAliases(origin,async()=>redir())
  await assert.rejects(verifyLegacyBaseline(origin,async()=>redir()),/voxy-generations/)
  await assert.rejects(verifyLegacyBaseline(origin,async()=>new Response(null,{status:404})),/voxy-70-80-90/)
  await assert.rejects(verifyLegacyBaseline(origin,async()=>new Response(null,{status:308,headers:{location:'https://wrong.example/cars/voxy.html'}})),/wrong redirect/)
  await assert.rejects(verifyLegacyBaseline(origin,async u=>u.pathname===existing?redir():new Response(null,{status:503})),/voxy-generations/)
  await assert.rejects(verifyLegacyBaseline('http://127.0.0.1:4183',()=>{throw Error('must not fetch')}),/Unsafe legacy baseline/)
})
test('production workflow applies baseline before deployment and after rollback, strict aliases on candidate and live',()=>{
  const workflow=readFileSync(new URL('../.github/workflows/affiliate-growth-1018-production.yml',import.meta.url),'utf8')
  const before=workflow.split('      - name: Capture and verify current live 1018 URLs before deployment')[1].split('      - name:')[0]
  const local=workflow.split('      - name: Verify all 1018 URLs and withheld paths through local Worker asset runtime')[1].split('      - name:')[0]
  const after=workflow.split('      - name: Verify live browser, 25 withheld paths, prior seven facts and selected eight at three widths')[1].split('      - name:')[0]
  const rollback=workflow.split('      - name: Verify restored 1018 URLs, assets, sitemap, hydrated pages and Worker')[1].split('      - name:')[0]
  assert.match(before,/alias-baseline https:\/\/carvista\.jp/);assert.doesNotMatch(before,/alias-http/)
  assert.match(local,/alias-http http:\/\/127\.0\.0\.1:4183/);assert.doesNotMatch(local,/alias-baseline/)
  assert.match(after,/alias-http https:\/\/carvista\.jp/);assert.doesNotMatch(after,/alias-baseline/)
  assert.match(rollback,/alias-baseline https:\/\/carvista\.jp/);assert.doesNotMatch(rollback,/alias-http/)
})


test('one fresh full inspection for the exact live readiness or navigation timeout; hard failures fail closed',async()=>{
  const error=Object.assign(new Error('page.waitForFunction: Timeout 10000ms exceeded.'),{name:'TimeoutError'})
  const navError=Object.assign(new Error('page.goto: Timeout 20000ms exceeded.\nCall log:'),{name:'TimeoutError'})
  const retries=[];let opens=0,checks=0,closes=0
  const freshPage=async()=>{opens++;return {close:async()=>{closes++}}}
  const input={origin:'https://carvista.jp',path:'/noah-80-zenki-kouki.html',error,inspect:async page=>{assert.equal(typeof page.close,'function');checks++},freshPage,retries}
  await retryHydrationOnce(input)
  assert.deepEqual({opens,checks,closes},{opens:1,checks:1,closes:1})
  assert.deepEqual(retries,[{path:input.path,reason:'guard-readiness-timeout',passed:true}])
  await assert.rejects(retryHydrationOnce(input),/Timeout/)
  await assert.rejects(retryHydrationOnce({...input,origin:'http://127.0.0.1:4182'}),/Timeout/)
  for(const message of ['HTTP 404','canonical: wrong','noindex','deferred href: x','page.goto: Timeout 10000ms exceeded.'])
    await assert.rejects(retryHydrationOnce({...input,path:'/other.html',error:Object.assign(new Error(message),{name:'TimeoutError'})}))
  assert.equal(opens,1)
  await retryHydrationOnce({...input,path:'/prius-30-vs-50.html',error:navError})
  assert.equal(retries[1].reason,'navigation-timeout')
  await assert.rejects(retryHydrationOnce({...input,path:'/another.html',inspect:async()=>{throw new Error('canonical: wrong')}}),/canonical/)
  assert.equal(retries[2].passed,false);assert.equal(retries[2].retryFailure,'canonical: wrong');assert.equal(closes,3)
  await assert.rejects(retryHydrationOnce({...input,path:'/fourth.html'}),/Timeout/);assert.equal(opens,3)
})

test('retry wiring requires exact already-blocked browser script; never broadens origin or strips inspection',()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-hydration-retry-'))
  try{
    mkdirSync(join(dir,'scripts'))
    const path=join(dir,'scripts','staged-release-browser-gate.mjs')
    const original=`const failures = []
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.route('**/*', route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())
  for (const path of paths) {
    try {
      await unchangedExactInspection()
    } catch (error) { failures.push(path + ': ' + error.message) }
  }
const report = { browserFailures: failures.slice(0, 20), failureCount: failures.length }`
    writeFileSync(path,original)
    prepareBrowserHydrationRetry(dir)
    const after=readFileSync(path,'utf8')
    assert.match(after,/const freshPage = async/);assert.match(after,/await unchangedExactInspection\(\)/)
    assert.match(after,/route\.abort\(\)/);assert.match(after,/await retryHydrationOnce\(/)
    assert.match(after,/failureCount: failures.length, browserRetries/)
    assert.throws(()=>prepareBrowserHydrationRetry(dir))
    writeFileSync(path,original.replace('await page.route','if (false) await page.route'))
    assert.throws(()=>prepareBrowserHydrationRetry(dir))
  }finally{rmSync(dir,{recursive:true,force:true})}
})


test('preapproval evidence must match same run, workflow SHA, fixed candidate, old Worker and exact path hash',()=>{
  const sitemap='<urlset><url><loc>https://carvista.jp/</loc></url><url><loc>https://carvista.jp/cars/voxy.html</loc></url></urlset>'
  const pathHash=createHash('sha256').update('/\n/cars/voxy.html\n').digest('hex')
  const pin={...PIN,published:2,held:1,pathHash}
  const context={workflowSha:'b'.repeat(40),runId:'12345'}
  const report={stagedPages:2,deferredPages:1,selectedInbound:{},browserFailures:[],failureCount:0,browserRetries:[{path:'/cars/voxy.html',reason:'guard-readiness-timeout',passed:true}]}
  const bytes=JSON.stringify(report)
  const proof=makePreapprovalProof(bytes,sitemap,context,pin)
  verifyPreapprovalProof(bytes,sitemap,proof,context,pin)
  for(const patch of [{runId:'54321'},{workflowSha:'c'.repeat(40)},{candidateSha:'d'.repeat(40)},{previousWorker:'wrong'},{pathHash:'wrong'},{reportSha256:'wrong'}])
    assert.throws(()=>verifyPreapprovalProof(bytes,sitemap,{...proof,...patch},context,pin))
  assert.throws(()=>verifyPreapprovalProof(bytes,sitemap,proof,{...context,runId:'54'},pin))
  assert.throws(()=>verifyPreapprovalProof(bytes,sitemap.replace('/cars/voxy.html','/cars/noah.html'),proof,context,pin))
  for(const patch of [{failureCount:1},{browserFailures:['failure']},{stagedPages:1},{deferredPages:0},{browserRetries:undefined},{browserRetries:[{path:'/missing.html',reason:'guard-readiness-timeout',passed:true}]},{browserRetries:[{...report.browserRetries[0],passed:false}]},{browserRetries:[report.browserRetries[0],report.browserRetries[0]]}])
    assert.throws(()=>makePreapprovalProof(JSON.stringify({...report,...patch}),sitemap,context,pin))
})
test('read-only job precedes protected review; matching proof is verified before deploy and postdeployment browser remains',()=>{
  const workflow=readFileSync(new URL('../.github/workflows/affiliate-growth-1018-production.yml',import.meta.url),'utf8')
  const pre=workflow.split('  preapproval:\n')[1].split('  deploy:\n')[0]
  const deploy=workflow.split('  deploy:\n')[1]
  assert.match(pre,/preapproval-write/);assert.match(pre,/carvista-1018-preapproval-browser/)
  assert.doesNotMatch(pre,/environment:|secrets\.|wrangler.*deploy|rollback\s/)
  assert.match(deploy,/needs: preapproval\n/);assert.match(deploy,/environment: carvista-production/)
  const cut=deploy.indexOf('      - name: Deploy fixed 1018 URL package')
  assert(cut>0)
  assert.match(deploy.slice(0,cut),/active/);assert.match(deploy.slice(0,cut),/preapproval-verify/)
  assert.match(deploy.slice(cut),/staged-release-browser-gate\.mjs candidate\/release-staged https:\/\/carvista\.jp/)
  assert.match(deploy.slice(cut),/wrangler@4\.169\.0 rollback/)
  assert.doesNotMatch(deploy.slice(0,cut),/staged-release-browser-gate\.mjs candidate\/release-baseline https:\/\/carvista\.jp/)
})

test('managed navigation waits for DOM, retries only the live navigation timeout on a fresh page, and never masks HTTP status',async()=>{
  const err=Object.assign(new Error('page.goto: Timeout 30000ms exceeded.\nCall log:'),{name:'TimeoutError'})
  const retries=[];let closed=0,opened=0
  const bad={goto:async(url,opts)=>{assert.equal(url,'https://carvista.jp/spacia-mk53s-used-check.html');assert.equal(opts.waitUntil,'domcontentloaded');throw err},close:async()=>{closed++}}
  const fresh={goto:async()=>({status:()=>200}),close:async()=>{closed++}}
  const context={newPage:async()=>{opened++;return fresh}}
  const args={origin:'https://carvista.jp',path:'/spacia-mk53s-used-check.html',width:390,page:bad,context,retries}
  const result=await openManagedPage(args)
  assert.equal(result.page,fresh);assert.equal(result.response.status(),200)
  assert.deepEqual(retries,[{path:args.path,width:390,reason:'navigation-timeout',passed:true}])
  assert.equal(opened,1);assert.equal(closed,1)
  await assert.rejects(openManagedPage(args),/Timeout/)
  await assert.rejects(openManagedPage({...args,width:430,origin:'http://127.0.0.1:4182',page:{goto:async()=>{throw err}}}),/Timeout/)
  await assert.rejects(openManagedPage({...args,width:430,page:{goto:async()=>{throw Error('wrong canonical')}}}),/canonical/)
  const missing=await openManagedPage({...args,width:430,page:{goto:async()=>({status:()=>404})}})
  assert.equal(missing.response.status(),404);assert.equal(opened,1)
  const repeated={...args,width:430,retries:[],context:{newPage:async()=>({goto:async()=>{throw err},close:async()=>{closed++}})}}
  await assert.rejects(openManagedPage(repeated),/Timeout/)
  assert.equal(repeated.retries[0].passed,false)
  assert.equal(closed,3)
})

test('complete preapproval cannot omit or tamper with the 180-case ad, six legacy, and seven live fact reports',()=>{
  const sitemap='<urlset><url><loc>https://carvista.jp/</loc></url><url><loc>https://carvista.jp/cars/voxy.html</loc></url></urlset>'
  const pathHash=createHash('sha256').update('/\n/cars/voxy.html\n').digest('hex')
  const pin={...PIN,published:2,held:1,pathHash}
  const context={workflowSha:'b'.repeat(40),runId:'12345'}
  const browser=JSON.stringify({stagedPages:2,deferredPages:1,selectedInbound:{},browserFailures:[],failureCount:0,browserRetries:[]})
  const managed={authorizedStockPages:48,authorizedAdditionalValuationPages:6,legacyValuationPages:6,mobileConditions:180,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0,navigationRetries:[]}
  const legacy={hydratedApprovedPlacements:6,duplicatePlacements:0,gulliverPlacements:0,externalRequestsAllowed:0,realAdClicks:0,realImpressions:0,navigationRetries:[]}
  const official={origin:'https://carvista.jp',selectedMobileConditions:0,officialRenderedPages:7,failures:0,externalRequestsBlocked:true,externalRequestsAllowed:0,navigationRetries:[]}
  const extra={managed:JSON.stringify(managed),legacy:JSON.stringify(legacy),official:JSON.stringify(official),stage:JSON.stringify({sourceSha:pin.source,keepReplaceWidths:4,hubWidths:4,withheldStillExcluded:true,seoHubWidths:10,seoReportSha256:'e'.repeat(64)})}
  const proof=makeCompletePreapprovalProof(browser,sitemap,extra,context,pin)
  verifyCompletePreapprovalProof(browser,sitemap,extra,proof,context,pin)
  assert.equal(proof.preflightVersion,4)
  for(const patch of [{mobileConditions:179},{realAdClicks:1},{realImpressions:1},{externalRequestsAllowed:1},{navigationRetries:[] , authorizedStockPages:47},{navigationRetries:[{path:'/missing.html',width:390,reason:'navigation-timeout',passed:true}]}]) {
    assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,managed:JSON.stringify({...managed,...patch})},context,pin))
  }
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,legacy:JSON.stringify({...legacy,hydratedApprovedPlacements:5})},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,legacy:JSON.stringify({...legacy,navigationRetries:[{path:'/cars/voxy.html',width:390,reason:'navigation-timeout',passed:false}]})},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,legacy:JSON.stringify({...legacy,realImpressions:1})},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,official:JSON.stringify({...official,externalRequestsAllowed:1})},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,official:JSON.stringify({...official,officialRenderedPages:6})},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{managed:extra.managed},context,pin))
  assert.throws(()=>makeCompletePreapprovalProof(browser,sitemap,{...extra,stage:JSON.stringify({sourceSha:'wrong',keepReplaceWidths:4,hubWidths:4,withheldStillExcluded:true,seoHubWidths:10,seoReportSha256:'e'.repeat(64)})},context,pin))
  assert.throws(()=>verifyCompletePreapprovalProof(browser,sitemap,{...extra,managed:JSON.stringify({...managed,blockedExternalRequests:180})},proof,context,pin))
  assert.throws(()=>verifyCompletePreapprovalProof(browser,sitemap,extra,proof,{...context,runId:'54321'},pin))
})

test('new complete proof is written only after live affiliate and official checks, and protected path still checks rollback',()=>{
  const workflow=readFileSync(new URL('../.github/workflows/affiliate-growth-1018-production.yml',import.meta.url),'utf8')
  const [pre,deploy]=workflow.split('  deploy:\n')
  const write=pre.indexOf('preapproval-write')
  for(const name of ['preflight-managed.json','preflight-legacy.json','preflight-official.json']) {
    assert(pre.indexOf(name)>0&&pre.indexOf(name)<write)
    assert.match(deploy,new RegExp('preapproval/'+name.replace('.','\\.')))
  }
  assert.match(pre,/managed-navigation previous/)
  assert.match(deploy,/managed-navigation candidate/)
  assert.match(deploy,/managed-navigation previous/)
  assert.match(deploy,/restore|Restore captured/)
  assert.doesNotMatch(deploy.split('      - name: Deploy fixed 1018 URL package')[0],/https:\/\/carvista\.jp [^\n]*\| tee [^\n]*preflight-managed-ads\.json/)
})

test('new purchase evidence fails closed for missing, altered or unsafe fixture',()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-stage-purchase-'))
  try {
    writeFileSync(join(dir,'phase-n-release-manifest.json'),JSON.stringify({candidateSha:'unreviewed'}))
    assert.throws(()=>validateStagePurchaseEvidence(dir))
    writeFileSync(join(dir,'phase-n-release-manifest.json'),JSON.stringify({candidateSha:PIN.source}))
    assert.throws(()=>validateStagePurchaseEvidence(dir))
  }finally{rmSync(dir,{recursive:true,force:true})}
  const keep={path:'/inspection-before-replacement-repair-or-sell.html',externalRequestsAllowed:0,realAdClicks:0,checked:[375,390,430,1440].map(width=>({width,valid:true,priorCashForm:true,staleCleared:true,emptyBlocked:true,noOverflow:true,touchTargets:true,formTransfers:0}))}
  validateKeepReplaceReport(keep)
  assert.throws(()=>validateKeepReplaceReport({...keep,checked:keep.checked.slice(1)}))
  assert.throws(()=>validateKeepReplaceReport({...keep,realAdClicks:1}))
  assert.throws(()=>validateKeepReplaceReport({...keep,checked:[{...keep.checked[0],formTransfers:1},...keep.checked.slice(1)]}))
  const handoff={externalRequestsAllowed:0,realAdClicks:0,checked:['/cars/sienta.html','/cars/vezel.html'].flatMap(path=>[390,1440].map(width=>({path,width,links:2,noOverflow:true})))}
  validateHandoffReport(handoff)
  assert.throws(()=>validateHandoffReport({...handoff,checked:handoff.checked.slice(1)}))
  assert.throws(()=>validateHandoffReport({...handoff,externalRequestsAllowed:1}))
  assert.throws(()=>validateHandoffReport({...handoff,checked:[{...handoff.checked[0],links:1},...handoff.checked.slice(1)]}))
})

test('live purchase reviewer aborts either form transfer and does not depend on networkidle',()=>{
 const dir=mkdtempSync(join(tmpdir(),'carvista-keep-replace-'))
 try {
  mkdirSync(join(dir,'scripts'))
  writeFileSync(join(dir,'scripts','staged-keep-replace-interactions.mjs'),`const origin='http://127.0.0.1:4182'
      if(route.request().method()!=='GET'||Object.keys(inputs).some(key=>new URL(url).searchParams.has(key))) formTransfers++
      await page.goto(origin+path,{waitUntil:'networkidle'})
      const report={realAdClicks:0}`)
  prepareLiveKeepReplace(dir)
  const live=readFileSync(join(dir,'scripts','live-staged-keep-replace-interactions.mjs'),'utf8')
  assert.match(live,/https:\/\/carvista\.jp/)
  assert.match(live,/Object.keys.oldInputs.*formTransfers\+\+;return route.abort/)
  assert.match(live,/domcontentloaded/)
  assert.match(live,/__carvistaStageGuardReady/)
  assert.doesNotMatch(live,/networkidle/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})

test('six-slot and official reviewers no longer wait for idle/load; original audit assertions remain',()=>{
 const dir=mkdtempSync(join(tmpdir(),'carvista-live-navigation-'))
 try {
  mkdirSync(join(dir,'scripts'))
  const legacy=join(dir,'scripts','affiliate-dom-gate.mjs')
  const facts=join(dir,'scripts','phase-v-1018-release-browser.mjs')
  writeFileSync(legacy,`const browser = await chromium.launch()
    const page = await context.newPage()
      const response = await page.goto(new URL(path, origin).href, { waitUntil: 'networkidle', timeout: 30000 })
assert.equal(response.status(),200)
assert.equal(state.placements.length,1)
console.log({duplicatePlacements: 0, gulliverPlacements: 0})`)
  writeFileSync(facts,`const browser = await chromium.launch()
  const page=await browser.newPage({viewport:{width,height:844}})
  await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
      const response=await page.goto(origin+path,{waitUntil:'load'})
if(response.status()!==200||state.broken||state.overflow||!terms.every(t=>state.body.includes(t)))throw Error('original checks')
} finally {await page.close()}
console.log({failures:0,externalRequestsBlocked:true})`)
  prepareLegacyNavigation(dir);prepareOfficialNavigation(dir)
  const l=readFileSync(legacy,'utf8'),o=readFileSync(facts,'utf8')
  for(const v of [l,o]){
   assert.match(v,/domcontentloaded/);assert.match(v,/__carvistaStageGuardReady/)
   assert.match(v,/navigationRetries/);assert.doesNotMatch(v,/waitUntil:\s*['"](?:load|networkidle)['"]/)
  }
  assert.match(l,/state.placements.length/);assert.match(l,/realImpressions:0/)
  assert.match(o,/state.broken.*state.overflow.*terms.every/);assert.match(o,/img.complete/);assert.match(o,/context.route/);assert.match(o,/context.close/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})



test('SEO matrix accepts only the ten exact mobile/desktop hub proofs with zero external traffic',()=>{
 const origin='http://127.0.0.1:4182'
 const checked=['prius','cx-5','hustler','solio','vellfire'].flatMap(name=>[390,1440].map(width=>({path:'/cars/'+name+'.html',width,terms:3,links:2,metadata:true,canonical:true,noOverflow:true})))
 const report={origin,checked,navigationRetries:[],externalRequestsAllowed:0,realAdClicks:0,realImpressions:0}
 assert.equal(validateSeoHubReport(report,origin),10)
 for(const bad of [{...report,checked:checked.slice(1)},{...report,checked:[checked[0],...checked.slice(0,-1)]},{...report,checked:[{...checked[0],metadata:false},...checked.slice(1)]},{...report,realImpressions:1},{...report,navigationRetries:[{path:checked[0].path,width:390,reason:'navigation-timeout',passed:true}]}])assert.throws(()=>validateSeoHubReport(bad,origin))
 assert.throws(()=>validateSeoHubReport(report,'https://carvista.jp'))
 const live={...report,origin:'https://carvista.jp',navigationRetries:[{path:checked[0].path,width:390,reason:'navigation-timeout',passed:true}]}
 assert.equal(validateSeoHubReport(live,'https://carvista.jp'),10)
 assert.throws(()=>validateSeoHubReport({...live,navigationRetries:[...live.navigationRetries,...live.navigationRetries]},'https://carvista.jp'))
})

test('direct live interaction retry keeps hooks and never retries HTTP or semantic failures',async()=>{
 const retries=[],url='https://carvista.jp/cars/prius.html'
 const err=Object.assign(new Error('page.goto: Timeout 30000ms exceeded.\nCall log:'),{name:'TimeoutError'})
 let calls=0,ready=0
 const page={viewportSize:()=>({width:390}),goto:async(u,opts)=>{assert.equal(u,url);assert.equal(opts.waitUntil,'domcontentloaded');if(++calls===1)throw err;return {status:()=>200}},waitForFunction:async()=>{ready++}}
 await navigateLiveInteraction({page,url,retries})
 assert.deepEqual({calls,ready},{calls:2,ready:1})
 assert.deepEqual(retries,[{path:'/cars/prius.html',width:390,reason:'navigation-timeout',passed:true}])
 await assert.rejects(navigateLiveInteraction({page:{...page,goto:async()=>{throw err}},url,retries}),/Timeout/)
 await assert.rejects(navigateLiveInteraction({page:{...page,goto:async()=>({status:()=>404})},url,retries}),/404/)
 await assert.rejects(navigateLiveInteraction({page:{...page,goto:async()=>({status:()=>200}),waitForFunction:async()=>{throw new Error('missing guard')}},url,retries}),/missing guard/)
 await assert.rejects(navigateLiveInteraction({page,url:'https://example.com/cars/prius.html',retries}))
 assert.equal(retries.length,1)
})


test('63-slot explicit insurance proof does not loosen old 60-slot proof',()=>{
  const old={authorizedStockPages:48,authorizedAdditionalValuationPages:6,legacyValuationPages:6,mobileConditions:180,realAdClicks:0,realImpressions:0}
  const expanded={...old,authorizedInsurancePages:3,mobileConditions:189}
  validateAdReport(old,48,6)
  validateAdReport(expanded,48,6,3)
  assert.throws(()=>validateAdReport(expanded,48,6))
  assert.throws(()=>validateAdReport(old,48,6,3))
  for(const bad of [{authorizedInsurancePages:2},{mobileConditions:186},{realAdClicks:1},{realImpressions:1},{authorizedStockPages:47},{legacyValuationPages:5}])assert.throws(()=>validateAdReport({...expanded,...bad},48,6,3))
})
