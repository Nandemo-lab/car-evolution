import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11AltSpecs } from '../src/phase11-alt-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { auditPhase11AltSpecs } from '../scripts/audit-phase11-alt-specs.mjs'

test('sixteen official grade columns are distinct and available to comparison', async () => {
  assert.deepEqual(await auditPhase11AltSpecs(), { checked: 16, failures: [] })
  const gear = phase11AltSpecs['spacia:2']
  assert.deepEqual(gear.map(row => row.code), ['5AA-MK94S', '5AA-MK94S', '4AA-MK54S', '4AA-MK54S'])
  assert.deepEqual(gear.map(row => row.weight), [900, 950, 910, 960])
  assert.ok(gear.every(row => /マイルドハイブリッド/.test(row.powertrain)))
  assert.ok(gear.every(row => !/シリーズ式|EV/.test(row.powertrain)))
  assert.deepEqual(comparableFuelEconomy(gear[0], gear[2]), { cycle: 'WLTC', difference: 2 })
  assert.ok(availableComparisonSpecs('spacia', 2).some(row => row.id === gear[3].id))
})

test('CX-5 four-wheel drive, G e-4ORCE, and gasoline Serena preserve distinct drivetrain and fuel cycles', () => {
  const [s, l, s4, l4] = phase11AltSpecs['cx-5:1']
  assert.deepEqual([s4.weight - s.weight, l4.weight - l.weight], [70, 70])
  assert.deepEqual(comparableFuelEconomy(s, s4), { cycle: 'WLTC', difference: 1 })
  const [g, g4] = phase11AltSpecs['kicks:1']
  assert.equal(g4.weight - g.weight, 110)
  assert.equal(comparableFuelEconomy(g, g4).difference, 3.3)
  const [ePower, gasoline] = phase11AltSpecs['serena:5']
  assert.deepEqual([gasoline.code, gasoline.seats, gasoline.fuelEconomy.cycle], ['5BA-FC28', 8, 'WLTC'])
  assert.equal(comparableFuelEconomy(ePower, gasoline).difference, 6.3)
  const [turbo] = phase11AltSpecs['roox:1']
  assert.deepEqual([turbo.code, turbo.drive, turbo.weight, turbo.fuelEconomy.kmPerL], ['4BA-BB2A', 'FF', 980, 19.3])
})

test('N-ONE 2025 RS manual and Premium Tourer CVT keep the changed support conditions', () => {
  const [rs, premium, four] = phase11AltSpecs['n-one:1']
  assert.match(rs.powertrain, /6MT$/)
  assert.match(premium.powertrain, /CVT$/)
  assert.equal(rs.weight, 840)
  assert.equal(four.height - premium.height, 25)
  assert.equal(comparableFuelEconomy(premium, four).difference, 2.1)
  assert.ok(availableComparisonSpecs('n-one', 1).some(row => row.id === rs.id))
})

test('CX-5 S/L roof condition, Serena eight-seat body and Kicks G hold their own maker columns', () => {
  const [s, l] = phase11AltSpecs['cx-5:1']
  assert.equal(l.weight - s.weight, 30)
  assert.match(l.sourceColumn, /no panoramic roof/)
  const highway = phase11AltSpecs['serena:5'][0]
  const luxion = availableComparisonSpecs('serena', 5).find(row => row.id === 'nissan-202304-serena-epower-luxion-ff-seven')
  assert.deepEqual([highway.seats, highway.code, highway.weight], [8, '6AA-GFC28', 1810])
  assert.equal(luxion.seats, 7)
  assert.equal(comparableFuelEconomy(highway, luxion).difference, .9)
  const kicks = phase11AltSpecs['kicks:1'][0]
  const x = availableComparisonSpecs('kicks', 1).find(row => row.id === 'nissan-202606-kicks-x-simple-ff')
  assert.equal(kicks.weight - x.weight, 50)
  assert.equal(comparableFuelEconomy(x, kicks).difference, 2.3)
  assert.match(kicks.powertrain, /シリーズ式e-POWER/)
})
