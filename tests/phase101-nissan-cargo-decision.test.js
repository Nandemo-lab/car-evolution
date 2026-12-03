import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { crossSegmentGuides } from '../src/data/cross-segment-guides.js'
import { renderCrossGuide } from '../scripts/render-cross-segment-guides.mjs'

test('Serena-to-E53 decision distinguishes a seven-seat cargo setup from the maximum cargo figures', async () => {
  const slug = 'serena-c28-elgrand-e53-third-row'
  const guide = crossSegmentGuides.find(item => item.slug === slug)
  const rendered = await renderCrossGuide(guide)
  assert.match(rendered, /サードシート最後端[^<]*約270mm/)
  assert.match(rendered, /サードシート最前端[^<]*約730mm/)
  assert.match(rendered, /137L[^<]*536L/)
  assert.match(rendered, /セレナ[^<]*8人[^<]*エルグランド[^<]*7人/)
  assert.match(rendered, /https:\/\/faq2\.nissan\.co\.jp\/faq\/show\/82671/)
  assert.equal(rendered, await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8'))
})
