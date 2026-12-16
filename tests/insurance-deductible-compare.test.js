import test from 'node:test'
import assert from 'node:assert/strict'
import { compareInsuranceDeductibles } from '../src/insurance-deductible-compare.js'

test('two written quotes can reverse their first-year cash order under one covered repair', () => {
  const actual = compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 50000,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 200000 })
  assert.deepEqual(actual.a, { noClaimYen: 70000, ownRepairYen: 50000, firstCoveredRepairYen: 120000 })
  assert.deepEqual(actual.b, { noClaimYen: 50000, ownRepairYen: 100000, firstCoveredRepairYen: 150000 })
  assert.equal(actual.noClaimDifferenceYen, 20000)
  assert.equal(actual.firstCoveredRepairDifferenceYen, -30000)
})

test('repair below both deductibles is wholly self-funded, and a blank quote is not zero', () => {
  const actual = compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 50000,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000 })
  assert.equal(actual.a.ownRepairYen, 30000)
  assert.equal(actual.b.ownRepairYen, 30000)
  assert.throws(() => compareInsuranceDeductibles({ premiumAYen: '', deductibleAYen: 0,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000 }), RangeError)
  assert.throws(() => compareInsuranceDeductibles({ premiumAYen: 70000, deductibleAYen: 0,
    premiumBYen: 50000, deductibleBYen: 100000, repairYen: 30000.5 }), RangeError)
})

test('cash available at repair is tested against deductible, without charging annual premium twice', () => {
  const quote = { premiumAYen: 70000, deductibleAYen: 50000, premiumBYen: 50000, deductibleBYen: 100000, repairYen: 200000 }
  const result = compareInsuranceDeductibles({ ...quote, repairCashYen: '60000' })
  assert.equal(result.aRepairCashGapYen, 0)
  assert.equal(result.bRepairCashGapYen, 40000)
  assert.equal(result.firstCoveredRepairDifferenceYen, -30000)
  assert.equal(compareInsuranceDeductibles({ ...quote, repairCashYen: '' }).repairCashYen, undefined)
  assert.throws(() => compareInsuranceDeductibles({ ...quote, repairCashYen: '-1' }), RangeError)
})
