// Official authenticated GitHub CLI transport; read-only unless explicitly
// invoked with --dispatch. Never acquires credentials, approves deployments,
// retries a POST, changes repository settings, or prints raw response/errors.
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,readdirSync,openSync,writeFileSync,fsyncSync,closeSync,unlinkSync,renameSync} from 'node:fs'
import {join,isAbsolute} from 'node:path'
import {pathToFileURL} from 'node:url'
import {PIN,evaluateProtectedDispatch,classifyProtectedDispatchReceipt,verifiesOperationsOnlySuccessor} from './carvista-protected-dispatch-preflight.mjs'
const R=`repos/${PIN.repository}`
const API='2026-03-10', WORKFLOW_BLOB='55ee42923e9a0b416007f85c73708597fb49882a'
const ACTIVE=['queued','in_progress','waiting','requested','pending']
const STAGE=[{runId:50637314626,sha:'9035f27e07f1804baba44252d21749e4ba51768f',artifactIds:[17371041017]},
 {runId:50613549802,sha:'45a984263d07572e04a903e5d2e6d5777ddb9b6f',artifactIds:[17366324475,17360978513]}]
const ensure=(x,code)=>{if(!x)throw Error(code)}
const fullSha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x)
const safeId=x=>Number.isSafeInteger(x)&&x>0
const ghArgs=['api','--hostname','github.com','-H',`X-GitHub-Api-Version: ${API}`,'-H','Accept: application/vnd.github+json']
function invoke(args,input){return spawnSync('gh',args,{input,encoding:'utf8',timeout:60_000,maxBuffer:12_000_000,windowsHide:true})}
export function parseIncludedResponse(stdout){
 const m=typeof stdout==='string'?stdout.match(/^HTTP\/\d(?:\.\d)?\s+(\d{3})(?: [^\r\n]*)?\r?\n[\s\S]*?\r?\n\r?\n([\s\S]*)$/):null
 if(!m)return {httpStatus:null,response:null}
 let response=null;try{response=JSON.parse(m[2])}catch{}
 return {httpStatus:Number(m[1]),response}
}
export function createGhTransport(){return {
 auth(){return invoke(['auth','status','--hostname','github.com']).status===0},
 get(path){const r=invoke([...ghArgs,'--method','GET',path]);ensure(r.status===0,'github-read-failed');try{return JSON.parse(r.stdout)}catch{throw Error('github-json-invalid')}},
 post(path,payload){const r=invoke([...ghArgs,'--include','--method','POST',path,'--input','-'],JSON.stringify(payload));return parseIncludedResponse(r.stdout)}
}}
const completeList=(obj,key)=>{ensure(Number.isSafeInteger(obj?.total_count)&&Array.isArray(obj[key])&&obj.total_count===obj[key].length,'github-history-page-incomplete');return obj[key]}
function checkHistory(snapshot,transport,expected){
 let active=0
 for(const status of ACTIVE){const x=transport.get(`${R}/actions/runs?status=${status}&per_page=1`);ensure(Number.isSafeInteger(x.total_count)&&x.total_count>=0,'github-active-history-incomplete');active+=x.total_count}
 ensure(active===0,'existing-active-run')
 const matched=new Map()
 for(const sha of new Set([PIN.mainSha,expected])){
  const data=transport.get(`${R}/actions/runs?head_sha=${sha}&event=workflow_dispatch&per_page=100`)
  for(const run of completeList(data,'workflow_runs')){ensure(run.head_sha===sha&&safeId(run.id),'github-run-identity-invalid');if(run.workflow_id===PIN.workflowId)matched.set(run.id,run)}
 }
 const resolved=snapshot.history?.resolvedFailedRunIds??[]
 ensure(Array.isArray(resolved)&&resolved.every(safeId)&&new Set(resolved).size===resolved.length,'invalid-resolved-run-list')
 // Only explicitly investigated, terminal failed runs may be excluded. Never
 // mark success, approval-wait, cancelled, unknown, or another incident resolved.
 ensure(resolved.every(id=>matched.has(id)&&matched.get(id).status==='completed'&&matched.get(id).conclusion==='failure'),'resolved-run-not-confirmed-failed')
 const followup=[...matched.values()].filter(x=>!resolved.includes(x.id))
 ensure(followup.length===0,'matching-formal-run-needs-followup')
 return {active,matched,followup}
}
function liveRead(snapshot,transport,expected,now){
 ensure(transport.auth(),'authenticated-gh-cli-unavailable')
 ensure(fullSha(expected),'invalid-expected-main-sha')
 const repo=transport.get(R), ref=transport.get(`${R}/git/ref/heads/main`), workflow=transport.get(`${R}/actions/workflows/${PIN.workflowId}`)
 ensure(repo.full_name===PIN.repository&&repo.visibility==='public'&&repo.default_branch==='main'&&ref.object?.sha===expected&&workflow.id===PIN.workflowId&&workflow.path===PIN.workflowPath&&workflow.state==='active','github-fixed-identity-changed')
 const blob=transport.get(`${R}/contents/${PIN.workflowPath}?ref=${expected}`)
 ensure(blob.sha===WORKFLOW_BLOB,'protected-workflow-blob-changed')
 const comparison=expected===PIN.mainSha?null:transport.get(`${R}/compare/${PIN.mainSha}...${expected}`)
 ensure(verifiesOperationsOnlySuccessor(expected,comparison),'unreviewed-main-successor')
 const env=transport.get(`${R}/environments/${PIN.environment}`)
 const reviewers=env.protection_rules?.filter(x=>x.type==='required_reviewers')
 const validReviewers=reviewers?.length===1&&reviewers[0].reviewers?.length===1&&reviewers[0].reviewers[0].type==='User'&&reviewers[0].reviewers[0].reviewer?.login==='Nandemo-lab'
 ensure(env.name===PIN.environment&&env.can_admins_bypass===false&&validReviewers&&env.deployment_branch_policy?.custom_branch_policies===true&&env.deployment_branch_policy?.protected_branches===false,'production-environment-protections-unverified')
 const policies=completeList(transport.get(`${R}/environments/${PIN.environment}/deployment-branch-policies?per_page=100`),'branch_policies')
 ensure(policies.length===1&&policies[0].name==='main'&&policies[0].type==='branch','production-environment-branch-policy-changed')
 const {active,matched,followup}=checkHistory(snapshot,transport,expected)
 const artifacts=[]
 for(const stage of STAGE){
  const run=transport.get(`${R}/actions/runs/${stage.runId}`)
  ensure(run.id===stage.runId&&run.head_sha===stage.sha&&run.status==='completed'&&run.conclusion==='success'&&run.run_attempt===1&&run.repository?.full_name===PIN.repository,'prior-success-run-not-verified')
  const list=completeList(transport.get(`${R}/actions/runs/${stage.runId}/artifacts?per_page=100`),'artifacts')
  for(const id of stage.artifactIds){const art=list.find(x=>x.id===id);ensure(art,'prior-artifact-missing');artifacts.push({id:art.id,digest:art.digest,sizeBytes:art.size_in_bytes,expired:art.expired,expiresAt:art.expires_at})}
 }
 // Do not manufacture billing, prior incident diagnosis, live Worker identity,
 // or source inventory attestations: they remain caller-supplied and dated.
 const input={...snapshot,githubObservedAt:now,artifacts,identity:{...snapshot.identity,mainSha:expected,workflowActive:true,defaultBranch:'main',standardPublicRunner:true,workflowTimeoutMinutes:150},protection:{...snapshot.protection,environment:PIN.environment,ownerRequiredReviewer:true,adminBypassDisabled:true,mainOnly:true,verifiedAt:now},history:{...snapshot.history,allActiveRunsChecked:true,activeRunCount:active,matchingRunRequiringFollowupCount:followup.length},authenticatedReceiptDispatchAvailable:true}
 return {input,comparison,matched}
}
function durableWrite(path,data){const fd=openSync(path,'wx',0o600);try{writeFileSync(fd,JSON.stringify(data,null,2)+'\n');fsyncSync(fd)}finally{closeSync(fd)}}
function journalEntries(directory){return readdirSync(directory).filter(x=>/^attempt-\d+\.json$/.test(x)).map(x=>JSON.parse(readFileSync(join(directory,x),'utf8')))}
// One designated authenticated executor must own this persistent directory.
// Local exclusive lock and explicit receipt journal are not a cross-host lock.
export function runProtectedDispatchOnce({snapshot,directory,dispatch=false,transport=createGhTransport(),clock=()=>new Date().toISOString()}={}){
 let lock=null,reservation=null,postInvoked=false,plan=null
 try{
  ensure(snapshot&&typeof snapshot==='object','missing-snapshot')
  ensure(isAbsolute(directory),'persistent-absolute-journal-required')
  const when=clock(),expected=snapshot.identity?.mainSha
  // A pending UI request or unbounded billing must hold prior to any POST; the
  // live read is still useful to establish the exact current state.
  ensure(snapshot.history?.pendingDispatchReceipt===false,'previous-dispatch-receipt-unresolved')
  mkdirSync(directory,{recursive:true,mode:0o700});const lockPath=join(directory,'dispatch.lock')
  lock=openSync(lockPath,'wx',0o600)
  const entries=journalEntries(directory)
  ensure(entries.length<=2,'journal-retry-limit')
  ensure(entries.every(e=>e.repository===PIN.repository&&e.workflowId===PIN.workflowId&&fullSha(e.mainSha)&&e.status==='ACCEPTED-TRACK-EXACT-RUN'&&safeId(e.runId)),'journal-receipt-unresolved')
  const {input,comparison,matched}=liveRead(snapshot,transport,expected,when)
  ensure(entries.every(e=>snapshot.history.resolvedFailedRunIds?.includes(e.runId)&&matched.get(e.runId)?.conclusion==='failure'),'prior-journal-run-needs-followup')
  ensure(Number.isSafeInteger(snapshot.history.sameIncidentAdditionalRetries)&&snapshot.history.sameIncidentAdditionalRetries>=Math.max(0,entries.length-1),'retry-ledger-disagrees')
  plan=evaluateProtectedDispatch(input,{now:clock(),reviewedMainSha:expected,opsComparison:comparison})
  if(plan.status!=='READY-FOR-SINGLE-RECEIPT-DISPATCH'||!dispatch)return {...plan,postInvoked:false}
  // Recheck immediately before the reservation/POST; metadata reads above may
  // have taken time. No request if another run or main change appeared.
  ensure(transport.get(`${R}/git/ref/heads/main`).object?.sha===expected,'main-changed-before-dispatch')
  checkHistory(snapshot,transport,expected)
  plan=evaluateProtectedDispatch(input,{now:clock(),reviewedMainSha:expected,opsComparison:comparison})
  if(plan.status!=='READY-FOR-SINGLE-RECEIPT-DISPATCH')return {...plan,postInvoked:false}
  // Persist intended request and reservation before the network operation. A
  // crash after this point is an unknown receipt, not permission to retry.
  const seq=entries.length+1, file=join(directory,`attempt-${seq}.json`)
  reservation={repository:PIN.repository,workflowId:PIN.workflowId,mainSha:expected,candidateSha:PIN.candidateSha,attempt:seq,reservedCents:plan.projectedRunCents,reservedAt:clock(),status:'RESERVED-RECEIPT-UNKNOWN',runId:null}
  durableWrite(file,reservation)
  postInvoked=true
  const raw=transport.post(plan.dispatch.path,plan.dispatch.payload)
  let result=classifyProtectedDispatchReceipt({...raw,expectedMainSha:expected})
  if(result.runId!==null){try{const run=transport.get(`${R}/actions/runs/${result.runId}`);result=classifyProtectedDispatchReceipt({...raw,run,expectedMainSha:expected})}catch{}}
  // Never persist arbitrary API headers/errors or credential-bearing objects.
  const final={...reservation,status:result.status,runId:result.runId,runUrl:result.runUrl,httpStatus:Number.isInteger(raw.httpStatus)?raw.httpStatus:null,receiptRecordedAt:clock()}
  const temp=join(directory,`attempt-${seq}.receipt.tmp`);durableWrite(temp,final);renameSync(temp,file)
  return {...result,postInvoked,dispatchPerformed:result.runId!==null,productionApprovalRequired:true}
 }catch(e){
  return {status:'HOLD',reasons:[/^[a-z0-9-]+$/.test(e?.message??'')?e.message:'transport-or-journal-error'],postInvoked,dispatchPerformed:false,productionApprovalRequired:true,automaticRetryAllowed:false}
 }finally{if(lock!==null){closeSync(lock);try{unlinkSync(join(directory,'dispatch.lock'))}catch{}}}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  ensure(process.argv.length===4||process.argv.length===5&&process.argv[4]==='--dispatch','usage-snapshot-absolute-journal-optional-dispatch')
  const result=runProtectedDispatchOnce({snapshot:JSON.parse(readFileSync(process.argv[2],'utf8')),directory:process.argv[3],dispatch:process.argv[4]==='--dispatch'})
  console.log(JSON.stringify(result,null,2));process.exitCode=result.status.startsWith('READY')||result.status.startsWith('ACCEPTED')?0:2
 }catch(e){console.error('HOLD: invalid input or unavailable journal');process.exitCode=2}
}
