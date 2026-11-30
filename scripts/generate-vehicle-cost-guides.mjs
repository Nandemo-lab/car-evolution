import { writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { vehicleCostGuides } from '../src/data/vehicle-cost-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderVehicleCostGuide } from '../src/cost-guide-html.js'

const root = fileURLToPath(new URL('..', import.meta.url))
if (new Set(vehicleCostGuides.map(guide => guide.slug)).size !== vehicleCostGuides.length) throw new Error('Duplicate cost guide URL')
for (const guide of vehicleCostGuides) {
  const car = (await import(`../src/cars/${guide.car}.js`)).default
  const specs = availableComparisonSpecs(guide.car, guide.generation)
  const left = specs.find(spec => spec.id === guide.left)
  const right = specs.find(spec => spec.id === guide.right)
  const html = renderVehicleCostGuide(guide, car, left, right)
  const target = resolve(root, `${guide.slug}.html`)
  if (process.argv.includes('--check')) {
    if (await readFile(target, 'utf8') !== html) throw new Error(`Outdated cost guide: ${guide.slug}`)
  } else await writeFile(target, html)
}
console.log(`${vehicleCostGuides.length} cost guides ${process.argv.includes('--check') ? 'checked' : 'generated'}`)
