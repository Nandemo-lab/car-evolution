const official = [
  { label: '2019年 HYBRID G', width: 1855, height: 1685, radius: '5.5m' },
  { label: '2025年 HEV Z', width: 1855, height: 1680, radius: '5.7m' },
]

export function parkingArithmetic(entranceWidth, entranceHeight, desiredSideMargin) {
  const values = [entranceWidth, entranceHeight, desiredSideMargin]
  if (values.some(value => !Number.isFinite(value) || value <= 0)) return null
  if (entranceWidth > 10000 || entranceHeight > 10000 || desiredSideMargin > 1000) return null
  return official.map(car => ({
    ...car,
    remainingWidth: entranceWidth - car.width,
    remainingHeight: entranceHeight - car.height,
    meetsDesiredSideMargin: entranceWidth - car.width >= 2 * desiredSideMargin,
  }))
}
