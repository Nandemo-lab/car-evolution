import test from 'node:test'
import assert from 'node:assert/strict'
import { phase129SubaruLegacy2003Specs } from '../src/phase129-subaru-legacy-2003-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2003 LEGACY launch keeps exact wagon and B4 transmission configurations', () => {
  const rows = phase129SubaruLegacy2003Specs['legacy:3']
  assert.equal(rows.length, 11)
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = spec => [spec.code, spec.length, spec.width, spec.height, spec.seats, spec.weight, spec.drive, spec.turningRadius, spec.powertrain].join('/')
    assert.deepEqual(all.filter(spec => fingerprint(spec) === fingerprint(row)).map(spec => spec.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle stays unavailable')
    assert.match(row.grade, /^2003年(?:5月 Touring Wagon|6月 B4) /)
  }
  assert.equal(rows.filter(row => row.grade.includes('Touring Wagon')).length, 6)
  assert.equal(rows.filter(row => row.grade.includes('B4')).length, 5)
  assert.match(rows.find(row => row.id.endsWith('10004566')).powertrain, /260ps.*5AT/)
  assert.match(rows.find(row => row.id.endsWith('10004565')).powertrain, /280ps.*5MT/)
  assert.equal(rows.some(row => ['10004572', '10004571', '10004567', '10004577', '10004576'].some(id => row.id.endsWith(id))), false,
    'duplicate 2.0i and existing exact grades are not re-registered')
})
