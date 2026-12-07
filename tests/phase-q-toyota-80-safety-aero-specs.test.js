import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQToyota80SafetyAeroSpecs } from '../src/phase-q-toyota-80-safety-aero-specs.js'
import { phaseQToyota80AeroSpecs } from '../src/phase-q-toyota-80-aero-specs.js'
import { phaseQToyota80SpecialSpecs } from '../src/phase-q-toyota-80-special-specs.js'

test('2016 Si and ZS gasoline rows have unique official catalog records', () => {
  const rows = Object.values(phaseQToyota80SafetyAeroSpecs).flat()
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  for (const [key, added] of Object.entries(phaseQToyota80SafetyAeroSpecs)) {
    const [slug, index] = key.split(':')
    const registered = availableComparisonSpecs(slug, Number(index))
    const aero = phaseQToyota80AeroSpecs[key] || []
    for (const row of added) {
      const sourceMatches = [...registered, ...aero].filter(item => item.source === row.source)
      assert.ok(sourceMatches.length <= 1)
      assert.ok(sourceMatches.every(item => item.id === row.id))
      assert.equal(registered.filter(item => item.id === row.id).length <= 1, true)
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/21813373.html')
      assert.ok(row.sourceCondition.includes('X系ガソリン車にはオプション'))
    }
  }
})

test('2016 safety boundary and 7/8-seat FF/4WD differences stay explicit', () => {
  for (const [key, rows] of Object.entries(phaseQToyota80SafetyAeroSpecs)) {
    assert.equal(rows.length, 4, key)
    assert.deepEqual(new Set(rows.map(row => row.seats)), new Set([7, 8]))
    assert.deepEqual(new Set(rows.map(row => row.drive)), new Set(['FF', '4WD']))
    assert.ok(rows.every(row => row.grade.includes('2016年1月') && row.grade.includes('Safety Sense C')))
    for (const row of rows) {
      assert.equal(row.code, row.drive === '4WD' ? 'DBA-ZRR85W' : 'DBA-ZRR80W')
      assert.equal(row.height, row.drive === '4WD' ? 1870 : 1825)
      assert.equal(row.weight, row.drive === '4WD' ? 1680 : 1600)
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.equal(row.fuelEconomy.kmPerL, row.drive === '4WD' ? 14.8 : 16.0)
    }
    const prior = [...(phaseQToyota80AeroSpecs[key] || []), ...(phaseQToyota80SpecialSpecs[key] || [])]
    assert.ok(prior.some(row => row.grade.includes('2014年')))
  }
})
