import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase131HondaSafetySupplements } from '../src/data/phase131-honda-safety-supplements.js'

test('FREED rear-assist purchase judgment is reproduced from source exactly once', async () => {
  const slug = 'freed-gb5-2016-2019-sensing-reverse'
  assert.equal(Object.keys(phase131HondaSafetySupplements).length, 1)
  const section = phase131HondaSafetySupplements[slug]
  assert.match(section, /後方の支援を条件に候補を残す/)
  const item = safetyDecisionGuides.find(guide => guide.slug === slug)
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  const first = renderSafetyGuide(item) + '\n'
  assert.equal(first, published)
  assert.equal(first.split(section).length - 1, 1)
  assert.equal(renderSafetyGuide(item) + '\n', first)
})
