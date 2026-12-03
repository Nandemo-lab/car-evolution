import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('2003 Harrier base engines retain specified gasoline and drive separately', async () => {
  const all = availableComparisonSpecs('harrier', 1)
  const regular = all.find(x => x.source?.endsWith('/200302/10003001/'))
  const premium = all.find(x => x.source?.endsWith('/200302/10003007/'))
  const fourWheel = all.find(x => x.source?.endsWith('/200302/10003011/'))
  assert.match(regular.powertrain, /レギュラー.*4AT/)
  assert.match(premium.powertrain, /プレミアム.*5AT/)
  assert.deepEqual([regular.weight, premium.weight, fourWheel.weight], [1600, 1670, 1760])
  assert.deepEqual([regular.code, premium.code, fourWheel.code], ['UA-ACU30W', 'UA-MCU30W', 'UA-MCU35W'])
  assert.deepEqual([regular.drive, premium.drive, fourWheel.drive], ['FF', 'FF', '4WD'])
  assert.equal(comparableFuelEconomy(regular, premium).difference, 1.3)
  assert.equal(fourWheel.fuelEconomy.kmPerL, 9.4)
  assert.ok(fourWheel.id && fourWheel.source.endsWith('/10003011/'))
  const html = await readFile(new URL('../harrier-30-2003-240g-vs-300g-fuel-maintenance.html', import.meta.url), 'utf8')
  assert.ok(html.includes(regular.source) && html.includes(premium.source))
  assert.ok(html.includes('170円/L') && html.includes('180円/L') && html.includes('仮定'))
  assert.ok(html.includes('プレミアム指定') && html.includes('レギュラー指定'))
})
