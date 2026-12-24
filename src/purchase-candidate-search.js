// Rank and filter only the rows already verified by the catalogue. The cost
// engine, not another approximation of the fuels/official figures, decides
// whether a row or set of rows can be used.
import { fuelCostEligibility } from './vehicle-running-cost.js'

export function purchaseCandidateView(rows, selected = [], { purchase = false, includeUnavailable = false } = {}) {
  const selectedSpecs = selected.map(row => row.spec)
  // A historic/shared shortlist may contain an incompatible or unsupported
  // pair. Still show viable replacement candidates rather than a dead end.
  const selectedReason = selectedSpecs.length
    ? fuelCostEligibility(selectedSpecs.length === 1 ? [selectedSpecs[0], selectedSpecs[0]] : selectedSpecs)
    : null
  const comparisonSpecs = selectedReason ? [] : selectedSpecs
  const items = rows.map(row => {
    const ownReason = fuelCostEligibility([row.spec, row.spec])
    const pairReason = !ownReason && comparisonSpecs.length
      ? fuelCostEligibility([...comparisonSpecs, row.spec]) : null
    return { row, ownReason, reason: ownReason || pairReason }
  })
  const eligible = items.filter(item => !item.reason)
  const unavailable = items.filter(item => item.reason)
  // A purchase search starts with a comparable specification and the newest
  // stated grade year. Unknown years remain unknown; ties preserve catalogue
  // order. Visual mode intentionally keeps the original ordering.
  const prioritized = purchase ? eligible.slice().sort((a, b) =>
    (b.row.year ?? 0) - (a.row.year ?? 0)) : eligible
  return {
    items: purchase ? (includeUnavailable ? unavailable : prioritized) : items,
    availableCount: eligible.length,
    unavailableCount: unavailable.length,
    selectedReason,
  }
}
