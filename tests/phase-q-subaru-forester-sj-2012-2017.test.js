import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQSubaruForesterSj20122017Specs } from '../src/phase-q-subaru-forester-sj-2012-2017-specs.js'

const rows = phaseQSubaruForesterSj20122017Specs['forester:3']
const sourceId = row => Number(new URL(row.source).searchParams.get('cat_id'))
const byId = id => rows.find(row => sourceId(row) === id)

test('12 dated factory grade sheets add unique, nonduplicated SJ configurations', () => {
  assert.equal(rows.length, 12)
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  const previouslyRegistered = availableComparisonSpecs('forester', 3)
    .filter(row => !rows.some(candidate => candidate.id === row.id))
  const previousSources = new Set(previouslyRegistered.map(row => row.source))
  for (const row of rows) {
    assert.equal(previousSources.has(row.source), false, row.source)
    assert.equal(row.code.startsWith('DBA-SJ'), true)
    assert.equal(row.seats, 5)
    assert.equal(row.drive, '4WD')
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
  }
})

test('2012 launch differentiates EyeSight, MT and turbo instead of treating SJ as one grade', () => {
  assert.equal(byId(10079765).tireSize, '225/55R18')
  assert.equal(byId(10079764).weight, 1480)
  assert.match(byId(10079763).grade, /EyeSightなし.*6MT/)
  assert.equal(byId(10079763).fuelEconomy.kmPerL, 13.4)
  assert.equal(byId(10079761).weight, 1440)
  assert.equal(byId(10079766).code, 'DBA-SJG')
  assert.match(byId(10079766).powertrain, /プレミアム/)
})

test('2017 grade and roof differences can change purchase and parking decisions', () => {
  assert.equal(byId(10109083).height, 1735)
  assert.equal(byId(10109082).height, 1735)
  assert.equal(byId(10109084).height, 1715)
  assert.equal(byId(10109079).length, 4610)
  assert.equal(byId(10109077).weight, 1460)
  assert.match(byId(10109077).grade, /6MT/)
  assert.equal(byId(10109076).fuelEconomy.kmPerL, 16.0)
  assert.equal(byId(10109080).weight, 1610)
  assert.equal(byId(10109080).fuelEconomy.kmPerL, 13.2)
})
