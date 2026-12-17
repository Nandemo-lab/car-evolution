import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sitemapPaths,assertAbsentPaths,replaceOnce} from './phase-v-1018-production-gate.mjs'

export const PIN=Object.freeze({
  source:'88c1287c1b91318eec80d944b88bdbb11b8fae10',
  previousSource:'bb8ad3d632b83510bacb57f08a64813a070b3257',
  selectionCandidate:'fda53b802c242b32d4abc0fde8de3f7c460ac88c',
  previousHead:'bfe57db9de366a6ef4eb9e1d70f0c5531d22b10a',
  gate:'a05e61666d1bd9a25e05937ec3d4fc8b36b37250',
  stageRun:49968479272, stageArtifact:17077887173,
  previousRun:49966343509, previousArtifact:17078343939,
  previousWorker:'0c9a14f5-e957-4128-b311-c1632d07dbdf',
  stageBranch:'codex/affiliate-growth-37-stage-20261217',
  stagePath:'.github/workflows/affiliate-growth-1018-stage-only.yml',
  artifactName:'carvista-1018-growth-stage-evidence',
  pathHash:'98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6',
  reviewUntil:'2026-12-30T23:09:00Z',
  published:1018, held:25,
  selectionSource:'c71255f5b5817ab9a6f8faffbddb744d86b00751',
})
const hash=paths=>createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')
const exact=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort())
const json=path=>JSON.parse(readFileSync(path,'utf8'))
export function validateDispatch({ref,sha,expectedSha,worker,run,now=Date.now()}){
  assert.equal(ref,'refs/heads/main')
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
export function validateAdReport(report,stock,additional){
  assert.equal(report.authorizedStockPages,stock)
  assert.equal(report.authorizedAdditionalValuationPages,additional)
  assert.equal(report.legacyValuationPages,6)
  assert.equal(report.mobileConditions,(stock+additional+6)*3)
  assert.equal(report.realAdClicks,0)
  assert.equal(report.realImpressions,0)
}
export function blockExternal(candidate){
  const edits=[
    ['staged-release-browser-gate.mjs',"if (origin.startsWith('http://127.0.0.1:')) await page.route","await page.route"],
    ['affiliate-dom-gate.mjs','  // The test inspects the approved markup',"  await context.route('**/*', route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())\n  // The test inspects the approved markup"],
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
  const rows=await Promise.all([get('/actions/runs/'+PIN.stageRun),get('/actions/runs/'+PIN.previousRun),get('/actions/artifacts/'+PIN.stageArtifact),get('/actions/artifacts/'+PIN.previousArtifact)])
  checkRuns(...rows)
}
async function main(){
  const [command,...args]=process.argv.slice(2)
  if(command==='dispatch')validateDispatch({ref:process.env.GITHUB_REF,sha:process.env.GITHUB_SHA,expectedSha:process.env.EXPECTED_SHA,worker:process.env.EXPECTED_WORKER,run:process.env.STAGE_RUN_ID})
  else if(command==='dependencies')await dependencies()
  else if(command==='reviewers')blockExternal(args[0])
  else if(command==='package'){
    const [live,staged,manifest,selection,diff,reviewed,reviewedManifest]=args
    checkPackage(readFileSync(live,'utf8'),readFileSync(staged,'utf8'),json(manifest),json(selection),json(diff),readFileSync(reviewed,'utf8'),json(reviewedManifest))
  }else if(command==='absent')await assertAbsentPaths(json(args[0]).deferred,args[1])
  else if(command==='ads')validateAdReport(json(args[0]),Number(args[1]),Number(args[2]))
  else throw new Error('Unknown protected affiliate release command')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error(error.message);process.exitCode=1})

