import { estimateAutoLoan } from './auto-loan-estimate.js'

export function compareAutoLoanTerms({ purchaseMan, downMan, annualRatePercent }) {
  const price = Number(purchaseMan), down = Number(downMan)
  if ([purchaseMan, downMan, annualRatePercent].some(value => value === '' || value == null) ||
    !Number.isFinite(price) || !Number.isFinite(down) || price <= 0 || price > 10000 || down < 0 || down >= price ||
    !Number.isInteger(Math.round(price * 10)) ||
    Math.abs(price * 10 - Math.round(price * 10)) > 1e-8 ||
    Math.abs(down * 10 - Math.round(down * 10)) > 1e-8) throw new RangeError('支払総額と頭金は0.1万円単位で、借入額が残る条件を入力してください')
  const principalMan = Math.round((price - down) * 10) / 10
  return { principalMan, terms: [36, 60, 120].map(months => ({ months,
    ...estimateAutoLoan({ principalMan, annualRatePercent, months }) })) }
}
