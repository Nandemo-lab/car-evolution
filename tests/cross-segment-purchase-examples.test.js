import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { crossSegmentGuides } from '../src/data/cross-segment-guides.js'
import { crossSegmentPurchaseExamples } from '../src/data/cross-segment-purchase-examples.js'

test('fourteen distinct purchase checks keep their existing source-backed comparison and links', async () => {
  const names = Object.keys(crossSegmentPurchaseExamples)
  assert.equal(names.length, 14)
  for (const slug of names) {
    const guide = crossSegmentGuides.find(item => item.slug === slug)
    assert.ok(guide, slug)
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(crossSegmentPurchaseExamples[slug]), slug)
    assert.ok(html.includes('写真による個別の年式・グレード・仕様の証明ではありません'), slug)
    for (const car of guide.cars) assert.ok(html.includes(car.source), slug)
    for (const related of guide.next) assert.ok(html.includes(related.href), slug)
  }
})
