import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderBuyerDecisionGuide } from '../src/buyer-decision-guide-html.js'

const root = fileURLToPath(new URL('..', import.meta.url))
if (new Set(buyerDecisionGuides.map(item => item.slug)).size !== buyerDecisionGuides.length) throw new Error('Duplicate buyer guide URL')
const get = async ([slug, generation, id]) => {
  const car = (await import(`../src/cars/${slug}.js`)).default
  const spec = availableComparisonSpecs(slug, generation).find(item => item.id === id)
  return [car, spec]
}
for (const guide of buyerDecisionGuides) {
  const [[leftCar, left], [rightCar, right]] = await Promise.all([get(guide.left), get(guide.right)])
  const html = renderBuyerDecisionGuide(guide, leftCar, rightCar, left, right)
  const target = resolve(root, `${guide.slug}.html`)
  if (process.argv.includes('--check')) {
    if (await readFile(target, 'utf8') !== html) throw new Error(`Outdated buyer decision guide: ${guide.slug}`)
  } else await writeFile(target, html)
}
console.log(`${buyerDecisionGuides.length} buyer decision guides ${process.argv.includes('--check') ? 'checked' : 'generated'}`)
