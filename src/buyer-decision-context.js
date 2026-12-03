import { parkingClearance, parkingFootprintClearance, hasVerifiedFootprint } from './parking-clearance.js'

const mm = value => `${value.toLocaleString('ja-JP')} mm`
const yen = value => `${value.toLocaleString('ja-JP')}円`

// A budget is the visitor's upper limit, never a catalog price. Parking is
// geometric clearance only; unknown dimensions do not become a pass.
export function buyerDecisionContext(spec, { purchaseYen, purchaseBudgetMan, spaceLength, spaceWidth, limitHeight = '', sideMargin = '' }) {
  const supplied = value => (typeof value === 'string' || typeof value === 'number') && String(value).trim() !== ''
  const priceMissing = purchaseYen == null || (typeof purchaseYen === 'string' && purchaseYen.trim() === '')
  const price = supplied(purchaseYen) ? Number(purchaseYen) : null
  const budget = supplied(purchaseBudgetMan) ? Number(purchaseBudgetMan) * 10000 : null
  const budgetText = purchaseBudgetMan === '' || purchaseBudgetMan == null ? '予算上限は未入力' :
    // The form asks for whole 万円; a fractional amount can appear in restored
    // session data even though the input's step=1 prevents submitting it.
    // Do not show an apparently valid budget result from that invalid input.
    !Number.isSafeInteger(Number(purchaseBudgetMan)) || !Number.isSafeInteger(budget) || budget < 0 || budget > 100000000 ? '入力条件を確認' :
    price == null ? priceMissing ? '購入総額を入力して予算との差を確認' : '入力条件を確認' :
    !Number.isSafeInteger(price) || price < 1 || price > 100000000 ? '入力条件を確認' :
      budget >= price ? `予算上限との差：${yen(budget - price)}の余裕` : `予算上限を${yen(price - budget)}超過`

  if (spaceLength === '' || spaceWidth === '' || spaceLength == null || spaceWidth == null) {
    return { budgetText, parkingText: '駐車枠の奥行き・幅を両方入力して確認' }
  }
  if (!hasVerifiedFootprint(spec)) {
    return { budgetText, parkingText: 'この年式・グレードの全長・全幅がそろっていません' }
  }
  try {
    // Zero is the calculator's internal sentinel for an omitted height limit.
    // A visitor who explicitly entered zero must not see "height not entered"
    // and an apparent clearance result from that invalid restriction.
    const noHeightLimit = limitHeight === '' || limitHeight == null
    if (!noHeightLimit && (String(limitHeight).trim() === '' || Number(limitHeight) === 0)) {
      throw new RangeError('高さ制限を確認してください')
    }
    const heightKnown = Number.isSafeInteger(spec.height) && spec.height >= 1100 && spec.height <= 3500
    const values = { carLength: spec.length, carWidth: spec.width,
      spaceLength: Number(spaceLength), spaceWidth: Number(spaceWidth),
      limitHeight: noHeightLimit ? 0 : Number(limitHeight), sideMargin: sideMargin === '' ? 0 : Number(sideMargin) }
    const clearance = heightKnown ? parkingClearance({ ...values, carHeight: spec.height }) : parkingFootprintClearance(values)
    const signed = value => value < 0 ? `${mm(-value)}超過` : `${mm(value)}の差`
    const dimensions = `奥行き${signed(clearance.lengthLeft)}、幅${signed(clearance.widthLeft)}`
    const height = !heightKnown ? 'この仕様の車高は未確認のため高さ判定を保留' :
      clearance.heightLeft === null ? '高さ制限は未入力' : `高さ${signed(clearance.heightLeft)}`
    if (!heightKnown) {
      const footprint = clearance.exceedsFootprint ? '全長・全幅が入力した駐車枠を超過'
        : clearance.meetsEnteredSideMarginIfCentered ? '全長・全幅は枠内で、中央置きの片側余白を満たす計算'
          : '全長・全幅は枠内ですが、中央置きの片側余白が不足'
      return { budgetText, parkingText: `${dimensions}、${height}。${footprint}。実際の駐車・乗降は別途確認` }
    }
    const margin = clearance.exceedsAnyLimit ? '車両外寸が入力した駐車枠または高さ制限を超過'
      : clearance.meetsEnteredSideMarginIfCentered ? '中央置きの片側余白を満たす計算' : '中央置きの片側余白が不足'
    return { budgetText, parkingText: `${dimensions}、${height}。${margin}。実際の駐車・乗降は別途確認` }
  } catch {
    return { budgetText, parkingText: '駐車枠の入力条件を確認' }
  }
}
