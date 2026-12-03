import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('January 2021 C27 Urban CHROME keeps 2WD seats and powertrain distinct', async () => {
  const rows = availableComparisonSpecs('serena', 4)
  const added = rows.filter(row => row.id.startsWith('nissan-202101-serena-c27-') && row.id.endsWith('-urban-chrome-2wd'))
  assert.equal(added.length, 2)
  assert.deepEqual(added.map(row => [row.code, row.seats, row.weight, row.fuelEconomy.cycle, row.fuelEconomy.kmPerL]), [
    ['6AA-HFC27', 7, 1790, 'WLTC', 17.2],
    ['5AA-GFC27', 8, 1720, 'WLTC', 13.2],
  ])
  assert.ok(added.every(row => row.drive === 'FF' && row.length === 4770 && row.width === 1740 && row.height === 1865 && row.turningRadius === 5.7))
  assert.ok(added[0].powertrain.includes('EM57') && added[1].powertrain.includes('SM24'))
  assert.ok(added.every(row => row.source.includes('20201217/serena_urbanchrome_specsheet.pdf#page=2')))
  const guide = await readFile(new URL('../serena-c27-2021-urban-chrome-epower-seven-vs-gas-eight.html', import.meta.url), 'utf8')
  assert.match(guide, /7人乗り/)
  assert.match(guide, /8人乗り/)
  assert.ok(guide.includes(added[0].source) && !guide.includes('<img '))
  const existing = await readFile(new URL('../serena-c27-standard-vs-highwaystar.html', import.meta.url), 'utf8')
  assert.ok(existing.includes('/serena-c27-2021-urban-chrome-epower-seven-vs-gas-eight.html'))
})
