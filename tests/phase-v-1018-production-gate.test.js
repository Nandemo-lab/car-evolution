import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { validatePin,verifyDispatch,validateSelection,verifyPackage,verifyRunEvidence,
  assertActiveWorker,assertAbsentPaths,baselineManifest,replaceOnce,sitemapPaths } from '../scripts/phase-v-1018-production-gate.mjs'
const approvedPin=JSON.parse(readFileSync(new URL('../docs/operations/phase-v-1018-production-pin.json',import.meta.url),'utf8'))
const worker='a1b2c3d4-1234-1234-1234-123456789abc'
const workflowSha='1'.repeat(40)
const base={...approvedPin,baselineWorkerVersion:worker,mediaRegistrationVerified:true}
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const xml=paths=>Buffer.from('<urlset>'+paths.map(p=>'<url><loc>https://carvista.jp'+p+'</loc></url>').join('')+'</urlset>')
function packageFixture() {
  const baseline=Array.from({length:1010},(_,i)=>'/live-'+i+'.html')
  const selected=Array.from({length:8},(_,i)=>'/new-'+i+'.html')
  const withheld=['/sale-loan-balance-purchase-cash.html','/rex-raize-2026-hybrid-grade-price.html','/rav4-50-2019-x-vs-gz-tire-replacement-cost.html',
    ...Array.from({length:22},(_,i)=>'/held-'+i+'.html')]
  const staged=[...baseline,...selected]
  const baselinePathsSha256=sha(Buffer.from([...baseline].sort().join('\n')+'\n'))
  const selectionBytes=Buffer.from(JSON.stringify({version:1,releaseType:'staged-expansion-1018',sourceCandidateSha:base.sourceSha,
    baselineUrlCount:1010,baselineSha256:baselinePathsSha256,candidateCount:1043,targetCount:8,
    selected:selected.map(path=>({path})),deferred:withheld,approvalState:'OWNER_APPROVAL_REQUIRED',publicationPerformed:false}))
  const baselineXml=xml(baseline),stagedXml=xml(staged)
  const pin={...base,baselinePathsSha256,stageSelectionSha256:sha(selectionBytes),stageSitemapSha256:sha(stagedXml)}
  const manifest={releaseType:'staged-expansion-1018',candidateSha:pin.sourceSha,approvalState:'OWNER_APPROVAL_REQUIRED',
    publicationPerformed:false,indexingPerformed:false,liveUrlCount:1010,addedUrlCount:8,stagedUrlCount:1018,deferredUrlCount:25,
    deferredRedirects:0,selectedPaths:selected,deferredWithoutRedirect:withheld,evidence:staged.map(path=>({path})),
    checks:{liveUrlsPreserved:true,selfCanonical:true,noNoindex:true,localImagesPresent:true,runtimeDeferredLinksFiltered:true}}
  const diff={previousUrlCount:1010,candidateUrlCount:1018,newUrlCount:8,removed:[],indexingQueue:selected.map(path=>'https://carvista.jp'+path)}
  return {pin,baselineXml,stagedXml,selectionBytes,manifest,diff,selected,withheld}
}
const dispatch={ref:'refs/heads/main',githubSha:workflowSha,expectedSha:workflowSha,expectedWorker:worker,stageRunId:String(base.stageRunId)}
test('unconfirmed pin cannot dispatch; complete reviewed input is required',()=>{
  assert.throws(()=>verifyDispatch({...base,baselineWorkerVersion:null},dispatch),/Unconfirmed/)
  assert.throws(()=>verifyDispatch({...base,mediaRegistrationVerified:false},dispatch),/Unconfirmed A8/)
  assert.doesNotThrow(()=>verifyDispatch(base,dispatch))
  for(const changes of [{ref:'refs/heads/codex/draft'},{expectedSha:'2'.repeat(40)},{stageRunId:'999'},{expectedWorker:'ffffffff-ffff-ffff-ffff-ffffffffffff'}]) assert.throws(()=>verifyDispatch(base,{...dispatch,...changes}))
  assert.doesNotThrow(()=>validatePin(approvedPin,false))
})
test('exact fixed 1010 + 8 succeeds; 25 withheld and baseline stable',()=>{
  const f=packageFixture(), result=verifyPackage(f.pin,f)
  assert.equal(result.baseline.length,1010)
  assert.equal(result.staged.length,1018)
  assert.equal(result.withheld.length,25)
  const manifest=baselineManifest(f.pin,f.baselineXml,f.selectionBytes)
  assert.equal(manifest.deferredWithoutRedirect.length,33)
  assert.equal(manifest.publicationPerformed,false)
})
test('wrong baseline, stage bytes, missing URL or leaked held URL cannot deploy',()=>{
  const f=packageFixture()
  assert.throws(()=>verifyPackage(f.pin,{...f,baselineXml:Buffer.from(f.baselineXml.toString().replace('live-0.html','changed.html'))}))
  assert.throws(()=>verifyPackage(f.pin,{...f,stagedXml:Buffer.concat([f.stagedXml,Buffer.from('\n')])}),/sitemap differs/)
  const forbidden=Buffer.from(f.stagedXml.toString().replace('new-0.html','held-0.html'))
  assert.throws(()=>verifyPackage({...f.pin,stageSitemapSha256:sha(forbidden)},{...f,stagedXml:forbidden}),/Withheld/)
  assert.throws(()=>verifyPackage(f.pin,{...f,diff:{...f.diff,removed:['/live-0.html']}}))
  assert.throws(()=>verifyPackage(f.pin,{...f,manifest:{...f.manifest,publicationPerformed:true}}))
  assert.throws(()=>verifyPackage(f.pin,{...f,manifest:{...f.manifest,deferredRedirects:1}}))
})
test('selection is immutable and cannot release sale funding or Rex/Raize',()=>{
  const f=packageFixture()
  const s=JSON.parse(f.selectionBytes)
  s.deferred[0]='/substitute.html'
  const b=Buffer.from(JSON.stringify(s))
  assert.throws(()=>validateSelection(f.pin,b),/bytes changed/)
  assert.throws(()=>validateSelection({...f.pin,stageSelectionSha256:sha(b)},b),/Sale funding/)
})
test('exact successful stage, previous protected attempt and live artifact are mandatory',()=>{
  const stage={id:base.stageRunId,head_sha:base.gateSha,head_branch:base.stageBranch,path:'.github/workflows/'+base.stageWorkflow,event:'push',status:'completed',conclusion:'success'}
  const baseline={id:base.baselineReleaseRunId,head_sha:base.baselineReleaseWorkflowSha,head_branch:'main',path:'.github/workflows/phase-u-1010-refresh-deploy.yml',event:'workflow_dispatch',run_attempt:2,status:'completed',conclusion:'success'}
  const artifacts={artifacts:[{id:base.stageArtifactId,name:base.stageArtifactName,expired:false,size_in_bytes:100}]}
  assert.doesNotThrow(()=>verifyRunEvidence(base,stage,baseline,artifacts))
  assert.throws(()=>verifyRunEvidence(base,{...stage,conclusion:'failure'},baseline,artifacts))
  assert.throws(()=>verifyRunEvidence(base,stage,{...baseline,run_attempt:1},artifacts))
  assert.throws(()=>verifyRunEvidence(base,stage,baseline,{artifacts:[{...artifacts.artifacts[0],expired:true}]}))
})
test('rollback Worker must be single exact 100 percent active version',()=>{
  const state=versions=>({success:true,result:{deployments:[{versions}]}})
  assert.equal(assertActiveWorker(state([{version_id:worker,percentage:100}]),worker),worker)
  assert.throws(()=>assertActiveWorker(state([{version_id:worker,percentage:50},{version_id:'other',percentage:50}]),worker))
  assert.throws(()=>assertActiveWorker(state([{version_id:'other',percentage:100}]),worker))
  assert.throws(()=>assertActiveWorker({success:false},worker))
})
test('all withheld pages must really be 404; redirects are not accepted',async()=>{
  await assertAbsentPaths(['/held.html'],'https://carvista.jp',async()=>({status:404}))
  for(const status of [200,301,302,500]) await assert.rejects(assertAbsentPaths(['/held.html'],'https://carvista.jp',async()=>({status})))
})
test('review utility patches reject drift, and sitemap cannot introduce foreign origin',()=>{
  assert.equal(replaceOnce('abc','b','B'),'aBc')
  assert.throws(()=>replaceOnce('aa','a','A'))
  assert.throws(()=>replaceOnce('aa','b','B'))
  assert.throws(()=>sitemapPaths('<loc>https://example.com/elsewhere</loc>'))
})
