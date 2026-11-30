// Exact catalog grades only. Other generations must not inherit these dimensions.
const exactSpecs = {
  'voxy:3': { grade: '2022年1月 S-G ガソリン 2WD・7人乗り', code: '6BA-MZRA90W', length: 4695, width: 1730, height: 1895, wheelbase: 2850, turningRadius: 5.5, seats: 7, powertrain: '2.0L ガソリン', slidingDoors: true, doorSource: 'https://global.toyota/jp/newsroom/toyota/36614622.html', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141626/' },
  'sienta:2': { grade: '2022年8月 Z ガソリン 2WD・7人乗り', code: '5BA-MXPC10G', length: 4260, width: 1695, height: 1695, wheelbase: 2750, turningRadius: 5.0, seats: 7, powertrain: '1.5L ガソリン', slidingDoors: true, doorSource: 'https://global.toyota/jp/newsroom/toyota/37542166.html', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144761/' },
  'rav4:0': { grade: '2019年4月 HYBRID G E-Four・5人乗り', code: '6AA-AXAH54', length: 4600, width: 1855, height: 1685, wheelbase: 2690, turningRadius: 5.5, seats: 5, powertrain: '2.5L ハイブリッド', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/10120929/' },
  'harrier:3': { grade: '2020年6月 G ガソリン 2WD・5人乗り', code: '6BA-MXUA80', length: 4740, width: 1855, height: 1660, wheelbase: 2690, turningRadius: 5.5, seats: 5, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-HARRIER/202006/10130078/' },
}

export function parseComparisonQuery(query, cars) {
  const values = new URLSearchParams(query)
  const resolve = side => {
    const raw = values.get(side) || ''
    const match = /^([a-z0-9-]+):(\d{1,2})$/.exec(raw)
    const car = match && cars.find(item => item.slug === match[1])
    const index = match && Number(match[2])
    return car && index < car.generations.length ? { car, generation: car.generations[index], index } : null
  }
  const left = resolve('left'), right = resolve('right')
  return left && right && compareSelection(left, right) ? [left, right] : null
}

export function comparisonQuery(left, right) {
  const values = new URLSearchParams()
  values.set('left', `${left.car.slug}:${left.index}`)
  values.set('right', `${right.car.slug}:${right.index}`)
  return `?${values.toString()}`
}

export function compareSelection(left, right) {
  if (!left?.car || !right?.car || !left.generation || !right.generation) return null
  if (left.car.slug === right.car.slug && left.generation === right.generation) return null
  return [left, right].map(({ car, generation, index }) => ({
    name: car.vehicleName, slug: car.slug, era: generation.era, title: generation.title,
    code: generation.code, period: generation.period, image: generation.image,
    features: (generation.annotations || []).map(item => item.label.replace(/<[^>]+>/g, '')).slice(0, 2),
    spec: exactSpecs[`${car.slug}:${index ?? car.generations.indexOf(generation)}`] || null,
    href: `/cars/${car.slug}.html`,
  }))
}
