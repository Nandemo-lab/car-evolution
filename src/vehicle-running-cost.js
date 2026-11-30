const valid = (value, minimum, maximum) => Number.isFinite(Number(value)) && Number(value) >= minimum && Number(value) <= maximum
const supplied = value => value != null && String(value).trim() !== ''

export function annualFuelComparison({ distanceKm, yenPerLitre, leftEconomy, rightEconomy, leftPriceYen, rightPriceYen }) {
  if (!valid(distanceKm, 1, 100000) || !valid(yenPerLitre, 1, 1000)) throw new RangeError('年間走行距離と燃料単価を確認してください')
  if (!leftEconomy || !rightEconomy || leftEconomy.cycle !== rightEconomy.cycle ||
      !['WLTC', 'JC08'].includes(leftEconomy.cycle) ||
      !valid(leftEconomy.kmPerL, 1, 100) || !valid(rightEconomy.kmPerL, 1, 100)) {
    throw new RangeError('同一測定方式の公式燃費が2台分必要です')
  }
  const annualYen = economy => Math.round(Number(distanceKm) / economy.kmPerL * Number(yenPerLitre))
  const left = annualYen(leftEconomy), right = annualYen(rightEconomy)
  let recoveryYears = null
  const hasPrices = supplied(leftPriceYen) && supplied(rightPriceYen)
  if (supplied(leftPriceYen) !== supplied(rightPriceYen)) throw new RangeError('購入総額は左右両方を入力してください')
  if (hasPrices) {
    if (!valid(leftPriceYen, 0, 100000000) || !valid(rightPriceYen, 0, 100000000) ||
        !Number.isInteger(Number(leftPriceYen)) || !Number.isInteger(Number(rightPriceYen))) throw new RangeError('購入総額を確認してください')
    const premium = Number(leftPriceYen) - Number(rightPriceYen)
    const saving = right - left
    if (premium > 0 && saving > 0) recoveryYears = premium / saving
    else if (premium < 0 && saving < 0) recoveryYears = -premium / -saving
  }
  return { cycle: leftEconomy.cycle, leftAnnualYen: left, rightAnnualYen: right,
    differenceYen: Math.abs(left - right), lowerFuelSide: left === right ? null : left < right ? 'left' : 'right', recoveryYears }
}
