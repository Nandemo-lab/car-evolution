function millimetres(text) {
  if (typeof text !== 'string' || !/^[\d,]+\s*mm$/.test(text.trim())) return null
  const value = Number(text.replaceAll(',', '').replace('mm', '').trim())
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

export function garageCarBodies(dimensions, cars) {
  const length = dimensions.find(row => row[0] === '全長')
  const width = dimensions.find(row => row[0] === '全幅')
  if (!length || !width || cars?.length !== 2) return null
  const bodies = [1, 2].map(index => ({
    label: `${cars[index - 1].name}（${cars[index - 1].short}）`,
    length: millimetres(length[index]),
    width: millimetres(width[index]),
  }))
  return bodies.every(body => body.length && body.width) ? bodies : null
}

export function compareGarageBodies(bodies, { width, depth, sideMargin, lengthMargin }) {
  if (!bodies || bodies.length !== 2) return null
  if (![width, depth, sideMargin, lengthMargin].every(Number.isSafeInteger)) return null
  if (width < 1 || width > 10000 || depth < 1 || depth > 20000) return null
  if (sideMargin < 0 || sideMargin > 2000 || lengthMargin < 0 || lengthMargin > 4000) return null
  return bodies.map(body => {
    const widthRemaining = width - body.width
    const lengthRemaining = depth - body.length
    return {
      label: body.label,
      widthRemaining,
      lengthRemaining,
      meetsInputMargins: widthRemaining >= sideMargin * 2 && lengthRemaining >= lengthMargin,
    }
  })
}
