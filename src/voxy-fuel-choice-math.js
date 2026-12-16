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
