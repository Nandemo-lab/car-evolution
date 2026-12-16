import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRToyota2017MinivanFaceliftSpecs } from '../src/phase-r-toyota-2017-minivan-facelift-specs.js'

test('2017 facelift catalog rows exclude already registered Voxy ZS 4WD 8 seats', () => {
  const rows = [...phaseRToyota2017MinivanFaceliftSpecs['noah:2'], ...phaseRToyota2017MinivanFaceliftSpecs['voxy:2']]
  assert.equal(rows.length, 7)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.ok(rows.every(row => !row.source.includes('/10110627/')))
  for (const [key, added] of Object.entries(phaseRToyota2017MinivanFaceliftSpecs)) {
    const [slug, generation] = key.split(':')
    const registered = availableComparisonSpecs(slug, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1)
      assert.ok(matches.every(item => item.id === row.id))
      assert.ok(row.releaseSource.endsWith('/21823080.html'))
      if (key !== 'esquire:0') assert.ok(row.sourceCondition.includes('2016年型'))
    }
  }
})

test('facelift width and four-drive economy have their own year boundary', () => {
  const rows = [...phaseRToyota2017MinivanFaceliftSpecs['noah:2'], ...phaseRToyota2017MinivanFaceliftSpecs['voxy:2']]
  assert.ok(rows.every(row => row.width === 1735 && row.fuelEconomy.cycle === 'JC08'))
  for (const row of rows) {
    assert.equal(row.code, row.drive === '4WD' ? 'DBA-ZRR85W' : 'DBA-ZRR80W')
    assert.equal(row.height, row.drive === '4WD' ? 1870 : 1825)
    assert.equal(row.weight, row.drive === '4WD' ? 1680 : 1600)
    assert.equal(row.fuelEconomy.kmPerL, row.drive === '4WD' ? 14.8 : 16.0)
    assert.ok(row.grade.includes(`${row.seats}人乗り`))
  }
})

test('2017 Esquire Premium 4WD is distinct from FF and later Black-Tailored names', () => {
  const [premium] = phaseRToyota2017MinivanFaceliftSpecs['esquire:0']
  assert.equal(premium.code, 'DBA-ZRR85G')
  assert.equal(premium.height, 1865)
  assert.equal(premium.weight, 1660)
  assert.equal(premium.fuelEconomy.kmPerL, 14.8)
  assert.ok(premium.sourceCondition.includes('LEDコーナーリングランプ'))
  assert.ok(premium.sourceCondition.includes('自動防眩インナーミラー'))
  const matches = availableComparisonSpecs('esquire', 0).filter(item => item.source === premium.source)
  assert.ok(matches.length <= 1)
  assert.ok(matches.every(item => item.id === premium.id))
})
