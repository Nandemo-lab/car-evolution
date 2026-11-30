import { readdir } from 'node:fs/promises'
import { availableComparisonSpecs, compareSelection } from '../src/compare-selection.js'

const catalogCars = {
  alphard: ['ALPHARD', 'ALPHARD_G', 'ALPHARD_HYBRID'],
  harrier: ['HARRIER', 'HARRIER_HYBRID'], prius: ['PRIUS', 'PRIUS_PHV'],
  rav4: ['RAV4', 'RAV4_PHV'], vellfire: ['VELLFIRE', 'VELLFIRE_HYBRID'],
  yaris: ['YARIS', 'VITZ'],
  'corolla-cross': ['COROLLA_CROSS'],
}

// The UI may omit an unverified field. A populated field must describe one
// explicit catalog grade, not a whole generation or a mix of specifications.
export function validateExactSpec(spec, generation, label) {
  const errors = []
  const report = message => errors.push(`${label}: ${message}`)
  if (!/^\d{4}年\d{1,2}月\s+\S/.test(spec.grade ?? '')) report('catalog month and grade missing')
  if (!/^[A-Z0-9]+-[A-Z0-9]+$/.test(spec.code ?? '')) report('exact type code missing')
  const bareCode = (spec.code ?? '').split('-').at(-1)
  if (bareCode && !generation.code?.includes(bareCode) && !generation.comparisonCodes?.includes(bareCode)) report('type code differs from generation')
  const gradeYear = Number((spec.grade ?? '').match(/^\d{4}/)?.[0])
  if (Number.isFinite(gradeYear) && Number(generation.startYear) > gradeYear) report('grade predates generation')
  for (const [key, min, max] of [
    ['length', 2500, 6000], ['width', 1200, 2300], ['height', 1000, 2600],
    ['wheelbase', 1800, 4000], ['turningRadius', 3, 9], ['seats', 2, 11], ['weight', 500, 3500],
  ]) {
    if (spec[key] !== undefined && (typeof spec[key] !== 'number' || !Number.isFinite(spec[key]) || spec[key] < min || spec[key] > max)) report(`${key} out of range`)
  }
  if (!['length', 'width', 'height', 'seats'].some(key => Number.isFinite(spec[key]))) report('no verified comparable dimensions or capacity')
  for (const key of ['source', 'doorSource']) {
    if (key === 'doorSource' && spec.slidingDoors === undefined) continue
    if (key === 'doorSource' && !spec[key]) { report('sliding-door source missing'); continue }
    let url
    try { url = new URL(spec[key]) } catch { report(`${key} URL invalid`); continue }
    if (url.protocol !== 'https:' || !/^(?:[a-z0-9-]+\.)*(?:toyota\.jp|global\.toyota|honda\.co\.jp|nissan\.co\.jp|suzuki\.co\.jp|mazda\.co\.jp|subaru\.jp|daihatsu\.co\.jp|mitsubishi-motors\.co\.jp)$/.test(url.hostname)) report(`${key} must be an official HTTPS source`)
  }
  // Catalog pages identify one model and release month. A valid Toyota URL
  // for another sibling car must never certify this grade's measurements.
  if (spec.source) {
    const catalog = /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-([A-Z0-9_]+)\/(\d{4})(\d{2})\/\d+\/?$/.exec(spec.source)
    const slug = label.split(':')[0]
    if (catalog) {
      const expected = catalogCars[slug] ?? [slug.replaceAll('-', '_').toUpperCase()]
      if (!expected.includes(catalog[1])) report('catalog vehicle differs from selected car')
      const month = (spec.grade ?? '').match(/^(\d{4})年(\d{1,2})月/)
      if (!month || +month[1] !== +catalog[2] || +month[2] !== +catalog[3]) report('catalog release month differs from stated grade')
    }
  }
  if (spec.slidingDoors !== undefined && typeof spec.slidingDoors !== 'boolean') report('slidingDoors must be boolean')
  if (spec.drive !== undefined && !['FF', '2WD', '4WD', 'AWD', 'E-Four'].includes(spec.drive)) report('unknown drive designation')
  if (spec.fuelEconomy !== undefined) {
    const { cycle, kmPerL } = spec.fuelEconomy ?? {}
    if (!['WLTC', 'JC08', '10・15'].includes(cycle) || !Number.isFinite(kmPerL) || kmPerL < 3 || kmPerL > 50) report('fuel economy must carry a known cycle and plausible km/L')
  }
  return errors
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const files = (await readdir(new URL('../src/cars/', import.meta.url))).filter(name => name.endsWith('.js'))
  const cars = await Promise.all(files.map(async name => ({ ...(await import(`../src/cars/${name}`)).default, slug: name.slice(0, -3) })))
  const generations = cars.flatMap(car => car.generations.map((generation, index) => ({ car, generation, index })))
  const errors = []
  let verified = 0
  const fingerprints = new Set()
  const sourceUrls = new Set()
  for (const selection of generations) {
    const candidates = availableComparisonSpecs(selection.car.slug, selection.index)
    const ids = new Set()
    for (const spec of candidates) {
      verified++
      const label = `${selection.car.slug}:${selection.index}:${spec.id}`
      errors.push(...validateExactSpec(spec, selection.generation, label))
      if (!/^[a-z0-9-]+$/.test(spec.id ?? '') || ids.has(spec.id)) errors.push(`${label}: variant ID invalid or repeated`)
      ids.add(spec.id)
      const fingerprint = `${selection.car.slug}|${spec.grade}|${spec.code}|${spec.source}`
      if (fingerprints.has(fingerprint)) errors.push(`${label}: duplicated source-grade configuration`)
      fingerprints.add(fingerprint)
      if (sourceUrls.has(spec.source)) errors.push(`${label}: manufacturer grade URL reused`)
      sourceUrls.add(spec.source)
      const other = selection === generations[0] ? generations[1] : generations[0]
      if (!compareSelection({ ...selection, specId: spec.id }, other)?.[0]?.spec) errors.push(`${label}: comparison unavailable`)
    }
  }
  console.log(JSON.stringify({ generationCount: generations.length, exactSpecs: verified, errors }, null, 2))
  if (errors.length) process.exitCode = 1
}
