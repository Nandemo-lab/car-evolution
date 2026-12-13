import { appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const repo = 'Nandemo-lab/car-evolution'
const oldId = 49132327293
const oldSha = '5dc2e3826c025975490535def04a67a714f6124b'
const reviewedSha = '42479e426ce66dfe1de261d17c9322ff983e7b54'
const mergedSha = '437e4b517f2adfa23ffacaa9cdee9b4de711f2cb'
const worker = 'b11d79b3-ac18-466e-85e6-d66fcc258fa4'
const workflowId = 444756179
const api = 'https://api.github.com/repos/' + repo
const summary = process.env.GITHUB_STEP_SUMMARY
let oldCancelled = false
let dispatchAccepted = false
let discovered = ''
let discoveredStatus = ''
const summarize = (line) => { if (summary) appendFileSync(summary, line + '\n') }
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function gh(path, method = 'GET', body) {
  const response = await fetch(api + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + process.env.GH_TOKEN,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok && !(method === 'POST' && (response.status === 202 || response.status === 204)))
    throw new Error('GitHub API ' + path.split('?')[0] + ' returned HTTP ' + response.status)
  return response.status === 204 || response.status === 202 ? { status: response.status } : response.json()
}
function check(condition, label) { if (!condition) throw new Error(label) }
function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', timeout: 15000 }).trim()
}
async function checkMain() {
  const main = await gh('/git/ref/heads/main')
  check(main.object?.sha === process.env.GITHUB_SHA, 'Main branch moved since this one-shot workflow started')
}
async function checkNoOtherActive() {
  const list = await gh('/actions/workflows/' + workflowId + '/runs?event=workflow_dispatch&per_page=100')
  const active = list.workflow_runs.filter((run) => run.status !== 'completed')
  check(active.length === 0 || (active.length === 1 && active[0].id === oldId &&
    active[0].head_sha === oldSha && active[0].status === 'waiting'),
  'Another protected third-wave run is active; do not dispatch')
}
async function run() {
  check(process.env.GITHUB_EVENT_NAME === 'push' && process.env.GITHUB_REF === 'refs/heads/main',
    'One-shot workflow requires a direct main push')
  check(git('rev-parse', 'HEAD') === process.env.GITHUB_SHA, 'Checkout commit changed')
  check(git('merge-base', '--is-ancestor', mergedSha, 'HEAD') === '', 'Safer stage3 merge is not an ancestor')
  check(git('hash-object', '.github/workflows/phase-p-wave3-deploy.yml') ===
    'de199206a729dbe57d9c59183b996c769bf604ab', 'Reviewed stage3 protected workflow changed')
  check(git('hash-object', 'scripts/diagnose-wave3-edge.mjs') ===
    '99894791e359570aa8af8a9ab15e8a09eafbf48c', 'Reviewed stage3 diagnostic changed')
  for (const [id, sha, name] of [
    [49131378312, 'c7270c832bafd8abda63599acb42025590d2de7a', 'CarVista wave 3 isolated Worker asset preflight'],
    [49159927600, reviewedSha, 'CarVista wave 3 isolated Worker asset preflight'],
    [49159927611, reviewedSha, 'Mobile visual gate'],
  ]) {
    const ci = await gh('/actions/runs/' + id)
    check(ci.head_sha === sha && ci.name === name && ci.event === 'pull_request' &&
      ci.status === 'completed' && ci.conclusion === 'success', 'Reviewed CI run ' + id + ' is invalid')
  }
  await checkMain()
  const live = await fetch('https://carvista.jp/sitemap.xml', { signal: AbortSignal.timeout(20000) })
  check(live.status === 200, 'Production sitemap not HTTP 200')
  const xml = await live.text()
  check((xml.match(/<loc>/g) || []).length === 461, 'Production sitemap no longer has exactly 461 URLs')
  await checkNoOtherActive()
  const old = await gh('/actions/runs/' + oldId)
  check(old.id === oldId && old.head_sha === oldSha && old.workflow_id === workflowId &&
    old.path === '.github/workflows/phase-p-wave3-deploy.yml' &&
    old.event === 'workflow_dispatch' && old.status === 'waiting',
  'Old protected run is not the exact waiting SHA; no cancellation or dispatch')
  await checkMain()
  await gh('/actions/runs/' + oldId + '/cancel', 'POST')
  for (let i = 0; i < 15; i++) {
    const current = await gh('/actions/runs/' + oldId)
    if (current.status === 'completed' && current.conclusion === 'cancelled') {
      oldCancelled = true
      break
    }
    await pause(4000)
  }
  check(oldCancelled, 'Old protected run did not confirm cancellation; no dispatch')
  await checkMain()
  await checkNoOtherActive()
  const dispatch = await gh('/actions/workflows/' + workflowId + '/dispatches', 'POST', {
    ref: 'main',
    inputs: { expected_sha: process.env.GITHUB_SHA, expected_previous_worker_version: worker },
  })
  check(dispatch.status === 204, 'New protected dispatch was not accepted')
  dispatchAccepted = true
  for (let i = 0; i < 15; i++) {
    const list = await gh('/actions/workflows/' + workflowId +
      '/runs?event=workflow_dispatch&head_sha=' + process.env.GITHUB_SHA + '&per_page=30')
    const matching = list.workflow_runs.filter((item) => item.id !== oldId &&
      item.head_sha === process.env.GITHUB_SHA && item.event === 'workflow_dispatch')
    if (matching.length === 1) {
      discovered = matching[0].html_url
      discoveredStatus = matching[0].status
      if (discoveredStatus === 'waiting') break
      if (discoveredStatus === 'completed' || discoveredStatus === 'in_progress')
        throw new Error('New protected run is ' + discoveredStatus + ', not waiting for OWNER approval')
    }
    if (matching.length > 1) throw new Error('Multiple new runs found; dispatch was sent only once')
    await pause(3000)
  }
  check(discoveredStatus === 'waiting', 'New run approval-waiting state was not confirmed before deadline')
}
try {
  await run()
  summarize('## CarVista wave 3 protected queue replacement; no production approval or deploy')
  summarize('- Old protected job cancelled: https://github.com/' + repo + '/actions/runs/' + oldId)
  summarize('- Replacement workflow SHA: ' + process.env.GITHUB_SHA)
  summarize('- Protected dispatch accepted; verified approval-waiting status: ' + (discoveredStatus === 'waiting'))
  summarize('- New protected job: ' + (discovered ||
    'Run ID has not appeared yet; inspect https://github.com/' + repo + '/actions/workflows/phase-p-wave3-deploy.yml'))
  if (discoveredStatus && discoveredStatus !== 'waiting')
    summarize('- Observed status: ' + discoveredStatus + '; OWNER approval-waiting state not yet confirmed.')
  summarize('- This automation did not approve the protected environment or deploy production.')
  console.log('Old run cancellation confirmed; protected replacement dispatch accepted. See summary.')
} catch (error) {
  summarize('## CarVista wave 3 replacement stopped safely')
  summarize('- Old run cancellation confirmed: ' + oldCancelled)
  summarize('- Replacement dispatch accepted: ' + dispatchAccepted)
  summarize('- New run URL: ' + (discovered || 'not yet available'))
  summarize('- New run last observed status: ' + (discoveredStatus || 'unconfirmed'))
  summarize('- Status: ' + error.message)
  summarize('- Inspect protected runs: https://github.com/' + repo + '/actions/workflows/phase-p-wave3-deploy.yml')
  process.exitCode = 1
  console.error('Stopped safely: ' + error.message)
}
