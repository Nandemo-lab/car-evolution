import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync,lstatSync,createReadStream} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sitemapPaths} from './phase-v-1018-production-gate.mjs'
import {PIN as OLD,validateStagePurchaseEvidence,validateAdReport,validateLegacyRedirectReport,validateDecisionReport,validateFundingReport,validateVisibilityReport,validateKeepReplaceReport,validateHandoffReport,validateSeoHubReport,makeCompletePreapprovalProof} from './affiliate-growth-production-gate.mjs'

const pathHash=OLD.pathHash
export const PIN=Object.freeze({
  source:'c6f42fe4939f9cc9082fcbe9216b837d4309b236',
  previousSource:'5b662bdfadfdb83a50fc0f700e33e5614f980005',
  previousWorker:'6016fa96-d4ac-4a03-8261-9397a7a985bd',
  rollbackOfPrevious:'dd08e3ee-e1ed-4dd3-95f5-fddea5945cc0',
  published:1018,held:25,pathHash,reviewUntil:OLD.reviewUntil
})
const stagePath='.github/workflows/affiliate-growth-1018-stage-only.yml'
const repoId=1307734148
export const EVIDENCE=Object.freeze({
  latest:{run:50293549994,artifact:17224734199,sha:'4f3f04ae4945d35737270e0715eba34104e3a76e',branch:'codex/carvista-next-growth-delta-qa-20261218',path:'.github/workflows/carvista-next-growth-delta-qa.yml',event:'push',name:'carvista-next-1018-63-slot-isolated-evidence',digest:'sha256:0641ff986310f63952900116667b2c471ebf0f510cd1a2fa10168c52082100ef'},
  baseline:{run:50172006445,artifact:17171716968,sha:'cb7843e098b5b19b2c54cb9e7fc2077b644863cf',branch:'codex/carvista-60-value-stage-20261217',path:stagePath,event:'push',name:'carvista-1018-60-batched-value-kpi-seo-evidence',digest:'sha256:4b48dbfa9e97446e6873f07a9b28952daa54087ff1fdced02d926c2a1b5aea87'},
  previous:{run:50242563185,artifact:17204750304,sha:'08c4ac9e36966e920a2fff9bd64136a63edcbac4',branch:'main',path:'.github/workflows/next-growth-1018-production.yml',event:'workflow_dispatch',name:'carvista-next-1018-growth-production-evidence',digest:'sha256:f911cc57098add6aeefd00d09c0770ccf007890b432468d8e284203b20fb44d8'}
})
const hash=b=>createHash('sha256').update(b).digest('hex')
const exact=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort())
const read=(dir,name)=>readFileSync(join(dir,name))
const json=(dir,name)=>JSON.parse(read(dir,name))
const flags=['liveUrlsPreserved','selfCanonical','noNoindex','localImagesPresent','runtimeDeferredLinksFiltered']
const PREVIOUS_GSC_PATHS=Object.freeze(['/cars/spacia.html','/rav4-50-vs-60.html','/serena-c28-2026-black-edition.html','/roomy-tank-thor-justy.html'])
export const GSC_PATHS=Object.freeze([...PREVIOUS_GSC_PATHS,'/cars/n-box.html','/cars/vezel.html','/cars/sienta.html','/n-box-jf1-zenki-kouki.html','/used-car-estimate-repair-warranty-total.html'])
export const ENTRY_PATHS=Object.freeze(['/noah-80-vs-90.html','/n-box-jf1-zenki-kouki.html','/cars/noah.html','/cars/voxy.html','/parking-clearance.html'])
export function verifyDispatch({ref,sha,expectedSha,worker,run,attempt,now=Date.now()}){
  assert.equal(ref,'refs/heads/main')
  assert.equal(attempt,'1','Never rerun stale production jobs')
  assert.match(expectedSha??'',/^[0-9a-f]{40}$/)
  assert.equal(sha,expectedSha)
  assert.equal(worker,PIN.previousWorker)
  assert.equal(run,String(EVIDENCE.latest.run))
  assert(now<Date.parse(PIN.reviewUntil),'A8 review expired')
}
export function verifyMetadata(pin,run,a){
  assert.equal(run.id,pin.run);assert.equal(run.head_sha,pin.sha)
  assert.equal(run.head_branch,pin.branch);assert.equal(run.path,pin.path)
  assert.equal(run.event,pin.event);assert.equal(run.status,'completed');assert.equal(run.conclusion,'success')
  assert.equal(run.repository?.id,repoId)
  assert.equal(a.id,pin.artifact);assert.equal(a.name,pin.name);assert.equal(a.digest,pin.digest)
  assert.equal(a.expired,false);assert(a.size_in_bytes>0)
  assert.equal(a.workflow_run?.id,pin.run);assert.equal(a.workflow_run?.head_sha,pin.sha)
  assert.equal(a.workflow_run?.repository_id,repoId)
  assert.equal(a.workflow_run?.head_repository_id,repoId)
}
export function verifyZip(pin,bytes){assert.equal('sha256:'+hash(bytes),pin.digest,'Artifact ZIP SHA256 mismatch')}
export function strictPaths(xml){
  const p=sitemapPaths(xml)
  assert.equal(p.length,PIN.published);assert.equal(new Set(p).size,PIN.published)
  assert.equal(hash([...p].sort().join('\n')+'\n'),pathHash)
  return p
}
export function verifyManifest(m,source,paths,held){
  assert.equal(m.candidateSha,source);assert.equal(m.releaseType,'production-repair')
  assert.equal(m.approvalState,'OWNER_APPROVAL_REQUIRED')
  assert.equal(m.publicationPerformed,false);assert.equal(m.indexingPerformed,false)
  assert.equal(m.liveUrlCount,PIN.published);assert.equal(m.stagedUrlCount,PIN.published)
  assert.equal(m.addedUrlCount,0);assert.equal(m.deferredUrlCount,PIN.held);assert.equal(m.deferredRedirects,0)
  exact(m.selectedPaths,[])
  assert.equal(m.deferredWithoutRedirect.length,PIN.held)
  assert.equal(new Set(m.deferredWithoutRedirect).size,PIN.held)
  if(held)exact(m.deferredWithoutRedirect,held)
  assert(m.deferredWithoutRedirect.every(p=>!paths.includes(p)))
  exact(m.evidence.map(row=>row.path),paths)
  for(const flag of flags)assert.equal(m.checks[flag],true,flag)
  return m.deferredWithoutRedirect
}
export function verifyHttp(r){
  assert.equal(r.published,PIN.published);assert.equal(r.excluded,PIN.held)
  assert.equal(r.checked,PIN.published+PIN.held)
  assert.equal(r.failureCount,0);exact(r.failures,[])
}
export function verifyDiff(r){
  assert.equal(r.previousPathsSha256,pathHash)
  assert.equal(r.previousUrlCount,PIN.published);assert.equal(r.candidateUrlCount,PIN.published)
  assert.equal(r.newUrlCount,0);exact(r.removed,[]);exact(r.indexingQueue,[])
}
export function verifyPriority(r,paths,origin){
  if(origin)assert.equal(r.origin,origin)
  assert.equal(r.externalRequestsAllowed,0);assert.equal(r.realAdClicks,0)
  exact(r.checked.map(x=>x.path+'|'+x.width),paths.flatMap(p=>[375,390,1440].map(w=>p+'|'+w)))
  for(const row of r.checked){assert.equal(row.noOverflow,true);assert.equal(row.metadata,true)}
  const retries=r.navigationRetries??[]
  assert(Array.isArray(retries)&&retries.length<=3)
  if(origin==='http://127.0.0.1:4182')assert.equal(retries.length,0)
  assert.equal(new Set(retries.map(x=>x.path+'|'+x.width)).size,retries.length)
  for(const row of retries){assert(paths.includes(row.path)&&[375,390,1440].includes(row.width));assert.equal(row.reason,'navigation-timeout');assert.equal(row.passed,true)}
}
export function verifyPreviousProduction(dir,held){
  const paths=strictPaths(read(dir,'staged-sitemap.xml').toString())
  verifyManifest(json(dir,'phase-n-release-manifest.json'),PIN.previousSource,paths,held)
  verifyDiff(json(dir,'release-diff.json'))
  assert.equal(read(dir,'deployed-worker-version.txt').toString().trim(),PIN.previousWorker)
  assert.equal(read(dir,'rollback-worker-version.txt').toString().trim(),PIN.rollbackOfPrevious)
  const live=json(dir,'1018-live-attempt-1.log')
  assert.equal(live.origin,'https://carvista.jp');assert.equal(live.urls,PIN.published);assert.equal(live.fontFiles,3);assert.equal(live.checkedImages,364);exact(live.errors,[]);exact(live.edgeFailures,[])
  const b=json(dir,'live-browser.json');assert.equal(b.stagedPages,PIN.published);assert.equal(b.deferredPages,PIN.held);assert.equal(b.failureCount,0);exact(b.browserFailures,[])
  verifyAliases(json(dir,'live-legacy-redirects.json'),'https://carvista.jp')
  validateAdReport(json(dir,'live-managed-ads.json'),48,6)
  const legacy=json(dir,'live-ads.json');assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0);assert.equal(legacy.realAdClicks,0);assert.equal(legacy.realImpressions,0)
  const proof=json(dir,'preapproval-proof.json');assert.equal(proof.candidateSha,PIN.previousSource);assert.equal(proof.runId,String(EVIDENCE.previous.run));assert.equal(proof.workflowSha,EVIDENCE.previous.sha);assert.equal(proof.previousWorker,PIN.rollbackOfPrevious)
  assert.equal(proof.attempt,'1');assert.equal(proof.pathHash,pathHash)
  const archivedStageProof=json(dir,'preapproval-stage-proof.json')
  assert.equal(hash(JSON.stringify(archivedStageProof)),proof.stageProofSha256)
  assert.equal(archivedStageProof.source,PIN.previousSource)
  assert.equal(archivedStageProof.pathsSha256,pathHash)
  assert.deepEqual(archivedStageProof.baseline,EVIDENCE.baseline)
  assert.equal(archivedStageProof.held,PIN.held)
  return {source:PIN.previousSource,worker:PIN.previousWorker,run:EVIDENCE.previous.run,pathsSha256:pathHash,published:PIN.published,held:PIN.held,adConditions:180}
}
export function verifyStageChain(latest,baseline,previous){
  const reference=validateStagePurchaseEvidence(baseline)
  const paths=strictPaths(read(latest,'sitemap.xml').toString())
  exact(paths,strictPaths(read(baseline,'staged-sitemap.xml').toString()))
  exact(paths,strictPaths(read(previous,'staged-sitemap.xml').toString()))
  const held=json(baseline,'phase-n-release-manifest.json').deferredWithoutRedirect
  const production=verifyPreviousProduction(previous,held)
  verifyManifest(json(latest,'phase-n-release-manifest.json'),PIN.source,paths,held)
  verifyHttp(json(latest,'staged-http.json'));verifyDiff(json(latest,'release-diff.json'))
  const b=json(latest,'staged-browser.json')
  assert.equal(b.stagedPages,PIN.published);assert.equal(b.deferredPages,PIN.held);assert.equal(b.failureCount,0);exact(b.browserFailures,[]);assert.deepEqual(b.selectedInbound,{})
  const ads=json(latest,'staged-managed-ads.json')
  validateAdReport(ads,48,6,3);assert(ads.blockedExternalRequests>=189)
  const legacy=json(latest,'staged-legacy-ads.json')
  assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0)
  assert.deepEqual(json(latest,'stage-proof.json'),{source:PIN.source,published:1018,held:25,slots:63,mobileConditions:189,publicDeployment:false,adClicks:0,realImpressions:0})
  return {source:PIN.source,baselineSource:reference.sourceSha,latest:EVIDENCE.latest,baseline:EVIDENCE.baseline,previous:EVIDENCE.previous,production,held:held.length,pathsSha256:pathHash,slots:63,mobileConditions:189}
}
export function verifyPackage(live,stage,manifest,selection,diff,reviewed,reviewedManifest){
  const paths=strictPaths(live)
  exact(paths,strictPaths(stage));exact(paths,strictPaths(reviewed))
  assert.equal(selection.sourceCandidateSha,OLD.selectionCandidate)
  assert.equal(selection.deferred.length,PIN.held)
  verifyManifest(manifest,PIN.source,paths,selection.deferred)
  verifyManifest(reviewedManifest,PIN.source,paths,selection.deferred)
  verifyDiff(diff)
}
// File inventory binds every byte of the actual public package; the generated
// audit manifest is NOT published and is intentionally excluded only at root.
export async function packageDigest(root){
  const rows=[]
  async function visit(dir,prefix=''){
    for(const name of readdirSync(dir).sort()){
      const path=join(dir,name),rel=prefix+name,st=lstatSync(path)
      if(!prefix&&name==='phase-n-release-manifest.json')continue
      assert(!st.isSymbolicLink(),'Symlink in package: '+rel)
      if(st.isDirectory())await visit(path,rel+'/')
      else {
        assert(st.isFile(),'Special file in package: '+rel)
        const h=createHash('sha256');for await(const chunk of createReadStream(path))h.update(chunk)
        rows.push([rel,st.size,h.digest('hex')])
      }
    }
  }
  await visit(root);assert(rows.length>PIN.published)
  return {files:rows.length,digest:hash(JSON.stringify(rows))}
}
export function verifyAliases(r,origin){
  assert.equal(r.origin,origin);assert.equal(r.status,308);assert.equal(r.verifiedHttp,true);assert.equal(r.target,'/cars/voxy.html');exact(r.sources,['/voxy-70-80-90.html','/voxy-generations.html'])
}
export function makeProof({workflowSha,runId,attempt,packageHash,liveXml,baselineProof,baselineAliases,stageProof,evidence}){
  assert.match(workflowSha??'',/^[0-9a-f]{40}$/);assert.match(runId??'',/^\d+$/);assert.equal(attempt,'1')
  strictPaths(liveXml)
  assert.match(packageHash.digest??'',/^[0-9a-f]{64}$/);assert(packageHash.files>PIN.published)
  assert.equal(stageProof.source,PIN.source);assert.equal(stageProof.pathsSha256,pathHash)
  assert.deepEqual(stageProof.latest,EVIDENCE.latest);assert.deepEqual(stageProof.baseline,EVIDENCE.baseline);assert.deepEqual(stageProof.previous,EVIDENCE.previous)
  assert.deepEqual(stageProof.production,{source:PIN.previousSource,worker:PIN.previousWorker,run:EVIDENCE.previous.run,pathsSha256:pathHash,published:PIN.published,held:PIN.held,adConditions:180})
  assert.equal(stageProof.baselineSource,OLD.source);assert.equal(stageProof.held,PIN.held);assert.equal(stageProof.slots,63);assert.equal(stageProof.mobileConditions,189)
  verifyAliases(baselineAliases,'https://carvista.jp')
  assert.equal(baselineProof.workflowSha,workflowSha);assert.equal(baselineProof.runId,runId)
  assert.equal(baselineProof.referenceSource,OLD.source);assert.equal(baselineProof.candidateSha,PIN.previousSource);assert.equal(baselineProof.previousWorker,PIN.previousWorker)
  const expected=['ads','browser','http','entries','gsc','worker','aliases','legacy','decisions','visibility','funding','keepReplace','handoff','seoHubs','official']
  exact(Object.keys(evidence),expected)
  verifyHttp(JSON.parse(evidence.http));verifyPriority(JSON.parse(evidence.entries),ENTRY_PATHS,'http://127.0.0.1:4182');verifyPriority(JSON.parse(evidence.gsc),GSC_PATHS,'http://127.0.0.1:4182')
  validateAdReport(JSON.parse(evidence.ads),48,6,3)
  assert.equal(JSON.parse(evidence.ads).externalRequestsAllowed,0)
  const b=JSON.parse(evidence.browser);assert.equal(b.stagedPages,PIN.published);assert.equal(b.deferredPages,PIN.held);assert.equal(b.failureCount,0);exact(b.browserFailures,[])
  const worker=JSON.parse(evidence.worker)
  assert.equal(worker.origin,'http://127.0.0.1:4183');assert.equal(worker.urls,PIN.published);assert.equal(worker.fontFiles,3);exact(worker.errors,[]);exact(worker.edgeFailures,[]);assert.equal(worker.checkedImages,364)
  verifyAliases(JSON.parse(evidence.aliases),'http://127.0.0.1:4183')
  const legacy=JSON.parse(evidence.legacy)
  assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0);assert.equal(legacy.realAdClicks,0);assert.equal(legacy.realImpressions,0)
  validateDecisionReport(JSON.parse(evidence.decisions));validateFundingReport(JSON.parse(evidence.funding));validateVisibilityReport(JSON.parse(evidence.visibility));validateKeepReplaceReport(JSON.parse(evidence.keepReplace));validateHandoffReport(JSON.parse(evidence.handoff));validateSeoHubReport(JSON.parse(evidence.seoHubs),'http://127.0.0.1:4182')
  const official=JSON.parse(evidence.official)
  assert.equal(official.origin,'http://127.0.0.1:4182');assert.equal(official.officialRenderedPages,7);assert.equal(official.selectedMobileConditions,24);assert.equal(official.failures,0);assert.equal(official.externalRequestsBlocked,true)
  return {version:1,workflowSha,runId,attempt,candidateSha:PIN.source,previousWorker:PIN.previousWorker,pathHash,packageHash,
    baselineProofSha256:hash(JSON.stringify(baselineProof)),baselineAliasesSha256:hash(JSON.stringify(baselineAliases)),stageProofSha256:hash(JSON.stringify(stageProof)),
    reports:Object.fromEntries(expected.map(k=>[k,hash(evidence[k])]))}
}
export function verifyProof(args,proof){assert.deepEqual(proof,makeProof(args),'Evidence does not belong to this exact workflow, package and attempt')}
const get=async path=>{
  assert(process.env.GH_TOKEN)
  const res=await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution'+path,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)})
  assert(res.ok,'Unable to read pinned GitHub evidence: '+path)
  return res.json()
}
async function metadata(){
  const head=await get('/git/ref/heads/main');assert.equal(head.object?.sha,process.env.GITHUB_SHA,'Main advanced; use a new dispatch')
  for(const pin of Object.values(EVIDENCE)){
    const [r,a]=await Promise.all([get('/actions/runs/'+pin.run),get('/actions/artifacts/'+pin.artifact)])
    verifyMetadata(pin,r,a)
  }
}
async function archive(name,file){
  const pin=EVIDENCE[name];assert(pin)
  // Never forward the GitHub credential to the signed download host.
  const res=await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution/actions/artifacts/'+pin.artifact+'/zip',{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(res.status,302,'Artifact download link unavailable')
  const url=new URL(res.headers.get('location'));assert.equal(url.protocol,'https:')
  const zip=await fetch(url,{signal:AbortSignal.timeout(60000)});assert(zip.ok,'Artifact ZIP unavailable')
  const bytes=Buffer.from(await zip.arrayBuffer());verifyZip(pin,bytes);writeFileSync(file,bytes)
}
const files={ads:'staged-managed-ads.json',browser:'staged-browser.json',http:'staged-http.json',entries:'staged-purchase-entries.json',gsc:'staged-gsc-priority-pages.json',worker:'staged-worker.json',aliases:'staged-worker-legacy-redirects.json',legacy:'staged-ads.json',decisions:'staged-decision-interactions.json',visibility:'staged-affiliate-visibility.json',funding:'staged-funding-interactions.json',keepReplace:'staged-keep-replace-interactions.json',handoff:'staged-purchase-handoff.json',seoHubs:'staged-seo-hubs.json',official:'staged-selected-official.json'}
const context=()=>({workflowSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT})
async function argsForProof(dir,live,root){
  const baseline=join(dir,'baseline')
  const liveXml=readFileSync(live,'utf8')
  const extra=Object.fromEntries(['managed','legacy','official','stage'].map(n=>[n,read(baseline,'preflight-'+n+'.json')]))
  const historicalReference=makeCompletePreapprovalProof(read(baseline,'preflight-browser.json'),liveXml,extra,context(),{...OLD,previousWorker:PIN.previousWorker})
  const baselineProof={...historicalReference,referenceSource:historicalReference.candidateSha,candidateSha:PIN.previousSource}
  return {...context(),liveXml,baselineProof,baselineAliases:json(baseline,'legacy-baseline.json'),stageProof:json(dir,'stage-proof.json'),packageHash:await packageDigest(root),evidence:Object.fromEntries(Object.entries(files).map(([k,n])=>[k,read(dir,n)]))}
}
async function main(){
  const [cmd,...a]=process.argv.slice(2)
  if(cmd==='dispatch')verifyDispatch({ref:process.env.GITHUB_REF,sha:process.env.GITHUB_SHA,expectedSha:process.env.EXPECTED_SHA,worker:process.env.EXPECTED_WORKER,run:process.env.STAGE_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT})
  else if(cmd==='metadata')await metadata()
  else if(cmd==='archive')await archive(a[0],a[1])
  else if(cmd==='stage')console.log(JSON.stringify(verifyStageChain(...a)))
  else if(cmd==='package'){const [l,s,m,sel,d,r,rm]=a;verifyPackage(readFileSync(l,'utf8'),readFileSync(s,'utf8'),JSON.parse(readFileSync(m)),JSON.parse(readFileSync(sel)),JSON.parse(readFileSync(d)),readFileSync(r,'utf8'),JSON.parse(readFileSync(rm)))}
  else if(cmd==='priority'){assert(['gsc','entries'].includes(a[1]));assert(['http://127.0.0.1:4182','https://carvista.jp'].includes(a[2]));verifyPriority(JSON.parse(readFileSync(a[0])),a[1]==='gsc'?GSC_PATHS:ENTRY_PATHS,a[2])}
  else if(cmd==='proof-write')writeFileSync(a[3],JSON.stringify(makeProof(await argsForProof(a[0],a[1],a[2]))))
  else if(cmd==='proof-verify')verifyProof(await argsForProof(a[0],a[1],a[2]),JSON.parse(readFileSync(a[3])))
  else throw Error('Unknown protected evidence operation')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1})

