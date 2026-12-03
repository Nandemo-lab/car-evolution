import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2020 E52 Highway STAR VQ35 keeps drive and seats separate from 250S', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const added = rows.filter(row => /^nissan-202010-elgrand-350-highway-(?:2wd|4wd)-[78]$/.test(row.id))
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(row => [row.code, row.seats, row.weight, row.fuelEconomy.kmPerL]), [
    ['5BA-PE52', 7, 2000, 8.7], ['5BA-PE52', 8, 2000, 8.7],
    ['5BA-PNE52', 7, 2060, 8.4], ['5BA-PNE52', 8, 2060, 8.4],
  ])
  assert.deepEqual(added.map(row => Number(row.sourceCondition.match(/車両総重量(\d+)kg/)[1])), [2385, 2440, 2445, 2500])
  assert.ok(added.every(row => row.length === 4965 && row.height === 1815 && row.fuelEconomy.cycle === 'WLTC'))
  assert.ok(added.every(row => row.powertrain.includes('無鉛プレミアム') && row.fuelSource.includes('faq2.nissan.co.jp')))
  const ff250 = rows.find(row => row.grade.includes('2020年10月 250 Highway STAR S 2WD・8人乗り'))
  assert.ok(ff250)
  assert.deepEqual([ff250.weight, ff250.fuelEconomy.kmPerL, ff250.code], [1930, 10, '5BA-TE52'])
  const guide = await readFile(new URL('../elgrand-e52-2020-250-vs-350-highway-fuel-seats.html', import.meta.url), 'utf8')
  assert.ok(guide.includes(added[0].source) && guide.includes(added[0].fuelSource.replaceAll('&', '&amp;')))
  assert.match(guide, /発売時本体差783,200円/)
  const prior = await readFile(new URL('../elgrand-e52-2020-seven-eight-urban-chrome-garage.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/elgrand-e52-2020-250-vs-350-highway-fuel-seats.html'))
})
