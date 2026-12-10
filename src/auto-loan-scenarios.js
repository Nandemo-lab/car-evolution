import { estimateAutoLoan, estimateAutoLoanYen, loanPositionAtMonth } from './auto-loan-estimate.js'

const termsFor = (principalYen, annualRatePercent) => {
  if (annualRatePercent === '' || annualRatePercent == null || !Number.isFinite(Number(annualRatePercent)) ||
      Number(annualRatePercent) < 0 || Number(annualRatePercent) > 30) throw new RangeError('年利を確認してください')
  const terms = [], unavailableMonths = []
  for (const months of [36, 60, 120]) {
    try { terms.push({ months, ...estimateAutoLoanYen({ principalYen, annualRatePercent, months }) }) }
    catch (error) {
      if (!(error instanceof RangeError)) throw error
      unavailableMonths.push(months)
    }
  }
  return { terms, unavailableMonths }
}

// A saved down payment cannot create a purchase-total calculation without
// its matching price. In that case the visitor can still enter a principal.
export function loanInputMode({ purchaseMan }) {
  return purchaseMan !== '' && purchaseMan != null ? 'purchase' : 'principal'
}

export function compareAutoLoanTerms({ purchaseMan, downMan, annualRatePercent }) {
  const price = Number(purchaseMan), down = Number(downMan)
  const priceYen = Math.round(price * 10000), downYen = Math.round(down * 10000)
  if ([purchaseMan, downMan].some(value => value === '' || value == null) ||
    !Number.isFinite(price) || !Number.isFinite(down) || price <= 0 || price > 10000 || down < 0 || down >= price ||
    Math.abs(price * 10000 - priceYen) > 1e-6 ||
    Math.abs(down * 10000 - downYen) > 1e-6) throw new RangeError('支払総額と頭金は1円単位までで、借入額が残る条件を入力してください')
  const principalYen = priceYen - downYen
  return { principalMan: principalYen / 10000, principalYen, ...termsFor(principalYen, annualRatePercent) }
}

// A visitor with only an actual loan quote can compare the same principal
// across durations. No purchase price or down payment is inferred from it.
export function compareAutoLoanPrincipalTerms({ principalMan, annualRatePercent }) {
  // A selected short loan can be valid even if a 36-month reference term
  // cannot amortize a small exact-yen principal.
  estimateAutoLoan({ principalMan, annualRatePercent, months: 1 })
  const principalYen = Math.round(Number(principalMan) * 10000)
  return { principalMan: Number(principalMan), principalYen, ...termsFor(principalYen, annualRatePercent) }
}

// A household supplied payment ceiling is compared with both regular and
// final installments. It is not used to infer a safe borrowing amount.
export function assessLoanPaymentCap(schedule, rawCapYen) {
  if (rawCapYen === undefined || rawCapYen === null || String(rawCapYen).trim() === '') return null
  if ((typeof rawCapYen !== 'string' && typeof rawCapYen !== 'number') || !/^\d+$/.test(String(rawCapYen).trim())) {
    throw new RangeError('毎月の返済に使える額を円単位で入力してください')
  }
  const capYen = Number(rawCapYen)
  if (!Number.isSafeInteger(capYen) || capYen > 100000000) throw new RangeError('毎月の返済に使える額は0〜1億円で入力してください')
  const requiredMonthlyYen = Math.max(schedule.regularPayment, schedule.finalPayment)
  return { capYen, requiredMonthlyYen, shortfallYen: Math.max(0, requiredMonthlyYen - capYen) }
}

// The loan tool can show what is actually outstanding on a sale date without
// pretending that the whole scheduled interest is owed after early payoff.
// An optional visitor quote makes the payoff shortage or remainder explicit;
// no future sale price is inferred.
export function loanSaleSnapshot({ principalYen, annualRatePercent, months, saleAfterMonths, salePriceMan, payoffFeeMan }) {
  const hasSalePrice = salePriceMan != null && String(salePriceMan).trim() !== ''
  const hasPayoffFee = payoffFeeMan != null && String(payoffFeeMan).trim() !== ''
  if (saleAfterMonths == null || saleAfterMonths === '') {
    if (hasSalePrice || hasPayoffFee) throw new RangeError('売却想定額や一括返済費用を使う場合は売却時点も入力してください')
    return null
  }
  const elapsedMonths = Number(saleAfterMonths)
  if (!Number.isInteger(elapsedMonths) || elapsedMonths < 1 || elapsedMonths > 180) {
    throw new RangeError('売却時点は1〜180か月の整数で入力してください')
  }
  const position = loanPositionAtMonth({ principalYen, annualRatePercent, months, elapsedMonths })
  let payoffFeeYen = 0
  if (hasPayoffFee) {
    if (typeof payoffFeeMan !== 'string' && typeof payoffFeeMan !== 'number') {
      throw new RangeError('一括返済費用は0〜10000万円を1円単位で入力してください')
    }
    const payoffFee = Number(payoffFeeMan)
    payoffFeeYen = Math.round(payoffFee * 10000)
    if (!Number.isFinite(payoffFee) || payoffFee < 0 || payoffFee > 10000 ||
        Math.abs(payoffFee * 10000 - payoffFeeYen) > 1e-6) {
      throw new RangeError('一括返済費用は0〜10000万円を1円単位で入力してください')
    }
  }
  const totalPayoffYen = position.balanceYen + payoffFeeYen
  if (!hasSalePrice) return { elapsedMonths, ...position, payoffFeeYen, totalPayoffYen }
  if (typeof salePriceMan !== 'string' && typeof salePriceMan !== 'number') {
    throw new RangeError('売却想定額は0〜10000万円を1円単位で入力してください')
  }
  const salePrice = Number(salePriceMan)
  const salePriceYen = Math.round(salePrice * 10000)
  if (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > 10000 ||
      Math.abs(salePrice * 10000 - salePriceYen) > 1e-6) {
    throw new RangeError('売却想定額は0〜10000万円を1円単位で入力してください')
  }
  return { elapsedMonths, ...position, payoffFeeYen, totalPayoffYen, salePriceYen,
    settlementShortfallYen: Math.max(0, totalPayoffYen - salePriceYen),
    saleProceedsAfterLoanYen: Math.max(0, salePriceYen - totalPayoffYen) }
}
