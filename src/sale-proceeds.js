// All arithmetic is in integer yen. The caller supplies actual written
// figures; this module never estimates a valuation or an early payoff fee.
function amountYen(raw, label) {
  if (typeof raw !== 'string' && typeof raw !== 'number' || String(raw).trim() === '') throw new RangeError(`${label}を入力してください`)
  const man = Number(raw)
  const yen = Math.round(man * 10000)
  if (!Number.isFinite(man) || man < 0 || man > 10000 || Math.abs(man * 10000 - yen) > 1e-6) {
    throw new RangeError(`${label}を0〜10000万円、1円単位で入力してください`)
  }
  return yen
}

export function saleProceeds({ offerMan, payoffMan, feeMan, purchaseMan, cashMan, borrowingMan }) {
  const offer = amountYen(offerMan, '売却見積額')
  const payoff = amountYen(payoffMan, '一括精算額')
  const fee = amountYen(feeMan, '確定費用')
  const net = offer - payoff - fee
  const result = {
    netYen: Math.max(0, net),
    settlementShortfallYen: Math.max(0, -net),
    payoffYen: payoff + fee,
  }
  // A purchase amount is optional. Missing cash must remain unknown, rather
  // than becoming a fictitious zero-yen balance.
  if (purchaseMan !== undefined && String(purchaseMan).trim() !== '') {
    const purchase = amountYen(purchaseMan, '購入支払総額')
    const hasBorrowing = borrowingMan !== undefined && String(borrowingMan).trim() !== ''
    result.purchaseAfterSaleYen = Math.max(0, purchase - net)
    result.surplusAfterPurchaseYen = Math.max(0, net - purchase)
    const hasCash = cashMan !== undefined && String(cashMan).trim() !== ''
    const cash = hasCash ? amountYen(cashMan, '購入日に使える現金') : null
    // An unknown loan disbursement must not become an assumed 0-yen loan.
    // The sale and eventual net purchase cost remain calculable independently.
    if (hasBorrowing) {
      const borrowing = amountYen(borrowingMan, '購入日の借入実行額')
      if (borrowing > purchase) throw new RangeError('購入日の借入実行額が購入支払総額を超えています')
      result.purchaseDayBorrowingYen = borrowing
      result.purchaseDayPaymentYen = purchase - borrowing
      if (cash !== null) result.purchaseDayShortfallYen = Math.max(0, purchase - borrowing - cash)
    }
  } else if ([cashMan, borrowingMan].some(value => value !== undefined && String(value).trim() !== '')) {
    throw new RangeError('購入日の現金や借入を比較するには購入支払総額も入力してください')
  }
  return result
}
