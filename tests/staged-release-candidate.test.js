import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { runInNewContext } from 'node:vm'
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

test('release scoring recognizes Mazda newsroom and rejects lookalike hosts', () => {
  assert.equal(scoreReleasePage('/cx5.html', '<a href="https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203d.html">Mazda</a>').signals.officialSources, 1)
  assert.equal(scoreReleasePage('/cx5.html', '<a href="https://newsroom.mazda.com.example.org/fake">Mazda</a>').signals.officialSources, 0)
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

test('staged package keeps 404s for deferred pages and removes every deferred internal anchor', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-stage-package-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-stage-output-'))
  const livePaths = ['/']
  const selectedPaths = Array.from({ length: 100 }, (_, i) => `/cars/selected-${i}/`)
  const deferredPaths = ['/cars/deferred-a/', '/cars/deferred-b/']
  const candidatePaths = [...livePaths, ...selectedPaths, ...deferredPaths]
  for (const path of candidatePaths) {
    const file = path === '/' ? join(root, 'index.html') : join(root, path.slice(1), 'index.html')
    await mkdir(join(file, '..'), { recursive: true })
    const body = path === '/' ? '<a href="/cars/deferred-a/">Future car</a>' :
      path === '/cars/selected-0/' ? '<a href="https://carvista.jp/cars/deferred-b/?from=stage">More details</a><a href="/cars/live.html">live car</a>' :
      path === '/cars/selected-1/' ? '<div class="vehicle-guides-grid"><a href="/cars/deferred-a/"><img src="/card.png" alt="deferred">Future card</a></div>' :
      '<a href="/cars/live.html">live car</a>'
    await writeFile(file, page(path, body))
  }
  const liveCar = '/cars/live.html'
  candidatePaths.splice(1, 0, liveCar)
  await writeFile(join(root, liveCar.slice(1)), page(liveCar))
  await writeFile(join(root, '_redirects'), '/legacy / 301\n')
  await writeFile(join(root, '404.html'), page('/404.html'))
  await writeFile(join(root, 'app.js'), 'console.log("asset")\n')
  await writeFile(join(root, 'card.png'), 'image bytes')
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
  assert.doesNotMatch(redirects, /deferred-a|deferred-b/)
  assert.equal(report.deferredRedirects, 0)
  assert.equal(report.deferredWithoutRedirect.length, 2)
  assert.equal(report.removedDeferredLinks, 3)
  const home = await readFile(join(output, 'index.html'), 'utf8')
  const selected = await readFile(join(output, 'cars/selected-0/index.html'), 'utf8')
  const card = await readFile(join(output, 'cars/selected-1/index.html'), 'utf8')
  assert.match(home, /Future car/)
  assert.doesNotMatch(home, /href="\/cars\/deferred-a\//)
  assert.match(selected, /More details/)
  assert.doesNotMatch(selected, /href="https:\/\/carvista.jp\/cars\/deferred-b\//)
  assert.match(selected, /href="\/cars\/live.html"/)
  assert.match(selected, /phase-n-visibility.js/)
  assert.doesNotMatch(card, /<img|Future card|deferred-a/)
  const guard = await readFile(join(output, 'phase-n-visibility.js'), 'utf8')
  assert.ok(guard.includes('/cars/selected-0/'))
  assert.ok(!guard.includes('/cars/deferred-a/'))
  assert.ok(!guard.includes('/cars/deferred-b/'))
  let onMutation
  const makeLink = (href, card = false) => ({
    nodeType: 1, baseURI: origin + '/', href, removed: false, childNodes: ['visible text'],
    matches: () => true, querySelectorAll: () => [], querySelector: () => card ? {} : null,
    closest: () => card ? {} : null, remove() { this.removed = true },
    getAttribute: () => href, replaceWith(...nodes) { this.removed = nodes.join('') === 'visible text' },
  })
  const initial = makeLink('/cars/deferred-a/')
  const safe = makeLink('/cars/live.html')
  const aliasFragment = makeLink('#maker-filter')
  aliasFragment.baseURI = origin + '/index.html'
  const alias = makeLink('/index.html#year-finder')
  const document = {
    nodeType: 9, readyState: 'complete', querySelectorAll: () => [initial, safe, aliasFragment, alias],
  }
  class MutationObserver {
    constructor(fn) { onMutation = fn }
    observe() {}
  }
  const window = {}
  runInNewContext(guard, { URL, location: { origin }, document, MutationObserver, window })
  assert.equal(window.__carvistaStageGuardReady, true)
  assert.equal(initial.removed, true)
  assert.equal(safe.removed, false)
  assert.equal(aliasFragment.removed, false)
  assert.equal(alias.removed, false)
  const injected = makeLink('https://carvista.jp/cars/deferred-b/?dynamic=1')
  onMutation([{ type: 'childList', addedNodes: [injected] }])
  assert.equal(injected.removed, true)
  const injectedCard = makeLink('/cars/deferred-a/', true)
  onMutation([{ type: 'childList', addedNodes: [injectedCard] }])
  assert.equal(injectedCard.removed, true)
  assert.equal(await readFile(join(output, 'app.js'), 'utf8'), 'console.log("asset")\n')
})

test('repair mode preserves the exact 261-URL sitemap and excludes unpublished guide images', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-stage-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-stage-repair-output-'))
  const live = ['/', ...Array.from({ length: 260 }, (_, i) => `/page-${i}.html`)]
  const deferred = '/future.html'
  for (const path of [...live, deferred]) {
    await writeFile(join(root, path === '/' ? 'index.html' : path.slice(1)), page(path,
      path === '/' ? '<div class="vehicle-guides-grid"><a href="/future.html"><img src="/card.png" alt="future">Future guide</a></div>' : ''))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  await writeFile(join(root, 'card.png'), 'image bytes')
  const liveXml = sitemap(live)
  const report = await auditAndPackageStage({ dist: root, output, liveXml,
    candidateXml: sitemap([...live, deferred]), selection: { releaseType: 'stage1-repair', targetCount: 0, selected: [] }, candidateSha: 'c'.repeat(40) })
  assert.equal(report.releaseType, 'stage1-repair')
  assert.equal(report.stagedUrlCount, 261)
  assert.equal(report.addedUrlCount, 0)
  assert.equal(report.deferredUrlCount, 1)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), liveXml)
  assert.doesNotMatch(await readFile(join(output, 'index.html'), 'utf8'), /<img|Future guide|future\.html/)
})

test('production repair requires all 461 live URLs including the fixed second wave', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-production-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-production-repair-output-'))
  const fixed = JSON.parse(await readFile(new URL('../docs/operations/phase-n-wave2-urls.json', import.meta.url), 'utf8'))
  const live = ['/', ...Array.from({ length: 260 }, (_, i) => `/published-${i}.html`), ...fixed.selected.map(row => row.path)]
  const deferred = '/future.html'
  assert.equal(new Set(live).size, 461)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [] }
  await assert.rejects(auditAndPackageStage({ dist: root, output, liveXml: sitemap(live.slice(1)),
    candidateXml: sitemap(live), selection, candidateSha: 'c'.repeat(40) }), /exactly 461/)
  const wrong = [...live.slice(0, -1), '/other-published.html']
  await assert.rejects(auditAndPackageStage({ dist: root, output, liveXml: sitemap(wrong),
    candidateXml: sitemap(wrong), selection, candidateSha: 'c'.repeat(40) }), /differs from the fixed second wave/)
  for (const path of [...live, deferred]) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, page(path))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const liveXml = sitemap(live)
  const report = await auditAndPackageStage({ dist: root, output, liveXml,
    candidateXml: sitemap([...live, deferred]), selection, candidateSha: 'c'.repeat(40) })
  assert.equal(report.releaseType, 'production-repair')
  assert.equal(report.stagedUrlCount, 461)
  assert.equal(report.addedUrlCount, 0)
  assert.equal(report.deferredUrlCount, 1)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), liveXml)
})

test('661 URL repair accepts the confirmed wave 3 paths and fails closed on rollback or replacement', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave3-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-wave3-output-'))
  const fixed = JSON.parse(await readFile(new URL('../docs/operations/phase-o-wave3-urls.json', import.meta.url), 'utf8'))
  const baseline = {
    sourceSha: '93b7bf20dbf4048979774110070f5df0f81db896',
    workerVersion: '4da469c5-d5b0-4d78-9922-c87dad789d62', urlCount: 661,
    fixedSelectionSha: '4bffe3a54c59919d4543da112962942e5e7190b3',
    publishedPathsSha256: '816f1e86bdfdeec4164e30fd069566e35df0a18e8c6efdc1d2dd69aab044a1a8',
  }
  const live = [...fixed.baselinePaths, ...fixed.selected.map(row => row.path)]
  assert.equal(new Set(live).size, 661)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [], productionBaseline: baseline }
  const packageAt = (published, chosen = selection) => auditAndPackageStage({ dist: root, output,
    liveXml: sitemap(published), candidateXml: sitemap([...live, '/future.html', '/replacement.html']),
    selection: chosen, candidateSha: 'c'.repeat(40) })

  await assert.rejects(packageAt(fixed.baselinePaths), /exactly 661/)
  await assert.rejects(packageAt([...live.slice(0, -1), '/replacement.html']), /confirmed third-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, workerVersion: 'old-worker' } }),
    /confirmed third-wave baseline/)
  for (const path of [...live, '/future.html', '/replacement.html']) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, page(path))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const liveXml = sitemap(live)
  const result = await packageAt(live)
  assert.equal(result.stagedUrlCount, 661)
  assert.equal(result.addedUrlCount, 0)
  assert.equal(result.deferredUrlCount, 2)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), liveXml)
  await assert.rejects(readFile(join(output, 'future.html')), /ENOENT/)
})

test('1000 URL refresh preserves every published path and withholds all 39 unapproved candidates', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-thousand-source-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-thousand-refresh-'))
  const live = ['/', ...Array.from({ length: 999 }, (_, i) => `/published-${i}.html`)]
  const deferred = Array.from({ length: 39 }, (_, i) => `/future-${i}.html`)
  const sourceSha = 'd'.repeat(40)
  const selection = {
    version: 1, releaseType: 'production-refresh-1000', sourceCandidateSha: sourceSha,
    upstreamWave5SourceSha: 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4',
    baselineUrlCount: 1000, baselinePaths: live, targetCount: 0, selected: [],
    candidateCount: 1039, deferredCount: 39, deferred,
  }
  const liveXml = sitemap(live)
  const candidateXml = sitemap([...live, ...deferred])
  const packageRefresh = (paths = live, fixed = selection, candidate = candidateXml) =>
    auditAndPackageStage({ dist: root, output, liveXml: sitemap(paths), candidateXml: candidate,
      selection: fixed, candidateSha: sourceSha })

  await assert.rejects(packageRefresh(live.slice(0, -1)), /exactly 1000/)
  await assert.rejects(packageRefresh([live[1], live[0], ...live.slice(2)]), /exact published baseline/)
  await assert.rejects(packageRefresh(live, { ...selection, sourceCandidateSha: 'e'.repeat(40) }), /source or exact published baseline/)
  await assert.rejects(packageRefresh(live, { ...selection, selected: [{ path: deferred[0] }] }), /without additions/)
  await assert.rejects(packageRefresh(live, selection, sitemap([...live.slice(0, -1), ...deferred])), /does not preserve 1 live URLs/)
  await assert.rejects(packageRefresh(live, { ...selection, deferred: deferred.slice(1) }), /withheld URLs differ/)

  for (const path of [...live, ...deferred]) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await writeFile(file, page(path, path === '/' ? `<a href="${deferred[0]}">future</a>` : ''))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const report = await packageRefresh()
  assert.equal(report.releaseType, 'production-refresh-1000')
  assert.equal(report.approvalState, 'OWNER_APPROVAL_REQUIRED')
  assert.equal(report.publicationPerformed, false)
  assert.equal(report.stagedUrlCount, 1000)
  assert.equal(report.addedUrlCount, 0)
  assert.equal(report.deferredUrlCount, 39)
  assert.deepEqual(report.deferredWithoutRedirect, deferred)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), liveXml)
  assert.doesNotMatch(await readFile(join(output, 'index.html'), 'utf8'), /href="\/future-0.html"/)
  await assert.rejects(readFile(join(output, 'future-0.html')), /ENOENT/)
})

test('staged package fails closed when a non-anchor href exposes a deferred URL', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-stage-unsafe-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-stage-unsafe-output-'))
  const live = ['/']
  const selected = Array.from({ length: 100 }, (_, i) => `/selected-${i}.html`)
  const deferred = '/future.html'
  for (const path of [...live, ...selected, deferred]) {
    await writeFile(join(root, path === '/' ? 'index.html' : path.slice(1)),
      page(path, path === selected[0] ? '<link rel="next" href="/future.html">' : ''))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  await assert.rejects(
    auditAndPackageStage({ dist: root, output, liveXml: sitemap(live), candidateXml: sitemap([...live, ...selected, deferred]),
      selection: { targetCount: 100, selected: selected.map(path => ({ path })) }, candidateSha: 'b'.repeat(40) }),
    /deferred URL remains in published HTML/
  )
})

test('856 URL repair retains the exact fourth wave and rejects rollback or path substitution', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave4-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-wave4-output-'))
  const fixed = JSON.parse(await readFile(new URL('../docs/operations/phase-q-wave4-refresh-urls.json', import.meta.url), 'utf8'))
  const baseline = { sourceSha: '40c45197353abae230e0759cb54047fff115a7e8',
    workerVersion: '3db7b9b9-09b3-4eab-9be2-79e3364fa031', urlCount: 856,
    fixedSelectionSha: 'a1d5ce8b03e3fda1d01ab2b642785d43cb628451',
    publishedPathsSha256: '8195fb1df49742decad3cfffe891c8cf6efb465b34c4e4d538af61c52815ac1c' }
  const live = [...fixed.baselinePaths, ...fixed.selected.map(row => row.path)]
  assert.equal(new Set(live).size, 856)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [], productionBaseline: baseline }
  const packageAt = (published, chosen = selection) => auditAndPackageStage({ dist: root, output,
    liveXml: sitemap(published), candidateXml: sitemap([...live, '/future.html', '/replacement.html']),
    selection: chosen, candidateSha: 'c'.repeat(40) })
  await assert.rejects(packageAt(fixed.baselinePaths), /exactly 856/)
  await assert.rejects(packageAt([...live.slice(0, -1), '/replacement.html']), /confirmed fourth-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, workerVersion: 'old-worker' } }),
    /confirmed fourth-wave baseline/)
  for (const path of [...live, '/future.html', '/replacement.html']) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, page(path))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const liveXml = sitemap(live)
  const result = await packageAt(live)
  assert.equal(result.stagedUrlCount, 856)
  assert.equal(result.addedUrlCount, 0)
  assert.equal(result.deferredUrlCount, 2)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), liveXml)
  await assert.rejects(readFile(join(output, 'future.html')), /ENOENT/)
})

test('1000 URL repair preserves the fifth-wave path set and rejects a substituted page', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave5-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-wave5-output-'))
  const fixed = JSON.parse(await readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url), 'utf8'))
  const baseline = {
    urlCount: 1000, sourceSha: 'ffd62339e6b99f6ab4e3db842cfe26650c5f32b5',
    workerVersion: '1980523a-06c2-44ab-80e2-a20865bfed5a',
    fixedSelectionSha: '8314e97d1cb66cb8826764e0c4fece3ca92cc69f',
    publishedPathsSha256: '1a5e5f5e70faa4f987a3d9d6574b3eda2e2b3eec9658d31d190be678289b3804',
  }
  const live = [...fixed.baselinePaths, ...fixed.selected.map(row => row.path)]
  assert.equal(new Set(live).size, 1000)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [], productionBaseline: baseline }
  const packageAt = (published, chosen = selection) => auditAndPackageStage({ dist: root, output,
    liveXml: sitemap(published), candidateXml: sitemap([...live, '/future.html', '/replacement.html']),
    selection: chosen, candidateSha: 'c'.repeat(40) })
  await assert.rejects(packageAt(fixed.baselinePaths), /exactly 1000/)
  await assert.rejects(packageAt([...live.slice(0, -1), '/replacement.html']), /confirmed refresh baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, workerVersion: 'old-worker' } }),
    /confirmed refresh baseline/)
  for (const path of [...live, '/future.html', '/replacement.html']) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, page(path))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const result = await packageAt(live)
  assert.equal(result.stagedUrlCount, 1000)
  assert.equal(result.addedUrlCount, 0)
  assert.equal(result.deferredUrlCount, 2)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), sitemap(live))
  await assert.rejects(readFile(join(output, 'future.html')), /ENOENT/)
})

test('1010 URL repair preserves all ten approved additions and rejects a substituted path', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave6-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-wave6-output-'))
  const wave5 = JSON.parse(await readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url), 'utf8'))
  const ten = JSON.parse(await readFile(new URL('../docs/operations/phase-t-1010-fixed-selection.json', import.meta.url), 'utf8'))
  const baseline = {"sourceSha":"60ed3d828cc8e270ec90e876da65a7dd820b97ca","workerVersion":"c6f8e03b-87bc-4813-8032-2c9c023379bc","urlCount":1010,"fixedSelectionSha":"81921f0f6cfeed41ecccc94a3b734b71d4e06320","publishedPathsSha256":"99bbd3b0cf2c9ce6819fc18d0f635726f140a2e0b271efe43a852c7bbc41ae6e"}
  const old = [...wave5.baselinePaths, ...wave5.selected.map(row => row.path)]
  const live = [...old, ...ten.selected.map(row => row.path)]
  assert.equal(new Set(live).size, 1010)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [], productionBaseline: baseline }
  const packageAt = (published, chosen = selection) => auditAndPackageStage({ dist: root, output,
    liveXml: sitemap(published), candidateXml: sitemap([...live, '/future.html', '/replacement.html']),
    selection: chosen, candidateSha: 'c'.repeat(40) })
  await assert.rejects(packageAt(old), /exactly 1010/)
  await assert.rejects(packageAt([...live.slice(0, -1), '/replacement.html']), /confirmed sixth-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, workerVersion: 'old-worker' } }),
    /confirmed sixth-wave baseline/)
  for (const path of [...live, '/future.html', '/replacement.html']) {
    const file = join(root, path === '/' ? 'index.html' : path.slice(1))
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, page(path))
  }
  await writeFile(join(root, '404.html'), page('/404.html'))
  const result = await packageAt(live)
  assert.equal(result.stagedUrlCount, 1010)
  assert.equal(result.addedUrlCount, 0)
  assert.equal(result.deferredUrlCount, 2)
  assert.equal(await readFile(join(output, 'sitemap.xml'), 'utf8'), sitemap(live))
  await assert.rejects(readFile(join(output, 'future.html')), /ENOENT/)
})


test('1018 confirmed repair preserves exact eight additions and rejects stale rollback or substituted path', async () => {
  const root = await mkdtemp(join(tmpdir(), 'carvista-wave7-repair-'))
  const output = await mkdtemp(join(tmpdir(), 'carvista-wave7-output-'))
  const wave5 = JSON.parse(await readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url), 'utf8'))
  const ten = JSON.parse(await readFile(new URL('../docs/operations/phase-t-1010-fixed-selection.json', import.meta.url), 'utf8'))
  const next = JSON.parse(await readFile(new URL('../docs/operations/phase-v-1018-night-fixed-selection.json', import.meta.url), 'utf8'))
  const baseline = JSON.parse(await readFile(new URL('../docs/operations/production-baseline.json', import.meta.url), 'utf8')).lastOwnerConfirmedProduction
  const old = [...wave5.baselinePaths, ...wave5.selected.map(row => row.path), ...ten.selected.map(row => row.path)]
  const live = [...old, ...next.selected.map(row => row.path)]
  assert.equal(new Set(live).size, 1018)
  const selection = { releaseType: 'production-repair', targetCount: 0, selected: [], productionBaseline: baseline }
  const packageAt = (published, chosen = selection) => auditAndPackageStage({ dist: root, output,
    liveXml: sitemap(published), candidateXml: sitemap([...live, '/future.html', '/replacement.html']),
    selection: chosen, candidateSha: 'c'.repeat(40) })
  await assert.rejects(packageAt(old), /exactly 1018/)
  await assert.rejects(packageAt([...live.slice(0,-1), '/replacement.html']), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, workerVersion: 'old-worker' } }), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, sourceSha: 'bb8ad3d632b83510bacb57f08a64813a070b3257', workerVersion: '0c9a14f5-e957-4128-b311-c1632d07dbdf' } }), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, sourceSha: '88c1287c1b91318eec80d944b88bdbb11b8fae10', workerVersion: '69c07c5f-cd93-4634-830f-5f87fddb02e3' } }), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, sourceSha: 'bae0130312982c9eec6b467ca2399df4d9084b7f', workerVersion: '69bec6bd-9c8e-479f-8efd-e8026750fba2' } }), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, sourceSha: '4d5faafa84070e84d868d677a389d9305cb35c3d', workerVersion: 'a6648569-3739-458f-9b38-958834e6c517' } }), /confirmed seventh-wave baseline/)
  await assert.rejects(packageAt(live, { ...selection, productionBaseline: { ...baseline, sourceSha: 'f'.repeat(40) } }), /confirmed seventh-wave baseline/)
  for(const path of [...live, '/future.html', '/replacement.html']){
    const file=join(root,path==='/'?'index.html':path.slice(1))
    await mkdir(dirname(file),{recursive:true})
    await writeFile(file,page(path))
  }
  await writeFile(join(root,'404.html'),page('/404.html'))
  const result=await packageAt(live)
  assert.equal(result.stagedUrlCount,1018)
  assert.equal(result.addedUrlCount,0)
  assert.equal(result.deferredUrlCount,2)
  assert.equal(await readFile(join(output,'sitemap.xml'),'utf8'),sitemap(live))
  await assert.rejects(readFile(join(output,'future.html')), /ENOENT/)
})
