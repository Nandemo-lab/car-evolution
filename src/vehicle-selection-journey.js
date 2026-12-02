// Only keys from the published, source-backed grade registry may enter a list.
// Candidate keys are shareable in the URL; filter words stay in this tab.
export const MAX_CANDIDATES = 3
export const VERIFIED_RESULT_PAGE_SIZE = 40
const SAVED_CANDIDATES_KEY = 'carvista.verified-candidates.v1'
const SESSION_FILTERS_KEY = 'carvista.vehicle-filters.v1'
const filterNames = ['vehicleQuery', 'maker', 'seats', 'drive', 'powertrain', 'yearMin', 'yearMax', 'lengthMax', 'widthMax', 'heightMax', 'turningRadiusMax', 'fuelCycle', 'slidingDoors']

function cleanJourneyFilters(filters) {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) return {}
  const values = {}
  for (const name of filterNames) {
    const value = filters[name]
    if (name === 'slidingDoors') { if (value === true) values[name] = true; continue }
    if (typeof value !== 'string') continue
    const trimmed = value.trim()
    if (trimmed && trimmed.length <= 80) values[name] = trimmed
  }
  return values
}

// The search word and filter choices stay in this tab. Unlike candidate keys,
// they are not silently added to a shareable URL or persistent local storage.
export function readJourneyFilters(storage) {
  try {
    const saved = JSON.parse(storage.getItem(SESSION_FILTERS_KEY) || 'null')
    return saved?.version === 1 ? cleanJourneyFilters(saved.values) : {}
  } catch { return {} }
}

export function writeJourneyFilters(filters, storage) {
  try { storage.setItem(SESSION_FILTERS_KEY, JSON.stringify({ version: 1, values: cleanJourneyFilters(filters) })); return true }
  catch { return false }
}

export function selectCandidateKeys(raw, rows) {
  const keys = String(raw || '').split(',').filter(Boolean)
  if (keys.length > MAX_CANDIDATES || new Set(keys).size !== keys.length) return []
  const published = new Set(rows.map(row => row.key))
  return keys.every(key => published.has(key)) ? keys : []
}

// A return link has no private search word. Restore the tab's filters only
// when its exact shortlist is the one the visitor just took to another tool.
// A copied return URL for different cars behaves as a fresh shared URL.
export function sameTabJourneyReturn(raw, rows, sessionKeys, marker) {
  const shared = selectCandidateKeys(raw, rows)
  return marker === 'return' && shared.length > 0 && Array.isArray(sessionKeys) &&
    shared.length === sessionKeys.length && shared.every((key, index) => key === sessionKeys[index])
}

// A previously published grade can later be withheld. Recover the other
// still-published choices from this device, while keeping shared URL parsing
// strict and refusing duplicated or overlong saved lists.
export function recoverSavedCandidateKeys(keys, rows) {
  if (!Array.isArray(keys) || keys.length > MAX_CANDIDATES ||
      keys.some(key => typeof key !== 'string') || new Set(keys).size !== keys.length) return null
  const published = new Set(rows.map(row => row.key))
  return keys.filter(key => published.has(key))
}

export function addCandidate(keys, key, rows) {
  if (!rows.some(row => row.key === key) || keys.includes(key) || keys.length >= MAX_CANDIDATES) return keys
  return [...keys, key]
}

// A catalog search can match hundreds of verified grades. Keep rendering
// bounded on phones without hiding results after the first forty.
export function verifiedResultPage(rows, count = VERIFIED_RESULT_PAGE_SIZE) {
  const limit = Number.isSafeInteger(count) && count > 0 ? count : VERIFIED_RESULT_PAGE_SIZE
  const visible = rows.slice(0, limit)
  return { visible, remaining: rows.length - visible.length,
    nextCount: Math.min(rows.length, visible.length + VERIFIED_RESULT_PAGE_SIZE) }
}

// A saved shortlist survives a filter change, but the UI must show which
// exact grades no longer satisfy the active conditions before comparison.
export function shortlistFilterStatus(keys, rows, filteredRows) {
  const accepted = selectCandidateKeys((keys || []).join(','), rows)
  const matching = new Set(filteredRows.map(row => row.key))
  return { total: accepted.length, matching: accepted.filter(key => matching.has(key)).length,
    outside: accepted.filter(key => !matching.has(key)) }
}

export function exactComparisonKeys(selection, rows) {
  if (!Array.isArray(selection) || selection.length !== 2) return []
  const keys = selection.map(item => `${item?.car?.slug}:${item?.index}:${item?.specId}`)
  return selectCandidateKeys(keys.join(','), rows).length === 2 ? keys : []
}

// A hand-edited shared URL can pair a valid left/right comparison with an
// unrelated shortlist. Show the exact compared grades first so downstream
// purchase steps and the three-car table cannot describe different cars.
export function alignSharedComparisonKeys(keys, comparedKeys, rows) {
  const accepted = selectCandidateKeys((keys || []).join(','), rows)
  const exact = selectCandidateKeys((comparedKeys || []).join(','), rows)
  // The shortlist's detail button compares its first two entries. Having
  // both grades somewhere in a three-car list is not enough: the third grade
  // could otherwise replace one side of the comparison on the next click.
  if (exact.length !== 2 || exact.every(key => accepted.slice(0, 2).includes(key))) return { keys: accepted, changed: false }
  return { keys: [...exact, ...accepted.filter(key => !exact.includes(key))].slice(0, MAX_CANDIDATES), changed: true }
}

// The comparison renderer can resolve a representative grade when a shared
// URL has no Grade parameter. Use the resolved, published row on onward links.
export function resolvedComparisonKeys(selection, compared, rows) {
  if (!Array.isArray(selection) || !Array.isArray(compared) || selection.length !== 2 || compared.length !== 2) return []
  const keys = compared.map((item, index) => item?.spec?.id &&
    item.slug === selection[index]?.car?.slug && Number.isInteger(selection[index]?.index)
    ? `${item.slug}:${selection[index].index}:${item.spec.id}` : '')
  const published = new Set(rows.map(row => row.key))
  return keys.map(key => published.has(key) ? key : '')
}

export function routeCandidatesForSpec(key, keys, rows) {
  if (!rows.some(row => row.key === key)) return []
  const accepted = selectCandidateKeys((keys || []).join(','), rows)
  const index = accepted.indexOf(key)
  // Returning from the third candidate's checklist, parking or loan page
  // must make that exact grade part of the first two cars to compare.
  if (index >= 2) return [accepted[0], key, ...accepted.slice(1).filter(item => item !== key)]
  return index >= 0 ? accepted : [key, ...accepted].slice(0, MAX_CANDIDATES)
}

export function candidateShareQuery(keys, rows, filters = {}, comparison = '') {
  // A caller may hand us a URL with unrelated purchase inputs. Start with an
  // empty query and copy only the exact grade comparison coordinates.
  const source = new URLSearchParams(comparison)
  const values = new URLSearchParams()
  for (const name of ['left', 'right', 'leftGrade', 'rightGrade']) {
    const value = source.get(name)
    if (value && value.length <= 90) values.set(name, value)
  }
  const accepted = selectCandidateKeys(keys.join(','), rows)
  if (accepted.length) values.set('candidates', accepted.join(','))
  for (const [name, value] of Object.entries(cleanJourneyFilters(filters))) {
    if (!['maker', 'seats', 'drive', 'powertrain', 'yearMin', 'yearMax', 'lengthMax', 'widthMax', 'heightMax', 'turningRadiusMax', 'fuelCycle', 'slidingDoors'].includes(name)) continue
    if (value === true) values.set(name, '1')
    else if (value !== false && value != null && String(value).trim()) values.set(name, String(value).trim())
  }
  return `?${values}`
}

export function specJourneyLinks(key, rows) {
  const row = rows.find(item => item.key === key)
  if (!row) return null
  const parameter = new URLSearchParams({ spec: key })
  return {
    parking: `/parking-clearance.html?${parameter}`,
    checklist: `/used-car-condition-checklist.html?${parameter}`,
    detail: row.car.href || `/cars/${row.car.slug}.html`,
  }
}

// Keep onward inspection links tied to the two exact grades on screen.
export function comparisonChecklistLinks(keys, rows) {
  if (!Array.isArray(keys) || keys.length !== 2) return []
  return keys.flatMap((key, index) => {
    const href = specJourneyLinks(key, rows)?.checklist
    return href ? [{ side: index === 0 ? '左' : '右', href }] : []
  })
}

// Explicit opt-in only. Never persist a price, parking address or other
// visitor-supplied information with the three published catalog keys.
export function saveCandidateList(keys, rows, storage) {
  const accepted = selectCandidateKeys(keys.join(','), rows)
  if (!accepted.length) return false
  try {
    storage.setItem(SAVED_CANDIDATES_KEY, JSON.stringify({ version: 1, keys: accepted }))
    return true
  } catch { return false }
}

export function restoreCandidateListStatus(rows, storage) {
  try {
    const saved = JSON.parse(storage.getItem(SAVED_CANDIDATES_KEY) || 'null')
    if (saved?.version !== 1) return { keys: [], removed: 0 }
    const keys = recoverSavedCandidateKeys(saved.keys, rows)
    if (!keys) return { keys: [], removed: 0 }
    return { keys, removed: saved.keys.length - keys.length }
  } catch { return { keys: [], removed: 0 } }
}

export function restoreCandidateList(rows, storage) {
  return restoreCandidateListStatus(rows, storage).keys
}

export function clearSavedCandidates(storage) {
  try { storage.removeItem(SAVED_CANDIDATES_KEY); return true } catch { return false }
}
