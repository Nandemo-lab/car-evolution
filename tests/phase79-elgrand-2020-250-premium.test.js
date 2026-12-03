import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2020 E52 250 Premium preserves 7-seat, 2WD/4WD and Urban CHROME length', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-202010-elgrand-250-premium-(?:urban-)?(?:2wd|4wd)-7$/.test(row.id))
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(row => [row.code, row.length, row.weight, row.fuelEconomy.kmPerL]), [
    ['5BA-TE52', 4965, 1950, 10], ['5BA-TNE52', 4965, 2020, 9.7],
    ['5BA-TE52', 4975, 1950, 10], ['5BA-TNE52', 4975, 2020, 9.7],
  ])
  assert.ok(added.every(row => row.seats === 7 && row.width === 1850 && row.height === 1815 && row.fuelEconomy.cycle === 'WLTC'))
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/車両総重量(\d+)kg/)[1]), [2335, 2405, 2335, 2405])
  const ffS = rows.find(row => row.id === 'nissan-202010-elgrand-250-hs-s-ff-seven')
  assert.equal(added[0].weight - ffS.weight, 20)
  const guide = await readFile(new URL('../elgrand-e52-2020-250-premium-vs-s-seven-seat-cost.html', import.meta.url), 'utf8')
  assert.match(guide, /754,600円/)
  assert.ok(guide.includes(added[0].source) && !guide.includes('<img '))
  const existing = await readFile(new URL('../elgrand-e52-2020-seven-eight-urban-chrome-garage.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('/elgrand-e52-2020-250-premium-vs-s-seven-seat-cost.html'))
})
