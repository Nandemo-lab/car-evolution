import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseADToyota2018HybridIcsSpecs as grouped } from '../src/phase-ad-toyota-2018-hybrid-ics-specs.js'

test('22 official 2018-10 hybrid grade sheets remain distinct from registered rows', () => {
  const rows = Object.values(grouped).flat()
  assert.equal(rows.length, 22)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const [key, added] of Object.entries(grouped)) {
    const [model, generation] = key.split(':')
    const registered = availableComparisonSpecs(model, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1, row.source)
      assert.ok(matches.every(item => item.id === row.id), row.source)
      assert.match(row.source, new RegExp(`^https://toyota\\.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}_HYBRID/201810/\\d+/$`))
      assert.ok(row.specificationPdf.includes(`/archive/${model}/2018-10/pdf/`))
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/25043768.html')
      assert.equal(row.code, 'DAA-AYH30W')
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.equal(row.drive, '4WD')
      assert.ok(row.sourceCondition.includes('全グレード標準装備'))
    }
  }
})

test('2018-10 X eight-seat and seven-seat dimensions and weights are preserved', () => {
  for (const [model, rows] of Object.entries(grouped)) {
    assert.equal(rows.length, 11, model)
    assert.ok(rows.every(row => row.height === 1950 && row.width === 1850 && row.wheelbase === 3000))
    assert.ok(rows.every(row => row.length === (model === 'alphard:2' ? (row.grade.includes(' SR') || row.grade.includes('ハイブリッド S') || row.grade.includes('ラウンジ S') ? 4950 : 4945) : 4935)))
    const seven = rows.find(row => row.grade.includes('ハイブリッド X・') && row.seats === 7)
    const eight = rows.find(row => row.grade.includes('ハイブリッド X・') && row.seats === 8)
    assert.equal(seven.weight, 2110)
    assert.equal(seven.fuelEconomy.kmPerL, 18.4)
    assert.equal(eight.weight, 2090)
    assert.equal(eight.fuelEconomy.kmPerL, 19.4)
  }
})
