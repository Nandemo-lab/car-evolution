import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2018 E52 250 Urban CHROME and Premium preserve seats, curb weight and option fuel caveat', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-201812-elgrand-250-(?:urban|premium)-(?:2wd|4wd)-(?:7|8)$/.test(row.id))
  assert.equal(added.length, 6)
  assert.deepEqual(added.map(row => [row.code, row.length, row.weight, row.seats, row.fuelEconomy.kmPerL]), [
    ['DBA-TE52', 4975, 1930, 7, 10.8], ['DBA-TE52', 4975, 1930, 8, 10.8],
    ['DBA-TNE52', 4975, 2000, 7, 10.2], ['DBA-TNE52', 4975, 2000, 8, 10.2],
    ['DBA-TE52', 4945, 1950, 7, 10.8], ['DBA-TNE52', 4945, 2020, 7, 10.2],
  ])
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/総重量(\d+)kg/)[1]), [2315, 2370, 2385, 2440, 2335, 2405])
  assert.ok(added.every(row => row.height === 1815 && row.fuelEconomy.cycle === 'JC08'))
  assert.match(added[4].sourceCondition, /2000kg以上.*10.6km\/L/)
  const guide = await readFile(new URL('../elgrand-e52-2018-250xg-vs-highwaystar-garage-cruise.html', import.meta.url), 'utf8')
  assert.match(guide, /250XGの4915mmより60mm長い/)
  assert.ok(guide.includes(added[0].source))
})
