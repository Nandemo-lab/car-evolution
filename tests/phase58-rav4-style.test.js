import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase58ToyotaRav42008StyleSpecs } from '../src/phase58-toyota-rav4-2008-style-specs.js'
import { phase58Rav4StyleGuide } from '../src/data/phase58-rav4-style-guide.js'

test('September 2008 RAV4 Style FF and 4WD stay distinct from X', async () => {
  const rows = phase58ToyotaRav42008StyleSpecs['rav4:4']
  const all = availableComparisonSpecs('rav4', 4)
  assert.equal(rows.length, 2)
  assert.deepEqual(rows.map(x => x.code), ['DBA-ACA36W', 'DBA-ACA31W'])
  assert.deepEqual(rows.map(x => x.weight), [1460, 1520])
  assert.deepEqual(rows.map(x => x.fuelEconomy), [
    { cycle: '10・15', kmPerL: 13.4 }, { cycle: '10・15', kmPerL: 12.6 },
  ])
  for (const row of rows) {
    assert.ok(all.some(x => x.id === row.id && x.length === 4335 && x.width === 1815))
    assert.match(row.source, /toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/car-RAV4\/200809\/100502(?:87|82)\/$/)
  }
  assert.equal(comparableFuelEconomy(rows[0], rows[1])?.difference, 0.8)
  assert.ok(all.some(x => x.grade.includes('2008年9月 X') && x.length === 4365))
  const html = await readFile(new URL('../rav4-2008-style-x-parking-drive.html', import.meta.url), 'utf8')
  for (const row of rows) assert.ok(html.includes(row.source) && html.includes(row.code))
  assert.ok(html.includes('全長4350mm') && html.includes('15mm超過'))
  assert.equal(phase58Rav4StyleGuide.imageOmittedReason.includes('制作画像はありません'), true)
})
