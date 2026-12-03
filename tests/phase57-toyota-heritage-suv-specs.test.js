import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase57ToyotaHeritageSuvSpecs } from '../src/phase57-toyota-heritage-suv-specs.js'

test('Toyota heritage SUVs have distinct measured grade configurations', () => {
  const fingerprint = x => [x.code, x.length, x.width, x.height, x.wheelbase,
    x.weight, x.seats, x.drive].join('/')
  for (const [key, slug, generation, count] of [['harrier:1', 'harrier', 1, 14], ['rav4:4', 'rav4', 4, 3]]) {
    const rows = phase57ToyotaHeritageSuvSpecs[key]
    assert.equal(rows.length, count)
    const all = availableComparisonSpecs(slug, generation)
    for (const row of rows) {
      assert.deepEqual(all.filter(x => fingerprint(x) === fingerprint(row)).map(x => x.id), [row.id])
      assert.match(row.source, /toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-(?:HARRIER(?:_HYBRID)?|RAV4)\/20(?:03|04|05|08)\d{2}\/\d+\/$/)
      assert.equal(row.fuelEconomy.cycle, '10・15')
    }
  }
})
