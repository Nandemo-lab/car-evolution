export function compareSelection(left, right) {
  if (!left?.car || !right?.car || !left.generation || !right.generation) return null
  if (left.car.slug === right.car.slug && left.generation === right.generation) return null
  return [left, right].map(({ car, generation }) => ({
    name: car.vehicleName, slug: car.slug, era: generation.era, title: generation.title,
    code: generation.code, period: generation.period, image: generation.image,
    href: `/cars/${car.slug}.html`,
  }))
}
