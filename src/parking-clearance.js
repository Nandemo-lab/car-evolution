/** Geometric comparison only. It cannot certify parking, manoeuvring or door access. */
export function parkingClearance({ carLength, carWidth, carHeight, spaceLength, spaceWidth, limitHeight, sideMargin = 0 }) {
  const values = { carLength, carWidth, carHeight, spaceLength, spaceWidth, limitHeight, sideMargin }
  for (const [name, value] of Object.entries(values)) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name}: 数値を確認してください`)
  }
  if (carLength < 2000 || carLength > 7000 || carWidth < 1200 || carWidth > 2600 || carHeight < 1100 || carHeight > 3500 ||
      spaceLength < 2000 || spaceLength > 15000 || spaceWidth < 1200 || spaceWidth > 10000 ||
      limitHeight > 6000 || (limitHeight && limitHeight < 1100) || sideMargin > 1500) throw new RangeError('入力範囲を確認してください')
  const lengthLeft = spaceLength - carLength
  const widthLeft = spaceWidth - carWidth
  const heightLeft = limitHeight ? limitHeight - carHeight : null
  return {
    lengthLeft, widthLeft, heightLeft,
    // Centering is merely a calculation convention. In practice pillars or walls make clearance asymmetric.
    eachSideIfCentered: widthLeft / 2,
    exceedsAnyLimit: lengthLeft < 0 || widthLeft < 0 || (heightLeft !== null && heightLeft < 0),
    meetsEnteredSideMarginIfCentered: widthLeft >= sideMargin * 2,
  }
}
