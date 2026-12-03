import test from 'node:test'
import assert from 'node:assert/strict'
import { phase124SubaruLegacy1993WagonSpecs } from '../src/phase124-subaru-legacy-1993-wagon-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1993 LEGACY Touring Wagon grades retain the air suspension, 2.2L and twin turbo choices', () => {
  const rows = phase124SubaruLegacy1993WagonSpecs['legacy:1']
  assert.equal(rows.length, 11)
  const all = availableComparisonSpecs('legacy', 1)
  assert.equal(new Set(rows.map(x => x.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive, x.turningRadius, x.powertrain].join('/')
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle is not registered')
  }
  assert.match(rows.find(x => x.id.endsWith('4502080')).grade, /2\.212L.*エアサス|エアサス.*2\.212L/)
  assert.equal(rows.find(x => x.id.endsWith('4502062')).turningRadius, 5.4)
  assert.equal(rows.some(x => ['4502071','4502063'].some(id => x.id.endsWith(id))), false,
    'previously registered manufacturer grade pages are not reused')
  assert.equal(rows.some(x => ['4502064','4502065','4502068','4502069'].some(id => x.id.endsWith(id))), false,
    'numerically duplicate TS and B-spec configurations are not re-registered')
})
