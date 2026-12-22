// Official dimensions belong to the selected exact grade. Returning to
// manual entry must never leave the previous vehicle's dimensions behind.
export function setSelectedVehicleDimensions(elements, spec) {
  for (const [field, key] of [['carLength', 'length'], ['carWidth', 'width'], ['carHeight', 'height']]) {
    elements[field].value = spec?.[key] ?? ''
  }
}

// Filtering is a view operation, not a different selected vehicle. A valid
// active grade remains available even when the new query excludes it.
export function parkingPickerChoices(verified, matching, selectedKey = '') {
  const active = verified.find(row => row.key === selectedKey)
  const retained = active && !matching.some(row => row.key === active.key) ? active : null
  return {
    rows: retained ? [retained, ...matching] : matching,
    selectedKey: active?.key ?? '',
    retainedKey: retained?.key ?? null,
  }
}

// Keep initial DOM small even with thousands of verified grades. Every
// matching row remains searchable, and the visitor can explicitly expand
// the entire matching set. A deep-linked or active grade is retained.
export function parkingPickerWindow(verified, matching, selectedKey = '', showAll = false, limit = 60) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('invalid picker limit')
  const window = showAll ? matching : matching.slice(0, limit)
  return { ...parkingPickerChoices(verified, window, selectedKey), matchingCount: matching.length,
    shownMatches: window.length, truncated: window.length < matching.length }
}
