import test from 'node:test'
import assert from 'node:assert/strict'
import { phase125SubaruLegacy1996WagonSpecs } from '../src/phase125-subaru-legacy-1996-wagon-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1996 LEGACY wagon facelift preserves GT-B output and turning-radius differences', () => {
  const rows = phase125SubaruLegacy1996WagonSpecs['legacy:1']
  assert.equal(rows.length, 16)
  const all = availableComparisonSpecs('legacy', 1)
  assert.equal(new Set(rows.map(x => x.source)).size, rows.length)
  for (const row of rows) {
    const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive, x.turningRadius, x.powertrain].join('/')
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'ambiguous old catalog fuel cycle stays unavailable')
    assert.match(row.grade, /^1996年6月 Touring Wagon /)
    assert.equal(row.length, 4680, 'facelift length differs from the 1993 model')
  }
  assert.match(rows.find(x => x.id.endsWith('4501551')).powertrain, /280ps/)
  assert.match(rows.find(x => x.id.endsWith('4501550')).powertrain, /260ps/)
  assert.equal(rows.find(x => x.id.endsWith('4501551')).turningRadius, 5.6)
  assert.equal(rows.find(x => x.id.endsWith('4501565')).turningRadius, 5.4)
  assert.equal(rows.some(x => ['4501586','4501592','4501558'].some(id => x.id.endsWith(id))), false,
    'duplicate numerical configurations and prior manufacturer source are not reused')
})
