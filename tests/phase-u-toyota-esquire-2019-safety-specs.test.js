import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseUToyotaEsquire2019SafetySpecs } from '../src/phase-u-toyota-esquire-2019-safety-specs.js'

const rows = phaseUToyotaEsquire2019SafetySpecs['esquire:0']

test('20 manufacturer catalog identities are distinct and absent from the registered selection', () => {
  assert.equal(rows.length, 20)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  const existing = availableComparisonSpecs('esquire', 0)
  for (const row of rows) {
    const matches = existing.filter(item => item.source === row.source)
    assert.ok(matches.length <= 1, row.source)
    assert.ok(matches.every(item => item.id === row.id), row.source)
    assert.match(row.source, /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-ESQUIRE\/201901\/\d+\/$/)
    assert.equal(row.releaseSource, 'https://global.toyota/jp/newsroom/toyota/25996186.html')
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.ok(row.sourceCondition.includes('昼間歩行者検知'))
  }
})

test('Xi sonar option, wheelchair caveat and individual mobility-seat weights', () => {
  const byId = Object.fromEntries(rows.map(row => [row.source.split('/').at(-2), row]))
  for (const row of rows) {
    assert.equal(row.length, 4695)
    assert.equal(row.width, 1695)
    assert.equal(row.height, row.drive === '4WD' ? 1865 : 1825)
    assert.equal(row.code, row.code.startsWith('DAA-') ? 'DAA-ZWR80G' : row.drive === '4WD' ? 'DBA-ZRR85G' : 'DBA-ZRR80G')
    assert.ok(row.sourceCondition.includes(row.grade.includes('Xi') ? 'オプション設定' : '標準設定'))
  }
  assert.equal(byId['10119456'].fuelEconomy.kmPerL, 15.0)
  assert.equal(byId['10119459'].fuelEconomy.kmPerL, 14.8)
  assert.equal(byId['10119459'].weight, 1730)
  assert.equal(byId['10119460'].weight, 1560)
  assert.equal(byId['10119461'].weight, 1640)
  assert.equal(byId['10119481'].weight, 1580)
  assert.equal(byId['10119482'].weight, 1670)
})
