import test from 'node:test'
import assert from 'node:assert/strict'
import { phase127SubaruLegacy1998Specs } from '../src/phase127-subaru-legacy-1998-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1998 LEGACY transition keeps wagon and B4 grade-specific configurations', () => {
  const rows = phase127SubaruLegacy1998Specs['legacy:2']
  assert.equal(rows.length, 11)
  const all = availableComparisonSpecs('legacy', 2)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = spec => [spec.code, spec.length, spec.width, spec.height, spec.seats, spec.weight, spec.drive, spec.turningRadius, spec.powertrain].join('/')
    assert.deepEqual(all.filter(spec => fingerprint(spec) === fingerprint(row)).map(spec => spec.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle stays unavailable')
    assert.match(row.grade, /^1998年(?:6月 Touring Wagon|12月 B4) /)
  }
  assert.equal(rows.filter(row => row.grade.includes('Touring Wagon')).length, 8)
  assert.equal(rows.filter(row => row.grade.includes('B4')).length, 3)
  assert.match(rows.find(row => row.id.endsWith('4501474')).powertrain, /280ps.*5MT/)
  assert.equal(rows.find(row => row.id.endsWith('4501608')).code, 'GF-BHC')
  assert.equal(rows.some(row => ['4501641', '4501657', '4501475', '4501611'].some(id => row.id.endsWith(id))), false,
    'existing rows and duplicate GT-B 4AT numerical configuration are not re-registered')
})
