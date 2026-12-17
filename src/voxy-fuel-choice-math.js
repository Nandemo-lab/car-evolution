export function compareVoxyFuelChoice({ distance, fuelPrice, gasTotal, hybridTotal, gasEconomy, hybridEconomy }) {
  const values = [distance, fuelPrice, gasTotal, hybridTotal, gasEconomy, hybridEconomy]
  if (values.some(value => !Number.isFinite(value)) || distance < 0 || distance > 100000 ||
      fuelPrice <= 0 || fuelPrice > 1000 || gasTotal < 0 || hybridTotal < 0 ||
      gasTotal > 100000000 || hybridTotal > 100000000 ||
      gasEconomy <= 0 || gasEconomy > 100 || hybridEconomy <= 0 || hybridEconomy > 100) {
    throw new RangeError('距離、燃料単価、支払総額、燃費をすべて確認してください。')
  }
  const gasAnnualFuel = distance / gasEconomy * fuelPrice
  const hybridAnnualFuel = distance / hybridEconomy * fuelPrice
  const annualSaving = gasAnnualFuel - hybridAnnualFuel
  const purchaseGap = hybridTotal - gasTotal
  const fuelOnlyYears = purchaseGap > 0 && annualSaving > 0 ? purchaseGap / annualSaving : null
  return { gasAnnualFuel, hybridAnnualFuel, annualSaving, purchaseGap, fuelOnlyYears }
}

/** A user-entered ownership scenario; no forecast of recurring costs or resale. */
export function compareVoxyOwnership(input) {
  const { holdingYears, gasNonFuelAnnual, hybridNonFuelAnnual, gasResale, hybridResale } = input
  if (!Number.isInteger(holdingYears) || holdingYears < 1 || holdingYears > 20) {
    throw new RangeError('保有年数は1〜20年の整数で入力してください。')
  }
  const fuel = compareVoxyFuelChoice(input)
  const gasFuelSubtotal = input.gasTotal + fuel.gasAnnualFuel * holdingYears
  const hybridFuelSubtotal = input.hybridTotal + fuel.hybridAnnualFuel * holdingYears
  const fuelIncludedGap = hybridFuelSubtotal - gasFuelSubtotal
  const savingPerKm = (1 / input.gasEconomy - 1 / input.hybridEconomy) * input.fuelPrice
  const breakEvenAnnualDistance = fuel.purchaseGap > 0 && savingPerKm > 0
    ? fuel.purchaseGap / (holdingYears * savingPerKm)
    : null

  const optional = [gasNonFuelAnnual, hybridNonFuelAnnual, gasResale, hybridResale]
  const supplied = optional.filter(value => value != null).length
  if (optional.some((value, i) => value != null &&
      (!Number.isFinite(value) || value < 0 || value > (i < 2 ? 10000000 : 100000000)))) {
    throw new RangeError('燃料以外の年額費用と売却見込額を確認してください。')
  }
  let adjusted = null
  if (supplied === optional.length) {
    const gasOwnershipNet = gasFuelSubtotal + gasNonFuelAnnual * holdingYears - gasResale
    const hybridOwnershipNet = hybridFuelSubtotal + hybridNonFuelAnnual * holdingYears - hybridResale
    adjusted = { gasOwnershipNet, hybridOwnershipNet, ownershipNetGap: hybridOwnershipNet - gasOwnershipNet }
  }
  return { ...fuel, holdingYears, gasFuelSubtotal, hybridFuelSubtotal, fuelIncludedGap,
    breakEvenAnnualDistance, adjusted, incompleteOwnershipInputs: supplied > 0 && supplied < optional.length }
}
