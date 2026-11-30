import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditImageEvidence } from '../scripts/audit-image-evidence-history.mjs'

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
  assert.equal(result.statuses.PARTIAL, 5)
  assert.equal(result.registered, 241)
  assert.equal(result.unregistered.length, 116)
  assert.equal(result.statuses.UNVERIFIED, 4)
  assert.ok(result.unregistered.includes('/images/cars/voxy/gen1-2001.png'))
  const history = inputs().history.slice(1)
  assert.equal(history.filter(row => row[1] === 'VERIFIED' && row[2] === 'PARTIAL').length, 3)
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
