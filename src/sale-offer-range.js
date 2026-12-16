// Written gross offer range for the same old car. No inferred market values.
// Sale proceeds (including a negative payoff shortfall) enter exactly once.
function yen(value, label) {
  if ((typeof value !== 'string' && typeof value !== 'number') ||
      !/^\d+$/.test(String(value).trim())) {
    throw new RangeError(`${label}を1円単位で入力してください。未確認額は0円にしません。`)
  }
  const amount = Number(value)
  if (!Number.isSafeInteger(amount) || amount > 100000000) {
    throw new RangeError(`${label}は0〜1億円で入力してください。`)
  }
  return amount
}

export function compareSaleOfferRange(input) {
  if (input.sameCarTerms !== true && input.sameCarTerms !== 'on') {
    throw new RangeError('同じ旧車・引渡条件の査定額か確認してください。')
  }
  const lowOffer = yen(input.lowOfferYen, '低い方の査定額')
  const highOffer = yen(input.highOfferYen, '高い方の査定額')
  const payoff = yen(input.payoffYen, '旧車の一括精算額')
  const hasEarlyPayoff = input.earlyPayoffYen !== undefined
  const earlyPayoff = hasEarlyPayoff ? yen(input.earlyPayoffYen, '売却入金前の先払い残債') : 0
  const saleFees = yen(input.saleFeesYen, '売却の確定費用')
  const purchase = yen(input.purchaseYen, '購入日の支払総額')
  const borrowing = yen(input.borrowingYen, '購入日に実行される借入金')
  const cash = yen(input.cashYen, '購入前に使える現金')
  const hasCashFloor = input.cashFloorYen !== undefined && String(input.cashFloorYen).trim() !== ''
  const cashFloor = hasCashFloor ? yen(input.cashFloorYen, '買い替え後も確保したい現金') : null
  if (cashFloor !== null && cashFloor > cash) {
    throw new RangeError('確保したい現金は購入前の現金以下にしてください。現金へ重ねて加算しません。')
  }
  if (lowOffer > highOffer) throw new RangeError('低い方の査定額は高い方を超えられません。')
  if (purchase === 0 || borrowing > purchase) {
    throw new RangeError('購入日の支払総額と、それを超えない借入実行額を入力してください。')
  }
  if (!['before', 'after'].includes(input.receiptTiming)) {
    throw new RangeError('旧車の売却精算が購入日前か購入日後かを選んでください。')
  }
  const before = input.receiptTiming === 'before'
  if (earlyPayoff > payoff || before && earlyPayoff > 0) {
    throw new RangeError('先払い残債は旧車の一括精算額以下にし、売却入金が購入後の場合だけ入力してください。')
  }
  const withoutSaleYen = cash + borrowing - purchase
  const scenario = offer => {
    const netSaleYen = offer - payoff - saleFees
    const purchaseDayBalanceYen = withoutSaleYen + (before ? netSaleYen : -earlyPayoff)
    const afterSaleBalanceYen = withoutSaleYen + netSaleYen
    return {
      offerYen: offer, netSaleYen, purchaseDayBalanceYen, afterSaleBalanceYen,
      purchaseDayGapYen: Math.max(0, -purchaseDayBalanceYen),
      reserveYen: Math.max(0, -Math.min(purchaseDayBalanceYen, afterSaleBalanceYen)),
      ...(cashFloor !== null ? {
        cashFloorGapYen: Math.max(0, cashFloor - Math.min(purchaseDayBalanceYen, afterSaleBalanceYen)),
      } : {}),
    }
  }
  return {
    low: scenario(lowOffer), high: scenario(highOffer),
    receiptTiming: input.receiptTiming,
    ...(hasEarlyPayoff ? { earlyPayoffYen: earlyPayoff } : {}),
    breakEvenOfferYen: purchase - cash - borrowing + payoff + saleFees,
    // A later, higher offer cannot fund a purchase-day shortage.
    purchaseDayGapIndependentOfOfferYen: before ? 0 : Math.max(0, earlyPayoff - withoutSaleYen),
    reserveRangeYen: scenario(lowOffer).reserveYen - scenario(highOffer).reserveYen,
    ...(cashFloor !== null ? {
      cashFloorYen: cashFloor,
      floorBreakEvenOfferYen: purchase - cash - borrowing + payoff + saleFees + cashFloor,
      purchaseDayFloorGapIndependentOfOfferYen: before ? 0 : Math.max(0, cashFloor + earlyPayoff - withoutSaleYen),
      floorGapRangeYen: scenario(lowOffer).cashFloorGapYen - scenario(highOffer).cashFloorGapYen,
    } : {}),
  }
}
