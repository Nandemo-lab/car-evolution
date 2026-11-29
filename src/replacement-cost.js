// Pure arithmetic only. Never transmit or persist a visitor's quote amounts.
export function compareReplacementCosts({ purchase, tradeIn, separateSale }) {
  const values = [purchase, tradeIn, separateSale].map((raw) => {
    if (typeof raw !== 'string' && typeof raw !== 'number') throw new RangeError('金額を入力してください')
    if (String(raw).trim() === '') throw new RangeError('金額を入力してください')
    const value = Number(raw)
    if (!Number.isFinite(value) || value < 0 || value > 10000 || Math.round(value * 10) !== value * 10) throw new RangeError('0.1万円単位で入力してください')
    return Math.round(value * 10)
  })
  const [price, trade, sale] = values
  return {
    tradeInDifference: (price - trade) / 10,
    separateSaleDifference: (price - sale) / 10,
    saving: Math.abs(sale - trade) / 10,
  }
}
