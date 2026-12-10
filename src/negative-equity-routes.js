// Amounts come from two written purchase/sale quotes for the same old vehicle.
// Gross purchase totals exclude trade-in credits and old-loan settlement.
function yen(raw, label) {
  if ((typeof raw !== 'string' && typeof raw !== 'number') || !/^\d+$/.test(String(raw).trim())) {
    throw new RangeError(`${label}を1円単位で入力してください。未確認額は0円とみなしません。`)
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > 100000000) throw new RangeError(`${label}は0〜1億円で入力してください。`)
  return value
}

export function compareNegativeEquityRoutes(input) {
  if (input.grossQuotesConfirmed !== true && input.grossQuotesConfirmed !== 'on') {
    throw new RangeError('下取り控除前かつ旧車残債を組み込まない購入総額か確認してください。')
  }
  const cash = yen(input.cashYen, '購入前の現金')
  const receiptTiming = input.separateReceiptTiming
  if (receiptTiming !== 'before' && receiptTiming !== 'after') throw new RangeError('別売却の精算時期を選んでください。')
  const route = (prefix, before) => {
    const purchase = yen(input[`${prefix}PurchaseYen`], '購入支払総額')
    const offer = yen(input[`${prefix}OfferYen`], '旧車の査定額')
    const payoff = yen(input[`${prefix}PayoffYen`], '旧車の一括精算額')
    const fee = yen(input[`${prefix}FeeYen`], '売却の確定費用')
    const borrowing = yen(input[`${prefix}BorrowingYen`], '新しい借入実行額')
    if (purchase === 0 || borrowing > purchase) throw new RangeError('購入総額は1円以上とし、新しい借入実行額が購入総額を超えないことを確認してください。')
    const netSaleYen = offer - payoff - fee
    const purchaseDayBalanceYen = cash + borrowing - purchase + (before ? netSaleYen : 0)
    const afterSaleBalanceYen = cash + borrowing - purchase + netSaleYen
    return {
      netSaleYen,
      finalNetCostYen: purchase - netSaleYen,
      purchaseDayBalanceYen,
      afterSaleBalanceYen,
      extraCashNeededYen: Math.max(0, -Math.min(purchaseDayBalanceYen, afterSaleBalanceYen)),
      borrowedYen: borrowing,
    }
  }
  const trade = route('trade', true)
  const separate = route('separate', receiptTiming === 'before')
  return {
    trade, separate, receiptTiming,
    lowerFinalCost: trade.finalNetCostYen === separate.finalNetCostYen ? 'same' :
      trade.finalNetCostYen < separate.finalNetCostYen ? 'trade' : 'separate',
    finalCostDifferenceYen: Math.abs(trade.finalNetCostYen - separate.finalNetCostYen),
  }
}
