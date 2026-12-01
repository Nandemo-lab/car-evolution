import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderBuyerDecisionGuide } from '../src/buyer-decision-guide-html.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const check = process.argv.includes('--check')
if (new Set(carCostRound3Guides.map(guide => guide.slug)).size !== carCostRound3Guides.length) {
  throw new Error('Duplicate phase19 cost guide URL')
}
const get = async ([slug, generation, id]) => {
  const car = (await import(`../src/cars/${slug}.js`)).default
  return [car, availableComparisonSpecs(slug, generation).find(spec => spec.id === id)]
}
for (const guide of carCostRound3Guides) {
  const [[leftCar, left], [rightCar, right]] = await Promise.all([get(guide.left), get(guide.right)])
  const html = renderBuyerDecisionGuide(guide, leftCar, rightCar, left, right)
  const target = resolve(root, `${guide.slug}.html`)
  if (check) {
    if (await readFile(target, 'utf8') !== html) throw new Error(`Outdated cost guide: ${guide.slug}`)
  } else await writeFile(target, html)
}
console.log(`${carCostRound3Guides.length} cost decision guides ${check ? 'checked' : 'generated'}`)
