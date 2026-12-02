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
