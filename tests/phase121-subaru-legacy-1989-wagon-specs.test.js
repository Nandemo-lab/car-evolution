import test from 'node:test'
import assert from 'node:assert/strict'
import { phase121SubaruLegacy1989WagonSpecs } from '../src/phase121-subaru-legacy-1989-wagon-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('1989 LEGACY wagon grades keep body, air suspension, transmission and 4WD mode separate', () => {
  const rows = phase121SubaruLegacy1989WagonSpecs['legacy:0']
  assert.equal(rows.length, 9)
  const all = availableComparisonSpecs('legacy', 0)
  for (const row of rows) {
    const fingerprint = x => [x.code, x.length, x.width, x.height, x.seats, x.weight, x.drive].join('/')
    assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.fuelEconomy, undefined, 'unlabeled 10/10-15 old catalog cycle stays undisplayed')
    assert.match(row.grade, /^1989年2月 Touring Wagon /)
  }
  assert.match(rows.find(x => x.id.endsWith('4501599')).grade, /パートタイム4WD/)
})
