import test from 'node:test'
import assert from 'node:assert/strict'
import { createOfferLoanLink } from '../src/offer-loan-link.js'

test('editing a transferred offer invalidates its loan draft exactly once', () => {
  const link = createOfferLoanLink()
  assert.equal(link.offerEdited(), false)
  link.transferred()
  link.loanEdited('annualRatePercent')
  link.loanEdited('months')
  assert.equal(link.offerEdited(), true, 'a new rate or term still relies on the transferred quote')
  assert.equal(link.offerEdited(), false, 'an unrelated later edit does not clear a new loan')
})

test('an independently entered principal or purchase total is not erased by a later offer edit', () => {
  for (const name of ['principalMan', 'purchaseMan', 'downMan']) {
    const link = createOfferLoanLink()
    link.transferred()
    assert.equal(link.loanEdited(name), name !== 'principalMan', name)
    assert.equal(link.offerEdited(), false, name)
    link.transferred()
    assert.equal(link.offerEdited(), true, 'a fresh transfer restores the quote dependency')
  }
})

test('switching from transferred principal to purchase price clears the disabled draft before price can be emptied', () => {
  const link = createOfferLoanLink()
  link.transferred()
  assert.equal(link.loanEdited('purchaseMan'), true, 'the old principal must be cleared before switching modes')
  assert.equal(link.loanEdited('purchaseMan'), false, 'clearing the entered price cannot reactivate the transferred amount')
  assert.equal(link.offerEdited(), false, 'the independent purchase amount no longer depends on the old quote')
})
