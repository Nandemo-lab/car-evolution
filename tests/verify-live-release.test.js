import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'

const run = promisify(execFile)
const fonts = ['Regular', 'Medium', 'Bold'].map(weight => `/fonts/ZenKakuGothicNew-${weight}.woff2`)

test('live audit preserves the first failed edge response and fails closed', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'carvista-edge-evidence-'))
  const paths = ['/', ...Array.from({ length: 120 }, (_, index) => `/guide-${index}.html`)]
  const failed = paths[17]
  const missingBody = 'temporary edge 404'
  const sitemap = `<urlset>${paths.map(path => `<loc>https://carvista.jp${path}</loc>`).join('')}</urlset>`
  await writeFile(join(dist, 'sitemap.xml'), sitemap)
  await mkdir(join(dist, 'fonts'))
  for (const font of fonts) await writeFile(join(dist, font.slice(1)), 'fixed font bytes')
  const server = createServer((req, res) => {
    if (req.url === '/sitemap.xml') { res.end(sitemap); return }
    if (fonts.includes(req.url)) { res.end('fixed font bytes'); return }
    if (req.url === failed) {
      res.writeHead(404, { 'cf-ray': 'observed-edge-IAD', 'cf-cache-status': 'MISS', 'content-type': 'text/html' })
      res.end(missingBody)
      return
    }
    res.end(`<link rel="canonical" href="https://carvista.jp${req.url}">`)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const origin = `http://127.0.0.1:${server.address().port}`
    const result = await run(process.execPath, ['scripts/verify-live-release.mjs'], {
      cwd: new URL('..', import.meta.url), env: { ...process.env, RELEASE_DIST: dist, RELEASE_ORIGIN: origin },
    }).then(() => { throw new Error('audit should fail') }, error => error)
    assert.equal(result.code, 1)
    const report = JSON.parse(result.stdout.trim())
    assert.ok(report.errors.includes(`${failed}: HTTP 404`))
    assert.deepEqual(report.edgeFailures.map(row => row.path), [failed])
    assert.equal(report.edgeFailures[0].status, 404)
    assert.equal(report.edgeFailures[0].selfCanonical, false)
    assert.equal(report.edgeFailures[0].headers['cf-ray'], 'observed-edge-IAD')
    assert.equal(report.edgeFailures[0].headers['cf-cache-status'], 'MISS')
    assert.equal(report.edgeFailures[0].responseSha256,
      createHash('sha256').update(missingBody).digest('hex'))
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})
