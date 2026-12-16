import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRNissanKicks2022TwoToneSpecs } from '../src/phase-r-nissan-kicks-2022-two-tone-specs.js'

test('2022 Kicks Two-Tone Interior grades keep 2WD/4WD figures separate', () => {
  const [ff, four] = phaseRNissanKicks2022TwoToneSpecs['kicks:0']
  assert.deepEqual([ff.code, four.code], ['6AA-RP15', '6AA-SNP15'])
  assert.deepEqual([ff.weight, four.weight], [1360, 1480])
  assert.deepEqual([ff.drive, four.drive], ['FF', '4WD'])
  assert.deepEqual([ff.fuelEconomy.kmPerL, four.fuelEconomy.kmPerL], [23, 19.2])
  assert.ok(ff.powertrain.includes('EM47') && !ff.powertrain.includes('MM48'))
  assert.ok(four.powertrain.includes('MM48'))
  assert.ok([ff, four].every(row => row.source.includes('/20220719/kicks_specsheet.pdf#page=2') && row.equipmentSource.includes('#page=1')))
  const all = availableComparisonSpecs('kicks', 0)
  for (const row of [ff, four]) {
    assert.equal(all.filter(entry => entry.id === row.id).length, 1)
    assert.equal(all.filter(entry => entry.sourceTableColumn === row.sourceTableColumn).length, 1)
  }
  const july2022 = all.filter(row => row.id.startsWith('nissan-202207-kicks-p15-'))
  assert.equal(new Set(july2022.map(row => row.id)).size, 6)
  assert.ok(all.some(row => row.id === 'nissan-202207-kicks-p15-x-2wd'))
  assert.ok(all.some(row => row.id === 'nissan-202207-kicks-p15-x-4wd'))
})
