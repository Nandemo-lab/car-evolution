import test from 'node:test'
import assert from 'node:assert/strict'
import { phase130SubaruLegacy2006Specs } from '../src/phase130-subaru-legacy-2006-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2006 LEGACY update keeps official body and transmission boundaries', () => {
  const rows = phase130SubaruLegacy2006Specs['legacy:3']
  assert.equal(rows.length, 5)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  const all = availableComparisonSpecs('legacy', 3)
  for (const row of rows) {
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.match(row.releaseSource, /06_05_24\.html$/)
    assert.equal(row.fuelEconomy, undefined)
    assert.match(row.grade, /^2006年5月 (?:Touring Wagon|B4) /)
  }
  assert.equal(rows.filter(row => row.grade.includes('Touring Wagon')).length, 2)
  assert.equal(rows.filter(row => row.grade.includes('B4')).length, 3)
  assert.match(rows.find(row => row.id.endsWith('10033916')).powertrain, /280ps.*6MT/)
  assert.equal(rows.some(row => row.id.endsWith('10033928')), false, 'existing exact spec is not duplicated')
  assert.equal(rows.filter(row => row.grade.includes('2.0i')).every(row => row.powertrain.includes('レギュラー')), true)
})
