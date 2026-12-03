import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { phase62ToyotaNoahXlSpecs } from '../src/phase62-toyota-noah-xl-specs.js'
import { phase62NoahXlEquipmentGuide } from '../src/data/phase62-noah-xl-equipment-guide.js'

test('April 2010 Noah X L Selection 7-seat FF and 4WD stay distinct from X and G', async () => {
  const rows = phase62ToyotaNoahXlSpecs['noah:1']
  const all = availableComparisonSpecs('noah', 1)
  const x4wd = all.find(row => row.source?.endsWith('/201004/10061865/'))
  const g4wd = all.find(row => row.source?.endsWith('/201004/10061860/'))
  assert.equal(rows.length, 2)
  assert.deepEqual(rows.map(row => row.weight), [1580, 1660])
  assert.deepEqual(rows.map(row => row.fuelEconomy), [{ cycle: 'JC08', kmPerL: 13.6 }, { cycle: 'JC08', kmPerL: 12.4 }])
  assert.deepEqual([x4wd.weight, rows[1].weight, g4wd.weight], [1650, 1660, 1670])
  assert.equal(comparableFuelEconomy(x4wd, rows[1]).difference, 0.6)
  for (const row of rows) {
    assert.equal(all.filter(item => item.source === row.source).length, 1)
    assert.equal(row.width, 1695)
  }
  const html = await readFile(new URL('../noah-70-2010-x-l-selection-hid-4wd-used.html', import.meta.url), 'utf8')
  for (const row of [x4wd, ...rows, g4wd]) assert.ok(html.includes(row.source))
  assert.ok(html.includes('HID標準') && html.includes('オプション') && html.includes('発売時'))
  assert.ok(phase62NoahXlEquipmentGuide.imageOmittedReason.includes('制作画像はありません'))
})
