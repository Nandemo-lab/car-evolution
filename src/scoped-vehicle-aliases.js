// A family page may include distinct bodies. Body aliases need a matching
// published grade or generation title; exact chassis codes are checked by
// the verified filter separately.
export function scopedVehicleAliases(car, labels) {
  const evidence = car.variantAliasEvidence || {}
  return (car.aliases || []).filter(alias => {
    const printed = evidence[alias]
    return !printed || labels.some(label => String(label || '').normalize('NFKC').toLowerCase()
      .includes(printed.normalize('NFKC').toLowerCase()))
  })
}
