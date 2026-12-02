import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { phase20FifthBuyerGuides } from '../src/data/phase20-fifth-buyer-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const pairs = [
  ['cx-5', 0, 'mazda-201811-cx5-20s-ff-6at', 'mazda-201811-cx5-25t-ff-6at'],
  ['legacy', 5, 'subaru-201710-outback-limited-awd', 'subaru-201810-outback-xbreak-awd'],
  ['freed', 2, 'honda-202611-freed-air-ex-ff-5', 'honda-202611-freed-air-ex-4wd-5'],
]

test('fifth tranche has exact source columns and distinct model discovery', async () => {
  assert.equal(phase20FifthBuyerGuides.length, 3)
  for (const [index, guide] of phase20FifthBuyerGuides.entries()) {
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

test('fuel and garage facts are grade-bound while ambiguous fuel remains absent', () => {
  const [ordinary, turbo] = pairs[0].slice(2).map(id => availableComparisonSpecs('cx-5', 0).find(spec => spec.id === id))
  assert.equal(ordinary.fuelEconomy.kmPerL, 14.6)
  assert.equal(turbo.fuelEconomy.kmPerL, 12.6)
  const [limited, xbreak] = pairs[1].slice(2).map(id => availableComparisonSpecs('legacy', 5).find(spec => spec.id === id))
  assert.equal(xbreak.height - limited.height, 55)
  const [ff, awd] = pairs[2].slice(2).map(id => availableComparisonSpecs('freed', 2).find(spec => spec.id === id))
  assert.equal(awd.height - ff.height, 25)
  assert.equal(ff.fuelEconomy, undefined)
  assert.equal(awd.fuelEconomy, undefined)
})
