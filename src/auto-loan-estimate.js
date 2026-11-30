// Fixed-rate, equal-payment illustration. Amounts and rates are supplied by
// the visitor; lender-specific daily accrual, fees and bonuses are excluded.
export function estimateAutoLoan({ principalMan, annualRatePercent, months }) {
  const principal = Number(principalMan)
  const rate = Number(annualRatePercent)
  const count = Number(months)
  if (![principalMan, annualRatePercent, months].every(value => String(value).trim() !== '') ||
      !Number.isFinite(principal) || principal <= 0 || principal > 10000 ||
      Math.abs(principal * 10 - Math.round(principal * 10)) > 1e-8 ||
      !Number.isFinite(rate) || rate < 0 || rate > 30 ||
      !Number.isInteger(count) || count < 1 || count > 180) {
    throw new RangeError('借入額、年利、回数を指定範囲で入力してください')
  }
  return estimateAutoLoanYen({ principalYen: Math.round(principal * 10000), annualRatePercent: rate, months: count })
}

// Same rounding rule as the existing loan calculator, with exact yen principal
// for a visitor's actual total price less the visitor's down payment.
export function estimateAutoLoanYen({ principalYen, annualRatePercent, months }) {
  if ([principalYen, annualRatePercent, months].some(value => value === '' || value == null) ||
      !Number.isInteger(Number(principalYen)) || Number(principalYen) < 1 || Number(principalYen) > 100000000 ||
      !Number.isFinite(Number(annualRatePercent)) || Number(annualRatePercent) < 0 || Number(annualRatePercent) > 30 ||
      !Number.isInteger(Number(months)) || Number(months) < 1 || Number(months) > 180) {
    throw new RangeError('借入元金・年利・返済月数を確認してください')
  }
  const yen = Number(principalYen)
  const rate = Number(annualRatePercent)
  const count = Number(months)
  const monthlyRate = rate / 1200
  const regularPayment = Math.round(monthlyRate === 0 ? yen / count :
    yen * monthlyRate / (1 - Math.pow(1 + monthlyRate, -count)))
  let balance = yen
  let total = 0
  let finalPayment = 0
  for (let month = 1; month <= count; month++) {
    const interest = Math.round(balance * monthlyRate)
    const payment = month === count ? balance + interest : Math.min(balance + interest, regularPayment)
    balance += interest - payment
    total += payment
    if (month === count) finalPayment = payment
  }
  return { regularPayment, finalPayment, total, interest: total - yen, months: count }
}
