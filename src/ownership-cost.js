// Every monetary assumption is entered by the visitor. Catalog fuel figures
// may be compared only when their official measurement cycles match.
import { loanPositionAtMonth } from './auto-loan-estimate.js'
const requiredMoney = (value, name) => {
  if (value === '' || value == null || !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 100000000) {
    throw new RangeError(`${name}は0～1億円の整数で入力してください`)
  }
  return Number(value)
}

export function compareOwnershipCosts({ candidates, distanceKm, yenPerLitre, includeSevenYear = false }) {
  const years = includeSevenYear === true ? [3, 5, 7, 10] : [3, 5, 10]
  if (!Array.isArray(candidates) || candidates.length < 2 || candidates.length > 3 ||
      candidates.some(item => !item.key || candidates.filter(other => other.key === item.key).length !== 1) ||
      !Number.isInteger(Number(distanceKm)) || Number(distanceKm) < 1 || Number(distanceKm) > 100000 ||
      !Number.isFinite(Number(yenPerLitre)) || Number(yenPerLitre) < 1 || Number(yenPerLitre) > 1000) {
    throw new RangeError('候補2～3台と年間走行距離・燃料単価を確認してください')
  }
  const cycle = candidates[0].economy?.cycle
  if (!['WLTC', 'JC08'].includes(cycle) || candidates.some(item => item.economy?.cycle !== cycle ||
      /プラグイン|PHEV|ディーゼル|電気自動車|BEV/i.test(item.powertrain || '') ||
      !Number.isFinite(item.economy.kmPerL) || item.economy.kmPerL < 1 || item.economy.kmPerL > 100)) {
    throw new RangeError('同一測定方式の公式燃費と同じ燃料単価を使える候補が必要です。プラグイン車・ディーゼル車・電気自動車は対象外です')
  }
  return { cycle, rows: candidates.map(item => {
    const purchaseYen = requiredMoney(item.purchaseYen, '購入総額')
    const downPaymentYen = requiredMoney(item.downPaymentYen, '頭金・売却充当額')
    const annualRatePercent = Number(item.annualRatePercent)
    if (purchaseYen < 1 || downPaymentYen > purchaseYen || item.annualRatePercent === '' || item.annualRatePercent == null ||
        !Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      throw new RangeError('購入総額、頭金・売却充当額、固定年利を全候補で入力してください')
    }
    const taxYen = requiredMoney(item.taxYen, '年額の税金')
    const insuranceYen = requiredMoney(item.insuranceYen, '年額の保険')
    const maintenanceYen = requiredMoney(item.maintenanceYen, '年額の整備・車検')
    const fuelYen = Math.round(Number(distanceKm) / item.economy.kmPerL * Number(yenPerLitre))
    const annualYen = fuelYen + taxYen + insuranceYen + maintenanceYen
    const fixedLoanMonths = item.loanMonths === '' || item.loanMonths == null ? null : Number(item.loanMonths)
    if (fixedLoanMonths !== null && (!Number.isInteger(fixedLoanMonths) || fixedLoanMonths < 1 || fixedLoanMonths > 180)) {
      throw new RangeError('借入期間は1〜180か月で入力してください')
    }
    return { key: item.key, annualYen, fuelYen, years: years.map(year => {
      const resaleYen = requiredMoney(item.resaleYen?.[year], `${year}年後の売却想定額`)
      if (resaleYen > purchaseYen) throw new RangeError('売却想定額が購入総額を超えています。条件を確認してください')
      const loan = purchaseYen === downPaymentYen ? { paidYen: 0, balanceYen: 0, interestYen: 0, regularPayment: 0 }
        : loanPositionAtMonth({ principalYen: purchaseYen - downPaymentYen, annualRatePercent,
          months: fixedLoanMonths ?? year * 12, elapsedMonths: year * 12 })
      // At sale, remaining principal is settled. The total includes only
      // interest accrued up to that date, without charging future interest.
      const financeTotalYen = downPaymentYen + loan.paidYen + loan.balanceYen
      return { year, totalYen: financeTotalYen + annualYen * year - resaleYen,
        resaleYen, financeTotalYen, remainingLoanYen: loan.balanceYen,
        saleCashGapYen: Math.max(0, loan.balanceYen - resaleYen),
        loanInterestYen: loan.interestYen, monthlyPaymentYen: loan.regularPayment }
    }) }
  }) }
}
