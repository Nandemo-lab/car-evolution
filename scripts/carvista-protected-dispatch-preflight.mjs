// Offline, fail-closed preflight. Does not authenticate evidence, make HTTP
// requests, dispatch, change settings, approve deployment, or store credentials.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const PIN = Object.freeze({
  repository:'Nandemo-lab/car-evolution', workflowId:461823285,
  workflowPath:'.github/workflows/carvista-night-protected-production.yml',
  mainSha:'b27b0e4a4d2a9518361afed604e98e9dd865b541',
  candidateSha:'7f541b8054e04752da6924e9f15b6b2e7e9e6797',
  previousSha:'c8c691e7fc47df0e4b6baa8b8884818553fa29d0',
  previousWorkerVersion:'9b06fcfb-3f79-4880-bef2-586826cdb11c',
  stageRunId:'50637314626', environment:'carvista-production',
  publicUrls:1018,adSlots:64,heldUrls:25,seoLocks:27,
  preapprovalMinutes:70,protectedMinutes:80,
  // $0.006/min, conservative charge-equivalent for the entire run, even though
  // standard hosted runners in the public repository are normally free.
  conservativeRunCents:90,cycleCapCents:100,
  artifactStorageLimitBytes:500_000_000,
})
const ARTIFACTS=new Map([
  [17371041017,'sha256:5e6c56c524cd1ecde4b3c23da21b89a446ce164c7c0165ddff943036e01c44b1'],
  [17366324475,'sha256:98ae307b54ce2b5dde293bb006612b70bd8cc6c41dd57ba72986bc32e324125a'],
  [17360978513,'sha256:4f71dc4b2da895abcccfd2ef01b390bdc0c95979c3ef3fd311d1c82d87b20e38'],
])
// The reviewed release code is pinned at b27b0e4. Permit a single, independently
// compared, docs/tooling-only successor without embedding its own Git hash.
// No app/QA/deployment/Workflow files may change in this successor.
const OPS_ONLY=new Set([
  'AGENTS.md','docs/operations/carvista-static-release-runbook-2026-11-29.md',
  'docs/operations/carvista-owner-standing-authorization-20261221.md',
  'docs/operations/carvista-protected-dispatch-preflight-20261221.json',
  'docs/operations/carvista-evidence-preservation-20261221.json',
  'scripts/carvista-protected-dispatch-preflight.mjs','tests/carvista-protected-dispatch-preflight.test.js',
  'scripts/carvista-protected-dispatch-once.mjs','tests/carvista-protected-dispatch-once.test.js',
])
export function verifiesOperationsOnlySuccessor(sha,comparison){
  if(typeof sha!=='string'||!/^[0-9a-f]{40}$/.test(sha))return false
  if(sha===PIN.mainSha)return true
  const files=comparison?.files
  return comparison?.status==='ahead'&&comparison.ahead_by===1&&comparison.behind_by===0&&comparison.total_commits===1&&
    comparison.base_commit?.sha===PIN.mainSha&&comparison.merge_base_commit?.sha===PIN.mainSha&&
    comparison.commits?.length===1&&comparison.commits[0].sha===sha&&comparison.commits[0].parents?.length===1&&comparison.commits[0].parents[0].sha===PIN.mainSha&&
    Array.isArray(files)&&files.length===OPS_ONLY.size&&new Set(files.map(x=>x.filename)).size===OPS_ONLY.size&&
    files.every(x=>OPS_ONLY.has(x.filename)&&['added','modified'].includes(x.status)&&x.previous_filename==null)
}
const MAX_AGE=15*60*1000
const amount=v=>Number.isSafeInteger(v)&&v>=0
const instant=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{3})?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.test(v))return NaN
  const date=v.slice(0,10), d=Date.parse(date+'T00:00:00Z')
  return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===date?Date.parse(v):NaN
}
const fresh=(v,now)=>{const x=instant(v);return Number.isFinite(x)&&x<=now&&now-x<=MAX_AGE}
export function evaluateProtectedDispatch(snapshot,{now=new Date().toISOString(),reviewedMainSha=PIN.mainSha,opsComparison=null}={}){
  const at=instant(now), p=PIN, reasons=[]
  const require=(ok,reason)=>{if(ok!==true)reasons.push(reason)}
  if(!Number.isFinite(at))throw Error('Invalid evaluation time')
  const s=snapshot??{}, b=s.billing??{}, h=s.history??{}, g=s.protection??{}, a=s.artifacts??[], i=s.identity??{}
  require(verifiesOperationsOnlySuccessor(reviewedMainSha,opsComparison),'operations-only-successor-not-verified')
  require(fresh(s.githubObservedAt,at),'github-evidence-stale-or-missing')
  require(fresh(b.observedAt,at),'billing-evidence-stale-or-missing')
  require(i.repository===p.repository&&i.workflowId===p.workflowId&&i.workflowPath===p.workflowPath&&i.workflowActive===true&&i.defaultBranch==='main'&&i.mainSha===reviewedMainSha&&i.candidateSha===p.candidateSha&&i.previousSha===p.previousSha&&i.previousWorkerVersion===p.previousWorkerVersion&&i.stageRunId===p.stageRunId,'fixed-identity-mismatch')
  require(i.publicUrls===p.publicUrls&&i.adSlots===p.adSlots&&i.heldUrls===p.heldUrls&&i.seoLocks===p.seoLocks,'baseline-inventory-mismatch')
  require(g.environment===p.environment&&g.ownerRequiredReviewer===true&&g.adminBypassDisabled===true&&g.mainOnly===true&&g.rollbackPreserved===true&&g.noDeployBeforeOwnerApproval===true&&g.verifiedAt&&fresh(g.verifiedAt,at),'protection-not-verified')
  require(i.standardPublicRunner===true&&i.workflowTimeoutMinutes===150,'runner-or-timeout-unverified')
  const computeValid=[b.remainingCents,b.cycleCommittedCents,b.reserveOtherSitesCents,b.projectedRunCents,b.billableCents].every(amount)
  require(computeValid&&b.billableCents===0&&b.projectedRunCents>=p.conservativeRunCents&&b.cycleCommittedCents<=p.cycleCapCents&&b.projectedRunCents<=p.cycleCapCents-b.cycleCommittedCents&&b.reserveOtherSitesCents<=b.remainingCents&&b.projectedRunCents<=b.remainingCents-b.reserveOtherSitesCents,'compute-budget-or-shared-reserve')
  require(b.zeroAdditionalChargeVerified===true&&b.cycleLedgerVerified===true,'additional-charge-not-verified')
  const storageValid=[b.storageUsedUpperBoundBytes,b.storageReserveOtherSitesBytes,b.storageProjectedUpperBoundBytes,b.storageLimitBytes].every(amount)
  require(storageValid&&b.storageLimitBytes>0&&b.storageLimitBytes<=p.artifactStorageLimitBytes&&b.storageUsedUpperBoundBytes<=b.storageLimitBytes&&b.storageReserveOtherSitesBytes<=b.storageLimitBytes-b.storageUsedUpperBoundBytes&&b.storageProjectedUpperBoundBytes>0&&b.storageProjectedUpperBoundBytes<=b.storageLimitBytes-b.storageUsedUpperBoundBytes-b.storageReserveOtherSitesBytes,'artifact-storage-bound-or-reserve')
  require(h.allActiveRunsChecked===true&&h.activeRunCount===0&&h.matchingRunRequiringFollowupCount===0,'existing-run-or-incomplete-history')
  require(h.pendingDispatchReceipt===false,'previous-dispatch-receipt-unresolved')
  require(amount(h.sameIncidentAdditionalRetries)&&h.sameIncidentAdditionalRetries<2&&h.causeVerified===true&&h.repairAndLocalTestsVerified===true,'retry-limit-or-cause-unresolved')
  require(s.authenticatedReceiptDispatchAvailable===true,'authenticated-receipt-dispatch-unavailable')
  const end=instant(s.latestProtectedCompletionAt)
  require(Number.isFinite(end)&&end>=at+150*60*1000,'completion-horizon-unverified')
  const ids=new Set()
  require(Array.isArray(a)&&a.length===ARTIFACTS.size&&a.every(x=>{
    if(!x||ids.has(x.id)||ARTIFACTS.get(x.id)!==x.digest||x.expired!==false||!amount(x.sizeBytes)||x.sizeBytes===0||!(instant(x.expiresAt)>at)||(Number.isFinite(end)&&!(instant(x.expiresAt)>end)))return false
    ids.add(x.id);return true
  }),'pinned-artifact-expiry-or-identity')
  return {repository:p.repository,status:reasons.length?'HOLD':'READY-FOR-SINGLE-RECEIPT-DISPATCH',reasons,
    mainSha:reviewedMainSha,candidateSha:p.candidateSha,cycleCapCents:p.cycleCapCents,
    projectedRunCents:computeValid?b.projectedRunCents:null,
    remainingAfterReservationCents:computeValid&&b.projectedRunCents<=b.remainingCents?b.remainingCents-b.projectedRunCents:null,
    evidenceAuthenticated:false,dispatchPerformed:false,productionApprovalRequired:true,outboundRequests:0,
    dispatch:reasons.length?null:{method:'POST',apiVersion:'2026-03-10',path:`repos/${p.repository}/actions/workflows/${p.workflowId}/dispatches`,payload:{ref:'main',inputs:{expected_sha:reviewedMainSha,successful_stage_run_id:p.stageRunId,expected_previous_worker_version:p.previousWorkerVersion}},expectedStatus:200,requireRunId:true,noAutomaticRetry:true},
    note:'Private operator attestations must be independently authenticated. Recheck live identity, history, budget, expiry, and protections immediately before a single authenticated request; never treat this result as production approval.'}
}
// Only classify a receipt from an already-issued request. An acceptance never
// authorizes a second request, even if metadata propagation is delayed.
export function classifyProtectedDispatchReceipt({httpStatus,response,run,expectedMainSha=PIN.mainSha}={}){
  const id=response?.workflow_run_id
  const valid=Number.isSafeInteger(id)&&id>0&&httpStatus===200&&
    response.run_url===`https://api.github.com/repos/${PIN.repository}/actions/runs/${id}`&&
    response.html_url===`https://github.com/${PIN.repository}/actions/runs/${id}`
  const common={helperPerformedDispatch:false,automaticRetryAllowed:false,productionApprovalRequired:true,evidenceAuthenticated:false,outboundRequests:0}
  if(!valid)return {...common,status:'HOLD-NO-VALID-RECEIPT',runId:null,runUrl:null}
  const link={...common,runId:id,runUrl:response.html_url}
  // A valid receipt is enough to prohibit retransmission; a run lookup can lag.
  if(run==null)return {...link,status:'ACCEPTED-AWAITING-RUN-METADATA'}
  const matches=run.id===id&&run.workflow_id===PIN.workflowId&&run.path?.split('@',1)[0]===PIN.workflowPath&&
    run.repository?.full_name===PIN.repository&&run.head_repository?.full_name===PIN.repository&&
    run.head_sha===expectedMainSha&&run.head_branch==='main'&&run.event==='workflow_dispatch'&&run.run_attempt===1
  return {...link,status:matches?'ACCEPTED-TRACK-EXACT-RUN':'HOLD-RECEIPT-RUN-CONFLICT'}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{if(process.argv.length!==3)throw Error('Usage: node scripts/carvista-protected-dispatch-preflight.mjs private-snapshot.json')
    const result=evaluateProtectedDispatch(JSON.parse(readFileSync(process.argv[2],'utf8')))
    console.log(JSON.stringify(result,null,2));process.exitCode=result.status==='HOLD'?2:0
  }catch(e){console.error(e.message);process.exitCode=2}
}
