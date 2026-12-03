import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase135SuzukiSafetySupplements } from '../src/data/phase135-suzuki-safety-supplements.js'

test('Solio launch-grade safety and door decision survives clean safety rendering once', async () => {
  const slug = 'solio-ma37-2020-2025-safety'
  const section = phase135SuzukiSafetySupplements[slug]
  assert.deepEqual(Object.keys(phase135SuzukiSafetySupplements), [slug])
  assert.match(section, /左電動ドアと安全支援オプション/)
  const guide = safetyDecisionGuides.find(item => item.slug === slug)
  const first = renderSafetyGuide(guide) + '\n'
  const published = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(first, published)
  assert.equal(first.split(section).length - 1, 1)
  assert.equal(renderSafetyGuide(guide) + '\n', first)
})
