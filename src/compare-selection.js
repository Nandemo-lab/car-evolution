// Exact catalog grades only. Other generations must not inherit these dimensions.
const exactSpecs = {
  'voxy:3': { grade: '2022年1月 S-G ガソリン 2WD・7人乗り', length: 4695, width: 1730, height: 1895, seats: 7, powertrain: '2.0L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141626/' },
  'sienta:2': { grade: '2022年8月 Z ガソリン 2WD・7人乗り', length: 4260, width: 1695, height: 1695, seats: 7, powertrain: '1.5L ガソリン', source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/202208/10144761/' },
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
