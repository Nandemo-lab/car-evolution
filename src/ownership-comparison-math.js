export function compareFuelChoice({ distance, fuelPrice, gasTotal, hybridTotal, gasEconomy, hybridEconomy }) {
  const values = [distance, fuelPrice, gasTotal, hybridTotal, gasEconomy, hybridEconomy]
  if (values.some(value => !Number.isFinite(value)) || distance < 0 || distance > 100000 ||
      fuelPrice < 1 || fuelPrice > 1000 || gasTotal < 0 || hybridTotal < 0 ||
      gasTotal > 100000000 || hybridTotal > 100000000 ||
      gasEconomy < 0.1 || gasEconomy > 100 || hybridEconomy < 0.1 || hybridEconomy > 100) {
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
export function compareOwnership(input) {
  const { holdingYears, gasNonFuelAnnual, hybridNonFuelAnnual, gasResale, hybridResale } = input
  if (!Number.isInteger(holdingYears) || holdingYears < 1 || holdingYears > 20) {
    throw new RangeError('保有年数は1〜20年の整数で入力してください。')
  }
  const fuel = compareFuelChoice(input)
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
    // Hold the user's non-fuel costs and resale assumptions constant while
    // comparing mileage scenarios. No resale forecast or loan quote is implied.
    const fixedGap = fuel.purchaseGap + (hybridNonFuelAnnual - gasNonFuelAnnual) * holdingYears
      - (hybridResale - gasResale)
    const gapPerAnnualKm = -holdingYears * savingPerKm
    const crossing = gapPerAnnualKm === 0 ? null : -fixedGap / gapPerAnnualKm
    const distanceCrossover = crossing !== null && Number.isFinite(crossing) &&
      crossing >= 0 && crossing <= 100000 ? { annualKm: Math.max(0, crossing),
        cheaperAbove: gapPerAnnualKm < 0 ? 'second' : 'first' } : null
    const gapAtMaxDistance = fixedGap + gapPerAnnualKm * 100000
    const comparisonAcrossRange = distanceCrossover ? null
      : fixedGap === 0 && gapAtMaxDistance === 0 ? 'equal'
      : fixedGap >= 0 && gapAtMaxDistance >= 0 ? 'first' : 'second'
    adjusted = { gasOwnershipNet, hybridOwnershipNet, ownershipNetGap: hybridOwnershipNet - gasOwnershipNet,
      distanceCrossover, comparisonAcrossRange }
  }
  // Compare multiple horizons with the same annual assumptions. Resale is
  // intentionally excluded: a quote at one year cannot be reused at another.
  // Include non-fuel annual costs only when both candidates have values.
  const includeAnnualCosts = gasNonFuelAnnual != null && hybridNonFuelAnnual != null
  const horizonScenarios = [3, 5, 7, 10].map(years => {
    const first = input.gasTotal + years * (fuel.gasAnnualFuel + (includeAnnualCosts ? gasNonFuelAnnual : 0))
    const second = input.hybridTotal + years * (fuel.hybridAnnualFuel + (includeAnnualCosts ? hybridNonFuelAnnual : 0))
    return { years, first, second, gap: second - first }
  })
  // Mileage sensitivity only: do not assume that a resale quote, purchase
  // price or mileage-dependent maintenance is valid at a different distance.
  // Where both annual non-fuel values were supplied, show their fixed-input
  // subtotal separately from the fuel-only estimate.
  const mileageScenarios = [5000, 10000, 15000, 20000].map(distance => {
    const scenario = compareFuelChoice({ ...input, distance })
    const first = scenario.gasAnnualFuel + (includeAnnualCosts ? gasNonFuelAnnual : 0)
    const second = scenario.hybridAnnualFuel + (includeAnnualCosts ? hybridNonFuelAnnual : 0)
    return { distance, first, second, gap: second - first }
  })
  return { ...fuel, holdingYears, gasFuelSubtotal, hybridFuelSubtotal, fuelIncludedGap,
    breakEvenAnnualDistance, adjusted, incompleteOwnershipInputs: supplied > 0 && supplied < optional.length,
    horizons: { includeAnnualCosts, excludesResale: true, rows: horizonScenarios },
    mileage: { includeAnnualCosts, excludesPurchaseAndResale: true, rows: mileageScenarios } }
}

