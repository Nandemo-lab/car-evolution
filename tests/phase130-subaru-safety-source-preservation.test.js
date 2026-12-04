import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase130SubaruSafetySupplements } from '../src/data/phase130-subaru-safety-supplements.js'

test('Legacy EyeSight purchase judgment is reproduced from source exactly once', async () => {
  const slug = 'legacy-bp-2008-eyesight-vs-br-2010'
  assert.equal(Object.keys(phase130SubaruSafetySupplements).length, 1)
  const section = phase130SubaruSafetySupplements[slug]
  assert.match(section, /「EyeSight付き」の広告を三つに分解する/)
  const item = safetyDecisionGuides.find(guide => guide.slug === slug)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  const first = renderSafetyGuide(item) + '\n'
  assert.equal(first, published)
  assert.equal(first.split(section).length - 1, 1)
  assert.equal(renderSafetyGuide(item) + '\n', first)
})
