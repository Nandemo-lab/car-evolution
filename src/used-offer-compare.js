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

// A quote difference can be transferred as an illustrative loan principal.
// It already deducts the trade-in once. Additional cash down, financeable
// fees and any separate sale settlement must be decided by the visitor.
export function borrowableOfferDifference(raw, candidate) {
  if (!['A', 'B'].includes(candidate)) throw new RangeError('候補を選んでください')
  const comparison = compareUsedOffers(raw)
  const principalMan = candidate === 'A' ? comparison.totalA : comparison.totalB
  return principalMan > 0 && principalMan <= 10000 ? principalMan : null
}
