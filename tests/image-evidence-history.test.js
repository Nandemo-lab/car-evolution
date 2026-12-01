import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditImageEvidence, auditMismatchSourceReferences } from '../scripts/audit-image-evidence-history.mjs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').trimEnd().split(/\r?\n/).map(line => line.split('\t'))
const inputs = () => ({
  registry: read('../docs/product/vehicle-image-verification-registry.tsv'),
  baseline: read('../docs/product/vehicle-image-status-baseline-2026-11-30.tsv'),
  history: read('../docs/product/vehicle-image-status-history.tsv'),
  manifest: readFileSync(new URL('../docs/operations/approved-asset-sha256.txt', import.meta.url), 'utf8'),
})

test('image evidence keeps the previous downgrades and tracks unregistered assets', () => {
  const result = auditImageEvidence(inputs())
  assert.deepEqual(result.errors, [])
  assert.equal(result.approved, 357)
  assert.equal(result.statuses.VERIFIED, 43)
  assert.equal(result.statuses.PARTIAL, 163)
  assert.equal(result.registered, 357)
  assert.equal(result.unregistered.length, 0)
  assert.equal(result.statuses.UNVERIFIED, 8)
  assert.equal(result.statuses.MISMATCH, 69)
  assert.equal(result.statuses.HOLD, 74)
  assert.equal(Object.values(result.statuses).reduce((total, count) => total + count, 0), 357)
  for (const path of ['/images/cars/spacia/gen3-2023.webp', '/images/cars/spacia/compare-standard-v1.png', '/images/cars/spacia/hero-mk94s-3q.webp', '/images/cars/n-box/gen2-2017.webp', '/images/cars/n-box/gen3-2023.webp', '/images/cars/alphard/30-pre-facelift-v1.png', '/images/cars/alphard/30-post-facelift-v1.png', '/images/cars/noah/gen3-2014.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'PARTIAL'), path)
  }
  for (const path of ['/images/top-cards/alphard.webp', '/images/top-cards/vellfire.webp', '/images/cars/wagon-r-smile/mx91s-2024-hybrid-x-ff-v1.png', '/images/top-cards/wagon-r-smile.webp', '/images/cars/roox/top-card-front-right-v1.png', '/images/top-cards/roox.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'PARTIAL'), path)
  }
  for (const path of ['/images/cars/stepwgn/top-card-front-right-v2.png', '/images/top-cards/stepwgn.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'MISMATCH'), path)
  }
  for (const path of ['/images/top-cards/aqua.webp', '/images/top-cards/n-box.webp', '/images/top-cards/sienta.webp', '/images/top-cards/corolla-cross.webp', '/images/cars/harrier/top-card-front-right-v2.png', '/images/top-cards/harrier.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'PARTIAL'), path)
  }
  for (const path of ['/images/top-cards/n-one.webp', '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png', '/images/top-cards/raize.webp', '/images/cars/rav4/top-card-front-right-v1.png', '/images/top-cards/rav4.webp', '/images/cars/roomy/top-card-front-right-v2.png', '/images/cars/roomy/top-card-front-right-v3.png', '/images/top-cards/roomy.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'PARTIAL'), path)
  }
  for (const path of ['/images/cars/jimny/top-card-front-right-v2.png', '/images/top-cards/jimny.webp', '/images/cars/spacia/top-card-front-right-v2.png', '/images/top-cards/spacia.webp', '/images/cars/cx-5/top-card-front-right-v2.png', '/images/top-cards/cx-5.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'PARTIAL'), path)
  }
  for (const path of ['/images/cars/solio/top-card-front-right-v2.png', '/images/top-cards/solio.webp', '/images/cars/delica-mini/top-card-front-right-v2.png', '/images/top-cards/delica-mini.webp']) {
    assert.ok(inputs().registry.some(row => row[0] === path && row[3] === 'MISMATCH'), path)
  }
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/prius/home-card-v3.png' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/vezel/top-card-2026-v3.png' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/corolla-cross/zvg13-2023-hybrid-z-ff-v1.jpg' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/voxy/gen1-2001.png' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/serena/top-card-front-right-v2.png' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/harrier/gen4-2020-mxua80.png' && row[3] === 'MISMATCH'))
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/solio/gen4-2020.png' && row[3] === 'PARTIAL'))
  const history = inputs().history.slice(1)
  const phase12RegistryCommits = new Set(['c5474c9', 'ab8d422', 'fc4c22d', 'd27f02d', '1d76b70', 'f0607d8', '56d56df'])
  assert.equal(history.filter(row => phase12RegistryCommits.has(row[7]) && row[1] === 'UNVERIFIED' && ['PARTIAL', 'MISMATCH', 'HOLD'].includes(row[2])).length, 66)
  assert.equal(history.filter(row => row[1] === 'VERIFIED' && row[2] === 'PARTIAL').length, 3)
  assert.equal(history.filter(row => row[7] === '86cf3733' && row[2] === 'PARTIAL').length, 7)
  assert.equal(history.filter(row => row[7] === '2494b8d3' && row[2] === 'PARTIAL').length, 9)
  assert.equal(history.filter(row => row[7] === '22b9175e' && row[2] === 'PARTIAL').length, 10)
  assert.equal(history.filter(row => row[7] === '26988a0f' && row[2] === 'PARTIAL').length, 1)
  assert.equal(history.filter(row => row[7] === '26988a0f' && row[2] === 'MISMATCH').length, 5)
  const phase13Commits = new Set(['61bc7de', 'e844997', 'ad343b9', '333f1d6'])
  assert.equal(history.filter(row => phase13Commits.has(row[7]) && row[2] !== row[1]).length, 42)
  assert.equal(history.filter(row => phase13Commits.has(row[7]) && row[2] === 'VERIFIED').length, 0)
  const newReviews = history.filter(row => row[7] === '0bd41e7')
  assert.deepEqual(newReviews.map(row => [row[0], row[1], row[2]]), [
    ['/generations/voxy-2014.png', 'UNVERIFIED', 'MISMATCH'],
    ['/generations/voxy-2022.png', 'UNVERIFIED', 'MISMATCH'],
    ['/images/cars/solio/gen4-2020.webp', 'HOLD', 'PARTIAL'],
  ])
  assert.deepEqual(history.filter(row => row[7] === '82fd8ec').map(row => [row[0], row[1], row[2]]), [
    ['/images/cars/harrier/gen4-2020-mxua80.png', 'HOLD', 'MISMATCH'],
  ])
})

test('newly registered artwork needs an explicit transition before promotion', () => {
  const input = inputs()
  const path = '/images/cars/n-box/top-card-v2.webp'
  const current = input.registry.find(row => row[0] === path)
  assert.equal(current[3], 'PARTIAL')
  const missingHistory = input.history.filter(row => row[0] !== path)
  assert.ok(auditImageEvidence({ ...input, history: missingHistory }).errors.includes(`new image promoted without baseline review: ${path}`))
})

test('mismatched artwork cannot be used by a published data module or article', () => {
  const registry = inputs().registry
  const bad = '/images/cars/n-box/gen3-2026.webp'
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/cars/example.js', `image: '${bad}'`]]), [
    `mismatched image referenced in src/cars/example.js: ${bad}`,
  ])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['n-box-2023-vs-2026.html', `<img src="${bad}">`]]), [
    `mismatched image referenced in n-box-2023-vs-2026.html: ${bad}`,
  ])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['cars/n-box.html', 'const image = prefix + "gen3-2026.webp"']]), [
    `mismatched image referenced in cars/n-box.html: ${bad}`,
  ])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['vite.config.js', "image: '/images/cars/n-box/gen3-2023.webp'"]]), [])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/test.js', "image: '/images/cars/voxy/top-card-front-right-v2.png'"]]), [
    'mismatched image referenced in src/test.js: /images/cars/voxy/top-card-front-right-v2.png',
  ])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/test.js', "image: '/images/cars/noah/top-card-front-right-v2.png'"]]), [
    'mismatched image referenced in src/test.js: /images/cars/noah/top-card-front-right-v2.png',
  ])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['vite.config.js', "image: '/images/og/voxy-noah.webp'"]]), [], 'another image basename suffix must not be mistaken for the mismatched TOP asset')
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/gallery.css', 'background-image: url(/images/og/n-box-spacia.webp)']]), [
    'mismatched image referenced in src/gallery.css: /images/og/n-box-spacia.webp',
  ])
})

test('human review rows retain an individual source, visible cue and unresolved scope', () => {
  const byPath = new Map(inputs().registry.slice(1).map(row => [row[0], row]))
  const worklist = read('../docs/product/vehicle-image-review-worklist.tsv').slice(1)
  const reviewed = worklist.filter(row => row[10] !== '未実施')
  assert.ok(reviewed.length >= 104)
  for (const row of reviewed) {
    const [path, , , , year, source, scope, visual, result, reason, date] = row
    assert.ok(byPath.has(path), path)
    assert.match(year, /^\d{4}/, path)
    assert.match(source, /^https:\/\//, path)
    assert.ok(scope && !scope.includes('メーカー／車種群の参照起点'), path)
    assert.ok(visual && visual !== '未記録' && reason.length > 20, path)
    assert.match(date, /^\d{4}-\d\d-\d\d$/, path)
    assert.ok(['部分照合', '資料不足', '不一致'].includes(result), path)
    if (result === '不一致') assert.equal(byPath.get(path)[3], 'MISMATCH', path)
  }
})

test('promotion and demotion require a status transition; protected images cannot silently disappear', () => {
  const altered = inputs()
  const row = altered.registry.find(row => row[0] === '/images/cars/voxy/gen1-2001.webp')
  row[3] = 'PARTIAL'
  assert.match(auditImageEvidence(altered).errors.join('\n'), /unrecorded image status change/)
  altered.registry = altered.registry.filter(row => row !== altered.registry.find(row => row[0] === '/images/cars/voxy/gen2-2007.webp'))
  assert.match(auditImageEvidence(altered).errors.join('\n'), /baseline image removed/)
})

test('a future status change must link from the baseline in a post-baseline event', () => {
  const inputsWithChange = inputs()
  const path = '/images/cars/voxy/gen1-2001.webp'
  inputsWithChange.registry.find(row => row[0] === path)[3] = 'PARTIAL'
  const transition = [path, 'HOLD', 'PARTIAL', 'AFTER_BASELINE', '2026-11-30', '個別の灯体と年式を再照合', 'https://global.toyota/jp/album/images/21792373/', 'abcdef0']
  inputsWithChange.history.push(transition)
  assert.deepEqual(auditImageEvidence(inputsWithChange).errors, [])
  transition[3] = 'BEFORE_BASELINE'
  assert.match(auditImageEvidence(inputsWithChange).errors.join('\n'), /invalid pre-baseline correction|unrecorded image status change/)
})
