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

// Additional body-envelope comparison; never determines practical parking fit.
// The third vehicle is the launch-spec HEV Adventure, independently scoped in
// the comparison's existing Toyota sources. Its turning radius is not inferred.
const envelopes=[
  {...official[0],length:4600},
  {...official[1],length:4600},
  {label:'2025年 HEV Adventure',length:4620,width:1880,height:1680,radius:null},
]
export function rav4ParkingEnvelope(entranceWidth,entranceHeight,desiredSideMargin,usableDepth) {
  if (![entranceWidth,entranceHeight,desiredSideMargin,usableDepth].every(Number.isSafeInteger) ||
      !parkingArithmetic(entranceWidth,entranceHeight,desiredSideMargin) ||
      usableDepth<=0 || usableDepth>20000) return null
  return envelopes.map(car=>({...car,
    remainingWidth:entranceWidth-car.width,
    remainingHeight:entranceHeight-car.height,
    remainingDepth:usableDepth-car.length,
    meetsDesiredSideMargin:entranceWidth-car.width>=2*desiredSideMargin,
  }))
}
