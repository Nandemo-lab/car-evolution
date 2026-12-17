import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = 'https://carvista.jp'
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
const SHA = /^[a-f0-9]{40}$/
const HASH = /^[a-f0-9]{64}$/
const sorted = a => [...a].sort()
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const setHash = paths => hash(sorted(paths).join('\n') + '\n')
const exact = (actual, expected, message) => assert.deepEqual(sorted(actual), sorted(expected), message)
const unique = (paths, count, message) => assert(paths.length === count && new Set(paths).size === count, message)
const validPath = path => typeof path === 'string' && /^\/(?:[a-zA-Z0-9._~\/-]+)?$/.test(path) && !path.includes('//') && !path.split('/').includes('..')
const readJson = file => JSON.parse(readFileSync(file, 'utf8'))
const pinFile = fileURLToPath(new URL('../docs/operations/phase-v-1018-production-pin.json', import.meta.url))

export function validatePin(pin, requireWorker = true) {
  assert.equal(pin.schemaVersion, 1)
  for (const name of ['sourceSha','gateSha','baselineSourceSha','baselineReleaseWorkflowSha']) assert(SHA.test(pin[name]), name)
  for (const name of ['stageSelectionSha256','stageSitemapSha256','baselinePathsSha256']) assert(HASH.test(pin[name]), name)
  for (const name of ['stageRunId','stageArtifactId','baselineReleaseRunId','baselineReleaseAttempt']) assert(Number.isSafeInteger(pin[name]) && pin[name] > 0, name)
  assert.equal(pin.baselineUrlCount, 1010)
  assert.equal(pin.sourceUrlCount, 1043)
  assert.equal(pin.stageUrlCount, 1018)
  assert.equal(pin.selectedUrlCount, 8)
  assert.equal(pin.deferredUrlCount, 25)
  assert.equal(pin.stageArtifactName, 'carvista-1018-affiliate-isolated-review')
  assert.equal(pin.stageBranch, 'codex/phase-v-1018-affiliate-stage-20261217')
  assert.equal(pin.stageWorkflow, 'trend-next-expansion-qa.yml')
  assert.equal(pin.stageSelectionPath, 'docs/operations/phase-v-1018-night-fixed-selection.json')
  if (requireWorker) assert(UUID.test(pin.baselineWorkerVersion ?? ''), 'Unconfirmed rollback Worker: do not dispatch')
  else assert(pin.baselineWorkerVersion === null || UUID.test(pin.baselineWorkerVersion), 'Invalid Worker pin')
  assert.equal(typeof pin.mediaRegistrationVerified, 'boolean', 'Missing A8 media verification state')
  if (requireWorker) assert.equal(pin.mediaRegistrationVerified, true, 'Unconfirmed A8 registered media: do not dispatch')
  return pin
}

export function verifyDispatch(pin, {ref, githubSha, expectedSha, expectedWorker, stageRunId}) {
  validatePin(pin)
  assert.equal(ref, 'refs/heads/main', 'Protected deployment must run on main')
  assert(SHA.test(expectedSha ?? ''), 'Expected workflow SHA must be the full reviewed SHA')
  assert.equal(githubSha, expectedSha, 'Reviewed workflow SHA mismatch')
  assert.equal(expectedWorker, pin.baselineWorkerVersion, 'Rollback Worker pin mismatch')
  assert.equal(stageRunId, String(pin.stageRunId), 'Isolated stage run mismatch')
}

export function sitemapPaths(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,href]) => {
    const url = new URL(href)
    assert(url.origin === ORIGIN && !url.search && !url.hash && validPath(url.pathname), 'Invalid sitemap origin or path')
    return url.pathname
  })
}

export function validateSelection(pin, bytes) {
  validatePin(pin, false)
  assert.equal(hash(bytes), pin.stageSelectionSha256, 'Reviewed selection bytes changed')
  const selection = JSON.parse(bytes.toString())
  assert.equal(selection.version, 1)
  assert.equal(selection.releaseType, 'staged-expansion-1018')
  assert.equal(selection.sourceCandidateSha, pin.sourceSha)
  assert.equal(selection.baselineUrlCount, pin.baselineUrlCount)
  assert.equal(selection.baselineSha256, pin.baselinePathsSha256)
  assert.equal(selection.candidateCount, pin.sourceUrlCount)
  assert.equal(selection.targetCount, pin.selectedUrlCount)
  assert.equal(selection.approvalState, 'OWNER_APPROVAL_REQUIRED')
  assert.equal(selection.publicationPerformed, false)
  const selected = selection.selected.map(row => row.path)
  const withheld = selection.deferred
  unique(selected, pin.selectedUrlCount, 'Wrong selected path count')
  unique(withheld, pin.deferredUrlCount, 'Wrong withheld path count')
  assert([...selected, ...withheld].every(validPath), 'Invalid selected or withheld path')
  assert(selected.every(path => !withheld.includes(path)), 'Selection leaks withheld path')
  assert(withheld.includes('/sale-loan-balance-purchase-cash.html'), 'Sale funding page must remain withheld')
  assert(withheld.includes('/rex-raize-2026-hybrid-grade-price.html'), 'Rex/Raize page must remain withheld')
  assert(withheld.includes('/rav4-50-2019-x-vs-gz-tire-replacement-cost.html'), 'RAV4 tire comparison must remain withheld')
  return {selected, withheld}
}

export function verifyPackage(pin, {baselineXml, stagedXml, selectionBytes, manifest, diff}) {
  const {selected, withheld} = validateSelection(pin, selectionBytes)
  const baseline = sitemapPaths(baselineXml.toString())
  const staged = sitemapPaths(stagedXml.toString())
  unique(baseline, pin.baselineUrlCount, 'Wrong baseline URL count')
  unique(staged, pin.stageUrlCount, 'Wrong staged URL count')
  assert.equal(setHash(baseline), pin.baselinePathsSha256, 'Live 1010 baseline changed')
  assert.equal(hash(stagedXml), pin.stageSitemapSha256, 'Staged sitemap differs from reviewed artifact')
  assert(selected.every(path => !baseline.includes(path)), 'Review selection already published')
  assert(withheld.every(path => !baseline.includes(path) && !staged.includes(path)), 'Withheld URL leaked')
  exact(staged, [...baseline, ...selected], 'Existing URL lost or unreviewed URL added')
  assert.equal(manifest.candidateSha, pin.sourceSha)
  assert.equal(manifest.releaseType, 'staged-expansion-1018')
  assert.equal(manifest.approvalState, 'OWNER_APPROVAL_REQUIRED')
  assert.equal(manifest.publicationPerformed, false)
  assert.equal(manifest.indexingPerformed, false)
  assert.equal(manifest.liveUrlCount, pin.baselineUrlCount)
  assert.equal(manifest.addedUrlCount, pin.selectedUrlCount)
  assert.equal(manifest.stagedUrlCount, pin.stageUrlCount)
  assert.equal(manifest.deferredUrlCount, pin.deferredUrlCount)
  assert.equal(manifest.deferredRedirects, 0)
  exact(manifest.selectedPaths, selected, 'Manifest selection mismatch')
  exact(manifest.deferredWithoutRedirect, withheld, 'Manifest deferred mismatch')
  unique(manifest.evidence.map(row => row.path), pin.stageUrlCount, 'Manifest route evidence mismatch')
  exact(manifest.evidence.map(row => row.path), staged, 'Manifest route evidence mismatch')
  for (const flag of ['liveUrlsPreserved','selfCanonical','noNoindex','localImagesPresent','runtimeDeferredLinksFiltered']) assert.equal(manifest.checks[flag], true, flag)
  assert.equal(diff.previousUrlCount, pin.baselineUrlCount)
  assert.equal(diff.candidateUrlCount, pin.stageUrlCount)
  assert.equal(diff.newUrlCount, pin.selectedUrlCount)
  assert.deepEqual(diff.removed, [])
  exact(diff.indexingQueue, selected.map(path => new URL(path, ORIGIN).href), 'Indexing plan differs from approved additions')
  return {baseline, staged, selected, withheld}
}

export function replaceOnce(body, previous, next) {
  assert.equal(body.split(previous).length, 2, 'Unexpected reviewer utility code')
  return body.replace(previous, next)
}

export function prepareReviewers(pin, candidate) {
  validatePin(pin, false)
  const patch = (file, pairs) => {
    const path = join(candidate, 'scripts', file)
    let body = readFileSync(path, 'utf8')
    for (const [previous,next] of pairs) body = replaceOnce(body, previous, next)
    writeFileSync(path, body)
  }
  // Exactly the reviewed isolated recipe; no built HTML/assets are rewritten by these audit overlays.
  patch('phase-v-1018-candidate-gate.mjs', [
    ['selection.candidateCount!==1041','selection.candidateCount!==1043'],
    ['candidatePaths.length!==1041','candidatePaths.length!==1043'],
    ['new Set(candidatePaths).size!==1041','new Set(candidatePaths).size!==1043'],
    ['"/tanto-2022-funcross-vs-custom.html"','"/tanto-2022-funcross-vs-custom.html",\n  "/rex-raize-2026-hybrid-grade-price.html",\n  "/rav4-50-2019-x-vs-gz-tire-replacement-cost.html"'],
    ['if (!/^[a-f0-9]{40}$/.test(candidateSha) ||',`if (candidateSha!=='${pin.sourceSha}' || !/^[a-f0-9]{40}$/.test(candidateSha) ||`],
  ])
  patch('staged-release-browser-gate.mjs', [
    ['assert.equal(manifest.deferredUrlCount, 23)',`assert.equal(manifest.deferredUrlCount, 25)\n  assert.equal(manifest.candidateSha, '${pin.sourceSha}')`],
    ["if (origin.startsWith('http://127.0.0.1:')) await page.route", "await page.route"],
  ])
  patch('affiliate-dom-gate.mjs', [
    ['  // The test inspects the approved markup',"  await context.route('**/*', route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())\n  // The test inspects the approved markup"],
  ])
}

export function verifyRunEvidence(pin, stage, baseline, artifacts) {
  validatePin(pin)
  assert.equal(stage.id, pin.stageRunId)
  assert.equal(stage.head_sha, pin.gateSha)
  assert.equal(stage.head_branch, pin.stageBranch)
  assert.equal(stage.path, '.github/workflows/' + pin.stageWorkflow)
  assert.equal(stage.event, 'push')
  assert.equal(stage.status, 'completed')
  assert.equal(stage.conclusion, 'success')
  assert.equal(baseline.id, pin.baselineReleaseRunId)
  assert.equal(baseline.run_attempt, pin.baselineReleaseAttempt)
  assert.equal(baseline.head_sha, pin.baselineReleaseWorkflowSha)
  assert.equal(baseline.head_branch, 'main')
  assert.equal(baseline.path, '.github/workflows/phase-u-1010-refresh-deploy.yml')
  assert.equal(baseline.event, 'workflow_dispatch')
  assert.equal(baseline.status, 'completed')
  assert.equal(baseline.conclusion, 'success')
  const artifact = artifacts.artifacts?.find(item => item.id === pin.stageArtifactId)
  assert(artifact && artifact.name === pin.stageArtifactName && artifact.expired === false && artifact.size_in_bytes > 0, 'Reviewed isolated artifact unavailable')
}

async function verifyDependencies(pin) {
  validatePin(pin)
  assert(process.env.GH_TOKEN, 'Missing read-only GitHub token')
  const get = async path => {
    const response = await fetch('https://api.github.com/repos/Nandemo-lab/car-evolution' + path, {
      headers: {Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json'},
      signal: AbortSignal.timeout(15000),
    })
    assert(response.ok, 'GitHub evidence request failed')
    return response.json()
  }
  const [stage,baseline,artifacts] = await Promise.all([
    get('/actions/runs/' + pin.stageRunId),
    get('/actions/runs/' + pin.baselineReleaseRunId + '/attempts/' + pin.baselineReleaseAttempt),
    get('/actions/runs/' + pin.stageRunId + '/artifacts'),
  ])
  verifyRunEvidence(pin,stage,baseline,artifacts)
}

export function assertActiveWorker(data, expected) {
  assert(UUID.test(expected ?? ''), 'Missing exact expected Worker UUID')
  const versions = data.result?.deployments?.[0]?.versions
  assert(data.success === true && versions?.length === 1 && versions[0].percentage === 100 &&
    versions[0].version_id === expected, 'Active Worker differs from exact 100% reviewed version')
  return expected
}

async function activeWorker(expected, attempts = 1) {
  assert(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID, 'Cloudflare protected credentials unavailable')
  assert(Number.isInteger(attempts) && attempts >= 1 && attempts <= 4)
  for (let n=1; n<=attempts; n++) {
    try {
      const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/carvista-static/deployments?per_page=1`, {
        headers: {Authorization:'Bearer ' + process.env.CLOUDFLARE_API_TOKEN}, signal:AbortSignal.timeout(15000),
      })
      assert(response.ok, 'Cloudflare deployment read failed')
      return assertActiveWorker(await response.json(),expected)
    } catch (error) {
      if (n === attempts) throw Error('Unable to verify exact active Worker version')
      await new Promise(r => setTimeout(r, 2000))
    }
  }
}

export async function assertAbsentPaths(paths, origin, fetcher = fetch) {
  assert(paths.every(validPath) && new Set(paths).size === paths.length)
  for (let n=0; n<paths.length; n+=8) {
    await Promise.all(paths.slice(n,n+8).map(async path => {
      const response = await fetcher(new URL(path,origin), {redirect:'manual',signal:AbortSignal.timeout(15000)})
      assert.equal(response.status,404,'Unpublished URL visible or redirecting: '+path)
    }))
  }
}

export function baselineManifest(pin, baselineXml, selectionBytes) {
  const baseline = sitemapPaths(baselineXml.toString())
  unique(baseline, pin.baselineUrlCount, 'Live sitemap count changed')
  assert.equal(setHash(baseline), pin.baselinePathsSha256, 'Live sitemap paths changed')
  const {selected,withheld} = validateSelection(pin,selectionBytes)
  const absent = [...selected,...withheld]
  assert(absent.every(path=>!baseline.includes(path)), 'Unexpected already published path')
  return {candidateSha:pin.baselineSourceSha, releaseType:'production-repair', approvalState:'OWNER_APPROVAL_REQUIRED',
    publicationPerformed:false,indexingPerformed:false, liveUrlCount:pin.baselineUrlCount,addedUrlCount:0,
    stagedUrlCount:pin.baselineUrlCount,deferredUrlCount:absent.length,deferredRedirects:0,
    deferredWithoutRedirect:absent,selectedPaths:[],checks:{runtimeDeferredLinksFiltered:true}}
}

async function main() {
  const pin = readJson(pinFile)
  const [cmd,...args] = process.argv.slice(2)
  if (cmd==='dispatch') {
    verifyDispatch(pin,{ref:process.env.GITHUB_REF,githubSha:process.env.GITHUB_SHA,expectedSha:process.env.EXPECTED_SHA,expectedWorker:process.env.EXPECTED_WORKER,stageRunId:process.env.STAGE_RUN_ID})
  } else if (cmd==='dependencies') await verifyDependencies(pin)
  else if (cmd==='reviewers') prepareReviewers(pin,args[0])
  else if (cmd==='package') {
    const [baseline,staged,selection,manifest,diff] = args
    verifyPackage(pin,{baselineXml:readFileSync(baseline),stagedXml:readFileSync(staged),selectionBytes:readFileSync(selection),manifest:readJson(manifest),diff:readJson(diff)})
  } else if (cmd==='active') {
    console.log(await activeWorker(process.env.EXPECTED_WORKER,Number(args[0]||1)))
  } else if (cmd==='absent') {
    const {selected,withheld}=validateSelection(pin,readFileSync(args[0]))
    await assertAbsentPaths(args[2]==='pre'?[...selected,...withheld]:withheld,args[1])
  } else if (cmd==='baseline') {
    const [baseline,selection,out] = args
    writeFileSync(out,JSON.stringify(baselineManifest(pin,readFileSync(baseline),readFileSync(selection)))+'\n')
  } else throw Error('Unknown protected release gate command')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
