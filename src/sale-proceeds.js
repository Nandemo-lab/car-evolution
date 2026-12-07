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

export function saleProceeds({ offerMan, payoffMan, feeMan, purchaseMan, cashMan }) {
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
    result.purchaseAfterSaleYen = Math.max(0, purchase - net)
    result.surplusAfterPurchaseYen = Math.max(0, net - purchase)
    result.purchaseDayPaymentYen = purchase
    if (cashMan !== undefined && String(cashMan).trim() !== '') {
      const cash = amountYen(cashMan, '購入日に使える現金')
      result.purchaseDayShortfallYen = Math.max(0, purchase - cash)
    }
  } else if (cashMan !== undefined && String(cashMan).trim() !== '') {
    throw new RangeError('購入日に使える現金を比較するには購入支払総額も入力してください')
  }
  return result
}
