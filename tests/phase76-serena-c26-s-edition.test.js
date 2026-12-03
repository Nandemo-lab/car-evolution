import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('November 2015 C26 grades separate S Edition from 20S and S-HYBRID', async () => {
  const rows = availableComparisonSpecs('serena', 3)
  const added = rows.filter(row => /^nissan-201511-serena-c26-(?:hs-s-edition-(?:ff|4wd)|hs-shybrid-ff|20g-4wd)$/.test(row.id))
  assert.equal(added.length, 4)
  assert.deepEqual(added.map(row => [row.code, row.length, row.width, row.height, row.weight, row.fuelEconomy.kmPerL]), [
    ['DBA-FPC26', 4770, 1735, 1865, 1630, 13.8],
    ['DBA-FNPC26', 4770, 1735, 1875, 1720, 12.6],
    ['DAA-HFC26', 4770, 1735, 1865, 1650, 16.0],
    ['DBA-NC26', 4685, 1695, 1875, 1730, 13.6],
  ])
  assert.ok(added.every(row => row.seats === 8 && row.fuelEconomy.cycle === 'JC08' && row.source.includes('nissan.co.jp')))
  assert.ok(added[2].sourceCondition.includes('16インチ') && added[2].sourceCondition.includes('15.4km/L'))
  const existing20s = rows.find(row => row.id === 'nissan-201511-serena-c26-01')
  assert.deepEqual([existing20s.length, existing20s.width, existing20s.fuelEconomy.kmPerL], [4685, 1695, 13.8])
  const guide = await readFile(new URL('../serena-c26-2015-highwaystar-s-edition-vs-20s-width-safety.html', import.meta.url), 'utf8')
  assert.match(guide, /幅は40mm/)
  assert.match(guide, /113,400円/)
  assert.ok(guide.includes(added[0].source))
  assert.ok(!guide.includes('<img '))
  const prior = await readFile(new URL('../serena-c26-2013-2015-20s-emergency-brake.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/serena-c26-2015-highwaystar-s-edition-vs-20s-width-safety.html'))
})
