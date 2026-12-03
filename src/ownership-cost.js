// Every monetary assumption is entered by the visitor. Catalog fuel figures
// may be compared only when their official measurement cycles match.
import { loanPositionAtMonth } from './auto-loan-estimate.js'
import { hasConfirmedPricedFuel, mixedPremiumFuel } from './vehicle-running-cost.js'
const requiredMoney = (value, name) => {
  if ((typeof value !== 'string' && typeof value !== 'number') || String(value).trim() === '' ||
      !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 100000000) {
    throw new RangeError(`${name}は0～1億円の整数で入力してください`)
  }
  return Number(value)
}

export function compareOwnershipCosts({ candidates, distanceKm, yenPerLitre, includeSevenYear = false, includeParkingCost = false, periodYears }) {
  const years = periodYears === undefined ? includeSevenYear === true ? [3, 5, 7, 10] : [3, 5, 10] : periodYears
  if (!Array.isArray(years) || !years.length || years.length > 4 ||
      years.some((year, index) => ![3, 5, 7, 10].includes(year) || index > 0 && year <= years[index - 1])) {
    throw new RangeError('比較する保有期間は3・5・7・10年から順に選んでください')
  }
  if (!Array.isArray(candidates) || candidates.length < 2 || candidates.length > 3 ||
      candidates.some(item => !item.key || candidates.filter(other => other.key === item.key).length !== 1) ||
      !Number.isInteger(Number(distanceKm)) || Number(distanceKm) < 1 || Number(distanceKm) > 100000 ||
      !Number.isFinite(Number(yenPerLitre)) || Number(yenPerLitre) < 1 || Number(yenPerLitre) > 1000) {
    throw new RangeError('候補2～3台と年間走行距離・燃料単価を確認してください')
  }
  const cycle = candidates[0].economy?.cycle
  if (!['WLTC', 'JC08'].includes(cycle) || candidates.some(item => item.economy?.cycle !== cycle ||
      /プラグイン|plug[\s-]*in|PHEV|PHV|ディーゼル|軽油|電気自動車|BEV/i.test(item.powertrain || '') ||
      typeof item.powertrain !== 'string' || !item.powertrain.trim() ||
      !Number.isFinite(item.economy.kmPerL) || item.economy.kmPerL < 1 || item.economy.kmPerL > 100)) {
    throw new RangeError('同一測定方式の公式燃費と燃料種を確認できる候補が必要です。プラグイン車・ディーゼル車・電気自動車、動力方式未確認は対象外です')
  }
  if (candidates.some(item => !hasConfirmedPricedFuel(item.powertrain))) {
    throw new RangeError('対象仕様の燃料種が明示されていません。エンジン型式や排気量から燃料単価を推測しません')
  }
  if (mixedPremiumFuel(candidates)) {
    throw new RangeError('プレミアムガソリン指定と他の燃料指定が混在します。共通の燃料単価では費用を比較できません')
  }
  return { cycle, rows: candidates.map(item => {
    const purchaseYen = requiredMoney(item.purchaseYen, '購入総額')
    const downPaymentYen = requiredMoney(item.downPaymentYen, '頭金・売却充当額')
    const cashPurchase = purchaseYen === downPaymentYen
    const missingRate = item.annualRatePercent == null ||
      (typeof item.annualRatePercent === 'string' && item.annualRatePercent.trim() === '')
    const annualRatePercent = missingRate && cashPurchase ? 0 : Number(item.annualRatePercent)
    if (purchaseYen < 1 || downPaymentYen > purchaseYen || (!cashPurchase && missingRate) ||
        !Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      throw new RangeError('購入総額、頭金・売却充当額、借入がある候補の固定年利を入力してください')
    }
    const taxYen = requiredMoney(item.taxYen, '年額の税金')
    const insuranceYen = requiredMoney(item.insuranceYen, '年額の保険')
    const maintenanceYen = requiredMoney(item.maintenanceYen, '年額の整備・車検')
    const parkingYen = includeParkingCost === true ? requiredMoney(item.parkingYen, '年額の駐車場代') : 0
    const fuelYen = Math.round(Number(distanceKm) / item.economy.kmPerL * Number(yenPerLitre))
    const annualYen = fuelYen + taxYen + insuranceYen + maintenanceYen + parkingYen
    const fixedLoanMonths = item.loanMonths === '' || item.loanMonths == null ? null : Number(item.loanMonths)
    if (fixedLoanMonths !== null && (!Number.isInteger(fixedLoanMonths) || fixedLoanMonths < 1 || fixedLoanMonths > 180)) {
      throw new RangeError('借入期間は1〜180か月で入力してください')
    }
    return { key: item.key, annualYen, fuelYen, parkingYen: includeParkingCost === true ? parkingYen : null,
      years: years.map(year => {
      const resaleYen = requiredMoney(item.resaleYen?.[year], `${year}年後の売却想定額`)
      const loan = cashPurchase ? { paidYen: 0, balanceYen: 0, interestYen: 0, regularPayment: 0 }
        : loanPositionAtMonth({ principalYen: purchaseYen - downPaymentYen, annualRatePercent,
          months: fixedLoanMonths ?? year * 12, elapsedMonths: year * 12 })
      // At sale, remaining principal is settled. The total includes only
      // interest accrued up to that date, without charging future interest.
      const financeTotalYen = downPaymentYen + loan.paidYen + loan.balanceYen
      return { year, totalYen: financeTotalYen + annualYen * year - resaleYen,
        resaleYen, financeTotalYen, remainingLoanYen: loan.balanceYen,
        saleCashGapYen: Math.max(0, loan.balanceYen - resaleYen),
        loanInterestYen: loan.interestYen, monthlyPaymentYen: loan.regularPayment,
        loanMonths: cashPurchase ? 0 : fixedLoanMonths ?? year * 12 }
    }) }
  }) }
}
