import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase13SeatDriveFifth } from '../src/data/phase13-seat-drive-fifth.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('LUXION 2023 and 2026 keep their separate types and preserve the earlier buyer section', () => {
  const guide = phase13SeatDriveFifth.find(g => g.slug === 'serena-c28-luxion-2023-vs-2026-type-fuel')
  const all = availableComparisonSpecs('serena', 5)
  const [launch, facelift] = [guide.left, guide.right].map(id => all.find(s => s.id === id))
  assert.ok(launch && facelift)
  assert.deepEqual([launch.code, facelift.code], ['6AA-GC28', '6AA-GFC28'])
  assert.deepEqual([launch.seats, facelift.seats, launch.weight, facelift.weight], [7, 7, 1850, 1850])
  assert.deepEqual([launch.fuelEconomy.kmPerL, facelift.fuelEconomy.kmPerL], [18.4, 18.1])
  assert.notEqual(launch.source, facelift.source)
  assert.equal(gradeDecisionGuides.find(g => g.slug === 'serena-c28-luxion-vs-highwaystar-v').nextGuide.href, `/${guide.slug}.html`)
  const existing = readFileSync(new URL('../serena-c28-luxion-vs-highwaystar-v.html', import.meta.url), 'utf8')
  assert.equal((existing.match(/data-phase13-sixth="serena-c28-luxion-vs-highwaystar-v.html"/g) ?? []).length, 1)
  assert.equal((existing.match(/data-phase21-grade-decision="serena-c28-luxion-vs-highwaystar-v"/g) ?? []).length, 1)
})
