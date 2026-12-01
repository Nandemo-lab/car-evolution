import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round2SpecsA } from '../src/phase19-round2-specs-a.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('dated manufacturer grade sheets are unique and selectable in their own generations', async () => {
  const urls = new Set()
  for (const [key, rows] of Object.entries(phase19Round2SpecsA)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const spec of rows) {
      assert.deepEqual(validateExactSpec(spec, car.generations[+index], `${key}:${spec.id}`), [])
      assert.equal(availableComparisonSpecs(slug, +index).filter(row => row.id === spec.id).length, 1)
      const sourceColumn = `${spec.source}:${spec.sourceColumn ?? ''}`
      assert.ok(!urls.has(sourceColumn))
      urls.add(sourceColumn)
    }
  }
  assert.equal(urls.size, 58)
})

test('older Subaru fuel measurements keep their original cycle', () => {
  const old = availableComparisonSpecs('forester', 0).find(row => row.id === 'subaru-200001-forester-stb-awd-4at')
  const recent = availableComparisonSpecs('forester', 3).find(row => row.id === 'subaru-201511-forester-20xt-eyesight-awd')
  assert.deepEqual([old.code, old.weight, old.fuelEconomy], ['GF-SF5', 1420, { cycle: '10・15', kmPerL: 10.6 }])
  assert.equal(comparableFuelEconomy(old, recent), null)
})

test('Insight 1.3L and EXCLUSIVE 1.5L use distinct Honda specification columns', () => {
  const old = availableComparisonSpecs('insight', 1).find(row => row.id === 'honda-201110-insight-g-ima-ff-cvt')
  const exclusive = availableComparisonSpecs('insight', 1).find(row => row.id === 'honda-201305-insight-exclusive-xg-ima-ff-cvt')
  assert.deepEqual([old.code, old.length, old.height, old.weight, old.fuelEconomy],
    ['DAA-ZE2', 4390, 1425, 1190, { cycle: 'JC08', kmPerL: 27.2 }])
  assert.deepEqual([exclusive.code, exclusive.length, exclusive.height, exclusive.weight, exclusive.fuelEconomy],
    ['DAA-ZE3', 4395, 1435, 1200, { cycle: 'JC08', kmPerL: 23.2 }])
})
