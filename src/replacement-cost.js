// Pure arithmetic only. Never transmit or persist a visitor's quote amounts.
function parseManYen(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') throw new RangeError('金額を入力してください')
  if (String(raw).trim() === '') throw new RangeError('金額を入力してください')
  const value = Number(raw)
  const yen = Math.round(value * 10000)
  if (!Number.isFinite(value) || value < 0 || value > 10000 || Math.abs(value * 10000 - yen) > 1e-6) throw new RangeError('1円単位で入力してください')
  return yen
}

export function compareReplacementCosts({ purchaseWithTrade, purchaseWithoutTrade, tradeIn, separateSale, availableCash }) {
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
    result.purchaseDayShortfallMan = Math.max(0, withoutTrade - parseManYen(availableCash)) / 10000
  }
  return result
}
