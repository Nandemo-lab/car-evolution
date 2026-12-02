// A displayed calculation applies only to the inputs that produced it.
export function bindResultFreshness(form, result, message) {
  const invalidate = () => { result.textContent = message }
  form.addEventListener('input', invalidate)
  form.addEventListener('change', invalidate)
  return invalidate
}
