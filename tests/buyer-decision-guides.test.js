import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderBuyerDecisionGuide } from '../src/buyer-decision-guide-html.js'

test('eight distinct buyer questions use exact published grade rows and generation-locked comparison links', async () => {
  assert.equal(buyerDecisionGuides.length, 8)
  assert.equal(new Set(buyerDecisionGuides.map(item => item.slug)).size, 8)
  assert.equal(new Set(buyerDecisionGuides.map(item => item.title)).size, 8)
  for (const item of buyerDecisionGuides) {
    const [[lSlug, lGeneration, lId], [rSlug, rGeneration, rId]] = [item.left, item.right]
    const leftCar = (await import(`../src/cars/${lSlug}.js`)).default
    const rightCar = (await import(`../src/cars/${rSlug}.js`)).default
    const left = availableComparisonSpecs(lSlug, lGeneration).find(spec => spec.id === lId)
    const right = availableComparisonSpecs(rSlug, rGeneration).find(spec => spec.id === rId)
    assert.ok(left?.source && right?.source, item.slug)
    const actual = await readFile(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    assert.equal(actual, renderBuyerDecisionGuide(item, leftCar, rightCar, left, right), item.slug)
    for (const source of [left.source, right.source]) assert.ok(actual.includes(source), item.slug)
    assert.ok(actual.includes(`leftGrade=${encodeURIComponent(lId)}`) && actual.includes(`rightGrade=${encodeURIComponent(rId)}`), item.slug)
    assert.ok(actual.includes('購入総額は借入元金と重複計上しません'), item.slug)
  }
})

test('the existing estimate hub links every buyer guide without producing orphans', async () => {
  const hub = await readFile(new URL('../used-car-estimate-compare.html', import.meta.url), 'utf8')
  for (const guide of buyerDecisionGuides) assert.ok(hub.includes(`href="/${guide.slug}.html"`), guide.slug)
})
