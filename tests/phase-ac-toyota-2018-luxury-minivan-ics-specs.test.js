import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseACToyota2018LuxuryMinivanIcsSpecs as grouped } from '../src/phase-ac-toyota-2018-luxury-minivan-ics-specs.js'

test('20 2018-10 official grade sheets exclude the existing Alphard X FF eight seat', () => {
  const rows = Object.values(grouped).flat()
  assert.equal(rows.length, 20)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.ok(rows.every(row => !row.source.includes('/10118380/')))
  for (const [key, added] of Object.entries(grouped)) {
    const [model, generation] = key.split(':')
    const registered = availableComparisonSpecs(model, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1, row.source)
      assert.ok(matches.every(item => item.id === row.id), row.source)
      assert.match(row.source, new RegExp(`^https://toyota\\.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201810/\\d+/$`))
      assert.ok(row.specificationPdf.includes(`/archive/${model}/2018-10/pdf/`))
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/25043768.html')
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.ok(row.sourceCondition.includes('全グレード標準装備'))
    }
  }
})

test('FF/4WD and seat differences retain individual body, weight and economy', () => {
  const rows = Object.values(grouped).flat()
  for (const row of rows) {
    const awd = row.drive === '4WD'
    assert.equal(row.code, `DBA-AGH${awd ? '35' : '30'}W`)
    assert.equal(row.height, awd ? 1950 : 1935)
    assert.equal(row.width, 1850)
    assert.equal(row.turningRadius, row.grade.includes('2.5X') ? 5.6 : 5.8)
    assert.ok(row.weight >= 1920 && row.weight <= 2070)
    assert.ok(row.fuelEconomy.kmPerL >= 11.4 && row.fuelEconomy.kmPerL <= 12.4)
  }
  const alpha = grouped['alphard:2']
  const vell = grouped['vellfire:2']
  assert.ok(alpha.every(row => row.length === (row.grade.includes('2.5G') || row.grade.includes('2.5X') ? 4945 : 4950)))
  assert.ok(vell.every(row => row.length === 4935))
  assert.equal(alpha.find(row => row.source.includes('10118404')).fuelEconomy.kmPerL, 12.4)
  assert.equal(vell.find(row => row.source.includes('10118433')).fuelEconomy.kmPerL, 12.4)
})
