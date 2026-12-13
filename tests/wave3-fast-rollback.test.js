import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { diagnoseWave3Edge, failedWave3Paths } from '../scripts/diagnose-wave3-edge.mjs'

const failures = [
  '/legacy-bl-2006-20i-vs-20r-at-running-cost.html',
  '/legacy-bl-2006-20gt-vs-specb-5at.html',
  '/legacy-bl-2005-20gt-vs-specb-at-tire.html',
  '/alphard-20-2008-350x-vs-350s-ff-eight.html',
  '/alphard-20-2008-350g-vs-l-ff-seven-roof.html',
]

test('historical 404 batch survives a later probe stall as atomic partial evidence', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave3-diag-'))
  const releaseDir = join(root, 'release')
  const evidenceDir = join(root, 'evidence')
  const evidenceFile = join(evidenceDir, 'wave3-edge-diagnostics.json')
  try {
    const paths = ['/', ...failures, ...Array.from({ length: 655 }, (_, i) => `/candidate-${i}.html`)]
    const xml = paths.map(path => `<loc>https://carvista.jp${path}</loc>`).join('')
    await mkdir(releaseDir, { recursive: true })
    await writeFile(join(releaseDir, 'sitemap.xml'), xml)
    for (const path of [...failures, '/candidate-0.html', '/candidate-1.html']) {
      const target = join(releaseDir, path.slice(1))
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, 'published')
    }
    await writeFile(join(releaseDir, 'index.html'), 'published')
    let beforeSecond
    const fakeFetch = async url => {
      if (url.startsWith('https://api.cloudflare.com/')) {
        return new Response(JSON.stringify({ result: { deployments: [{ versions: [
          { version_id: '97051d5e-7d3a-4302-a6eb-6f4812d72ea6', percentage: 100 },
        ] }] } }))
      }
      const path = new URL(url).pathname
      if (path === '/candidate-0.html') {
        beforeSecond = JSON.parse(await readFile(evidenceFile, 'utf8'))
      }
      return new Response(path === failures[0] ? 'missing' : 'published', {
        status: path === failures[0] ? 404 : 200,
        headers: { 'cf-ray': 'abc12345-NRT', 'cf-cache-status': 'HIT' },
      })
    }
    const completed = await diagnoseWave3Edge({
      releaseDir, evidenceDir, fetchImpl: fakeFetch,
      cloudflareToken: 'test-token', cloudflareAccountId: 'test-account',
    })
    assert.equal(beforeSecond.complete, false)
    assert.equal(beforeSecond.checkedSamples, 5)
    assert.equal(beforeSecond.rows[0].path, failures[0])
    assert.equal(beforeSecond.rows[0].status, 404)
    assert.ok(beforeSecond.rows[0].responseSha256)
    assert.equal(completed.complete, true)
    assert.equal(completed.activeWorker.versions[0].version_id,
      '97051d5e-7d3a-4302-a6eb-6f4812d72ea6')
    assert.equal(completed.checkedSamples, 9)
    assert.equal(completed.expectedSamples, 9)
    assert.deepEqual(completed.rows.slice(0, 5).map(row => row.path), failures)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('new failing paths are recorded and probed before historical examples within the rollback bound', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave3-new-failure-'))
  const releaseDir = join(root, 'release')
  const evidenceDir = join(root, 'evidence')
  const newlyFailed = '/candidate-44.html'
  const paths = ['/', ...failures, ...Array.from({ length: 655 }, (_, i) => `/candidate-${i}.html`)]
  const errors = [`${newlyFailed}: HTTP 404`, `${newlyFailed}: canonical`, '/candidate-45.html: HTTP 500']
  const auditLogText = `progress\n${JSON.stringify({ errors })}\n`
  try {
    await mkdir(releaseDir, { recursive: true })
    await writeFile(join(releaseDir, 'sitemap.xml'), paths.map(path => `<loc>https://carvista.jp${path}</loc>`).join(''))
    for (const path of [...failures, newlyFailed, '/candidate-45.html', '/candidate-0.html', '/candidate-1.html']) {
      await writeFile(join(releaseDir, path.slice(1)), 'published')
    }
    await writeFile(join(releaseDir, 'index.html'), 'published')
    assert.deepEqual(failedWave3Paths(auditLogText, paths), [newlyFailed, '/candidate-45.html'])
    const seen = []
    const result = await diagnoseWave3Edge({ releaseDir, evidenceDir, auditLogText,
      cloudflareToken: null, fetchImpl: async url => {
        const path = new URL(url).pathname
        seen.push(path)
        return new Response(path === newlyFailed ? 'missing' : 'published', {
          status: path === newlyFailed ? 404 : 200,
          headers: { 'cf-ray': 'new-ray-NRT', 'cf-cache-status': 'MISS' },
        })
      } })
    assert.deepEqual(result.failedPaths, [newlyFailed, '/candidate-45.html'])
    assert.deepEqual(result.unprobedFailedPaths, [])
    assert.equal(result.rows[0].path, newlyFailed)
    assert.equal(result.rows[0].status, 404)
    assert.equal(result.rows[0].headers['cf-ray'], 'new-ray-NRT')
    assert.ok(result.rows[0].packagedSha256)
    assert.ok(seen.includes('/candidate-45.html'))
    assert.ok(result.rows.some(row => row.path === failures[0]))
  } finally { await rm(root, { recursive: true, force: true }) }
})

test('reviewed deploy workflow caps diagnostics and rolls back after the first HTTP 404', async () => {
  const workflow = await readFile(new URL('../.github/workflows/phase-p-wave3-deploy.yml', import.meta.url), 'utf8')
  assert.match(workflow, /timeout 300s npx --yes wrangler@4\.169\.0 deploy/)
  assert.match(workflow, /timeout 180s env VERIFY_LIVE_IMAGES=1 RELEASE_DIST=release-staged/)
  assert.match(workflow, /timeout 20s node \.\.\/review\/scripts\/diagnose-wave3-edge\.mjs/)
  assert.match(workflow, /diagnose-wave3-edge\.mjs release-staged \.\.\/release-evidence "\$audit_log"/)
  assert.match(workflow, /grep -Fq 'HTTP 404' "\$audit_log"/)
  assert.match(workflow, /timeout 120s npx --yes wrangler@4\.169\.0 rollback/)
  assert.match(workflow, /Restore captured 461 URL Worker after deployment failure/)
  assert.match(workflow, /environment: carvista-production/)
})
