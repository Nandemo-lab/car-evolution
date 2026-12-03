import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import legacy from '../src/cars/legacy.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase134SubaruLegacy2006Guides } from '../src/data/phase134-subaru-legacy-2006-guides.js'

test('phase134 defines eight distinct purchase decisions', () => {
  assert.equal(phase134SubaruLegacy2006Guides.length, 8)
  assert.equal(new Set(phase134SubaruLegacy2006Guides.map(guide => guide.slug)).size, 8)
  assert.equal(new Set(phase134SubaruLegacy2006Guides.map(guide => `${guide.left}:${guide.right}`)).size, 8)
  for (const guide of phase134SubaruLegacy2006Guides) {
    assert.equal(guide.steps.length, 3)
    assert.ok(guide.answer.length >= 70)
    assert.ok(guide.inspection.length >= 35)
  }
})

test('phase134 generated guides stay synchronized and cite exact rows', async () => {
  const checked = spawnSync(process.execPath, ['scripts/render-phase134-subaru-legacy-2006-guides.mjs', '--check'], { encoding: 'utf8' })
  assert.equal(checked.status, 0, checked.stderr || checked.stdout)
  const specs = availableComparisonSpecs('legacy', 3)
  for (const guide of phase134SubaruLegacy2006Guides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    const left = specs.find(row => row.id === guide.left)
    const right = specs.find(row => row.id === guide.right)
    assert.ok(left && right)
    assert.match(html, new RegExp(left.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    assert.match(html, new RegExp(right.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    assert.ok(html.includes(left.code))
    assert.ok(html.includes(right.code))
    assert.ok(!html.includes('<img'))
  }
})

test('phase134 guide pages are linked from the Legacy model page', () => {
  const hrefs = new Set(legacy.guides.map(guide => guide.href))
  for (const guide of phase134SubaruLegacy2006Guides) assert.ok(hrefs.has(`/${guide.slug}.html`), guide.slug)
})
