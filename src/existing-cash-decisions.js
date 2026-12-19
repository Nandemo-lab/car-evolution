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
  const optionalYen = (raw, label) => raw == null || String(raw).trim() === '' ? null : yen(raw, label)
  const newRunningMonthlyYen = optionalYen(input.newRunningMonthlyYen, '追加車月額維持費')
  const newInitialCashYen = optionalYen(input.newInitialCashYen, '追加車の初回現金支払')
  const availableCarCashYen = optionalYen(input.availableCarCashYen, '購入時に確保する車用現金')
  const monthlyCarCashInflowYen = optionalYen(input.monthlyCarCashInflowYen, '毎月末に追加する車用現金')
  const commonMonthlyYen = newLoanMonthlyYen + (newRunningMonthlyYen ?? 0)
  const commonInitialYen = newInitialCashYen ?? 0
  const parkingMonthlyYen = yen(input.parkingMonthlyYen, '追加駐車場月額')
  const saleAfterMonths = months(input.saleAfterMonths, '旧車を売る月')
  if (saleAfterMonths > 12) throw new RangeError('旧車を売る月は初年度の0〜12か月で入力してください')
  const receiptMonthAssumed = input.saleReceiptAfterMonths == null || String(input.saleReceiptAfterMonths).trim() === ''
  const saleReceiptAfterMonths = receiptMonthAssumed ? saleAfterMonths : months(input.saleReceiptAfterMonths, '売却代金の入金月')
  if (saleReceiptAfterMonths < saleAfterMonths || saleReceiptAfterMonths > 24) throw new RangeError('売却代金の入金月は売却月以降の0〜24か月で入力してください')
  const payoffYen = yen(input.payoffYen, '売却時点の残債清算額')
  const saleProceedsYen = yen(input.saleProceedsYen, '売却金')
  const keepOutflowYen = commonInitialYen + 12 * (commonMonthlyYen + oldRunningMonthlyYen + parkingMonthlyYen) +
    Math.min(12, oldLoanMonths) * oldLoanMonthlyYen
  const sellBeforeSettlementYen = commonInitialYen + 12 * commonMonthlyYen +
    saleAfterMonths * (oldRunningMonthlyYen + parkingMonthlyYen) +
    Math.min(saleAfterMonths, oldLoanMonths) * oldLoanMonthlyYen
  // End-of-month cash calendar. The shared initial payment is month 0,
  // the older car costs and installments stop after its sale month, and
  // written sale proceeds/settlement are recorded once, independently.
  // Monthly estimates are NOT actual payment dates or a cash-buffer quote.
  const settlementCashYen = payoffYen - saleProceedsYen
  const timeline = keep => {
    let cumulativeNetOutflowYen = 0, highestCumulativeNetOutflowYen = 0, highestMonth = 0
    let highestBeforeReceiptYen = 0, highestBeforeReceiptMonth = 0
    const rows = Array.from({length:13}, (_,month) => {
      const newCashYen = month === 0 ? commonInitialYen : commonMonthlyYen
      const oldCashYen = month > 0 && (keep || month <= saleAfterMonths)
        ? oldRunningMonthlyYen + parkingMonthlyYen + (month <= oldLoanMonths ? oldLoanMonthlyYen : 0)
        : 0
      const salePayoffYen = !keep && month === saleAfterMonths ? payoffYen : 0
      const saleReceiptYen = !keep && month === saleReceiptAfterMonths ? saleProceedsYen : 0
      // Stress ordering only: put the month's sale receipt AFTER all entered
      // outflows, including the initial payment and payoff. This is not a
      // household cash-balance forecast or guarantee of required financing.
      const beforeReceiptYen = cumulativeNetOutflowYen + newCashYen + oldCashYen + salePayoffYen
      if (beforeReceiptYen > highestBeforeReceiptYen) {
        highestBeforeReceiptYen = beforeReceiptYen
        highestBeforeReceiptMonth = month
      }
      const netOutflowYen = newCashYen + oldCashYen + salePayoffYen - saleReceiptYen
      cumulativeNetOutflowYen = beforeReceiptYen - saleReceiptYen
      if (cumulativeNetOutflowYen > highestCumulativeNetOutflowYen) {
        highestCumulativeNetOutflowYen = cumulativeNetOutflowYen
        highestMonth = month
      }
      return { month, newCashYen, oldCashYen, salePayoffYen, saleReceiptYen, netOutflowYen, cumulativeNetOutflowYen, beforeReceiptYen }
    })
    return { rows, highestCumulativeNetOutflowYen, highestMonth, highestBeforeReceiptYen, highestBeforeReceiptMonth }
  }
  const cashCalendar = { keep:timeline(true), sell:timeline(false) }
  // A separate funding scenario. Reuse calendar totals; do not treat the
  // initial cash or monthly contribution as vehicle expenses or sale income.
  // Month zero has no top-up. In month n>=1 its top-up is available AFTER
  // the modeled outflows, just like the sale receipt.
  const fundingTrack = calendar => {
    const rows = calendar.rows.map(r => ({
      month:r.month,
      beforeIncomingBalanceYen:availableCarCashYen + Math.max(0,r.month - 1) * monthlyCarCashInflowYen - r.beforeReceiptYen,
      endBalanceYen:availableCarCashYen + r.month * monthlyCarCashInflowYen - r.cumulativeNetOutflowYen,
    }))
    const lowest = rows.reduce((a,r)=>r.beforeIncomingBalanceYen<a.beforeIncomingBalanceYen?r:a,rows[0])
    const first = rows.find(r=>r.beforeIncomingBalanceYen<0)
    return { rows, largestGapYen:Math.max(0,-lowest.beforeIncomingBalanceYen),
      largestGapMonth:first?lowest.month:null, firstGapMonth:first?.month??null,
      endBalanceYen:rows.at(-1).endBalanceYen }
  }
  const commonCostsComplete = newRunningMonthlyYen !== null && newInitialCashYen !== null
  const fundingScenario = availableCarCashYen === null || monthlyCarCashInflowYen === null
    ? null : { availableCarCashYen, monthlyCarCashInflowYen,
        costInputsComplete:commonCostsComplete, receiptMonthAssumed,
        keep:fundingTrack(cashCalendar.keep), sell:fundingTrack(cashCalendar.sell) }
  const saleReceiptInYearYen = saleReceiptAfterMonths <= 12 ? saleProceedsYen : 0
  return { keepOutflowYen, sellBeforeSettlementYen,
    settlementCashYen, saleReceiptAfterMonths, receiptMonthAssumed, saleReceiptInYearYen,
    deferredSaleReceiptYen: saleProceedsYen - saleReceiptInYearYen,
    sellNetCashYen: sellBeforeSettlementYen + payoffYen - saleReceiptInYearYen,
    overlapMonthlyYen: commonMonthlyYen + oldRunningMonthlyYen + parkingMonthlyYen + (oldLoanMonths ? oldLoanMonthlyYen : 0),
    saleOverlapMonths: saleAfterMonths, postSaleMonthlyYen: saleAfterMonths < 12 ? commonMonthlyYen : null,
    cashCalendar, newRunningMonthlyYen, newInitialCashYen, commonCostsComplete, fundingScenario }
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

// Economic cost from today over the SAME holding horizon, not purchase-day
// cash or a forecast. The current vehicle's value today is an opportunity
// cost if kept; its historical purchase price and outstanding principal
// are not new costs. Loan interest and incremental fees only belong here.
export function compareKeepOrReplace(input) {
  const years = yen(input.years, '比較する年数')
  if (years < 1 || years > 10) throw new RangeError('比較する年数は1〜10年で入力してください')
  const currentValueNowYen = yen(input.currentValueNowYen, '現車の現在売却手取り見込み')
  const replacementPurchaseYen = yen(input.replacementPurchaseYen, '買替候補の支払総額')
  if (replacementPurchaseYen < 1) throw new RangeError('買替候補の支払総額は1円以上で入力してください')
  const scenario = (side, title, startValueYen) => {
    const endValueYen = yen(input[`${side}EndValueYen`], `${title}の期間末手取り見込み`)
    const annualYen = yen(input[`${side}AnnualYen`], `${title}の年額維持費`)
    if (annualYen > 10000000) throw new RangeError(`${title}の年額維持費は0〜1000万円で入力してください`)
    const oneOffYen = yen(input[`${side}OneOffYen`], `${title}の一時費用`)
    const financingYen = yen(input[`${side}FinancingYen`], `${title}の利息と別料金`)
    const valueChangeYen = startValueYen - endValueYen
    const recurringYen = annualYen * years
    const totalYen = valueChangeYen + recurringYen + oneOffYen + financingYen
    return { startValueYen, endValueYen, valueChangeYen, annualYen, recurringYen, oneOffYen, financingYen, totalYen }
  }
  const keep = scenario('keep', '現車継続', currentValueNowYen)
  const replace = scenario('replace', '買替', replacementPurchaseYen)
  // Potential repairs/inspection can cross zero or exceed the threshold;
  // never silently clamp the signed limit or predict a future repair bill.
  return { years, keep, replace, differenceYen: replace.totalYen - keep.totalYen,
    keepOneOffBreakEvenYen: replace.totalYen - (keep.totalYen - keep.oneOffYen) }
}


