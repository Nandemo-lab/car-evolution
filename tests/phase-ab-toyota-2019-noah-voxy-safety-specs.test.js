import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseABToyota2019NoahVoxySafetySpecs as grouped } from '../src/phase-ab-toyota-2019-noah-voxy-safety-specs.js'

test('20 official 2019 grade sheets exclude the 30 already registered sheets', () => {
  const rows = Object.values(grouped).flat()
  assert.equal(rows.length, 20)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const [key, added] of Object.entries(grouped)) {
    const [model, generation] = key.split(':')
    const registered = availableComparisonSpecs(model, Number(generation))
    for (const row of added) {
      const matches = registered.filter(item => item.source === row.source)
      assert.ok(matches.length <= 1, row.source)
      assert.ok(matches.every(item => item.id === row.id), row.source)
      assert.match(row.source, new RegExp(`^https://toyota\\.jp/ucar/catalog/brand-TOYOTA/car-${model.toUpperCase()}/201901/\\d+/$`))
      assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/25996186.html')
      assert.equal(row.upgradeSource, 'https://global.toyota/jp/newsroom/corporate/33670203.html')
      assert.equal(row.fuelEconomy.cycle, 'JC08')
      assert.ok(row.sourceCondition.includes('昼間歩行者検知'))
    }
  }
})

test('2019 X assistance variants and special 7/8 seat rows keep their actual boundaries', () => {
  const byId = Object.fromEntries(Object.values(grouped).flat().map(row => [row.source.split('/').at(-2), row]))
  for (const row of Object.values(byId)) {
    const x = row.grade.includes(' X・') || row.grade.includes(' X ')
    assert.ok(row.sourceCondition.includes(x ? 'オプション設定' : '標準設定'))
    assert.equal(row.height, row.drive === '4WD' ? (row.width === 1735 ? 1870 : 1865) : 1825)
    assert.equal(row.code, row.code.startsWith('DAA-')
      ? (row.width === 1735 ? 'DAA-ZWR80W' : 'DAA-ZWR80G')
      : `DBA-ZRR8${row.drive === '4WD' ? '5' : '0'}${row.width === 1735 ? 'W' : 'G'}`)
  }
  assert.equal(byId['10119396'].weight, 1730)
  assert.equal(byId['10119396'].fuelEconomy.kmPerL, 14.8)
  assert.equal(byId['10119398'].weight, 1640)
  assert.equal(byId['10119398'].fuelEconomy.kmPerL, 15.0)
  assert.equal(byId['10119421'].weight, 1730)
  assert.equal(byId['10119440'].weight, 1630)
  assert.equal(byId['10119444'].seats, 8)
})
