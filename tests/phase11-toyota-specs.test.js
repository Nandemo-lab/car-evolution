import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11ToyotaSpecs } from '../src/phase11-toyota-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { fuelCostEligibility } from '../src/vehicle-running-cost.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('twenty-four Toyota grade records use unique official catalog pages and their matching generations', async () => {
  const all = Object.values(phase11ToyotaSpecs).flat()
  assert.equal(all.length, 24)
  assert.equal(new Set(all.map(row => row.source)).size, all.length)
  for (const [key, rows] of Object.entries(phase11ToyotaSpecs)) {
    const [slug, generationIndex] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[+generationIndex], `${key}:${row.id}`), [])
      assert.ok(availableComparisonSpecs(slug, +generationIndex).some(spec => spec.id === row.id))
    }
  }
})

test('Prius 2000 and 2002 economy stays in the old mode; Touring tires and G’s dimensions differ', () => {
  const [first, improved] = phase11ToyotaSpecs['prius:0']
  const touring = phase11ToyotaSpecs['prius:1'][0]
  const gs = phase11ToyotaSpecs['prius:2'][1]
  assert.deepEqual([first.fuelEconomy, improved.fuelEconomy], [
    { cycle: '10・15', kmPerL: 29 }, { cycle: '10・15', kmPerL: 31 },
  ])
  assert.equal(touring.fuelEconomy.kmPerL, 30)
  assert.equal(gs.fuelEconomy, undefined)
  assert.deepEqual([gs.length, gs.width, gs.height], [4515, 1745, 1475])
  assert.match(fuelCostEligibility([first, improved]), /旧10・15/)
  assert.equal(comparableFuelEconomy(first, availableComparisonSpecs('prius', 2)[0]), null)
})

test('Harrier E-Four and Alphard 4WD seven seat grades keep distinct type and capacity', () => {
  const [gas, v6, hybrid] = phase11ToyotaSpecs['harrier:1']
  const [eight, seven] = phase11ToyotaSpecs['alphard:1']
  assert.deepEqual([gas.code, gas.drive, hybrid.code, hybrid.drive],
    ['UA-ACU30W', 'FF', 'DAA-MHU38W', '4WD'])
  assert.equal(v6.code, 'DBA-GSU35W')
  assert.deepEqual([eight.code, eight.seats, seven.code, seven.seats],
    ['DBA-GGH20W', 8, 'DBA-GGH25W', 7])
  assert.deepEqual(eight.fuelEconomy, { cycle: '10・15', kmPerL: 9.5 })
  assert.deepEqual(seven.fuelEconomy, { cycle: '10・15', kmPerL: 9.1 })
  assert.deepEqual([phase11ToyotaSpecs['alphard:0'][1].code, phase11ToyotaSpecs['alphard:0'][1].seats], ['TA-MNH10W', 7])
})

test('third generation Prius L records its JC08 value separately from the historic 10・15 figure', () => {
  const priusL = phase11ToyotaSpecs['prius:2'][0]
  assert.deepEqual(priusL.fuelEconomy, { cycle: 'JC08', kmPerL: 32.6 })
  assert.equal(priusL.weight, 1310)
  assert.equal(comparableFuelEconomy(phase11ToyotaSpecs['prius:0'][0], priusL), null)
})

test('first Harrier engine and drive, seven seat minivans, and Sienta six seat 4WD stay distinct', () => {
  const [harrierFF, harrierAWD] = phase11ToyotaSpecs['harrier:0']
  assert.deepEqual([harrierFF.code, harrierFF.weight, harrierAWD.code, harrierAWD.weight],
    ['GF-SXU10W', 1590, 'GF-SXU15W', 1680])
  assert.equal(harrierFF.fuelEconomy, undefined) // Toyota's legacy page combines 10 and 10・15 cycles.
  const noah = phase11ToyotaSpecs['noah:1'][0]
  const voxy = phase11ToyotaSpecs['voxy:1'].find(row => row.id === 'toyota-201004-voxy-zs-4wd-seven')
  assert.deepEqual([noah.seats, voxy.seats, noah.drive, voxy.drive], [7, 7, '4WD', '4WD'])
  assert.deepEqual([noah.fuelEconomy, voxy.fuelEconomy], [
    { cycle: 'JC08', kmPerL: 13 }, { cycle: 'JC08', kmPerL: 12.4 },
  ])
  const [six, five] = phase11ToyotaSpecs['sienta:1']
  assert.deepEqual([six.code, six.seats, five.code, five.seats],
    ['DBA-NCP175G', 6, 'DBA-NSP170G', 5])
  assert.deepEqual([six.fuelEconomy.kmPerL, five.fuelEconomy.kmPerL], [15.4, 20.2])
  const alphardAWD = phase11ToyotaSpecs['alphard:0'][0]
  const alphardFF = phase11ToyotaSpecs['alphard:0'][1]
  assert.deepEqual([alphardAWD.code, alphardAWD.length, alphardFF.code, alphardFF.length],
    ['TA-MNH15W', 4845, 'TA-MNH10W', 4865])
})

test('NOAH YY and VOXY TRANS-X two-row five seat versions are selectable independently', () => {
  const noah = phase11ToyotaSpecs['noah:0'][0]
  const voxy = phase11ToyotaSpecs['voxy:0'][0]
  const newerVoxy = phase11ToyotaSpecs['voxy:1'][0]
  assert.equal(noah.seats, 5)
  assert.equal(voxy.seats, 5)
  assert.notEqual(noah.source, voxy.source)
  assert.equal(newerVoxy.seats, 5)
  assert.deepEqual([voxy.code, voxy.drive, newerVoxy.code, newerVoxy.drive],
    ['CBA-AZR65G', '4WD', 'DBA-ZRR70G', 'FF'])
  for (const row of [noah, voxy, newerVoxy]) assert.equal(row.fuelEconomy, undefined)
})

test('Sienta DICE facelift and Harrier hybrid generations use exact powertrain conditions', () => {
  const dice = phase11ToyotaSpecs['sienta:0'][0]
  assert.deepEqual([dice.code, dice.length, dice.fuelEconomy],
    ['DBA-NCP81G', 4120, { cycle: 'JC08', kmPerL: 17.2 }])
  const hybrid = phase11ToyotaSpecs['harrier:2'][0]
  assert.deepEqual([hybrid.code, hybrid.drive, hybrid.fuelEconomy],
    ['DAA-AVU65W', '4WD', { cycle: 'JC08', kmPerL: 21.4 }])
  const phev = phase11ToyotaSpecs['harrier:3'][0]
  assert.deepEqual([phev.code, phev.drive, phev.fuelEconomy], ['6LA-AXUP85', '4WD', undefined])
  assert.match(fuelCostEligibility([hybrid, phev]), /対象外/)
})
