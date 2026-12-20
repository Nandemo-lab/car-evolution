import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {PIN as OLD,validateAdReport,validateDecisionReport,validateFundingReport,validateVisibilityReport,validateKeepReplaceReport,validateHandoffReport,validateSeoHubReport} from './affiliate-growth-production-gate.mjs'
import {verifyMetadata,verifyZip,strictPaths,verifyManifest,verifyHttp,verifyDiff,verifyPriority,packageDigest,verifyAliases,GSC_PATHS,ENTRY_PATHS} from './insurance-growth-production-evidence.mjs'
export const PIN=Object.freeze({source:'c8c691e7fc47df0e4b6baa8b8884818553fa29d0',previousSource:'322ab9bf48d7e8d896a99a04a2b93c9a5c2c99db',worker:'f916af2a-3c6c-40f4-9733-9580ba0184c9',reviewUntil:OLD.reviewUntil,paths:1018,held:25,pathHash:OLD.pathHash})
const previous={run:50563184372,sha:'756488c9a9d2ae3c798a086a04dd1527be975b45',branch:'main',path:'.github/workflows/carvista-20261220-integrated-production.yml',event:'workflow_dispatch'}
export const EVIDENCE=Object.freeze({
  candidate:{run:50612619689,artifact:17360991917,sha:'d09867067e2f7127875cf2f74198cd1c486f1d8d',branch:'codex/carvista-consolidated-worker-qa-20261220',path:'.github/workflows/carvista-20261220-consolidated-worker-isolated.yml',event:'push',name:'carvista-20261220-consolidated-worker-isolated-proof',digest:'sha256:8ae29513fc18d4e9cf61a0cb24926b6c575267818c6ff4b634e2c0ce04d67e0d'},
  production:{...previous,artifact:17341221458,name:'carvista-20261220-integrated-production-evidence',digest:'sha256:eb52e8ec6400d9e36f9a80fceb4d0b2ba7570fb535223ce281903c59831b392b'},
  previous_preapproval:{...previous,artifact:17340516705,name:'carvista-20261220-integrated-same-run-preapproval',digest:'sha256:b77137017dc446928eb612f4c71ff507e0812e8e5ecf8452acd5b4c71bc50502'}
})
const hash=x=>createHash('sha256').update(x).digest('hex')
const exact=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort())
const json=(d,f)=>JSON.parse(readFileSync(join(d,f)))
export function dispatch({ref,sha,expected,worker,stage,attempt,now=Date.now()}){
  assert.equal(ref,'refs/heads/main')
  assert.equal(attempt,'1','Reruns prohibited')
  assert.match(expected??'',/^[a-f0-9]{40}$/)
  assert.equal(sha,expected)
  assert.equal(worker,PIN.worker)
  assert.equal(stage,String(EVIDENCE.candidate.run))
  assert(now<Date.parse(PIN.reviewUntil),'OWNER review scope expired')
}
export function archiveProof(o){
  assert.equal(o.offlineArchiveChain,'verified')
  assert.equal(o.protectedPathHash,PIN.pathHash)
  assert.deepEqual([o.publicPaths,o.heldPaths,o.previousSlots,o.candidateSlots,o.candidateAdConditions,o.realAdClicks,o.realImpressions],[1018,25,64,64,192,0,0])
  assert.equal(o.isolatedPackageDigestVerified,true);assert.equal(o.workerRuntimePassed,true)
  assert.equal(o.packageDigestAlgorithm,'review/scripts/insurance-growth-production-evidence.mjs packageDigest (manifest excluded)')
  assert.deepEqual([o.eveningPageConditions,o.eveningRouteConditions,o.routeClicks,o.decisionConditions],[8,10,66,40])
  assert.deepEqual(o.candidatePackageHash,{files:1596,digest:'0c96d92cee1f52899b0edff6a9b35ae2f4e3efb0acffb15900a48f229896d6cb'})
  assert.deepEqual([o.previousApprovalProofByteIdentical,o.previousStageProofByteIdentical,o.formalProductionPreapproval,o.publicationPerformed],[true,true,false,false])
  assert.equal(o.lastVerifiedWorker,PIN.worker)
  for(const [k,pin] of Object.entries(EVIDENCE)){
    const p=o.pins[k]
    assert.equal(p.run,pin.run);assert.equal(p.artifact,pin.artifact);assert.equal('sha256:'+p.sha256,pin.digest)
    if(k!=='previous_preapproval')assert.equal(p.workflow,pin.sha)
  }
  assert.equal(o.pins.candidate.source,PIN.source);assert.equal(o.pins.production.source,PIN.previousSource)
}
export function packageCheck(live,stage,manifest,selection,diff,reviewed,reviewedManifest){
  const paths=strictPaths(live)
  exact(paths,strictPaths(stage));exact(paths,strictPaths(reviewed))
  assert.equal(selection.sourceCandidateSha,OLD.selectionCandidate);assert.equal(selection.deferred.length,25)
  verifyManifest(manifest,PIN.source,paths,selection.deferred)
  verifyManifest(reviewedManifest,PIN.source,paths,selection.deferred)
  verifyDiff(diff)
}
export function growth(r){
  assert.equal(r.source,PIN.source)
  assert.deepEqual([r.carHubs,r.additionalHubWidths,r.indexValueWidths,r.privacyWidths,r.twoCarWidths,r.familyBudgetWidths,r.externalRequestsAllowed,r.realAdClicks,r.realImpressions],[15,39,6,3,3,3,0,0,0])
}
function official(r,origin,selected){
  assert.equal(r.origin,origin)
  assert.equal(r.officialRenderedPages,7)
  assert.equal(r.selectedMobileConditions,selected)
  assert.equal(r.failures,0);assert.equal(r.externalRequestsBlocked,true);assert.equal(r.externalRequestsAllowed,0)
}
function legacy(r){
  assert.deepEqual([r.hydratedApprovedPlacements,r.duplicatePlacements,r.gulliverPlacements,r.externalRequestsAllowed,r.realAdClicks,r.realImpressions],[6,0,0,0,0,0])
}
function ads(r,insurance){
  validateAdReport(r,48,6,insurance)
  assert.equal(r.externalRequestsAllowed,0)
  assert(r.blockedExternalRequests>=r.mobileConditions)
}
function browser(r){
  assert.equal(r.stagedPages,1018);assert.equal(r.deferredPages,25);assert.equal(r.failureCount,0);exact(r.browserFailures,[])
}
// The previous exact link checks remain in force; CX-5 now has exactly four verified links.
export function seo(report,origin){
  for(const row of report.checked)assert.equal(row.links,row.path==='/cars/cx-5.html'?4:2)
  return validateSeoHubReport({...report,checked:report.checked.map(row=>({...row,links:2}))},origin)
}
export function unplaced(r){
  assert.deepEqual([r.checked,r.expected,r.routeChecks,r.cashChecks,r.expectedCashChecks,r.externalRequestsAllowed,r.realAdClicks,r.failureCount],[100,100,132,4,4,0,0,0]);exact(r.failures,[])
}
export function newReports(e,r,d,origin){
  assert.equal(e.origin,origin);assert.deepEqual([e.pageChecks,e.routeChecks,e.externalAllowed,e.realAdClicks,e.realImpressions,e.failures],[8,10,0,0,0,[]])
  assert.deepEqual([r.pages,r.expectedPages,r.clicks,r.expectedClicks,r.externalAllowed,r.adClicks,r.failures],[46,46,66,66,0,0,[]])
  assert.equal(d.results.length,40);assert(d.results.every(x=>x.passed===true));
  exact(d.results.map(x=>x.slug+'|'+x.width), ['trade-in-vs-separate-sale','voxy-80-used-check','n-box-jf1-used-check','tanto-l375s-vs-la600s','solio-ma36s-vs-ma37s','alphard-20-vs-30','harrier-30-vs-60','noah-70-vs-80','n-box-jf1-vs-jf3','parking-clearance'].flatMap(slug=>[375,390,430,1440].map(width=>slug+'|'+width)))
}
const files={evening:'staged-evening-content.json',routes:'staged-reviewed-routes.json',breakEven:'staged-break-even.json',unplaced:'staged-unplaced-entry.json',ads:'staged-managed-ads.json',browser:'staged-browser.json',http:'staged-http.json',entries:'staged-purchase-entries.json',gsc:'staged-gsc-priority-pages.json',worker:'staged-worker.json',aliases:'staged-worker-legacy-redirects.json',legacy:'staged-ads.json',decisions:'staged-decision-interactions.json',visibility:'staged-affiliate-visibility.json',funding:'staged-funding-interactions.json',keepReplace:'staged-keep-replace-interactions.json',handoff:'staged-purchase-handoff.json',seoHubs:'staged-seo-hubs.json',official:'staged-selected-official.json',growth:'staged-new-growth-interactions.json'}
const baselineFiles={browser:'baseline/preflight-browser.json',ads:'baseline/preflight-managed.json',legacy:'baseline/preflight-legacy.json',official:'baseline/preflight-official.json',aliases:'baseline/legacy-baseline.json',stage:'baseline/preflight-stage.json'}
export function makeProof({workflowSha,runId,attempt,packageHash,liveXml,stageProof,baseline,evidence}){
  assert.match(workflowSha??'',/^[a-f0-9]{40}$/);assert.match(runId??'',/^\d+$/);assert.equal(attempt,'1')
  strictPaths(liveXml);assert.match(packageHash.digest??'',/^[a-f0-9]{64}$/);assert(packageHash.files>1018)
  archiveProof(stageProof);assert.deepEqual(packageHash,stageProof.candidatePackageHash,'Official package must match independently verified isolated bytes');exact(Object.keys(baseline),Object.keys(baselineFiles));exact(Object.keys(evidence),Object.keys(files))
  const b=k=>JSON.parse(baseline[k]),r=k=>JSON.parse(evidence[k])
  archiveProof(b('stage'));assert.deepEqual(b('stage'),stageProof)
  browser(b('browser'))
  ads(b('ads'),4);legacy(b('legacy'));official(b('official'),'https://carvista.jp',0);verifyAliases(b('aliases'),'https://carvista.jp')
  verifyHttp(r('http'));browser(r('browser'));ads(r('ads'),4);legacy(r('legacy'));growth(r('growth'))
  verifyPriority(r('entries'),ENTRY_PATHS,'http://127.0.0.1:4182');verifyPriority(r('gsc'),GSC_PATHS,'http://127.0.0.1:4182')
  const w=r('worker')
  assert.equal(w.origin,'http://127.0.0.1:4183');assert.equal(w.urls,1018);assert.equal(w.fontFiles,3);exact(w.errors,[]);exact(w.edgeFailures,[]);assert.equal(w.checkedImages,364)
  verifyAliases(r('aliases'),'http://127.0.0.1:4183')
  validateDecisionReport(r('decisions'));validateFundingReport(r('funding'));validateVisibilityReport(r('visibility'));validateKeepReplaceReport(r('keepReplace'));validateHandoffReport(r('handoff'));seo(r('seoHubs'),'http://127.0.0.1:4182');unplaced(r('unplaced'))
  official(r('official'),'http://127.0.0.1:4182',24)
  newReports(r('evening'),r('routes'),r('breakEven'),'http://127.0.0.1:4183')
  return {version:1,workflowSha,runId,attempt,candidateSha:PIN.source,previousWorker:PIN.worker,pathHash:PIN.pathHash,packageHash,stageProofSha256:hash(JSON.stringify(stageProof)),baseline:Object.fromEntries(Object.entries(baseline).map(([k,v])=>[k,hash(v)])),reports:Object.fromEntries(Object.entries(evidence).map(([k,v])=>[k,hash(v)]))}
}
const api=async path=>{
  assert(process.env.GH_TOKEN)
  const res=await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution'+path,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(20000)})
  assert(res.ok,'Pinned evidence API failure: '+path)
  return res.json()
}
async function metadata(){
  const head=await api('/git/ref/heads/main');assert.equal(head.object?.sha,process.env.GITHUB_SHA,'Main advanced; use new review')
  for(const pin of Object.values(EVIDENCE)){
    const [r,a]=await Promise.all([api('/actions/runs/'+pin.run),api('/actions/artifacts/'+pin.artifact)])
    verifyMetadata(pin,r,a)
  }
}
async function archive(name,file){
  const pin=EVIDENCE[name];assert(pin)
  const r=await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution/actions/artifacts/'+pin.artifact+'/zip',{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(r.status,302)
  const url=new URL(r.headers.get('location'));assert.equal(url.protocol,'https:')
  // Never forward the GitHub credential to the signed artifact download host.
  const response=await fetch(url,{signal:AbortSignal.timeout(60000)});assert(response.ok)
  const data=Buffer.from(await response.arrayBuffer());verifyZip(pin,data);writeFileSync(file,data)
}
const take=(dir,names)=>Object.fromEntries(Object.entries(names).map(([k,n])=>[k,readFileSync(join(dir,n))]))
async function proofArgs(dir,live,root){
  return {workflowSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,packageHash:await packageDigest(root),liveXml:readFileSync(live,'utf8'),stageProof:json(dir,'stage-proof.json'),baseline:take(dir,baselineFiles),evidence:take(dir,files)}
}
async function main(){
  const [cmd,...a]=process.argv.slice(2)
  if(cmd==='dispatch')dispatch({ref:process.env.GITHUB_REF,sha:process.env.GITHUB_SHA,expected:process.env.EXPECTED_SHA,worker:process.env.EXPECTED_WORKER,stage:process.env.STAGE_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT})
  else if(cmd==='metadata')await metadata()
  else if(cmd==='archive')await archive(a[0],a[1])
  else if(cmd==='package'){
    const [l,s,m,sel,d,r,rm]=a
    packageCheck(readFileSync(l,'utf8'),readFileSync(s,'utf8'),JSON.parse(readFileSync(m)),JSON.parse(readFileSync(sel)),JSON.parse(readFileSync(d)),readFileSync(r,'utf8'),JSON.parse(readFileSync(rm)))
  }else if(cmd==='proof-write')writeFileSync(a[3],JSON.stringify(makeProof(await proofArgs(a[0],a[1],a[2]))))
  else if(cmd==='proof-verify')assert.deepEqual(JSON.parse(readFileSync(a[3])),makeProof(await proofArgs(a[0],a[1],a[2])),'Wrong same-run approval or package bytes')
  else if(cmd==='new-reports')newReports(...a.slice(0,3).map(p=>JSON.parse(readFileSync(p))),a[3])
  else if(cmd==='growth')growth(JSON.parse(readFileSync(a[0])))
  else if(cmd==='seo')seo(JSON.parse(readFileSync(a[0])),a[1])
  else if(cmd==='unplaced')unplaced(JSON.parse(readFileSync(a[0])))
  else throw Error('Unrecognized production evidence operation')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main()
