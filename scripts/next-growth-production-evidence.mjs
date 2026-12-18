import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync,lstatSync,createReadStream} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sitemapPaths} from './phase-v-1018-production-gate.mjs'
import {PIN as OLD,validateStagePurchaseEvidence,validateAdReport,validateLegacyRedirectReport,validateDecisionReport,validateFundingReport,validateVisibilityReport,validateKeepReplaceReport,validateHandoffReport,validateSeoHubReport,makeCompletePreapprovalProof} from './affiliate-growth-production-gate.mjs'

const pathHash=OLD.pathHash
export const PIN=Object.freeze({
  source:'5b662bdfadfdb83a50fc0f700e33e5614f980005',
  growthSource:'1799b945fe1209947ec5abdf855a9f5d2b3950e9',
  previousSource:'8a0403000a41ab84d26572967abc05c43baec275',
  previousWorker:'dd08e3ee-e1ed-4dd3-95f5-fddea5945cc0',
  priorSource:'72120d6a9229c26ed8d08f4c94a722bb3211efaf',
  published:1018,held:25,pathHash,reviewUntil:OLD.reviewUntil
})
const stagePath='.github/workflows/affiliate-growth-1018-stage-only.yml'
const repoId=1307734148
export const EVIDENCE=Object.freeze({
  latest:{run:50241493494,artifact:17202560399,sha:'8eb9199b82e9b39d47b3dd69454bf6ffd10cfc43',branch:'codex/carvista-next-stage-20261218',path:stagePath,event:'push',name:'carvista-integrated-growth-full-evidence',digest:'sha256:6a286b2a8e822749103ea2f61ad9de68af42d8e8c902a20ac0a3c3ecdb1e438f'},
  growth:{run:50209118113,artifact:17187882144,sha:'471dea8fed3efc6ccd9e34e84eeedc15898cc2a9',branch:'codex/carvista-next-stage-20261218',path:stagePath,event:'push',name:'carvista-gsc-priority-final-evidence',digest:'sha256:934a72a6885267dd1912ecd310ce8404812c736af53ee6189efcf853f99ce84b'},
  prior:{run:50197382811,artifact:17182513430,sha:'3aa3802c6fdfd45345c18cf99ec556618d1bbae9',branch:'codex/carvista-next-stage-20261218',path:stagePath,event:'push',name:'carvista-purchase-entry-final-delta-evidence',digest:'sha256:cf9a67b19c98d3b8466d9ede622b80d419ba4c271157e8df15bcbb74a4a1e549'},
  baseline:{run:50172006445,artifact:17171716968,sha:'cb7843e098b5b19b2c54cb9e7fc2077b644863cf',branch:'codex/carvista-60-value-stage-20261217',path:stagePath,event:'push',name:'carvista-1018-60-batched-value-kpi-seo-evidence',digest:'sha256:4b48dbfa9e97446e6873f07a9b28952daa54087ff1fdced02d926c2a1b5aea87'},
  previous:{run:50175048866,artifact:17178895542,sha:'65571a4d3654d4a77d30f8f900ff3e51c1f5b63e',branch:'main',path:'.github/workflows/affiliate-growth-1018-production.yml',event:'workflow_dispatch',name:'carvista-1018-affiliate-growth-production-evidence',digest:'sha256:253c1689a886d2790693757cec35163198771fba0ab84ea01f68223bef1856f6'}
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
  assert.equal(read(dir,'rollback-worker-version.txt').toString().trim(),OLD.previousWorker)
  const live=json(dir,'1018-live-attempt-1.log')
  assert.equal(live.origin,'https://carvista.jp');assert.equal(live.urls,PIN.published);assert.equal(live.fontFiles,3);assert.equal(live.checkedImages,364);exact(live.errors,[]);exact(live.edgeFailures,[])
  const b=json(dir,'live-browser.json');assert.equal(b.stagedPages,PIN.published);assert.equal(b.deferredPages,PIN.held);assert.equal(b.failureCount,0);exact(b.browserFailures,[])
  verifyAliases(json(dir,'live-legacy-redirects.json'),'https://carvista.jp')
  validateAdReport(json(dir,'live-managed-ads.json'),48,6)
  const legacy=json(dir,'live-ads.json');assert.equal(legacy.hydratedApprovedPlacements,6);assert.equal(legacy.duplicatePlacements,0);assert.equal(legacy.gulliverPlacements,0);assert.equal(legacy.realAdClicks,0);assert.equal(legacy.realImpressions,0)
  const proof=json(dir,'preapproval-proof.json');assert.equal(proof.candidateSha,PIN.previousSource);assert.equal(proof.runId,String(EVIDENCE.previous.run));assert.equal(proof.workflowSha,EVIDENCE.previous.sha);assert.equal(proof.previousWorker,OLD.previousWorker)
  return {source:PIN.previousSource,worker:PIN.previousWorker,run:EVIDENCE.previous.run,pathsSha256:pathHash,published:PIN.published,held:PIN.held,adConditions:180}
}
export function verifyStageChain(latest,growth,prior,baseline,previous){
  const baseProof=validateStagePurchaseEvidence(baseline)
  const paths=strictPaths(read(latest,'staged-sitemap.xml').toString())
  exact(paths,strictPaths(read(growth,'staged-sitemap.xml').toString()))
  exact(paths,strictPaths(read(prior,'staged-sitemap.xml').toString()))
  exact(paths,strictPaths(read(baseline,'staged-sitemap.xml').toString()))
  const held=json(baseline,'phase-n-release-manifest.json').deferredWithoutRedirect
  const production=verifyPreviousProduction(previous,held)
  verifyManifest(json(growth,'phase-n-release-manifest.json'),PIN.growthSource,paths,held)
  verifyManifest(json(prior,'phase-n-release-manifest.json'),PIN.priorSource,paths,held)
  verifyManifest(json(latest,'phase-n-release-manifest.json'),PIN.source,paths,held)
  for(const dir of [latest,growth,prior]){verifyHttp(json(dir,'staged-http.json'));verifyDiff(json(dir,'release-diff.json'));validateLegacyRedirectReport(json(dir,'staged-legacy-redirects.json'))}
  verifyPriority(json(latest,'staged-gsc-priority-pages.json'),GSC_PATHS)
  verifyPriority(json(growth,'staged-gsc-priority-pages.json'),PREVIOUS_GSC_PATHS)
  verifyPriority(json(prior,'staged-purchase-entries.json'),ENTRY_PATHS)
  const finalReuse=json(latest,'reused-source-proof.json')
  assert.equal(finalReuse.previousSource,PIN.growthSource);assert.equal(finalReuse.runId,EVIDENCE.growth.run)
  assert.equal(finalReuse.artifactId,EVIDENCE.growth.artifact);assert.equal(finalReuse.digest,EVIDENCE.growth.digest)
  for(const name of ['reused-prior-reused-staged-managed-ads.json','reused-prior-reused-staged-legacy-ads.json','reused-prior-reused-ad-evidence.json','reused-prior-staged-purchase-entries.json','reused-prior-reused-evidence.json','staged-gsc-priority-pages.json','reused-source-proof.json']){
    assert.deepEqual(read(latest,'reused-prior-'+name),read(growth,name),'Integrated copied evidence differs: '+name)
  }
  const p=json(growth,'reused-source-proof.json')
  assert.equal(p.previousSource,PIN.priorSource);assert.equal(p.runId,EVIDENCE.prior.run)
  assert.equal(p.artifactId,EVIDENCE.prior.artifact);assert.equal(p.digest,EVIDENCE.prior.digest)
  for(const name of ['reused-staged-managed-ads.json','reused-staged-legacy-ads.json','reused-ad-evidence.json','staged-purchase-entries.json','reused-evidence.json']){
    assert.deepEqual(read(growth,'reused-prior-'+name),read(prior,name),'Copied prior evidence differs: '+name)
  }
  // The previous 180-condition report is corroborating evidence only; the same
  // approval run must independently recheck all 60 placements before release.
  validateAdReport(json(prior,'reused-staged-managed-ads.json'),48,6)
  return {source:PIN.source,priorSource:PIN.priorSource,baselineSource:baseProof.sourceSha,latest:EVIDENCE.latest,growth:EVIDENCE.growth,growthSource:PIN.growthSource,prior:EVIDENCE.prior,baseline:EVIDENCE.baseline,previous:EVIDENCE.previous,production,held:held.length,pathsSha256:pathHash,priorityConditions:27,purchaseEntryConditions:15}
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
  assert.deepEqual(stageProof.latest,EVIDENCE.latest);assert.deepEqual(stageProof.growth,EVIDENCE.growth);assert.equal(stageProof.growthSource,PIN.growthSource);assert.deepEqual(stageProof.prior,EVIDENCE.prior);assert.deepEqual(stageProof.baseline,EVIDENCE.baseline);assert.deepEqual(stageProof.previous,EVIDENCE.previous)
  assert.deepEqual(stageProof.production,{source:PIN.previousSource,worker:PIN.previousWorker,run:EVIDENCE.previous.run,pathsSha256:pathHash,published:PIN.published,held:PIN.held,adConditions:180})
  assert.equal(stageProof.priorSource,PIN.priorSource);assert.equal(stageProof.baselineSource,PIN.previousSource);assert.equal(stageProof.held,PIN.held);assert.equal(stageProof.priorityConditions,27);assert.equal(stageProof.purchaseEntryConditions,15)
  verifyAliases(baselineAliases,'https://carvista.jp')
  assert.equal(baselineProof.workflowSha,workflowSha);assert.equal(baselineProof.runId,runId)
  assert.equal(baselineProof.candidateSha,PIN.previousSource);assert.equal(baselineProof.previousWorker,PIN.previousWorker)
  const expected=['ads','browser','http','entries','gsc','worker','aliases','legacy','decisions','visibility','funding','keepReplace','handoff','seoHubs','official']
  exact(Object.keys(evidence),expected)
  verifyHttp(JSON.parse(evidence.http));verifyPriority(JSON.parse(evidence.entries),ENTRY_PATHS,'http://127.0.0.1:4182');verifyPriority(JSON.parse(evidence.gsc),GSC_PATHS,'http://127.0.0.1:4182')
  validateAdReport(JSON.parse(evidence.ads),48,6)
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
  const baselineProof=makeCompletePreapprovalProof(read(baseline,'preflight-browser.json'),liveXml,extra,context(),{...OLD,previousWorker:PIN.previousWorker})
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
