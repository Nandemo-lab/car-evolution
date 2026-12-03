import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2020 E52 350 remaining Premium and Urban columns preserve official weight, seats and length', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-202010-elgrand-350-(?:premium|urban)-(?:2wd|4wd)-(?:7|8)$/.test(row.id))
  assert.equal(added.length, 5)
  assert.deepEqual(added.map(row => [row.code, row.length, row.weight, row.seats, row.fuelEconomy.kmPerL]), [
    ['5BA-PE52', 4965, 2020, 7, 8.7], ['5BA-PE52', 4975, 2000, 7, 8.7],
    ['5BA-PE52', 4975, 2000, 8, 8.7], ['5BA-PNE52', 4975, 2060, 7, 8.4],
    ['5BA-PNE52', 4975, 2060, 8, 8.4],
  ])
  assert.ok(added.every(row => row.width === 1850 && row.height === 1815 && row.fuelEconomy.cycle === 'WLTC'))
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/車両総重量(\d+)kg/)[1]), [2405, 2385, 2440, 2445, 2500])
  const standard = rows.find(row => row.id === 'nissan-202010-elgrand-350-highway-2wd-7')
  assert.equal(added[0].weight - standard.weight, 20)
  const guide = await readFile(new URL('../elgrand-e52-2020-350-premium-vs-highway-seven-seat-garage.html', import.meta.url), 'utf8')
  assert.match(guide, /576,400円/)
  assert.ok(guide.includes(added[0].source) && !guide.includes('<img '))
  const comparison = await readFile(new URL('../elgrand-e52-2020-250-vs-350-highway-fuel-seats.html', import.meta.url), 'utf8')
  assert.ok(comparison.includes('/elgrand-e52-2020-350-premium-vs-highway-seven-seat-garage.html'))
})
