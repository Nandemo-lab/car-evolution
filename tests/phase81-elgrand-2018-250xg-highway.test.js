import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2018 E52 XG and Highway STAR S keep JC08, distinct garage geometry and cruise exception', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-201812-elgrand-(?:250xg|250-highway-s)-(?:2wd|4wd)-(?:7|8)$/.test(row.id))
  assert.equal(added.length, 5)
  assert.deepEqual(added.map(row => [row.code, row.length, row.height, row.turningRadius, row.weight, row.seats, row.fuelEconomy.kmPerL]), [
    ['DBA-TE52', 4915, 1805, 5.4, 1910, 8, 10.8],
    ['DBA-TNE52', 4915, 1805, 5.4, 1980, 8, 10.4],
    ['DBA-TE52', 4945, 1815, 5.7, 1930, 7, 10.8],
    ['DBA-TNE52', 4945, 1815, 5.7, 2000, 7, 10.2],
    ['DBA-TNE52', 4945, 1815, 5.7, 2000, 8, 10.2],
  ])
  assert.ok(added.every(row => row.width === 1850 && row.fuelEconomy.cycle === 'JC08'))
  assert.deepEqual(added.map(row => +row.sourceCondition.match(/車両総重量(\d+)kg/)[1]), [2350, 2420, 2315, 2385, 2440])
  const page = await readFile(new URL('../elgrand-e52-2018-250xg-vs-highwaystar-garage-cruise.html', import.meta.url), 'utf8')
  assert.match(page, /250XGだけ標準装備から除外/)
  assert.ok(page.includes(added[0].source) && !page.includes('<img '))
  const existing = await readFile(new URL('../elgrand-e52-2018-vs-2020-250-highwaystar-garage.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('/elgrand-e52-2018-250xg-vs-highwaystar-garage-cruise.html'))
})
