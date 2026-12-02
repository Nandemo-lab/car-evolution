/** Geometric comparison only. It cannot certify parking, manoeuvring or door access. */
export const hasVerifiedFootprint = spec => Number.isSafeInteger(spec?.length) && spec.length >= 2000 && spec.length <= 7000 &&
  Number.isSafeInteger(spec?.width) && spec.width >= 1200 && spec.width <= 2600

export function parkingFootprintClearance({ carLength, carWidth, spaceLength, spaceWidth, limitHeight = 0, sideMargin = 0 }) {
  const values = { carLength, carWidth, spaceLength, spaceWidth, limitHeight, sideMargin }
  for (const [name, value] of Object.entries(values)) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name}: 数値を確認してください`)
  }
  if (carLength < 2000 || carLength > 7000 || carWidth < 1200 || carWidth > 2600 ||
      spaceLength < 2000 || spaceLength > 15000 || spaceWidth < 1200 || spaceWidth > 10000 ||
      limitHeight > 6000 || (limitHeight && limitHeight < 1100) || sideMargin > 1500) throw new RangeError('入力範囲を確認してください')
  const lengthLeft = spaceLength - carLength
  const widthLeft = spaceWidth - carWidth
  return { lengthLeft, widthLeft, eachSideIfCentered: widthLeft / 2,
    exceedsFootprint: lengthLeft < 0 || widthLeft < 0,
    meetsEnteredSideMarginIfCentered: widthLeft >= sideMargin * 2 }
}

export function parkingClearance({ carLength, carWidth, carHeight, spaceLength, spaceWidth, limitHeight, sideMargin = 0 }) {
  if (!Number.isSafeInteger(carHeight) || carHeight < 1100 || carHeight > 3500) throw new RangeError('carHeight: 数値を確認してください')
  const footprint = parkingFootprintClearance({ carLength, carWidth, spaceLength, spaceWidth, limitHeight, sideMargin })
  const heightLeft = limitHeight ? limitHeight - carHeight : null
  return {
    lengthLeft: footprint.lengthLeft, widthLeft: footprint.widthLeft, heightLeft,
    // Centering is merely a calculation convention. In practice pillars or walls make clearance asymmetric.
    eachSideIfCentered: footprint.eachSideIfCentered,
    exceedsAnyLimit: footprint.exceedsFootprint || (heightLeft !== null && heightLeft < 0),
    meetsEnteredSideMarginIfCentered: footprint.meetsEnteredSideMarginIfCentered,
  }
}
