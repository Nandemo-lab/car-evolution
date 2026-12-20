// Pure arithmetic only. Never transmit or persist a visitor's quote amounts.
function parseManYen(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') throw new RangeError('金額を入力してください')
  if (String(raw).trim() === '') throw new RangeError('金額を入力してください')
  const value = Number(raw)
  const yen = Math.round(value * 10000)
  if (!Number.isFinite(value) || value < 0 || value > 10000 || Math.abs(value * 10000 - yen) > 1e-6) throw new RangeError('1円単位で入力してください')
  return yen
}

export function compareReplacementCosts({ purchaseWithTrade, purchaseWithoutTrade, tradeIn, separateSale, availableCash, tradeBorrowing, separateBorrowing }) {
  const values = [purchaseWithTrade, purchaseWithoutTrade, tradeIn, separateSale].map(parseManYen)
  const [withTrade, withoutTrade, trade, sale] = values
  const tradeInDifference = (withTrade - trade) / 10000
  const separateSaleDifference = (withoutTrade - sale) / 10000
  const result = {
    tradeInDifference,
    separateSaleDifference,
    saving: Math.abs((withTrade - trade) - (withoutTrade - sale)) / 10000,
    // If the separate sale settles only after a cash purchase, its proceeds
    // cannot fund the purchase-day payment. This is a timing scenario, not
    // an extra expense to add to the net difference above.
    separatePurchaseBeforeSaleMan: withoutTrade / 10000,
  }
  // Cash on hand matters only when the separate sale settles after purchase.
  // Omission is unknown, never an assumed zero-yen balance.
  if (availableCash !== undefined && String(availableCash).trim() !== '') {
    const cash = parseManYen(availableCash)
    if ((tradeBorrowing !== undefined || separateBorrowing !== undefined) &&
        (String(tradeBorrowing ?? '').trim() === '' || String(separateBorrowing ?? '').trim() === '')) {
      throw new RangeError('購入日の借入実行額を両案で確認してください。借入がない案は0を入力します。')
    }
    const tradeLoan = tradeBorrowing === undefined || String(tradeBorrowing).trim() === '' ? 0 : parseManYen(tradeBorrowing)
    const separateLoan = separateBorrowing === undefined || String(separateBorrowing).trim() === '' ? 0 : parseManYen(separateBorrowing)
    if (tradeLoan > Math.max(0, withTrade - trade) || separateLoan > withoutTrade) {
      throw new RangeError('借入実行額が購入日に支払う額を超えています。')
    }
    result.purchaseDayShortfallMan = Math.max(0, withoutTrade - separateLoan - cash) / 10000
    result.tradePurchaseDayShortfallMan = Math.max(0, withTrade - trade - tradeLoan - cash) / 10000
    result.tradePurchaseDayPaymentMan = Math.max(0, withTrade - trade - tradeLoan) / 10000
    result.separatePurchaseDayPaymentMan = (withoutTrade - separateLoan) / 10000
  } else if ([tradeBorrowing, separateBorrowing].some(value => value !== undefined && String(value).trim() !== '')) {
    throw new RangeError('借入実行額を比較する場合は購入日の手元資金も入力してください。')
  }
  return result
}

// Equal final burden is independent of payment dates and loans. Quote amounts
// are already net sale proceeds, so do not deduct fees/residual debt twice.
export function replacementSaleBreakEven({purchaseWithTrade,purchaseWithoutTrade,tradeIn,separateSale}) {
  const [withTrade,withoutTrade,trade,sale]=[purchaseWithTrade,purchaseWithoutTrade,tradeIn,separateSale].map(parseManYen)
  const mathematicalThreshold=withoutTrade-withTrade+trade
  return {
    equalBurdenNetSaleMan:mathematicalThreshold/10000,
    minimumNonNegativeNetSaleMan:Math.max(0,mathematicalThreshold)/10000,
    signedMarginMan:(sale-mathematicalThreshold)/10000,
    extraNetSaleToEqualMan:Math.max(0,mathematicalThreshold-sale)/10000,
    separateAlwaysLowerAtNonNegativeNetSale:mathematicalThreshold<0,
  }
}
