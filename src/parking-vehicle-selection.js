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
