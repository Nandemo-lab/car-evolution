const yen = (raw, label) => {
  if (raw == null || String(raw).trim() === '' || !/^\d+$/.test(String(raw).trim())) throw new RangeError(`${label}を円単位で入力してください`)
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > 100000000) throw new RangeError(`${label}は0〜1億円で入力してください`)
  return value
}
const months = (raw, label) => {
  const value = yen(raw, label)
  if (value > 120) throw new RangeError(`${label}は0〜120か月で入力してください`)
  return value
}

// Purchase quote already includes documented work; only separately billed items
// belong in additions. There is no estimate of a future repair's probability.
export function compareRepairWarrantyQuotes(input) {
  const quote = side => {
    const totalYen = yen(input[`${side}TotalYen`], `${side}支払総額`)
    const repairYen = yen(input[`${side}OutsideRepairYen`], `${side}別料金整備`)
    const warrantyYen = yen(input[`${side}OutsideWarrantyYen`], `${side}別料金保証`)
    return { totalYen, repairYen, warrantyYen, dueYen: totalYen + repairYen + warrantyYen }
  }
  const a = quote('a'), b = quote('b')
  return { a, b, differenceYen: a.dueYen - b.dueYen }
}

// Cash-flow scenarios, not full economic cost. The kept car is still an asset
// after twelve months, so these outputs cannot rank lifetime ownership cost.
export function secondCarCashPaths(input) {
  const oldLoanMonthlyYen = yen(input.oldLoanMonthlyYen, '旧車ローン月額')
  const oldLoanMonths = months(input.oldLoanMonths, '旧車の残り返済月数')
  const newLoanMonthlyYen = yen(input.newLoanMonthlyYen, '追加車ローン月額')
  const oldRunningMonthlyYen = yen(input.oldRunningMonthlyYen, '旧車月額維持費')
  const parkingMonthlyYen = yen(input.parkingMonthlyYen, '追加駐車場月額')
  const saleAfterMonths = months(input.saleAfterMonths, '旧車を売る月')
  if (saleAfterMonths > 12) throw new RangeError('旧車を売る月は初年度の0〜12か月で入力してください')
  const payoffYen = yen(input.payoffYen, '売却時点の残債清算額')
  const saleProceedsYen = yen(input.saleProceedsYen, '売却金')
  const keepOutflowYen = 12 * (newLoanMonthlyYen + oldRunningMonthlyYen + parkingMonthlyYen) +
    Math.min(12, oldLoanMonths) * oldLoanMonthlyYen
  const sellBeforeSettlementYen = 12 * newLoanMonthlyYen +
    saleAfterMonths * (oldRunningMonthlyYen + parkingMonthlyYen) +
    Math.min(saleAfterMonths, oldLoanMonths) * oldLoanMonthlyYen
  return { keepOutflowYen, sellBeforeSettlementYen,
    settlementCashYen: payoffYen - saleProceedsYen,
    sellNetCashYen: sellBeforeSettlementYen + payoffYen - saleProceedsYen,
    overlapMonthlyYen: newLoanMonthlyYen + oldRunningMonthlyYen + parkingMonthlyYen + (oldLoanMonths ? oldLoanMonthlyYen : 0) }
}

// An earlier sale and later sale are dated alternatives; return their own
// cash positions, not a claim that their timing or mobility is equivalent.
export function inspectionSaleCashPaths(input) {
  const earlySaleYen = yen(input.earlySaleYen, '車検前の売却額')
  const transitMonthlyYen = yen(input.transitMonthlyYen, '代替交通月額')
  const transitMonths = months(input.transitMonths, '代替交通月数')
  const inspectionYen = yen(input.inspectionYen, '車検支払額')
  const oldRunningMonthlyYen = yen(input.oldRunningMonthlyYen, '旧車月額維持費')
  const delayedMonths = months(input.delayedMonths, '車検後の使用月数')
  const laterSaleYen = yen(input.laterSaleYen, '車検後の売却額')
  return { earlyNetCashYen: earlySaleYen - transitMonthlyYen * transitMonths,
    laterNetCashYen: laterSaleYen - inspectionYen - oldRunningMonthlyYen * delayedMonths,
    earlierTransitYen: transitMonthlyYen * transitMonths,
    laterHoldingYen: inspectionYen + oldRunningMonthlyYen * delayedMonths }
}
