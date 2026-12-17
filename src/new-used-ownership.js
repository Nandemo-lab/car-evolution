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

// With all other costs and the opposing candidate fixed, report the largest
// whole-yen annual running cost that does not exceed the other total. A
// fractional equality is not reported as an exact yen-valued tie.
function annualCostBoundary(candidate, alternative, years) {
  const roomYen = alternative.totalYen - (candidate.totalYen - candidate.runningForTermYen)
  if (roomYen < 0) return { status: 'costlier-even-at-zero', maxAnnualYen: null, equalAnnualYen: null }
  const maxAnnualYen = Math.floor(roomYen / years)
  if(maxAnnualYen > 100000000) return { status: 'within-entire-input-range', maxAnnualYen: 100000000, equalAnnualYen: null }
  return { status:'bounded', maxAnnualYen, equalAnnualYen:roomYen % years === 0 ? maxAnnualYen : null }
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
  const differenceYen = newer.totalYen - used.totalYen
  // Not an estimated repair bill: if all existing inputs are fixed, a one-off
  // extra expense on the lower-cost option alone would remove this advantage.
  // A cost already included in the annual estimate or purchase quote must not
  // be counted a second time.
  const oneOffBoundary = differenceYen === 0 ? { lower: null, tieYen: 0 }
    : { lower: differenceYen > 0 ? 'used' : 'new', tieYen: Math.abs(differenceYen) }
  return { years, newer, used, differenceYen, oneOffBoundary,
    newBreakEvenResaleYen, usedBreakEvenResaleYen,
    newAnnualBoundary: annualCostBoundary(newer, used, years),
    usedAnnualBoundary: annualCostBoundary(used, newer, years),
    purchaseDifferenceYen: newer.purchaseYen - used.purchaseYen,
    resaleDifferenceYen: newer.resaleYen - used.resaleYen }
}

