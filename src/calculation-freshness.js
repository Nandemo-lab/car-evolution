// A displayed calculation applies only to the inputs that produced it.
export function bindResultFreshness(form, result, message) {
  const invalidate = () => { result.textContent = message }
  form.addEventListener('input', invalidate)
  form.addEventListener('change', invalidate)
  return invalidate
}

// Assigning a value across two forms does not fire an input event. A prior
// calculation on the destination form must be invalidated explicitly.
export function syncCalculatedInput(field, value, result, calculatedSelector, message) {
  if (!field || field.value === value) return false
  field.value = value
  if (result?.querySelector(calculatedSelector)) result.textContent = message
  return true
}
