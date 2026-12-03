import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11ToyotaSixthSpecs } from '../src/phase11-toyota-sixth-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('eight extra Toyota grade pages are distinct and valid for their generation', async () => {
  const all = Object.values(phase11ToyotaSixthSpecs).flat()
  assert.equal(all.length, 8)
  assert.equal(new Set(all.map(item => item.source)).size, all.length)
  for (const [key, rows] of Object.entries(phase11ToyotaSixthSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], key), [])
      assert.ok(availableComparisonSpecs(slug, +index).some(spec => spec.id === row.id))
    }
  }
})

test('Vitz RS five-door 1.5 and DICE 4WD keep their actual type and dimensions', () => {
  const rs = phase11ToyotaSixthSpecs['yaris:0'][0]
  assert.deepEqual([rs.code, rs.length, rs.height, rs.turningRadius], ['TA-NCP13', 3630, 1485, 5.3])
  assert.match(rs.grade, /5ドア/)
  const dice = phase11ToyotaSixthSpecs['sienta:0'][0]
  assert.deepEqual([dice.code, dice.drive, dice.height, dice.fuelEconomy],
    ['DBA-NCP85G', '4WD', 1680, { cycle: 'JC08', kmPerL: 13.2 }])
})

test('Alphard 2.4 AWD and early hybrid eight-seat columns stay tied to each generation', () => {
  const first = phase11ToyotaSixthSpecs['alphard:0'][0]
  const second = phase11ToyotaSixthSpecs['alphard:1'][0]
  const third = phase11ToyotaSixthSpecs['alphard:2'][0]
  assert.deepEqual([first.code, second.code, third.code], ['DBA-ANH15W', 'DBA-ANH25W', 'DAA-AYH30W'])
  assert.deepEqual([first.seats, second.seats, third.seats], [8, 8, 8])
  assert.deepEqual(first.fuelEconomy, { cycle: '10・15', kmPerL: 9.4 })
  assert.deepEqual(second.fuelEconomy, { cycle: '10・15', kmPerL: 11.4 })
  assert.deepEqual(third.fuelEconomy, { cycle: 'JC08', kmPerL: 19.4 })
})

test('Vellfire AWD 2.4/3.5 and seven-seat hybrid are not interchangeable', () => {
  const [small, large] = phase11ToyotaSixthSpecs['vellfire:0']
  const hybrid = phase11ToyotaSixthSpecs['vellfire:1'][0]
  assert.deepEqual([small.code, large.code, hybrid.code], ['DBA-ANH25W', 'DBA-GGH25W', 'DAA-AYH30W'])
  assert.deepEqual([small.weight, large.weight, hybrid.weight], [1950, 2010, 2140])
  assert.deepEqual([small.seats, large.seats, hybrid.seats], [8, 8, 7])
  assert.equal(hybrid.fuelEconomy.cycle, 'JC08')
})
