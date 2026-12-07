import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseTToyota2017MinivanGradeSpecs as grouped } from '../src/phase-t-toyota-2017-minivan-grade-specs.js'

test('35 individually sourced catalog identities have no existing or self duplicate', () => {
  const rows = Object.values(grouped).flat()
  assert.equal(rows.length, 35)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const [key, added] of Object.entries(grouped)) {
    const [model, generation] = key.split(':')
    const registered = availableComparisonSpecs(model, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1, row.source)
      assert.ok(matches.every(item => item.id === row.id), row.source)
      assert.ok(row.source.startsWith(`https://toyota.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/`))
      assert.ok(row.releaseSource.startsWith('https://global.toyota/jp/newsroom/toyota/'))
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.ok(row.sourceCondition.includes('現車'))
    }
  }
})

test('July non-aero and November special body, weight and JC08 distinctions', () => {
  for (const [model, added] of Object.entries(grouped)) {
    for (const row of added) {
      const special = row.source.includes('/201711/')
      const hybrid = row.code.startsWith('DAA-')
      const awd = row.drive === '4WD'
      assert.equal(row.width, special ? 1735 : 1695)
      assert.equal(row.length, special ? 4710 : 4695)
      assert.equal(row.height, awd ? (special ? 1870 : 1865) : 1825)
      assert.equal(row.seats, hybrid ? 7 : row.seats)
      assert.equal(row.fuelEconomy.kmPerL,
        hybrid ? 23.8 : awd ? (!special && /[xX]i?・/.test(row.grade) ? 15.0 : 14.8) : 16.0,
        `${model} ${row.source}`)
      if (special) {
        assert.equal(row.weight, hybrid ? 1630 : awd ? 1690 : 1610)
        assert.ok(row.sourceCondition.includes('2016年'))
      }
    }
  }
})
