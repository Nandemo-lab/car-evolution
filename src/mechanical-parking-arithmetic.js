function readNumber(value, unit) {
  const match = String(value).trim().match(unit === 'kg' ? /^((?:\d{1,3}(?:,\d{3})+|\d+))\s*kg$/ : /^((?:\d{1,3}(?:,\d{3})+|\d+))\s*mm$/)
  if (!match) return null
  const number = Number(match[1].replaceAll(',', ''))
  return Number.isSafeInteger(number) && number > 0 ? number : null
}

export function readMechanicalParkingBodies(rows, labels) {
  const dimensions = rows.find(row => row[0] === '全長×全幅×全高')
  const weights = rows.find(row => row[0] === '車両重量')
  if (!dimensions || !weights || labels?.length !== 2) return null
  const bodies = [1, 2].map(index => {
    const size = String(dimensions[index]).trim().match(/^((?:\d{1,3}(?:,\d{3})+|\d+))×((?:\d{1,3}(?:,\d{3})+|\d+))×((?:\d{1,3}(?:,\d{3})+|\d+))\s*mm$/)
    return {
      label: labels[index - 1],
      length: size ? Number(size[1].replaceAll(',', '')) : null,
      width: size ? Number(size[2].replaceAll(',', '')) : null,
      height: size ? Number(size[3].replaceAll(',', '')) : null,
      weight: readNumber(weights[index], 'kg'),
    }
  })
  return bodies.every(body => [body.length, body.width, body.height, body.weight].every(value => Number.isSafeInteger(value) && value > 0)) ? bodies : null
}

export function mechanicalParkingDifferences(bodies, limits) {
  if (!Array.isArray(bodies) || bodies.length !== 2) return null
  const { width, depth, height, weight } = limits
  if (![width, depth, height].every(Number.isSafeInteger)) return null
  if (width < 1 || width > 10000 || depth < 1 || depth > 20000 || height < 1 || height > 5000) return null
  if (weight !== null && (!Number.isSafeInteger(weight) || weight < 1 || weight > 10000)) return null
  return bodies.map(body => ({
    label: body.label,
    widthDifference: width - body.width,
    depthDifference: depth - body.length,
    heightDifference: height - body.height,
    weightDifference: weight === null ? null : weight - body.weight,
  }))
}
