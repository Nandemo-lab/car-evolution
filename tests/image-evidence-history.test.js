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
  assert.equal(result.statuses.PARTIAL, 36)
  assert.equal(result.registered, 357)
  assert.equal(result.unregistered.length, 0)
  assert.equal(result.statuses.UNVERIFIED, 100)
  assert.equal(result.statuses.MISMATCH, 3)
  assert.ok(inputs().registry.some(row => row[0] === '/images/cars/voxy/gen1-2001.png' && row[3] === 'UNVERIFIED'))
  const history = inputs().history.slice(1)
  assert.equal(history.filter(row => row[1] === 'VERIFIED' && row[2] === 'PARTIAL').length, 3)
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
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/cars/roomy.js', "image: '/images/cars/roomy/top-card-front-right-v2.png'"]]), [])
  assert.deepEqual(auditMismatchSourceReferences(registry, [['src/cars/serena.js', "image: '/images/cars/serena/top-card-front-right-v2.png'"]]), [
    'mismatched image referenced in src/cars/serena.js: /images/cars/serena/top-card-front-right-v2.png',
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

test('assets registered after the baseline require chained evidence for promotion', () => {
  const changed = inputs()
  const path = '/images/cars/stepwgn/gen1-1996.png'
  const event = changed.history.find(row => row[0] === path)
  assert.deepEqual(auditImageEvidence(changed).errors, [])
  changed.history = changed.history.filter(row => row !== event)
  assert.match(auditImageEvidence(changed).errors.join('\n'), /new image promoted without baseline review/)
  changed.history.push([path, 'HOLD', 'PARTIAL', 'AFTER_BASELINE', '2026-11-30', '誤った起点', 'https://global.honda/jp/news/1996/4960508.html', 'abcdef0'])
  assert.match(auditImageEvidence(changed).errors.join('\n'), /new image transition skips known state/)
})
