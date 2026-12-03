// Compare only the visitor's own cost assumptions for the same holding
// period. A lower simulated cost says nothing about condition or suitability.
export function ownershipPeriodLeaders(rows) {
  if (!Array.isArray(rows) || rows.length < 2 || rows.length > 3 ||
      !Array.isArray(rows[0]?.years) || !rows[0].years.length) {
    throw new RangeError('比較候補と保有期間を確認してください')
  }
  return rows[0].years.map(({ year }, periodIndex) => {
    const costs = rows.map(row => {
      const period = row.years?.[periodIndex]
      if (period?.year !== year || !Number.isSafeInteger(period.totalYen)) {
        throw new RangeError('同じ保有期間の費用を確認してください')
      }
      return period.totalYen
    })
    const lowestYen = Math.min(...costs)
    const leaders = costs.flatMap((cost, index) => cost === lowestYen ? [index] : [])
    const nextYen = costs.filter(cost => cost > lowestYen)
    return { year, leaders, nextDifferenceYen: nextYen.length ? Math.min(...nextYen) - lowestYen : 0 }
  })
}
