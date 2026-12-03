import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('official cycle is restored only to the exact 2008 240S catalog rows', () => {
  const all = availableComparisonSpecs('alphard', 1)
  const ffEight = all.find(row => row.source?.endsWith('/200805/10047785/'))
  const fourSeven = all.find(row => row.source?.endsWith('/200808/10047794/'))
  const fourEight = all.find(row => row.source?.endsWith('/200808/10047796/'))
  const gEight = all.find(row => row.source?.endsWith('/200808/10047793/'))
  assert.deepEqual([ffEight.seats, ffEight.drive, ffEight.fuelEconomy], [8, 'FF', { cycle: '10・15', kmPerL: 11.6 }])
  assert.deepEqual([fourSeven.seats, fourSeven.drive, fourSeven.fuelEconomy], [7, '4WD', { cycle: '10・15', kmPerL: 11.4 }])
  assert.deepEqual([fourEight.length, fourEight.width, fourEight.height, fourEight.turningRadius, fourEight.weight], [4865, 1840, 1915, 5.9, 1950])
  assert.deepEqual([gEight.length, gEight.width, gEight.height, gEight.turningRadius, gEight.weight], [4850, 1830, 1905, 5.7, 1950])
  assert.deepEqual(fourEight.fuelEconomy, gEight.fuelEconomy)
  for (const row of [ffEight, fourSeven, fourEight, gEight]) assert.equal(all.filter(other => other.source === row.source).length, 1)
})

test('S versus G eight-seat guide evaluates garage, equipment and real purchase conditions', async () => {
  const page = phase30Pages.find(item => item.slug === 'alphard-20-2008-240s-vs-240g-four-eight')
  const html = await readFile(new URL('../alphard-20-2008-240s-vs-240g-four-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../alphard-20-2008-240g-four-seven-vs-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['1840mm', '1830mm', '1915mm', '1905mm', '5.9m', '5.7m', '11.4km/L', 'クルーズコントロール']) assert.ok(html.includes(phrase), phrase)
  assert.ok(linked.includes('/alphard-20-2008-240s-vs-240g-four-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
