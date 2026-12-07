import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQToyota80SpecialSpecs } from '../src/phase-q-toyota-80-special-specs.js'

test('special-grade sources do not duplicate the established 80-series comparison rows', () => {
  const rows = Object.values(phaseQToyota80SpecialSpecs).flat()
  assert.equal(rows.length, 9)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  for (const [key, additions] of Object.entries(phaseQToyota80SpecialSpecs)) {
    const [slug, index] = key.split(':')
    const previous = availableComparisonSpecs(slug, Number(index))
    for (const row of additions) {
      const matchingSource = previous.filter(item => item.source === row.source)
      assert.ok(matchingSource.length <= 1)
      assert.ok(matchingSource.every(item => item.id === row.id))
      assert.ok(previous.filter(item => item.id === row.id).length <= 1)
      assert.ok(row.source.includes(`/car-${slug.toUpperCase()}/`))
      assert.ok(row.grade.includes(`${row.seats}人乗り`))
      assert.ok(row.sourceCondition.includes('JC08値はWLTCや実燃費と比較しない'))
    }
  }
})

test('Delight Plus and original Kirameki preserve the equipment and body boundary', () => {
  const noah = phaseQToyota80SpecialSpecs['noah:2']
  const voxy = phaseQToyota80SpecialSpecs['voxy:2']
  assert.ok(noah.every(row => row.releaseSource.endsWith('/21804135.html')))
  assert.ok(voxy.every(row => row.releaseSource.endsWith('/21797627.html')))
  assert.ok(noah.every(row => row.width === 1695))
  assert.ok(voxy.every(row => row.width === 1730))
  assert.equal(noah.filter(row => row.powertrain.includes('ハイブリッド')).length, 1)
  assert.ok(voxy.every(row => !row.grade.includes('煌II') && !row.grade.includes('煌III')))
})
