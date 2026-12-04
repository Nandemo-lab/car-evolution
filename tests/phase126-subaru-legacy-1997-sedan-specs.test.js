import test from 'node:test'
import assert from 'node:assert/strict'
import { phase126SubaruLegacy1997SedanSpecs } from '../src/phase126-subaru-legacy-1997-sedan-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1997 LEGACY sedan keeps transmission-specific RS output and verified body types', () => {
  const rows = phase126SubaruLegacy1997SedanSpecs['legacy:1']
  assert.equal(rows.length, 10)
  const all = availableComparisonSpecs('legacy', 1)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = spec => [spec.code, spec.length, spec.width, spec.height, spec.seats, spec.weight, spec.drive, spec.turningRadius, spec.powertrain].join('/')
    assert.deepEqual(all.filter(spec => fingerprint(spec) === fingerprint(row)).map(spec => spec.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle stays unavailable')
    assert.match(row.grade, /^1997年9月 Sedan /)
    assert.equal(row.length, 4605)
  }
  assert.match(rows.find(row => row.id.endsWith('4501070')).powertrain, /280ps/)
  assert.match(rows.find(row => row.id.endsWith('4501080')).powertrain, /260ps/)
  assert.equal(rows.find(row => row.id.endsWith('4501070')).turningRadius, 5.6)
  assert.deepEqual(rows.filter(row => row.code === 'E-BD3').map(row => row.weight), [1270, 1240])
  assert.equal(rows.some(row => ['4501058', '4501033', '4501034'].some(id => row.id.endsWith(id))), false,
    'existing GT and duplicate numerical configurations are not re-registered')
})
