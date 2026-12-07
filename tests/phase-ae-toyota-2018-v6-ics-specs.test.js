import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseAEToyota2018V6IcsSpecs as grouped } from '../src/phase-ae-toyota-2018-v6-ics-specs.js'

test('twenty individual Toyota 2018 V6 sheets do not duplicate the live registry', () => {
  const rows = Object.values(grouped).flat()
  assert.equal(rows.length, 20)
  assert.equal(new Set(rows.map(row => row.id)).size, 20)
  assert.equal(new Set(rows.map(row => row.source)).size, 20)
  for (const [key, added] of Object.entries(grouped)) {
    const [model, generation] = key.split(':')
    assert.equal(added.length, 10)
    const registered = availableComparisonSpecs(model, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1, row.source)
      assert.ok(matches.every(item => item.id === row.id), row.source)
      assert.match(row.source, new RegExp(`^https://toyota\\.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201810/\\d+/$`))
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/25043768.html')
      assert.ok(row.specificationPdf.includes(`/archive/${model}/2018-10/pdf/`))
      assert.ok(row.sourceCondition.includes('全グレード標準装備'))
      assert.match(row.powertrain, /プレミアムガソリン・Direct Shift-8AT/)
    }
  }
})

test('V6 FF and four-wheel drive maintain their measured grade identity', () => {
  for (const [key, rows] of Object.entries(grouped)) {
    assert.equal(rows.filter(row => row.drive === 'FF').length, 5)
    assert.equal(rows.filter(row => row.drive === '4WD').length, 5)
    for (const row of rows) {
      assert.equal(row.code, `DBA-GGH${row.drive === '4WD' ? '35' : '30'}W`)
      assert.equal(row.height, row.drive === '4WD' ? 1950 : 1935)
      assert.equal(row.length, key === 'vellfire:1' ? 4935 : row.grade.includes('SC') || row.grade.includes('ラウンジ S') ? 4950 : 4945)
      assert.equal(row.seats, 7)
      assert.ok(row.weight >= 2090 && row.weight <= 2210)
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.ok(row.fuelEconomy.kmPerL >= 10.4 && row.fuelEconomy.kmPerL <= 10.8)
    }
  }
})
