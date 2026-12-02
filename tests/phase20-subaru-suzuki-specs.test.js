import test from 'node:test'
import assert from 'node:assert/strict'
import crosstrek from '../src/cars/crosstrek.js'
import levorg from '../src/cars/levorg.js'
import { phase20SubaruSuzukiSpecs } from '../src/phase20-subaru-suzuki-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('December manufacturer sheet keeps standard AWD and FWD columns separate', () => {
  const rows = phase20SubaruSuzukiSpecs['crosstrek:2']
  assert.equal(rows.length, 2)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, crosstrek.generations[2], `crosstrek:2:${row.id}`), [])
    assert.equal(availableComparisonSpecs('crosstrek', 2).filter(candidate => candidate.id === row.id).length, 1)
    assert.equal(row.source, 'https://scdam.subaru.jp/20241108/20241108171116crosstrek_specifications.pdf#page=1')
    assert.match(row.sourceCondition, /標準装備値/)
  }
  const [touringAwd, limitedFwd] = rows
  assert.deepEqual([touringAwd.code, touringAwd.drive, touringAwd.weight, touringAwd.fuelEconomy], ['5AA-GUE', 'AWD', 1600, { cycle: 'WLTC', kmPerL: 15.8 }])
  assert.deepEqual([limitedFwd.code, limitedFwd.drive, limitedFwd.weight, limitedFwd.fuelEconomy], ['5AA-GUD', 'FF', 1560, { cycle: 'WLTC', kmPerL: 16.4 }])
  assert.equal(comparableFuelEconomy(touringAwd, limitedFwd).difference, -0.6)
  const old = availableComparisonSpecs('crosstrek', 2).filter(row => !rows.includes(row))
  assert.ok(old.every(row => !rows.some(add => row.id === add.id ||
    [row.code, row.drive, row.weight, row.fuelEconomy?.kmPerL].join('|') === [add.code, add.drive, add.weight, add.fuelEconomy.kmPerL].join('|'))))
})

test('2025 2.4L STI Sport R EX compares the specified standard weight and WLTC cycle', () => {
  const [row] = phase20SubaruSuzukiSpecs['levorg:1']
  assert.deepEqual(validateExactSpec(row, levorg.generations[1], `levorg:1:${row.id}`), [])
  assert.equal(availableComparisonSpecs('levorg', 1).filter(candidate => candidate.id === row.id).length, 1)
  assert.deepEqual([row.code, row.weight, row.fuelEconomy], ['5BA-VNH', 1640, { cycle: 'WLTC', kmPerL: 11.0 }])
  assert.ok(availableComparisonSpecs('levorg', 1).every(candidate => candidate === row || candidate.id !== row.id))
})
