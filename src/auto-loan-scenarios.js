import { estimateAutoLoanYen } from './auto-loan-estimate.js'

// A saved down payment cannot create a purchase-total calculation without
// its matching price. In that case the visitor can still enter a principal.
export function loanInputMode({ purchaseMan }) {
  return purchaseMan !== '' && purchaseMan != null ? 'purchase' : 'principal'
}

export function compareAutoLoanTerms({ purchaseMan, downMan, annualRatePercent }) {
  const price = Number(purchaseMan), down = Number(downMan)
  const priceYen = Math.round(price * 10000), downYen = Math.round(down * 10000)
  if ([purchaseMan, downMan, annualRatePercent].some(value => value === '' || value == null) ||
    !Number.isFinite(price) || !Number.isFinite(down) || price <= 0 || price > 10000 || down < 0 || down >= price ||
    Math.abs(price * 10000 - priceYen) > 1e-6 ||
    Math.abs(down * 10000 - downYen) > 1e-6) throw new RangeError('支払総額と頭金は1円単位までで、借入額が残る条件を入力してください')
  const principalYen = priceYen - downYen
  return { principalMan: principalYen / 10000, principalYen, terms: [36, 60, 120].map(months => ({ months,
    ...estimateAutoLoanYen({ principalYen, annualRatePercent, months }) })) }
}
