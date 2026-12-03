import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { auditAndPackageStage, scoreReleasePage, selectReleasePages } from '../scripts/staged-release-candidate.mjs'

const origin = 'https://carvista.jp'
const sitemap = paths => `<?xml version="1.0"?><urlset>${paths.map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`
const page = (path, body = '') => `<!doctype html><html><head><link rel="canonical" href="${origin}${path}"></head><body>${body}</body></html>`

test('source-backed purchase guidance outranks a generic official-source page', () => {
  const generic = scoreReleasePage('/cars/example/', '<a href="https://toyota.jp/example/">公式</a>')
  const decision = scoreReleasePage('/cars/example/used-check/', '<a href="https://toyota.jp/example/">公式</a>中古車購入 型式 年式 グレード 維持費 駐車 現車確認')
  assert.ok(decision.score > generic.score)
})

test('selection fixes the requested number of unique, source-backed new URLs', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-stage-select-'))
  const paths = ['/']
  for (let i = 0; i < 205; i++) {
    const path = `/cars/model-${i}/used-check/`
    paths.push(path)
    const file = join(root, path.slice(1), 'index.html')
    await mkdir(join(root, path.slice(1)), { recursive: true })
    await writeFile(file, page(path, `<a href="https://toyota.jp/model-${i}/">公式</a>中古車購入 型式 年式`))
  }
  await writeFile(join(root, 'index.html'), page('/'))
  const selected = await selectReleasePages({ dist: root, livePaths: ['/'], candidatePaths: paths, targetCount: 150 })
  assert.equal(selected.length, 150)
  assert.equal(new Set(selected.map(row => row.path)).size, 150)
  assert.ok(selected.every(row => row.signals.officialSources > 0))
})

test('staged package preserves live URLs, limits its sitemap and redirects deferred pages', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-stage-package-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-stage-output-'))
  const livePaths = ['/']
  const selectedPaths = Array.from({ length: 100 }, (_, i) => `/cars/selected-${i}/`)
  const deferredPaths = ['/cars/deferred-a/', '/cars/deferred-b/']
  const candidatePaths = [...livePaths, ...selectedPaths, ...deferredPaths]
  for (const path of candidatePaths) {
    const file = path === '/' ? join(root, 'index.html') : join(root, path.slice(1), 'index.html')
    await mkdir(join(file, '..'), { recursive: true })
    await writeFile(file, page(path, path === '/' ? '' : '<a href="/cars/live.html">live car</a>'))
  }
  const liveCar = '/cars/live.html'
  candidatePaths.splice(1, 0, liveCar)
  await writeFile(join(root, liveCar.slice(1)), page(liveCar))
  await writeFile(join(root, '_redirects'), '/legacy / 301\n')
  await writeFile(join(root, '404.html'), page('/404.html'))
  await writeFile(join(root, 'app.js'), 'console.log("asset")\n')
  livePaths.push(liveCar)
  const selection = { targetCount: 100, selected: selectedPaths.map(path => ({ path })) }
  const report = await auditAndPackageStage({
    dist: root, output, liveXml: sitemap(livePaths), candidateXml: sitemap(candidatePaths), selection,
    candidateSha: 'a'.repeat(40),
  })
  assert.equal(report.stagedUrlCount, 102)
  assert.equal(report.deferredUrlCount, 2)
  const stagedSitemap = await readFile(join(output, 'sitemap.xml'), 'utf8')
  assert.match(stagedSitemap, /selected-99/)
  assert.doesNotMatch(stagedSitemap, /deferred-a/)
  const redirects = await readFile(join(output, '_redirects'), 'utf8')
  assert.match(redirects, /\/cars\/deferred-a\/ \/cars\/live\.html 302/)
  assert.equal(await readFile(join(output, 'app.js'), 'utf8'), 'console.log("asset")\n')
})
