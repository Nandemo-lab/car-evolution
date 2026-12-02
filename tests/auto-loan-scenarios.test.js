import test from 'node:test'
import assert from 'node:assert/strict'
import { compareAutoLoanTerms, compareAutoLoanPrincipalTerms, loanInputMode } from '../src/auto-loan-scenarios.js'

test('an orphaned saved down payment cannot disable principal-only estimation', () => {
  assert.equal(loanInputMode({ purchaseMan: '', downMan: '50.0123' }), 'principal')
  assert.equal(loanInputMode({ purchaseMan: '250.0123', downMan: '50.0123' }), 'purchase')
  assert.equal(loanInputMode({ purchaseMan: undefined, downMan: '50' }), 'principal')
})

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

test('a session purchase price in exact yen retains all digits through loan comparison', () => {
  const result = compareAutoLoanTerms({ purchaseMan: '250.0123', downMan: '50.0123', annualRatePercent: '2.5' })
  assert.equal(result.principalYen, 2000000)
  assert.equal(result.terms[0].total - result.terms[0].interest, 2000000)
  const odd = compareAutoLoanTerms({ purchaseMan: '250.0123', downMan: '50', annualRatePercent: '2.5' })
  assert.equal(odd.principalYen, 2000123)
  assert.equal(odd.terms[1].total - odd.terms[1].interest, 2000123)
  assert.throws(() => compareAutoLoanTerms({ purchaseMan: '250.01234', downMan: '50', annualRatePercent: '2.5' }))
})

test('an actual principal alone compares repayment durations without inventing a purchase total', () => {
  const fromPrincipal = compareAutoLoanPrincipalTerms({ principalMan: '150', annualRatePercent: '2' })
  const fromPurchase = compareAutoLoanTerms({ purchaseMan: '250', downMan: '100', annualRatePercent: '2' })
  assert.equal(fromPrincipal.principalYen, 1500000)
  assert.deepEqual(fromPrincipal.terms, fromPurchase.terms)
  assert.deepEqual(fromPrincipal.terms.map(term => term.months), [36, 60, 120])
  assert.ok(fromPrincipal.terms[0].regularPayment > fromPrincipal.terms[2].regularPayment)
  assert.ok(fromPrincipal.terms[0].interest < fromPrincipal.terms[2].interest)
})

test('principal-only comparisons reject blank, fractional-0.1-man, and invalid rates', () => {
  for (const principalMan of ['', '0', '0.01', '10000.1']) {
    assert.throws(() => compareAutoLoanPrincipalTerms({ principalMan, annualRatePercent: '2' }), RangeError)
  }
  assert.throws(() => compareAutoLoanPrincipalTerms({ principalMan: '100', annualRatePercent: '' }), RangeError)
})
