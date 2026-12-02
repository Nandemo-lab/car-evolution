const yen = number => number.toLocaleString('ja-JP')

// Loan instalments are not a monthly average of the whole ownership cost.
// In particular, an early sale requires the remaining balance at that time.
export function ownershipPaymentSummary(periods, fixedLoanMonths = null) {
  if (!Array.isArray(periods) || !periods.length) throw new RangeError('保有期間を確認してください')
  if (periods.every(period => period.loanMonths === 0)) return '現金購入のためローン返済なし。'
  if (fixedLoanMonths != null && fixedLoanMonths !== '') {
    const months = Number(fixedLoanMonths)
    if (!Number.isInteger(months) || months < 1 || months > 180 ||
      periods.some(period => period.loanMonths !== months)) throw new RangeError('借入期間を確認してください')
    const payoff = periods.some(period => period.remainingLoanYen > 0)
      ? '借入期間中に売る場合の残債精算は上の総費用に含みます。'
      : '返済期間後はローン返済なし。'
    return `借入期間${months}か月：月々約${yen(periods[0].monthlyPaymentYen)}円（最終回は調整）。${payoff}`
  }
  return periods.map(period => {
    if (period.loanMonths !== period.year * 12) throw new RangeError('返済期間を確認してください')
    return `${period.year}年保有・${period.loanMonths}回返済なら月々約${yen(period.monthlyPaymentYen)}円`
  }).join('／') + '（最終回は調整）。'
}

// This is a planning allowance, not an actual monthly bill: tax, maintenance
// and other annual inputs may be paid in uneven instalments. Rounding up the
// annual amount avoids understating the monthly amount to set aside.
export function ownershipMonthlyAllowance(row, fixedLoanMonths = null) {
  if (!Number.isSafeInteger(row?.annualYen) || row.annualYen < 0 || !Array.isArray(row.years) || !row.years.length) {
    throw new RangeError('年間費用を確認してください')
  }
  const running = Math.ceil(row.annualYen / 12)
  const prefix = `年額費用${yen(row.annualYen)}円に備える月割り約${yen(running)}円。`
  if (row.years.every(period => period.loanMonths === 0)) return `${prefix}現金購入のため返済はありません。`
  if (fixedLoanMonths != null && fixedLoanMonths !== '') {
    const months = Number(fixedLoanMonths)
    if (!Number.isInteger(months) || months < 1 || months > 180 || row.years.some(period => period.loanMonths !== months)) {
      throw new RangeError('借入期間を確認してください')
    }
    return `${prefix}返済中の月額備えは約${yen(running + row.years[0].monthlyPaymentYen)}円。完済後も車を保有する場合は年額費用の月割り約${yen(running)}円。`
  }
  return prefix + row.years.map(period => {
    if (period.loanMonths !== period.year * 12) throw new RangeError('返済期間を確認してください')
    return `${period.year}年返済中は約${yen(running + period.monthlyPaymentYen)}円/月`
  }).join('／') + '。'
}
