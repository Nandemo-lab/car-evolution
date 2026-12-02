import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { phase20SecondBuyerGuides } from '../src/data/phase20-second-buyer-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const pairs = [
  ['noah', 1, 'toyota-201209-noah-x-g-edition-ff-seven', 'toyota-201209-noah-x-g-edition-4wd-seven'],
  ['stepwgn', 4, 'honda-202001-stepwgn-modulox-gas-ff-7', 'honda-202001-stepwgn-modulox-gas-ff-8'],
  ['jimny', 1, 'suzuki-202607-jimny-nomade-fc-5mt', 'suzuki-202607-jimny-nomade-fc-4at'],
]

test('second tranche retains source-grade and model navigation boundaries', async () => {
  assert.equal(phase20SecondBuyerGuides.length, 3)
  for (const [index, guide] of phase20SecondBuyerGuides.entries()) {
    const [slug, generation, firstId, secondId] = pairs[index]
    assert.equal(guide.car, slug)
    const specs = availableComparisonSpecs(slug, generation)
    const first = specs.find(spec => spec.id === firstId)
    const second = specs.find(spec => spec.id === secondId)
    assert.ok(first && second, guide.slug)
    assert.ok(guide.sources.some(([, url]) => url === first.source), guide.slug)
    assert.ok(guide.sources.some(([, url]) => url === second.source), guide.slug)
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const model = (await import(`../src/cars/${guide.car}.js`)).default
    assert.ok(relatedEditorialGuides(model, guide.car).some(item => item.href === `/${guide.slug}.html`))
    await access(new URL(`..${guide.related}`, import.meta.url))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.inspection))
    assert.ok(guide.facts.length >= 6 && guide.checkSteps.length === 3)
    assert.ok(guide.sources.every(([, href]) => html.includes(href)))
    assert.equal((html.match(/照合済み制作画像はありません/g) ?? []).length, 1)
    assert.ok(!html.includes('<img '))
  }
})

test('Modulo X and Nomade keep manufacturer caveats with their exact rows', () => {
  const [seatSeven, seatEight] = pairs[1].slice(2).map(id => availableComparisonSpecs('stepwgn', 4).find(spec => spec.id === id))
  assert.equal(seatSeven.seats, 7)
  assert.equal(seatEight.seats, 8)
  assert.match(seatEight.sourceCondition, /設計参考値/)
  assert.equal(seatEight.fuelEconomy, undefined)
  const [manual, automatic] = pairs[2].slice(2).map(id => availableComparisonSpecs('jimny', 1).find(spec => spec.id === id))
  assert.equal(manual.fuelEconomy.kmPerL, 14.9)
  assert.equal(automatic.fuelEconomy.kmPerL, 13.6)
})
