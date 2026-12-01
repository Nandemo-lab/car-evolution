import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { phase12SeatDriveGuides } from '../src/data/phase12-seat-drive-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('new buyer decisions stay on two sourced exact rows and preserve unknowns', () => {
  assert.equal(phase12SeatDriveGuides.length, 11)
  assert.equal(new Set(phase12SeatDriveGuides.map(guide => guide.slug)).size, 11)
  for (const guide of phase12SeatDriveGuides) {
    const rows = availableComparisonSpecs(guide.car, guide.generation)
    const left = rows.find(row => row.id === guide.left)
    const right = rows.find(row => row.id === guide.right)
    assert.ok(left?.source && right?.source && left.id !== right.id, guide.slug)
    const html = readFileSync(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(left.source.replaceAll('&', '&amp;')))
    assert.ok(html.includes(right.source.replaceAll('&', '&amp;')))
    assert.doesNotMatch(html, /(?:undefined|null)\s*(?:mm|kg|m|人)|トヨタ個別諸元/)
    assert.match(html, /未確認|JC08|WLTC|10・15/)
    assert.match(html, /現車|車検証/)
  }
})
