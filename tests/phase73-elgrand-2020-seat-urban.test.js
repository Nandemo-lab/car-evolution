import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2020 E52 seven-seat and Urban eight-seat columns preserve mass and bumper differences', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => row.id.startsWith('nissan-202010-elgrand-250-hs-s-'))
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(({ length, width, height, weight, seats }) => [length, width, height, weight, seats]), [
    [4965, 1850, 1815, 1930, 7], [4965, 1850, 1815, 2000, 7],
    [4975, 1850, 1815, 1930, 8], [4975, 1850, 1815, 2000, 8],
  ])
  assert.deepEqual(added.map(row => row.code), ['5BA-TE52', '5BA-TNE52', '5BA-TE52', '5BA-TNE52'])
  assert.deepEqual(added.map(row => row.fuelEconomy), [
    { cycle: 'WLTC', kmPerL: 10.0 }, { cycle: 'WLTC', kmPerL: 9.7 },
    { cycle: 'WLTC', kmPerL: 10.0 }, { cycle: 'WLTC', kmPerL: 9.7 },
  ])
  assert.deepEqual(added.map(row => Number(row.sourceCondition.match(/車両総重量は(\d+)kg/)[1])), [2315, 2385, 2370, 2440])
  assert.equal(rows.find(row => row.grade.includes('2020年10月 250 Highway STAR S 2WD・8人乗り')).weight, 1930)
  const guide = await readFile(new URL('../elgrand-e52-2020-seven-eight-urban-chrome-garage.html', import.meta.url), 'utf8')
  assert.ok(guide.includes(added[0].source))
  assert.match(guide, /車両総重量は7人で各2315／2385kg、8人で各2370／2440kg/)
  const prior = await readFile(new URL('../elgrand-e52-2018-vs-2020-250-highwaystar-garage.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/elgrand-e52-2020-seven-eight-urban-chrome-garage.html'))
})
