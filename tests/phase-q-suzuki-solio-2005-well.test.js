import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQSuzukiSolio2005WellSpecs } from '../src/phase-q-suzuki-solio-2005-well-specs.js'

const [ff, awd] = phaseQSuzukiSolio2005WellSpecs['solio:0']

test('2005 Solio WELL keeps the distinct roof and 2WD/4WD vintage configurations', () => {
  assert.equal(ff.height, 1705)
  assert.equal(awd.height, 1705)
  assert.deepEqual([ff.weight, awd.weight], [970, 1010])
  assert.deepEqual([ff.code, awd.code], ['DBA-MA34S', 'ABA-MA34S'])
  assert.deepEqual([ff.fuelEconomy.kmPerL, awd.fuelEconomy.kmPerL], [18.0, 16.4])
  assert.equal(ff.fuelEconomy.cycle, '10・15')
  assert.match(ff.grade, /ルーフアンテナ取り外し時/)
  const standard = availableComparisonSpecs('solio', 0).find(row => row.id === 'suzuki-200508-solio-13e-ff')
  assert.equal(standard.height, 1665, '1.3E roof height must not overwrite WELL')
  const earlier = availableComparisonSpecs('solio', 0).filter(row => row.id !== ff.id && row.id !== awd.id)
  for (const row of [ff, awd]) {
    assert.equal(earlier.some(existing => existing.sourceColumn === row.sourceColumn), false)
    assert.equal(row.source, 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonrsolio/170.pdf')
  }
})
