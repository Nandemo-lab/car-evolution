import { readdir } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const files = (await readdir(new URL('../src/cars/', import.meta.url))).filter(name => name.endsWith('.js'))
let total = 0
let comparable = 0
const gaps = []
for (const file of files) {
  const car = (await import(`../src/cars/${file}`)).default
  const slug = file.slice(0, -3)
  for (let index = 0; index < car.generations.length; index++) {
    total++
    const generation = car.generations[index]
    if (availableComparisonSpecs(slug, index).length) comparable++
    else gaps.push({ slug, index, era: generation.era, code: generation.code })
  }
}

const expected = JSON.stringify([{ slug: 'pajero', index: 0 }, { slug: 'pajero', index: 1 }])
const actual = JSON.stringify(gaps.map(({ slug, index }) => ({ slug, index })))
const errors = []
if (total !== 140) errors.push(`expected 140 registered generations, found ${total}`)
if (comparable !== 138) errors.push(`expected 138 source-verified comparable generations, found ${comparable}`)
if (actual !== expected) errors.push(`unexpected comparison gaps: ${actual}`)
console.log(JSON.stringify({ registeredGenerations: total, comparableGenerations: comparable, gaps, errors }, null, 2))
if (errors.length) process.exitCode = 1
