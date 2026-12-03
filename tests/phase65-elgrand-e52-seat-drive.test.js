import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2010 E52 Highway STAR keeps seating and drive combinations separate', async () => {
  const rows = availableComparisonSpecs('elgrand', 2)
  const get = id => rows.find(row => row.gradeSource?.includes(`gradeID=G${id}&model=ELGRAND`))
  const [ff250Seven, ff250Eight, awd250Seven, awd250Eight, ff350Seven, ff350Eight, awd350Seven, awd350Eight] = ['04', '05', '10', '11', '02', '03', '08', '09'].map(get)
  for (const row of [ff250Seven, ff250Eight, awd250Seven, awd250Eight, ff350Seven, ff350Eight, awd350Seven, awd350Eight]) {
    assert.ok(row)
    assert.equal(rows.filter(other => other.gradeSource === row.gradeSource).length, 1)
    assert.equal(row.fuelEconomy.cycle, 'JC08')
    assert.deepEqual([row.length, row.width, row.height, row.turningRadius], [4915, 1850, 1815, 5.7])
  }
  assert.deepEqual([ff250Seven.seats, ff250Eight.seats, awd250Seven.seats, awd250Eight.seats], [7, 8, 7, 8])
  assert.deepEqual([ff350Seven.seats, ff350Eight.seats, awd350Seven.seats, awd350Eight.seats], [7, 8, 7, 8])
  assert.deepEqual([ff250Seven.weight, awd250Eight.weight, ff350Seven.weight, awd350Eight.weight], [1920, 1980, 2000, 2060])
  assert.equal(comparableFuelEconomy(ff250Eight, awd250Eight).difference, 0.4)
  assert.equal(comparableFuelEconomy(ff350Seven, awd350Seven).difference, 0.2)
  assert.match(awd250Eight.sourceCondition, /2000kg以上/)
  assert.match(awd350Seven.sourceCondition, /2110kg以上/)
  assert.match(ff350Eight.powertrain, /プレミアム/)
  const html = await readFile(new URL('../elgrand-e52-2010-highwaystar-seven-eight-ff-4wd.html', import.meta.url), 'utf8')
  for (const row of [ff250Seven, awd250Eight, ff350Seven, ff350Eight, awd350Seven]) assert.ok(html.includes(row.gradeSource.replaceAll('&', '&amp;')))
  const previous = await readFile(new URL('../elgrand-e52-2010-250xg-vs-highwaystar-turning-height.html', import.meta.url), 'utf8')
  assert.ok(previous.includes('/elgrand-e52-2010-highwaystar-seven-eight-ff-4wd.html'))
})
