import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase13SeatDriveFifth } from '../src/data/phase13-seat-drive-fifth.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('C28 Highwaystar V year comparison keeps option conditions and distinct WLTC values', () => {
  const guide = phase13SeatDriveFifth.find(g => g.slug === 'serena-c28-highwaystar-v-2023-vs-2026-fuel-option')
  const specs = availableComparisonSpecs('serena', 5)
  const [launch, later] = [guide.left, guide.right].map(id => specs.find(spec => spec.id === id))
  assert.ok(launch && later)
  assert.deepEqual([launch.code, later.code, launch.seats, later.seats], ['6AA-GFC28', '6AA-GFC28', 8, 8])
  assert.deepEqual([launch.length, later.length, launch.width, later.width, launch.height, later.height, launch.weight, later.weight], [4765, 4765, 1715, 1715, 1870, 1870, 1810, 1810])
  assert.deepEqual([launch.fuelEconomy.kmPerL, later.fuelEconomy.kmPerL], [19.3, 19.0])
  assert.notEqual(launch.source, later.source)
  assert.match(later.grade, /日産オリジナルナビ取付パッケージ装着車/)
  const existing = gradeDecisionGuides.find(g => g.slug === 'serena-c28-2026-luxion-vs-highwaystar')
  assert.equal(existing.nextGuide.href, `/${guide.slug}.html`)
  const html = readFileSync(new URL(`../${existing.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /このページの2026年11月の装備・価格変更と、同年3月の個別諸元は対象時点が異なります/)
})
