import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseRSubaruForesterSk20182020Specs } from '../src/phase-r-subaru-forester-sk-2018-2020-specs.js'

test('2018 gasoline versus 2020 hybrid launch grades keep model, roof and tank differences', () => {
  const [tour18, break18, tour20, break20] = phaseRSubaruForesterSk20182020Specs['forester:4']
  assert.deepEqual([tour18.code, break18.code, tour20.code, break20.code],
    ['5BA-SK9', '5BA-SK9', '5AA-SKE', '5AA-SKE'])
  assert.deepEqual([tour18.height, break18.height, tour20.height, break20.height], [1715, 1730, 1715, 1730])
  assert.deepEqual([tour18.weight, break18.weight, tour20.weight, break20.weight], [1520, 1530, 1620, 1630])
  assert.deepEqual([tour18.fuelEconomy.kmPerL, break18.fuelEconomy.kmPerL,
    tour20.fuelEconomy.kmPerL, break20.fuelEconomy.kmPerL], [14.6, 14.6, 18.6, 18.6])
  assert.match(tour18.sourceCondition, /63L/)
  assert.match(tour20.sourceCondition, /48L/)
  assert.match(tour18.releaseSource, /2018_06_20/)
  assert.match(tour20.releaseSource, /2020_10_22/)
  for (const candidate of [tour18, break18, tour20, break20]) {
    assert.equal(candidate.fuelEconomy.cycle, 'JC08')
    assert.match(candidate.source, /ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=/)
    const registered = availableComparisonSpecs('forester', 4)
    assert.ok(registered.filter(row => row.id === candidate.id).length <= 1)
    assert.equal(registered.some(row => row.id !== candidate.id && row.source === candidate.source), false)
  }
})
