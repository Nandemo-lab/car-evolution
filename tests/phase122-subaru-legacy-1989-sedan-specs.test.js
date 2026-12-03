import test from 'node:test'
import assert from 'node:assert/strict'
import { phase122SubaruLegacy1989SedanSpecs } from '../src/phase122-subaru-legacy-1989-sedan-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1989 LEGACY sedan grades keep the verified drivetrain and transmission variants separate', () => {
  const rows = phase122SubaruLegacy1989SedanSpecs['legacy:0']
  assert.equal(rows.length, 17)
  const all = availableComparisonSpecs('legacy', 0)
  assert.equal(new Set(rows.map(x => x.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive, x.turningRadius, x.powertrain].join('/')
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog 10/10-15 cycle must remain undisplayed')
    assert.match(row.grade, /^1989年2月 Sedan /)
  }
  assert.match(rows.find(x => x.id.endsWith('4501038')).grade, /パートタイム4WD/)
  assert.match(rows.find(x => x.id.endsWith('4501037')).powertrain, /ICターボ・プレミアムガソリン/)
  assert.equal(rows.find(x => x.id.endsWith('4501037')).turningRadius, 5.3)
  assert.equal(rows.some(x => x.id.endsWith('4501046')), false, 'Ei duplicates the Mi FF 5MT physical configuration')
})
