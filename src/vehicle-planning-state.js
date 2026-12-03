import { selectCandidateKeys, recoverSavedCandidateKeys } from './vehicle-selection-journey.js'

// Session-only handoff for visitor-entered planning assumptions. These values
// are never put in analytics or automatically included in shareable URLs.
const KEY = 'carvista.buyer-planning.v1'
const JOURNEY_KEY = 'carvista.buyer-candidates-session.v1'
const limits = {
  spaceLength: [2000, 15000], spaceWidth: [1200, 10000], limitHeight: [1100, 6000], sideMargin: [0, 1500],
  distanceKm: [1, 100000], yenPerLitre: [1, 1000], purchaseBudgetMan: [0, 10000],
}
const gradeKey = /^[a-z0-9-]+:\d+:[a-z0-9-]+$/
const costFields = ['downPaymentYen', 'taxYen', 'insuranceYen', 'maintenanceYen', 'parkingYen', 'resale3Yen', 'resale5Yen', 'resale7Yen', 'resale10Yen']
const suppliedNumber = value => (typeof value === 'string' || typeof value === 'number') &&
  String(value).trim() !== '' && Number.isFinite(Number(value))

export function cleanPlanningState(source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return {}
  const state = {}
  for (const [key, [min, max]] of Object.entries(limits)) {
    const value = source[key]
    if (!suppliedNumber(value)) continue
    const number = Number(value)
    // Restored session values must satisfy the same step as the visible
    // number controls. A fractional width, km or budget otherwise renders in
    // the form but blocks its native submit until the visitor edits it.
    const validStep = key === 'yenPerLitre' ? Math.abs(number * 10 - Math.round(number * 10)) < 1e-6
      : Number.isSafeInteger(number)
    if (Number.isFinite(number) && number >= min && number <= max && validStep) state[key] = number
  }
  const prices = source.purchaseByGrade
  if (prices && typeof prices === 'object' && !Array.isArray(prices)) {
    const valid = Object.entries(prices).filter(([key, value]) => gradeKey.test(key) && suppliedNumber(value) &&
      Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100000000).slice(0, 3)
    if (valid.length) state.purchaseByGrade = Object.fromEntries(valid.map(([key, value]) => [key, Number(value)]))
  }
  if (source.costByGrade && typeof source.costByGrade === 'object' && !Array.isArray(source.costByGrade)) {
    const costs = Object.entries(source.costByGrade).filter(([key]) => gradeKey.test(key)).slice(0, 3).map(([key, value]) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return [key, {}]
      const accepted = Object.fromEntries(costFields.filter(field => suppliedNumber(value[field]) &&
        Number.isInteger(Number(value[field])) && Number(value[field]) >= 0 && Number(value[field]) <= 100000000)
        .map(field => [field, Number(value[field])]))
      // Principal-only loans accept exact yen; a saved amount must fit
      // the same controls and never be silently rounded on restoration.
      if (suppliedNumber(value.loanPrincipalYen) &&
          Number.isInteger(Number(value.loanPrincipalYen)) && Number(value.loanPrincipalYen) >= 1 &&
          Number(value.loanPrincipalYen) <= 100000000) {
        accepted.loanPrincipalYen = Number(value.loanPrincipalYen)
      }
      if (suppliedNumber(value.loanMonths) &&
          Number.isInteger(Number(value.loanMonths)) && Number(value.loanMonths) >= 1 && Number(value.loanMonths) <= 180) {
        accepted.loanMonths = Number(value.loanMonths)
      }
      if (suppliedNumber(value.annualRatePercent) &&
          Number.isFinite(Number(value.annualRatePercent)) && Number(value.annualRatePercent) >= 0 && Number(value.annualRatePercent) <= 30) {
        accepted.annualRatePercent = Number(value.annualRatePercent)
      }
      return [key, accepted]
    }).filter(([, value]) => Object.keys(value).length)
    if (costs.length) state.costByGrade = Object.fromEntries(costs)
  }
  return state
}

export function readPlanningState(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(KEY) || 'null')
    return parsed?.version === 1 ? cleanPlanningState(parsed.values) : {}
  } catch { return {} }
}

// A visitor may replace one of three comparison candidates after entering
// prices. Keep the most recently edited grade instead of silently dropping it
// behind three older entries when the session state is bounded.
function mergeRecentGrades(before, patch, nested = false) {
  const values = new Map(Object.entries(before || {}).filter(([key]) => gradeKey.test(key)))
  for (const [key, value] of Object.entries(patch || {})) {
    if (!gradeKey.test(key)) continue
    const previous = values.get(key)
    values.delete(key)
    values.set(key, nested && previous && typeof previous === 'object' && !Array.isArray(previous) &&
      value && typeof value === 'object' && !Array.isArray(value) ? { ...previous, ...value } : value)
  }
  return Object.fromEntries([...values].slice(-3))
}

export function updatePlanningState(patch, storage) {
  const before = readPlanningState(storage)
  // Validate before bounding the most recent three grades. An invalid fourth
  // price must not evict a genuine quote and then disappear during cleaning.
  const validPatch = cleanPlanningState(patch)
  const next = cleanPlanningState({ ...before, ...validPatch,
    purchaseByGrade: mergeRecentGrades(before.purchaseByGrade, validPatch.purchaseByGrade),
    costByGrade: mergeRecentGrades(before.costByGrade, validPatch.costByGrade, true) })
  try { storage.setItem(KEY, JSON.stringify({ version: 1, values: next })); return true } catch { return false }
}

export function clearPlanningState(storage) {
  try { storage.removeItem(KEY); return true } catch { return false }
}

export function removePlanningValue(name, storage, key = null) {
  const state = readPlanningState(storage)
  if (key == null && Object.hasOwn(limits, name)) delete state[name]
  else if (gradeKey.test(key || '') && name === 'purchaseYen') {
    if (state.purchaseByGrade) delete state.purchaseByGrade[key]
  } else if (gradeKey.test(key || '') && [...costFields, 'annualRatePercent', 'loanPrincipalYen', 'loanMonths'].includes(name)) {
    if (state.costByGrade?.[key]) delete state.costByGrade[key][name]
  } else return false
  try { storage.setItem(KEY, JSON.stringify({ version: 1, values: cleanPlanningState(state) })); return true } catch { return false }
}

// The generic offer form's A/B labels have no verified-grade assignment.
// A transferred amount is an on-screen draft, not a new price or principal
// for the grade identified by the separate loan page URL.
export function clearGradeFinanceForUnboundOffer(key, storage) {
  if (!gradeKey.test(key || '')) return false
  const state = readPlanningState(storage)
  if (state.purchaseByGrade) delete state.purchaseByGrade[key]
  if (state.costByGrade?.[key]) {
    delete state.costByGrade[key].downPaymentYen
    delete state.costByGrade[key].loanPrincipalYen
  }
  try { storage.setItem(KEY, JSON.stringify({ version: 1, values: cleanPlanningState(state) })); return true } catch { return false }
}

// A temporary route back to exact published grades. Empty is an intentional
// cleared list; null means this tab has not begun a candidate journey.
export function readJourneyCandidates(rows, storage) {
  try {
    const saved = JSON.parse(storage.getItem(JOURNEY_KEY) || 'null')
    if (saved?.version !== 1) return null
    const accepted = recoverSavedCandidateKeys(saved.keys, rows)
    return accepted && (accepted.length || saved.keys.length === 0) ? accepted : null
  } catch { return null }
}

export function writeJourneyCandidates(keys, rows, storage) {
  const accepted = selectCandidateKeys((keys || []).join(','), rows)
  if (accepted.length !== keys.length) return false
  try { storage.setItem(JOURNEY_KEY, JSON.stringify({ version: 1, keys: accepted })); return true } catch { return false }
}
