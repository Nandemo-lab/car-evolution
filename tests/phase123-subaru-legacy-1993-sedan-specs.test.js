import test from 'node:test'
import assert from 'node:assert/strict'
import { phase123SubaruLegacy1993SedanSpecs } from '../src/phase123-subaru-legacy-1993-sedan-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1993 LEGACY sedan catalog separates the SOHC, DOHC and twin-turbo drivetrains', () => {
  const rows = phase123SubaruLegacy1993SedanSpecs['legacy:1']
  assert.equal(rows.length, 12)
  const all = availableComparisonSpecs('legacy', 1)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive, x.turningRadius, x.powertrain].join('/')
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle is not registered')
    assert.match(row.grade, /^1993年10月 Sedan /)
  }
  assert.equal(rows.some(x => ['4502084','4502075','4502088'].some(id => x.id.endsWith(id))), false,
    'same numerical drivetrain and body configurations are not duplicated')
  assert.equal(rows.find(x => x.id.endsWith('4502092')).turningRadius, 5.5)
  assert.equal(rows.find(x => x.id.endsWith('4502091')).turningRadius, 5.4)
})
