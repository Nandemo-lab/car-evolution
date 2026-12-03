// A family page may include distinct bodies. Body aliases need a matching
// published grade or generation title; exact chassis codes are checked by
// the verified filter separately.
export function scopedVehicleAliases(car, labels) {
  const evidence = car.variantAliasEvidence || {}
  return (car.aliases || []).filter(alias => {
    const printed = evidence[alias]
    if (!printed) return true
    const normalized = labels.map(label => String(label || '').normalize('NFKC').toLowerCase())
    // An explicit list names complete generation titles. In particular,
    // "10系" must not accidentally match "210系" by substring.
    if (Array.isArray(printed)) return printed.some(reference => normalized.includes(reference.normalize('NFKC').toLowerCase()))
    return normalized.some(label => label.includes(printed.normalize('NFKC').toLowerCase()))
  })
}
