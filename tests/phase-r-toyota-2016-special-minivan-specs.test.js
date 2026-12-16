import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRToyota2016SpecialMinivanSpecs } from '../src/phase-r-toyota-2016-special-minivan-specs.js'

test('2016 special grades have ten unique official catalog records', () => {
  const all = Object.values(phaseRToyota2016SpecialMinivanSpecs).flat()
  assert.equal(all.length, 10)
  assert.equal(new Set(all.map(row => row.source)).size, all.length)
  assert.equal(new Set(all.map(row => row.id)).size, all.length)
  for (const [key, rows] of Object.entries(phaseRToyota2016SpecialMinivanSpecs)) {
    assert.equal(rows.length, 5)
    const [slug, generation] = key.split(':')
    const registered = availableComparisonSpecs(slug, Number(generation))
    for (const row of rows) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1)
      assert.ok(matches.every(item => item.id === row.id))
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/21818231.html')
      assert.ok(row.grade.includes('2016年7月'))
    }
  }
})

test('hybrid and four gasoline variants keep seating and economy conditions', () => {
  for (const rows of Object.values(phaseRToyota2016SpecialMinivanSpecs)) {
    const hybrid = rows.filter(row => row.code === 'DAA-ZWR80W')
    const gas = rows.filter(row => row.code !== 'DAA-ZWR80W')
    assert.equal(hybrid.length, 1)
    assert.equal(hybrid[0].seats, 7)
    assert.equal(hybrid[0].fuelEconomy.kmPerL, 23.8)
    assert.deepEqual(new Set(gas.map(row => `${row.drive}:${row.seats}`)), new Set(['FF:7', '4WD:7', 'FF:8', '4WD:8']))
    for (const row of gas) {
      assert.equal(row.height, row.drive === '4WD' ? 1870 : 1825)
      assert.equal(row.fuelEconomy.kmPerL, row.drive === '4WD' ? 14.8 : 16)
      assert.equal(row.fuelEconomy.cycle, 'JC08')
    }
  }
})
