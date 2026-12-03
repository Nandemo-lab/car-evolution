import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2018 Premium Urban and 2020 Highway S Urban seven-seat rows keep dated fuel cycles', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-(?:201812-elgrand-250-premium|202010-elgrand-250-highway-s)-urban-(?:2wd|4wd)-7$/.test(row.id))
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(row => [row.code, row.weight, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL]), [
    ['DBA-TE52', 1950, 'JC08', 10.8], ['DBA-TNE52', 2020, 'JC08', 10.2],
    ['5BA-TE52', 1930, 'WLTC', 10], ['5BA-TNE52', 2000, 'WLTC', 9.7],
  ])
  assert.ok(added.every(row => row.length === 4975 && row.height === 1815 && row.seats === 7))
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/車両総重量(\d+)kg/)[1]), [2335, 2405, 2315, 2385])
  const guide2018 = await readFile(new URL('../elgrand-e52-2018-250xg-vs-highwaystar-garage-cruise.html', import.meta.url), 'utf8')
  const guide2020 = await readFile(new URL('../elgrand-e52-2020-seven-eight-urban-chrome-garage.html', import.meta.url), 'utf8')
  assert.match(guide2018, /Premium Urban CHROME/)
  assert.match(guide2020, /Urban CHROMEにも7人・8人/)
})
