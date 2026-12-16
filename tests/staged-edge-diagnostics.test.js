import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { captureEdgeEvidence, verifierErrors } from '../scripts/diagnose-staged-edge.mjs'

test('diagnosis parses exact failed paths and retains both cached and uncached edge evidence', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'carvista-edge-'))
  try {
    const paths = ['/', ...Array.from({ length: 855 }, (_, i) => `/guide-${i + 1}.html`)]
    const sitemap = paths.map(path => `<loc>https://carvista.jp${path}</loc>`).join('')
    await writeFile(join(directory, 'sitemap.xml'), sitemap)
    const files = new Map([
      ['/', '<link rel="canonical" href="https://carvista.jp/">'],
      ['/guide-1.html', 'first'],
      ['/guide-12.html', 'restored'],
      ['/guide-855.html', 'last'],
      ['/sitemap.xml', sitemap],
    ])
    for (const [path, body] of files) {
      if (path !== '/sitemap.xml') await writeFile(join(directory, path === '/' ? 'index.html' : path.slice(1)), body)
    }
    const calls = []
    const checkpoints = []
    const fetchImpl = async (input, options) => {
      const url = new URL(input)
      calls.push({ path: url.pathname, cache: options.headers?.['Cache-Control'] })
      if (url.host === 'api.cloudflare.com') {
        return Response.json({ success: true, result: { deployments: [{ versions: [{ version_id: 'new-version', percentage: 100 }] }] } })
      }
      const fail = url.pathname === '/guide-12.html' && !options.headers
      return new Response(fail ? 'missing' : files.get(url.pathname), {
        status: fail ? 404 : 200, headers: { 'CF-Ray': 'test-ray', 'CF-Cache-Status': fail ? 'HIT' : 'MISS' },
      })
    }
    const logText = ['plain intro', JSON.stringify({ errors: ['/guide-12.html: HTTP 404', '/guide-12.html: canonical'] })].join('\n')
    assert.deepEqual(verifierErrors(logText), ['/guide-12.html: HTTP 404', '/guide-12.html: canonical'])
    const result = await captureEdgeEvidence({
      releaseDir: directory, logText, expectedCount: 856, fetchImpl,
      cloudflareToken: 'mock-token', cloudflareAccount: 'mock-account', expectedVersion: 'new-version',
      onProgress: async snapshot => checkpoints.push({ rows: snapshot.rows.length, complete: snapshot.complete }),
    })
    assert.equal(result.actualUrls, 856)
    assert.deepEqual(result.failedPaths, ['/guide-12.html'])
    assert.equal(result.rows.length, 5)
    assert.deepEqual(checkpoints, [{ rows: 0, complete: false }, { rows: 5, complete: false }, { rows: 5, complete: true }])
    const failed = result.rows.find(row => row.path === '/guide-12.html')
    assert.equal(failed.ordinary.status, 404)
    assert.equal(failed.ordinary.headers['cf-ray'], 'test-ray')
    assert.equal(failed.noCache.status, 200)
    assert.equal(failed.noCache.responseSha256, createHash('sha256').update('restored').digest('hex'))
    assert.equal(failed.matchesPackagedBytes, false)
    assert.deepEqual(result.activeWorker.versions, [{ version_id: 'new-version', percentage: 100 }])
    assert.equal(calls.filter(call => call.path === '/guide-12.html').length, 2)
    await assert.rejects(captureEdgeEvidence({ releaseDir: directory, logText, expectedCount: 1000, fetchImpl }), /expected URL count/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test('both protected release workflows preserve full verification and rollback after evidence', async () => {
  for (const [file, wave, size] of [
    ['phase-q-wave4-856-deploy.yml', 'wave4', '856'],
    ['phase-r-wave5-1000-deploy.yml', 'wave5', '1000'],
  ]) {
    const text = await readFile(new URL(`../.github/workflows/${file}`, import.meta.url), 'utf8')
    assert.match(text, /environment: carvista-production/)
    assert.match(text, /test "\$GITHUB_SHA" = "\$EXPECTED_SHA"/)
    const liveAudit = wave === 'wave4' ? 'node scripts/verify-live-release.mjs' : 'node ../review/scripts/verify-live-release.mjs'
    assert.ok(text.includes(`for attempt in 1 2 3 4; do`))
    assert.match(text, new RegExp(`timeout 20s node [^\\n]*diagnose-staged-edge\\.mjs release-staged[\\s\\S]*?${size} \\|\\| true`))
    assert.ok(text.includes('timeout 20s node review/scripts/diagnose-staged-edge.mjs'))
    const preRollback = text.indexOf(`Capture final edge evidence before ${wave === 'wave4' ? 'fourth' : 'fifth'}-wave rollback`)
    const rollback = text.indexOf('      - name: Restore captured ')
    assert.ok(preRollback > 0 && preRollback < rollback, `${wave} captures before rollback`)
    assert.match(text.slice(preRollback, rollback), /continue-on-error: true[\s\S]*timeout-minutes: 1/)
    const auditBound = wave === 'wave4' ? 210 : 240
    assert.ok(text.includes('timeout 300s npx --yes wrangler@4.169.0 deploy'))
    assert.ok(text.includes(`timeout ${auditBound}s env VERIFY_LIVE_IMAGES=1 RELEASE_DIST=release-staged ${liveAudit}`))
    if (wave === 'wave4') assert.ok(text.includes(`grep -Fq 'HTTP 404' "$audit_log"; then exit 1`))
    else {
      assert.ok(text.includes(`node ../review/scripts/assess-transient-edge-404.mjs`))
      assert.ok(text.includes(`if test "$attempt" -ne 1; then exit 1; fi`))
      assert.ok(text.includes(`run: sleep 20`))
    }
    assert.ok(text.slice(rollback).includes('run: timeout 120s npx --yes wrangler@4.169.0 rollback'))
    assert.ok(text.slice(rollback).includes(`timeout ${auditBound}s env VERIFY_LIVE_IMAGES=1 RELEASE_DIST=release-baseline node scripts/verify-live-release.mjs`))
    assert.match(text, /if: always\(\)[\s\S]*actions\/upload-artifact@v4/)
  }
})


test('protected same-count refresh preserves exact 1000 URLs and rollback', async () => {
  const workflow = await readFile(new URL('../.github/workflows/phase-s-1000-refresh-deploy.yml', import.meta.url), 'utf8')
  for (const required of [
    'environment: carvista-production',
    'group: carvista-static-production',
    'test "$GITHUB_SHA" = "$EXPECTED_SHA"',
    'f9d99055-806e-4957-a545-c63c1c146358',
    'ffd62339e6b99f6ab4e3db842cfe26650c5f32b5',
    '8314e97d1cb66cb8826764e0c4fece3ca92cc69f',
    'm.deferredUrlCount !== 39',
    'm.addedUrlCount !== 0',
    'timeout 240s env VERIFY_LIVE_IMAGES=1 RELEASE_DIST=release-staged node ../review/scripts/verify-live-release.mjs',
    'node ../review/scripts/assess-transient-edge-404.mjs',
    'timeout 120s npx --yes wrangler@4.169.0 rollback',
    'RELEASE_DIST=release-baseline node scripts/verify-live-release.mjs',
  ]) assert.ok(workflow.includes(required), required)
  assert.ok(workflow.indexOf('Capture final edge evidence before source-refresh rollback') <
    workflow.indexOf('Restore captured 1000 Worker after any postdeployment failure'))
  assert.match(workflow, /if: always\(\)[\s\S]*actions\/upload-artifact@v4/)
})


test('source-refresh deploy extracts the exact Worker UUID', async () => {
  const workflow = await readFile(new URL('../.github/workflows/phase-s-1000-refresh-deploy.yml', import.meta.url), 'utf8')
  const expression = workflow.split('version="$(sed -n \'')[1]?.split("'")[0]
  assert.ok(expression, 'Worker version extraction command exists')
  const version = 'f9d99055-806e-4957-a545-c63c1c146358'
  const extracted = execFileSync('sed', ['-n', expression], {
    input: `Current Version ID: ${version}\\n`, encoding: 'utf8',
  }).trim()
  assert.equal(extracted, version)
})


test('protected 1010 expansion keeps the reviewed 1000 baseline and rollback', async () => {
  const workflow = await readFile(new URL('../.github/workflows/phase-t-1010-deploy.yml', import.meta.url), 'utf8')
  for (const required of [
    'environment: carvista-production',
    'group: carvista-static-production',
    'test "$GITHUB_SHA" = "$EXPECTED_SHA"',
    '1980523a-06c2-44ab-80e2-a20865bfed5a',
    '49722397902',
    '49706678372',
    '60ed3d828cc8e270ec90e876da65a7dd820b97ca',
    '81921f0f6cfeed41ecccc94a3b734b71d4e06320',
    'm.addedUrlCount !== 10',
    'm.stagedUrlCount !== 1010',
    'm.deferredUrlCount !== 29',
    'd.removed.length',
    'RELEASE_DIST=release-baseline node scripts/verify-live-release.mjs',
    'VERIFY_LIVE_IMAGES=1 RELEASE_DIST=release-staged node scripts/verify-live-release.mjs',
    'staged-release-browser-gate.mjs candidate/release-staged https://carvista.jp',
    'scripts/affiliate-dom-gate.mjs https://carvista.jp',
    'node ../review/scripts/assess-transient-edge-404.mjs',
    'timeout 120s npx --yes wrangler@4.169.0 rollback',
    'cmp /tmp/carvista-1010-live-baseline.xml /tmp/carvista-1010-restored.xml',
  ]) assert.ok(workflow.includes(required), required)
  assert.ok(workflow.indexOf('Capture final edge evidence before 1010 rollback') <
    workflow.indexOf('Restore captured 1000 Worker after any 1010 failure'))
  assert.match(workflow, /if: always\(\)[\s\S]*actions\/upload-artifact@v4/)
})
