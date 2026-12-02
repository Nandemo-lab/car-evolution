import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { phase20ThirdBuyerGuides } from '../src/data/phase20-third-buyer-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const pairs = [
  ['vezel', 0, 'honda-201312-vezel-hybrid-x-ff', 'honda-201312-vezel-x-ff'],
  ['n-one', 0, 'honda-201211-none-g-l-4wd', 'honda-201211-none-tourer-4wd'],
  ['voxy', 1, 'toyota-201110-voxy-zs-kirameki-ii-ff-seven', 'toyota-201305-voxy-zs-kirameki-z-ff-seven'],
]

test('third tranche uses distinct official columns, source links and model discovery', async () => {
  assert.equal(phase20ThirdBuyerGuides.length, 3)
  for (const [index, guide] of phase20ThirdBuyerGuides.entries()) {
    const [slug, generation, firstId, secondId] = pairs[index]
    assert.equal(guide.car, slug)
    const specs = availableComparisonSpecs(slug, generation)
    const first = specs.find(spec => spec.id === firstId)
    const second = specs.find(spec => spec.id === secondId)
    assert.ok(first && second, guide.slug)
    assert.ok(guide.sources.some(([, href]) => href === first.source), guide.slug)
    assert.ok(guide.sources.some(([, href]) => href === second.source), guide.slug)
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const model = (await import(`../src/cars/${slug}.js`)).default
    assert.ok(relatedEditorialGuides(model, slug).some(item => item.href === `/${guide.slug}.html`))
    await access(new URL(`..${guide.related}`, import.meta.url))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.inspection))
    assert.ok(guide.facts.length >= 6 && guide.checkSteps.length === 3)
    assert.ok(guide.sources.every(([, href]) => html.includes(href)))
    assert.equal((html.match(/照合済み制作画像はありません/g) ?? []).length, 1)
    assert.ok(!html.includes('<img '))
  }
})

test('comparison cycles and exact trim distinctions survive publication', () => {
  const [hybrid, gas] = pairs[0].slice(2).map(id => availableComparisonSpecs('vezel', 0).find(spec => spec.id === id))
  assert.equal(hybrid.fuelEconomy.cycle, 'JC08')
  assert.equal(gas.fuelEconomy.cycle, 'JC08')
  assert.equal(hybrid.powertrain.includes('7速DCT'), true)
  assert.equal(gas.powertrain.includes('CVT'), true)
  const [first, second] = pairs[2].slice(2).map(id => availableComparisonSpecs('voxy', 1).find(spec => spec.id === id))
  assert.equal(first.height, second.height)
  assert.equal(first.fuelEconomy.kmPerL, second.fuelEconomy.kmPerL)
})
