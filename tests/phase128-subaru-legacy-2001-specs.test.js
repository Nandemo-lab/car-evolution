import test from 'node:test'
import assert from 'node:assert/strict'
import { phase128SubaruLegacy2001Specs } from '../src/phase128-subaru-legacy-2001-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2001 LEGACY grades keep body, gearbox and engine-output distinctions without duplicate trims', () => {
  const rows = phase128SubaruLegacy2001Specs['legacy:2']
  assert.equal(rows.length, 12)
  const all = availableComparisonSpecs('legacy', 2)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = spec => [spec.code, spec.length, spec.width, spec.height, spec.seats, spec.weight, spec.drive, spec.turningRadius, spec.powertrain].join('/')
    assert.deepEqual(all.filter(spec => fingerprint(spec) === fingerprint(row)).map(spec => spec.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle stays unavailable')
    assert.match(row.grade, /^2001年5月 (?:Touring Wagon|B4) /)
  }
  assert.equal(rows.filter(row => row.grade.includes('Touring Wagon')).length, 9)
  assert.equal(rows.filter(row => row.grade.includes('B4')).length, 3)
  assert.match(rows.find(row => row.id.endsWith('4502444')).powertrain, /260ps.*4AT/)
  assert.match(rows.find(row => row.id.endsWith('4502445')).powertrain, /280ps.*5MT/)
  assert.equal(rows.some(row => ['4502453', '4502454', '4502442', '4502443', '4502438', '4502439'].some(id => row.id.endsWith(id))), false,
    'numerically duplicate trims and existing exact grades are not re-registered')
})
