import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase47HondaCrv20182020Specs } from '../src/phase47-honda-crv-2018-2020-specs.js'

const rows = phase47HondaCrv20182020Specs['cr-v:4']

test('Honda CR-V 2018 and 2020 tables add only unique type and measured weight combinations', () => {
  assert.equal(rows.length, 14)
  const all = availableComparisonSpecs('cr-v', 4)
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const row of rows) {
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.grade, /^20(?:18|20)年\d{1,2}月 /)
    assert.match(row.sourceTableColumn, /\/ (2WD|4WD) \/ (6AA-RT[56]|DBA-RW[12]|6BA-RW[12]) \/ [57] \/ \d+kg/)
  }
})

test('gasoline 2018 correction and 2020 WLTC data keep source cycles separate', () => {
  const all = availableComparisonSpecs('cr-v', 4)
  assert.equal(all.find(x => x.id === 'honda-201808-crv-ex-gas-4wd-5').weight, 1570)
  assert.equal(all.find(x => x.id === 'honda-201808-crv-ex-gas-ff-seven').weight, 1590)
  assert.deepEqual(rows.filter(x => x.id.includes('202006-')).map(x => x.fuelEconomy), [
    { cycle: 'WLTC', kmPerL: 14.2 }, { cycle: 'WLTC', kmPerL: 14.2 },
    { cycle: 'WLTC', kmPerL: 13.6 }, { cycle: 'WLTC', kmPerL: 13.6 },
    { cycle: 'WLTC', kmPerL: 14.2 }, { cycle: 'WLTC', kmPerL: 14.2 },
    { cycle: 'WLTC', kmPerL: 13.6 }, { cycle: 'WLTC', kmPerL: 13.6 },
  ])
  assert.equal(rows.find(x => x.id === 'honda-phase47-crv-201808-ex-masterpiece-ff-7').fuelEconomy, undefined)
})
