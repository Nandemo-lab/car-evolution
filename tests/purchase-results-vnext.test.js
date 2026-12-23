import test from 'node:test'
import assert from 'node:assert/strict'
import { ownershipOverviewModel, ownershipNetLabel } from '../src/buyer-planning-ui.js'
import { compareOwnershipCosts } from '../src/ownership-cost.js'

const selected = [
  { car: { vehicleName: 'VOXY' }, spec: { grade: 'ZS FF', code: 'ZRR80W' } },
  { car: { vehicleName: 'VOXY' }, spec: { grade: 'ZS 4WD', code: 'ZRR85W' } },
  { car: { vehicleName: 'NOAH' }, spec: { grade: 'Si FF', code: 'ZRR80W' } },
]
const candidate = (key, kmPerL, purchaseYen, resaleYen) => ({
  key, economy: { cycle: 'JC08', kmPerL }, powertrain: 'レギュラーガソリン',
  purchaseYen, downPaymentYen: purchaseYen, annualRatePercent: '',
  taxYen: 30000, insuranceYen: 60000, maintenanceYen: 50000,
  resaleYen,
})

test('ownership overview preserves the order of actual selected grades and every computed same-period total', () => {
  const input = [
    candidate('a', 16, 3000000, { 3: 1800000, 5: 800000 }),
    candidate('b', 14.8, 2800000, { 3: 1200000, 5: 1500000 }),
  ]
  const estimate = compareOwnershipCosts({ candidates: input, distanceKm: 12000, yenPerLitre: 180, periodYears: [3, 5] })
  const snapshot = JSON.stringify(estimate)
  const model = ownershipOverviewModel(estimate.rows, selected.slice(0, 2))
  assert.equal(JSON.stringify(estimate), snapshot, 'no mutation of computed results')
  assert.deepEqual(model.map(period => period.year), [3, 5])
  assert.deepEqual(model.map(period => period.candidates.map(candidate => candidate.totalYen)),
    [0, 1].map(index => estimate.rows.map(row => row.years[index].totalYen)))
  assert.deepEqual(model[0].candidates.map(candidate => candidate.label), [
    '候補1：VOXY ZS FF（ZRR80W）', '候補2：VOXY ZS 4WD（ZRR85W）'])
  assert.deepEqual(model.map(period => period.leaders), [[0], [1]])
  for (const period of model) {
    assert.equal(period.nextDifferenceYen, Math.abs(period.candidates[0].totalYen - period.candidates[1].totalYen))
  }
})

test('overview preserves ties, negative receipts, zero and excludes a tie from the next difference', () => {
  const rows = [
    { years: [{ year: 3, totalYen: -10000 }, { year: 5, totalYen: 0 }] },
    { years: [{ year: 3, totalYen: -10000 }, { year: 5, totalYen: 0 }] },
    { years: [{ year: 3, totalYen: 5000 }, { year: 5, totalYen: 0 }] },
  ]
  const [three, five] = ownershipOverviewModel(rows, selected)
  assert.deepEqual(three.candidates.map(item => item.leading), [true, true, false])
  assert.equal(three.nextDifferenceYen, 15000)
  assert.equal(ownershipNetLabel(three.candidates[0].totalYen), '差引受取10,000円')
  assert.deepEqual(five.leaders, [0, 1, 2])
  assert.equal(five.nextDifferenceYen, 0)
  assert.equal(ownershipNetLabel(five.candidates[0].totalYen), '差引負担0円')
})

test('the overview rejects inconsistent ownership periods, not a fabricated substitute period', () => {
  assert.throws(() => ownershipOverviewModel([
    { years: [{ year: 3, totalYen: 100 }] },
    { years: [{ year: 5, totalYen: 100 }] },
  ], selected.slice(0, 2)), /同じ保有期間/)
})
