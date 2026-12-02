// Pure arithmetic only. Never transmit or persist a visitor's quote amounts.
export function compareReplacementCosts({ purchaseWithTrade, purchaseWithoutTrade, tradeIn, separateSale }) {
  const values = [purchaseWithTrade, purchaseWithoutTrade, tradeIn, separateSale].map((raw) => {
    if (typeof raw !== 'string' && typeof raw !== 'number') throw new RangeError('金額を入力してください')
    if (String(raw).trim() === '') throw new RangeError('金額を入力してください')
    const value = Number(raw)
    if (!Number.isFinite(value) || value < 0 || value > 10000 || Math.round(value * 10) !== value * 10) throw new RangeError('0.1万円単位で入力してください')
    return Math.round(value * 10)
  })
  const [withTrade, withoutTrade, trade, sale] = values
  const tradeInDifference = (withTrade - trade) / 10
  const separateSaleDifference = (withoutTrade - sale) / 10
  return {
    tradeInDifference,
    separateSaleDifference,
    saving: Math.abs((withTrade - trade) - (withoutTrade - sale)) / 10,
    // If the separate sale settles only after a cash purchase, its proceeds
    // cannot fund the purchase-day payment. This is a timing scenario, not
    // an extra expense to add to the net difference above.
    separatePurchaseBeforeSaleMan: withoutTrade / 10,
  }
}
