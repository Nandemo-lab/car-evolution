import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOwnershipCosts } from '../src/ownership-cost.js'
import { ownershipPeriodLeaders } from '../src/ownership-cost-rankings.js'

const candidate = (key, price, resale3Yen, resale5Yen) => ({
  key, economy: { cycle: 'WLTC', kmPerL: 20 }, powertrain: 'レギュラーガソリン',
  purchaseYen: price, downPaymentYen: price, annualRatePercent: '',
  taxYen: 30000, insuranceYen: 50000, maintenanceYen: 40000,
  resaleYen: { 3: resale3Yen, 5: resale5Yen },
})

test('a change in estimated resale value can reverse the lowest-cost candidate by period', () => {
  const estimate = compareOwnershipCosts({ candidates: [
    candidate('a', 3000000, 2200000, 1300000),
    candidate('b', 2800000, 1800000, 1500000),
    candidate('c', 3400000, 2300000, 1400000),
  ], distanceKm: 10000, yenPerLitre: 170, periodYears: [3, 5] })
  const [three, five] = ownershipPeriodLeaders(estimate.rows)
  assert.deepEqual(three.leaders, [0])
  assert.deepEqual(five.leaders, [1])
  assert.equal(three.nextDifferenceYen, Math.min(...estimate.rows.slice(1).map(row => row.years[0].totalYen)) - estimate.rows[0].years[0].totalYen)
  assert.equal(five.nextDifferenceYen, Math.min(estimate.rows[0].years[1].totalYen, estimate.rows[2].years[1].totalYen) - estimate.rows[1].years[1].totalYen)
})

test('ties and net receipts are ranked without counting a tied candidate as the next cost', () => {
  const rows = [
    { years: [{ year: 3, totalYen: -10000 }, { year: 5, totalYen: 0 }] },
    { years: [{ year: 3, totalYen: -10000 }, { year: 5, totalYen: 0 }] },
    { years: [{ year: 3, totalYen: 5000 }, { year: 5, totalYen: 0 }] },
  ]
  assert.deepEqual(ownershipPeriodLeaders(rows), [
    { year: 3, leaders: [0, 1], nextDifferenceYen: 15000 },
    { year: 5, leaders: [0, 1, 2], nextDifferenceYen: 0 },
  ])
  assert.throws(() => ownershipPeriodLeaders([rows[0], { years: [{ year: 5, totalYen: 1 }] }]), /同じ保有期間/)
})
