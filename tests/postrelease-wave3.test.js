import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { auditWave3, fixedPaths } from '../scripts/audit-postrelease-wave3.mjs'
import { verifyProtectedRun } from '../scripts/verify-wave3-delayed-trigger.mjs'

const failed = '/legacy-bl-2006-20i-vs-20r-at-running-cost.html'
const historical = [failed, '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html', '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html']
const manifest = {
  sourceCandidateSha: '93b7bf20dbf4048979774110070f5df0f81db896',
  // Real frozen 4bffe3 selection ends its baseline in cars/super-one,
  // while its first score-ranked addition is an editorial root article.
  baselinePaths: ['/', ...Array.from({ length: 459 }, (_, i) => `/baseline-${i}.html`), '/cars/super-one.html'],
  selected: ['/elgrand-e52-vip-four-vs-seven-seat-used.html', ...historical,
    ...Array.from({ length: 194 }, (_, i) => `/selected-${i}.html`)]
    .map(path => ({ path })),
  deferred: Array.from({ length: 334 }, (_, i) => `/deferred-${i}.html`),
}

test('delayed audit covers all 661 paths and contrasts an ordinary edge 404 with no-cache', async () => {
  const paths = fixedPaths(manifest)
  assert.equal(paths[460], '/cars/super-one.html')
  assert.equal(paths[461], '/elgrand-e52-vip-four-vs-seven-seat-used.html')
  const packagedOrder = [paths[0], paths[461], ...paths.slice(1, 461), ...paths.slice(462)]
  const calls = []
  const checkpoints = []
  const fakeFetch = async (url, options) => {
    const path = url.pathname
    const noCache = options.headers?.['Cache-Control'] === 'no-cache'
    calls.push({ path, noCache })
    if (path === '/sitemap.xml') {
      return new Response(packagedOrder.map(item => `<loc>https://carvista.jp${item}</loc>`).join(''),
        { headers: { 'content-type': 'application/xml', 'cf-ray': 'sitemap-edge' } })
    }
    if (path === failed && !noCache) {
      return new Response('missing', { status: 404,
        headers: { 'content-type': 'text/html', 'cf-ray': 'stale-edge', 'cf-cache-status': 'HIT' } })
    }
    return new Response(`<link rel="canonical" href="https://carvista.jp${path}">`,
      { headers: { 'content-type': 'text/html', 'cf-ray': noCache ? 'revalidated-edge' : 'current-edge' } })
  }
  const result = await auditWave3({ manifest, origin: 'https://carvista.jp', fetchImpl: fakeFetch,
    onProgress: async snapshot => checkpoints.push(snapshot) })
  assert.equal(result.checkedUrls, 661)
  assert.equal(checkpoints[0].checkedUrls, 0)
  assert.equal(checkpoints[0].complete, false)
  assert.equal(checkpoints[0].passed, false)
  assert.ok(checkpoints.some(snapshot => snapshot.checkedUrls >= 16 && !snapshot.complete))
  assert.ok(checkpoints.some(snapshot => snapshot.failures.some(row => row.path === failed)))
  assert.ok(checkpoints.some(snapshot => snapshot.failures.some(row => row.path === failed && !row.noCache)))
  assert.equal(checkpoints.at(-1).complete, true)
  assert.equal(checkpoints.at(-1).checkedUrls, 661)
  assert.equal(result.sitemap.containsFrozenSelection, true)
  assert.equal(result.sitemap.exactThirdWave, true)
  assert.equal(result.passed, false)
  assert.equal(result.failures.length, 1)
  assert.equal(result.failures[0].path, failed)
  assert.equal(result.failures[0].ordinary.status, 404)
  assert.equal(result.failures[0].ordinary.headers['cf-ray'], 'stale-edge')
  assert.equal(result.failures[0].noCache.status, 200)
  assert.equal(result.failures[0].noCache.headers['cf-ray'], 'revalidated-edge')
  assert.equal(result.historical.length, 5)
  assert.equal(calls.length, 663) // sitemap + all 661 URLs + one no-cache diagnosis
  assert.equal(calls.filter(call => call.noCache).length, 1)
})

test('an already approved later wave retains the 661-path safety audit without a false sitemap alarm', async () => {
  const paths = fixedPaths(manifest)
  const interleaved = [paths[0], paths[461], ...paths.slice(1, 461), ...paths.slice(462)]
  const fakeFetch = async url => {
    const path = url.pathname
    return path === '/sitemap.xml'
      ? new Response([...interleaved, '/later-wave.html'].map(item => `<loc>https://carvista.jp${item}</loc>`).join(''),
        { headers: { 'content-type': 'application/xml' } })
      : new Response(`<link rel="canonical" href="https://carvista.jp${path}">`,
        { headers: { 'content-type': 'text/html' } })
  }
  const result = await auditWave3({ manifest, fetchImpl: fakeFetch })
  assert.equal(result.passed, true)
  assert.equal(result.checkedUrls, 661)
  assert.equal(result.sitemap.actualUrls, 662)
  assert.equal(result.sitemap.exactThirdWave, false)
  assert.equal(result.sitemap.containsFrozenSelection, true)
})

test('a replaced or duplicate release URL and wrong-host sitemap cannot pass frozen selection', async () => {
  const paths = fixedPaths(manifest)
  for (const [name, entries] of [
    ['replaced', [...paths.slice(0, -1), '/not-approved.html']],
    ['duplicate', [...paths.slice(0, -1), paths[0]]],
    ['wrong-host', paths.map((path, index) => index === 1 ? 'https://other.example' + path : path)],
  ]) {
    const fakeFetch = async url => {
      const path = url.pathname
      return path === '/sitemap.xml'
        ? new Response(entries.map(item => `<loc>${item.startsWith('https://') ? item : 'https://carvista.jp' + item}</loc>`).join(''),
          { headers: { 'content-type': 'application/xml' } })
        : new Response(`<link rel="canonical" href="https://carvista.jp${path}">`,
          { headers: { 'content-type': 'text/html' } })
    }
    const result = await auditWave3({ manifest, fetchImpl: fakeFetch })
    assert.equal(result.checkedUrls, 661, name)
    assert.equal(result.sitemap.containsFrozenSelection, false, name)
    assert.equal(result.passed, false, name)
  }
})

test('a different selection cannot silently run as the protected third wave', () => {
  assert.throws(() => fixedPaths({ ...manifest, selected: manifest.selected.slice(1) }), /Frozen third-wave selection/)
})

test('delayed audit can be manually dispatched only for the exact successful run on main', async () => {
  const text = await readFile(new URL('../.github/workflows/phase-p-wave3-delayed-live-audit.yml', import.meta.url), 'utf8')
  assert.match(text, /workflow_dispatch:\s+inputs:/)
  assert.match(text, /github\.ref == 'refs\/heads\/main'/)
  assert.match(text, /inputs\.expected_release_run_id == '49162104678'/)
  assert.match(text, /workflow_run\.id == 49162104678/)
  assert.match(text, /workflow_run\.conclusion == 'success'/)
  assert.match(text, /workflow_run\.head_sha == 'e4138f0ee19963ea64b2f2e8fec404fdb2f0950f'/)
  assert.match(text, /workflow_run\.path == '\.github\/workflows\/phase-p-wave3-deploy\.yml'/)
  assert.match(text, /actions: read/)
  assert.match(text, /verify-wave3-delayed-trigger\.mjs 49162104678/)
  assert.match(text, /run: sleep '\$\{\{ steps\.release\.outputs\.wait_seconds \}\}'/)
  assert.match(text, /if: always\(\)[\s\S]*actions\/upload-artifact@v4/)
})

test('manual fallback verifies the frozen release and waits only until five minutes after completion', () => {
  const run = { id: 49162104678, head_sha: 'e4138f0ee19963ea64b2f2e8fec404fdb2f0950f',
    head_branch: 'main', event: 'workflow_dispatch', path: '.github/workflows/phase-p-wave3-deploy.yml',
    workflow_id: 444756179, status: 'completed', conclusion: 'success',
    updated_at: '2026-12-13T23:51:22Z' }
  const completedAt = Date.parse(run.updated_at)
  assert.equal(verifyProtectedRun(run, completedAt + 60000), 240)
  assert.equal(verifyProtectedRun(run, completedAt + 300000), 0)
  for (const patch of [{ conclusion: 'failure' }, { head_sha: 'wrong' }, { id: 49162101155 },
    { workflow_id: 0 }, { updated_at: 'not-a-date' }]) {
    assert.throws(() => verifyProtectedRun({ ...run, ...patch }, completedAt + 60000))
  }
})
