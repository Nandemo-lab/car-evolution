// Compare two written offers. Amounts are in 0.1万円 increments; no prices are inferred.
export function compareUsedOffers(raw) {
  const amount = (value) => {
    if (typeof value !== 'string' && typeof value !== 'number') throw new RangeError('金額を入力してください')
    if (String(value).trim() === '') throw new RangeError('金額を入力してください')
    const number = Number(value)
    if (!Number.isFinite(number) || number < 0 || number > 10000 || Math.round(number * 10) !== number * 10) {
      throw new RangeError('0〜10000万円を0.1万円単位で入力してください')
    }
    return Math.round(number * 10)
  }
  const a = amount(raw.priceA) + amount(raw.repairA) - amount(raw.tradeA)
  const b = amount(raw.priceB) + amount(raw.repairB) - amount(raw.tradeB)
  return { totalA: a / 10, totalB: b / 10, difference: Math.abs(a - b) / 10, lower: a === b ? 'same' : a < b ? 'A' : 'B' }
}
