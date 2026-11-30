import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { practicalGuides } from '../src/data/practical-guides.js'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

test('two new cargo decisions have separate family use cases and official cargo references', async () => {
  for (const [slug, incoming] of [
    ['twins-double-stroller-family-car', 'two-child-seats-family-car'],
    ['folded-wheelchair-cargo-family', 'wheelchair-passenger-slope-vehicle'],
  ]) {
    const guide = practicalGuides.find(item => item.slug === slug)
    assert.ok(guide?.additionalSources?.length >= 2, slug)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.exercise), slug)
    assert.ok(html.includes('証明には') || html.includes('証明しません'), slug)
    for (const source of guide.additionalSources) assert.ok(html.includes(source.url), slug)
    assert.ok(html.includes('/used-car-condition-checklist.html'), slug)
    const parent = await readFile(new URL(`../${incoming}.html`, import.meta.url), 'utf8')
    assert.ok(parent.includes(`href="/${slug}.html"`), incoming)
  }
})

test('eight independent existing comparisons gain testable family purchase checks', async () => {
  assert.equal(Object.keys(familyPurchaseFollowup).length, 8)
  for (const [slug, item] of Object.entries(familyPurchaseFollowup)) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-family-followup="${slug}"`), slug)
    assert.ok(html.includes(item.body) && html.includes(`href="${item.href}"`), slug)
    assert.ok(html.includes('メーカー公式資料') || html.includes('公式資料'), slug)
  }
})
