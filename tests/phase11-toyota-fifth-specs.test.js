import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11ToyotaFifthSpecs } from '../src/phase11-toyota-fifth-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { fuelCostEligibility } from '../src/vehicle-running-cost.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('eight Toyota grades use distinct official pages and match the published model generation', async () => {
  const rows = Object.values(phase11ToyotaFifthSpecs).flat()
  assert.equal(rows.length, 8)
  assert.equal(new Set(rows.map(row => row.source)).size, rows.length)
  for (const [key, group] of Object.entries(phase11ToyotaFifthSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of group) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], key), [])
      assert.ok(availableComparisonSpecs(slug, +index).some(spec => spec.id === row.id))
    }
  }
})

test('old Vitz drive and transmission reflect the grade-specific catalog, not a generation assumption', () => {
  const first = phase11ToyotaFifthSpecs['yaris:0'][0]
  const second = phase11ToyotaFifthSpecs['yaris:1'][0]
  assert.deepEqual([first.code, first.drive, first.turningRadius, first.powertrain.includes('5MT')],
    ['GH-NCP15', '4WD', 4.3, true])
  assert.deepEqual([second.code, second.drive, second.turningRadius, second.powertrain.includes('4AT')],
    ['CBA-NCP95', '4WD', 4.4, true])
  assert.equal(first.fuelEconomy, undefined)
  assert.equal(second.fuelEconomy, undefined)
})

test('Vellfire historical engine and current electrified seating choices stay distinct', () => {
  const old = phase11ToyotaFifthSpecs['vellfire:0']
  const modern = phase11ToyotaFifthSpecs['vellfire:2']
  assert.deepEqual(old.map(row => [row.code, row.drive, row.seats, row.length]), [
    ['DBA-GGH25W', '4WD', 7, 4850], ['DBA-ANH25W', '4WD', 7, 4865],
  ])
  assert.deepEqual([modern[0].code, modern[0].fuelEconomy, modern[1].code, modern[1].seats],
    ['6AA-AAHH45W', { cycle: 'WLTC', kmPerL: 16.7 }, '6LA-AAHP45W', 6])
  assert.equal(modern[1].fuelEconomy, undefined)
  assert.deepEqual(modern[1].phevWltcFuelEconomy, { cycle: 'WLTC', kmPerL: 16.7 })
  assert.equal(modern[1].source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VELLFIRE_PHEV/202501/10155726/')
  assert.equal(comparableFuelEconomy(modern[0], modern[1]), null)
  assert.match(fuelCostEligibility(modern), /対象外/)
})

test('Alphard six-seat PHEV and four-seat Spacious Lounge do not inherit seven-seat capacity', () => {
  const [phev, spacious] = phase11ToyotaFifthSpecs['alphard:3']
  assert.deepEqual([phev.seats, spacious.seats], [6, 4])
  assert.deepEqual([phev.code, spacious.code], ['6LA-AAHP45W', '6AA-AAHH45W'])
  assert.equal(phev.fuelEconomy, undefined)
  assert.deepEqual(phev.phevWltcFuelEconomy, { cycle: 'WLTC', kmPerL: 16.7 })
  assert.equal(phev.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_PHEV/202501/10155736/')
  assert.equal(comparableFuelEconomy(phev, spacious), null)
  assert.match(fuelCostEligibility([phev, spacious]), /対象外/)
})
