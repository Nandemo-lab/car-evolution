import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase46MazdaCx52019Specs } from '../src/phase46-mazda-cx5-2019-specs.js'

const rows = phase46MazdaCx52019Specs['cx-5:0']

test('2019 CX-5 source columns contain 16 new physical configurations', () => {
  assert.equal(rows.length, 16)
  const all = availableComparisonSpecs('cx-5', 0)
  const fingerprint = x => [x.grade.match(/^\d{4}年\d+月/)?.[0], x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const row of rows) {
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.grade, /^2019年11月 /)
    assert.match(row.source, /mazda\.co\.jp\/.*cx-5_specification_201911\.pdf#page=[23]$/)
    assert.match(row.sourceTableColumn, /\/ (2WD|4WD) \/ [A-Z0-9-]+ \/ 5 \/ (6EC-AT|6MT) \/ (17|19)インチ \/ \d+kg \/ WLTC /)
    assert.equal(row.fuelEconomy.cycle, 'WLTC')
  }
})

test('2019 CX-5 diesel AT and MT figures retain their distinct WLTC measurements', () => {
  const diesel = rows.filter(row => row.grade.includes(' XD・'))
  assert.deepEqual(diesel.map(row => [row.drive, row.weight, row.fuelEconomy.kmPerL]), [
    ['FF', 1610, 17.4], ['4WD', 1670, 16.6],
    ['FF', 1600, 19.4], ['4WD', 1660, 18.6],
    ['FF', 1630, 17.4], ['4WD', 1690, 16.6],
    ['FF', 1620, 19.4], ['4WD', 1680, 18.6],
  ])
})
