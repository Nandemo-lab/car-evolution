import test from 'node:test'
import assert from 'node:assert/strict'
import { compareOwnership } from '../src/ownership-comparison-math.js'
import { formatOwnershipResult } from '../src/ownership-calculator.js'

const base = { distance: 10000, fuelPrice: 180, gasTotal: 2000000, hybridTotal: 2300000,
  gasEconomy: 15, hybridEconomy: 25, holdingYears: 5 }

test('four mileage scenarios reuse the annual fuel formula without purchase/resale', () => {
  const r = compareOwnership({...base, gasResale: 0, hybridResale: 900000})
  assert.equal(r.mileage.includeAnnualCosts, false)
  assert.equal(r.mileage.excludesPurchaseAndResale, true)
  assert.deepEqual(r.mileage.rows.map(x => x.distance), [5000, 10000, 15000, 20000])
  assert.deepEqual(r.mileage.rows[1], {distance:10000, first:120000, second:72000, gap:-48000})
  assert.equal(r.mileage.rows[3].gap, -96000)
})
test('both user-entered non-fuel costs are needed to compare annual expenses', () => {
  const r = compareOwnership({...base, gasNonFuelAnnual: 50000, hybridNonFuelAnnual: 80000})
  assert.equal(r.mileage.includeAnnualCosts, true)
  assert.deepEqual(r.mileage.rows[1], {distance:10000, first:170000, second:152000, gap:-18000})
  const partial = compareOwnership({...base, gasNonFuelAnnual: 50000})
  assert.equal(partial.mileage.includeAnnualCosts, false)
  assert.equal(partial.mileage.rows[1].first, 120000)
})
test('user-facing scope and labels distinguish mileage assumptions from actual cost estimates', () => {
  const result = formatOwnershipResult(base, {first:'A', second:'B'})
  assert.match(result, /年間走行距離別の年額試算（購入費・売却額を除く）：燃料費のみ（未入力の費用は含めない）/)
  assert.match(result, /年10,000km：A120,000円、B72,000円/)
  assert.match(result, /距離によって整備費等も変わる/)
  assert.match(formatOwnershipResult({...base,gasNonFuelAnnual:50000, hybridNonFuelAnnual:80000}), /燃料費＋入力した燃料以外の年額費用/)
})
