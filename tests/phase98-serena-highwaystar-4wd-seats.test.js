import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase13SeatDriveFifth } from '../src/data/phase13-seat-drive-fifth.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2026 Highwaystar V 4WD isolates gasoline eight seats from e-4ORCE seven', () => {
  const guide = phase13SeatDriveFifth.find(g => g.slug === 'serena-c28-2026-highwaystar-v-gas-4wd-vs-e4orce-seats-height')
  const all = availableComparisonSpecs('serena', 5)
  const [gas, e4orce] = [guide.left, guide.right].map(id => all.find(s => s.id === id))
  assert.ok(gas && e4orce)
  assert.equal(all.filter(s => s.id === gas.id).length, 1)
  assert.deepEqual([gas.code, e4orce.code], ['5BA-FNC28', '6AA-SFNC28'])
  assert.deepEqual([gas.drive, e4orce.drive, gas.seats, e4orce.seats], ['4WD', '4WD', 8, 7])
  assert.deepEqual([gas.length, e4orce.length, gas.width, e4orce.width, gas.height, e4orce.height], [4765, 4765, 1715, 1715, 1895, 1885])
  assert.deepEqual([gas.weight, e4orce.weight, gas.fuelEconomy.kmPerL, e4orce.fuelEconomy.kmPerL], [1790, 1930, 11.6, 16.0])
  assert.equal(gas.source, e4orce.source)
  const existing = gradeDecisionGuides.find(g => g.slug === 'serena-c28-2026-black-edition')
  assert.equal(existing.nextGuide.href, `/${guide.slug}.html`)
  const html = readFileSync(new URL(`../${existing.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /11月の特別仕様車と3月の通常車の販売時点・装備を混ぜず/)
  for (const marker of ['autech', 'seats', 'snow']) {
    assert.equal((html.match(new RegExp(`data-phase73-black-followup="${marker}"`, 'g')) ?? []).length, 1)
  }
  assert.match(html, /serena-c28-2026-black-epower-2wd-e4orce-snow\.html/)
})
