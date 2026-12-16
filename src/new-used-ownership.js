// One shared ownership term. Every yen amount comes from a visitor's written
// quote or explicit planning assumption; no resale price or repair is inferred.
function amount(raw, label) {
  if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).trim() === '' ||
      !/^\d+$/.test(String(raw))) throw new RangeError(`${label}を0円以上の整数で入力してください。`)
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > 100000000) {
    throw new RangeError(`${label}は1億円以下で入力してください。`)
  }
  return value
}

function oneCandidate(input, prefix, label, years) {
  const purchaseYen = amount(input[`${prefix}PurchaseYen`], `${label}の支払総額`)
  const extraYen = amount(input[`${prefix}ExtraYen`], `${label}の別途確定費用`)
  const annualYen = amount(input[`${prefix}AnnualYen`], `${label}の年間費用`)
  const financeYen = amount(input[`${prefix}FinanceYen`], `${label}の借入利息・別途費用`)
  const resaleYen = amount(input[`${prefix}ResaleYen`], `${label}の売却想定額`)
  const saleFeesYen = amount(input[`${prefix}SaleFeesYen`], `${label}の売却時の確定費用`)
  // The loan principal is already in purchaseYen. No down payment or loan
  // principal input is accepted here, and a resale amount is subtracted once.
  const purchaseLessResaleYen = purchaseYen - resaleYen
  return {
    purchaseYen, extraYen, annualYen, financeYen, resaleYen, saleFeesYen,
    resaleNetYen: resaleYen - saleFeesYen,
    purchaseLessResaleYen,
    runningForTermYen: annualYen * years,
    totalYen: purchaseLessResaleYen + extraYen + annualYen * years + financeYen + saleFeesYen,
  }
}

export function compareNewUsedOwnership(input) {
  if (!/^\d+$/.test(String(input?.years ?? '')) || Number(input.years) < 1 || Number(input.years) > 10) {
    throw new RangeError('同じ保有期間を1〜10年の整数で選んでください。')
  }
  const years = Number(input.years)
  const newer = oneCandidate(input, 'new', '新車', years)
  const used = oneCandidate(input, 'used', '中古車', years)
  // Gross resale required to tie when the other candidate and all costs stay fixed.
  // A negative threshold means this candidate is cheaper even with zero gross resale.
  const newBreakEvenResaleYen = newer.totalYen + newer.resaleYen - used.totalYen
  const usedBreakEvenResaleYen = used.totalYen + used.resaleYen - newer.totalYen
  return { years, newer, used, differenceYen: newer.totalYen - used.totalYen,
    newBreakEvenResaleYen, usedBreakEvenResaleYen,
    purchaseDifferenceYen: newer.purchaseYen - used.purchaseYen,
    resaleDifferenceYen: newer.resaleYen - used.resaleYen }
}
