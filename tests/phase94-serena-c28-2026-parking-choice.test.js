import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase13SeatDriveThird } from '../src/data/phase13-seat-drive-third.js'
import { phase69SerenaXvPackageGuide } from '../src/data/phase69-serena-xv-package-guide.js'

test('2026 C28 gasoline X parking decision keeps drive and height on the same model-year sheet', () => {
  const guide = phase13SeatDriveThird.find(g => g.slug === 'serena-c28-2026-x-ff-vs-4wd-parking-1900')
  const specs = availableComparisonSpecs('serena', 5)
  const [ff, awd] = [guide.left, guide.right].map(id => specs.find(spec => spec.id === id))
  assert.ok(ff && awd)
  assert.equal(ff.source, awd.source)
  assert.deepEqual([ff.drive, awd.drive, ff.seats, awd.seats], ['FF', '4WD', 8, 8])
  assert.deepEqual([ff.height, awd.height, ff.weight, awd.weight], [1870, 1895, 1670, 1780])
  assert.deepEqual([1900 - ff.height, 1900 - awd.height], [30, 5])
  assert.deepEqual(comparableFuelEconomy(ff, awd), { cycle: 'WLTC', difference: 1.4 })
  assert.equal(phase69SerenaXvPackageGuide.related, `/${guide.slug}.html`)
})
