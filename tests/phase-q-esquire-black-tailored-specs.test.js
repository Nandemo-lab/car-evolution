import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQEsquireBlackTailoredSpecs } from '../src/phase-q-esquire-black-tailored-specs.js'

test('2016 Black-Tailored exact sources are distinct from existing Esquire rows', () => {
  const rows = phaseQEsquireBlackTailoredSpecs['esquire:0']
  assert.equal(rows.length, 5)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  const registered = availableComparisonSpecs('esquire', 0)
  for (const row of rows) {
    const matches = registered.filter(item => item.source === row.source)
    assert.ok(matches.length <= 1)
    assert.ok(matches.every(item => item.id === row.id))
    assert.ok(row.source.includes('/car-ESQUIRE/201601/'))
    assert.ok(row.releaseSource.endsWith('/21813373.html'))
    assert.ok(row.sourceCondition.includes('2020年'))
  }
})

test('seat count, drivetrain, and test cycle are attached to individual special grades', () => {
  const rows = phaseQEsquireBlackTailoredSpecs['esquire:0']
  const hybrid = rows.filter(row => row.powertrain.includes('ハイブリッド'))
  const gas = rows.filter(row => !row.powertrain.includes('ハイブリッド'))
  assert.equal(hybrid.length, 1)
  assert.equal(gas.length, 4)
  assert.deepEqual(new Set(gas.map(row => `${row.drive}:${row.seats}`)), new Set(['FF:7', '4WD:7', 'FF:8', '4WD:8']))
  assert.equal(hybrid[0].fuelEconomy.kmPerL, 23.8)
  assert.equal(hybrid[0].code, 'DAA-ZWR80G')
  for (const row of gas) {
    assert.equal(row.code, row.drive === '4WD' ? 'DBA-ZRR85G' : 'DBA-ZRR80G')
    assert.equal(row.weight, row.drive === '4WD' ? 1660 : 1570)
    assert.equal(row.fuelEconomy.kmPerL, row.drive === '4WD' ? 14.8 : 16.0)
  }
  assert.ok(rows.every(row => row.fuelEconomy.cycle === 'JC08' && row.sourceCondition.includes('WLTC')))
})
