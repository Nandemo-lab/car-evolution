import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { phase20FourthBuyerGuides } from '../src/data/phase20-fourth-buyer-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const pairs = [
  ['move', 0, 'daihatsu-202109-move-x-turbo-saiii-ff', 'daihatsu-202109-move-custom-rs-hyper-limited-ff'],
  ['delica-d5', 1, 'mitsubishi-202504-delica-d5-g-7', 'mitsubishi-202601-delica-d5-sawc-g-7'],
  ['elgrand', 2, 'nissan-201812-elgrand-e52-te52-8', 'nissan-202010-elgrand-e52-250-highway-star-s-te52-8'],
]

test('fourth tranche has exact official rows and independent linked buying decisions', async () => {
  assert.equal(phase20FourthBuyerGuides.length, 3)
  for (const [index, guide] of phase20FourthBuyerGuides.entries()) {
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

test('turning, body-width, and fuel-cycle distinctions are preserved', () => {
  const [moveX, moveRs] = pairs[0].slice(2).map(id => availableComparisonSpecs('move', 0).find(spec => spec.id === id))
  assert.equal(moveX.turningRadius, 4.4)
  assert.equal(moveRs.turningRadius, 4.7)
  const [oldD5, newD5] = pairs[1].slice(2).map(id => availableComparisonSpecs('delica-d5', 1).find(spec => spec.id === id))
  assert.equal(newD5.width - oldD5.width, 20)
  const [oldE52, newE52] = pairs[2].slice(2).map(id => availableComparisonSpecs('elgrand', 2).find(spec => spec.id === id))
  assert.equal(newE52.length - oldE52.length, 20)
  assert.notEqual(oldE52.fuelEconomy.cycle, newE52.fuelEconomy.cycle)
})
