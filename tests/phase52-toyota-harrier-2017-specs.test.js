import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase52ToyotaHarrier2017Specs } from '../src/phase52-toyota-harrier-2017-specs.js'

test('Toyota 2017 Harrier hybrid, turbo and gas entries are unique against all existing grades', () => {
  const rows = phase52ToyotaHarrier2017Specs['harrier:2']
  assert.equal(rows.length, 10)
  const all = availableComparisonSpecs('harrier', 2)
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const row of rows) {
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /\/car-HARRIER(?:_HYBRID)?\/201706\/\d+\/$/)
    assert.match(row.grade, /^2017年6月 /)
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.equal(row.drive, row.code === 'DAA-AVU65W' || row.code.endsWith('65W') ? '4WD' : 'FF')
  }
  assert.deepEqual(rows.map(x => x.weight), [1810, 1800, 1780, 1770, 1670, 1660, 1730, 1710, 1700, 1640])
})
