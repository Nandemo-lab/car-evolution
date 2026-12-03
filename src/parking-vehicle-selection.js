// Official dimensions belong to the selected exact grade. Returning to
// manual entry must never leave the previous vehicle's dimensions behind.
export function setSelectedVehicleDimensions(elements, spec) {
  for (const [field, key] of [['carLength', 'length'], ['carWidth', 'width'], ['carHeight', 'height']]) {
    elements[field].value = spec?.[key] ?? ''
  }
}
