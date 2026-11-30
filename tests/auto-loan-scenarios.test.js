import test from 'node:test'
import assert from 'node:assert/strict'
import { compareAutoLoanTerms } from '../src/auto-loan-scenarios.js'

test('same actual borrowed principal yields 3/5/10 year monthly payment and total interest', () => {
  const { principalMan, terms } = compareAutoLoanTerms({ purchaseMan: 250, downMan: 100, annualRatePercent: 2 })
  assert.equal(principalMan, 150)
  assert.deepEqual(terms.map(item => item.months), [36, 60, 120])
  assert.ok(terms[0].regularPayment > terms[1].regularPayment)
  assert.ok(terms[2].interest > terms[1].interest && terms[1].interest > terms[0].interest)
})

test('unknown or excessive down payment does not silently become a zero loan', () => {
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: '', downMan: 0, annualRatePercent: 2 }))
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: 250, downMan: 250, annualRatePercent: 2 }))
})
