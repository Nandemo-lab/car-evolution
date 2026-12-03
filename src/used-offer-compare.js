// Compare two written offers in exact yen; no prices are inferred.
export function compareUsedOffers(raw) {
  const amount = (value) => {
    if (typeof value !== 'string' && typeof value !== 'number') throw new RangeError('金額を入力してください')
    if (String(value).trim() === '') throw new RangeError('金額を入力してください')
    const number = Number(value)
    const yen = Math.round(number * 10000)
    if (!Number.isFinite(number) || number < 0 || number > 10000 || Math.abs(number * 10000 - yen) > 1e-6) {
      throw new RangeError('0〜10000万円を1円単位で入力してください')
    }
    return yen
  }
  const a = amount(raw.priceA) + amount(raw.repairA) - amount(raw.tradeA)
  const b = amount(raw.priceB) + amount(raw.repairB) - amount(raw.tradeB)
  return { totalA: a / 10000, totalB: b / 10000, difference: Math.abs(a - b) / 10000, lower: a === b ? 'same' : a < b ? 'A' : 'B' }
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

// A negative net is a planned receipt, not a negative purchase price or a
// negative loan principal. Keep that distinction visible in both offer tools.
export function describeUsedOfferNet(totalMan) {
  if (typeof totalMan !== 'number' || !Number.isFinite(totalMan)) throw new RangeError('見積差額を確認してください')
  return totalMan < 0
    ? `下取り手取りが購入・整備費を${Math.abs(totalMan)}万円上回る`
    : `実質負担${totalMan}万円`
}
