import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2018 E52 350 trims keep distinct Premium, Urban and seven/eight seat columns', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-201812-elgrand-350-(?:premium|standard)-(?:urban|normal)-(?:2wd|4wd)-(?:7|8)$/.test(row.id))
  assert.equal(added.length, 11)
  assert.deepEqual(added.map(row => [row.length, row.weight, row.seats, row.fuelEconomy.kmPerL]), [
    [4945, 2000, 7, 9.4], [4945, 2000, 8, 9.4],
    [4945, 2060, 7, 9.2], [4945, 2060, 8, 9.2],
    [4975, 2000, 7, 9.4], [4975, 2000, 8, 9.4],
    [4975, 2060, 7, 9.2], [4975, 2060, 8, 9.2],
    [4945, 2040, 7, 9.4], [4975, 2040, 7, 9.4], [4975, 2100, 7, 9.2],
  ])
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/総重量(\d+)kg/)[1]), [2385, 2440, 2445, 2500, 2385, 2440, 2445, 2500, 2425, 2425, 2485])
  assert.ok(added.every(row => row.height === 1815 && row.fuelEconomy.cycle === 'JC08'))
  assert.match(added[10].sourceCondition, /2110kg以上ならJC08 9.0km\/L/)
  const guide = await readFile(new URL('../elgrand-e52-2018-350-premium-urban-seven-eight-garage.html', import.meta.url), 'utf8')
  assert.match(guide, /より40kg増/)
  assert.ok(guide.includes(added[0].source) && !guide.includes('<img '))
  const existing = await readFile(new URL('../elgrand-e52-2020-350-premium-vs-highway-seven-seat-garage.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('/elgrand-e52-2018-350-premium-urban-seven-eight-garage.html'))
})
