import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2022 Voxy S-G E-Four spare tire fuel condition stays separate from standard physical row and S-Z', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'voxy-90-hybrid-sg-ff-efour-parking-height')
  const rows = availableComparisonSpecs('voxy', 3)
  const ff = rows.find(row => row.id === guide.left)
  const efour = rows.find(row => row.id === guide.right)
  assert.equal(ff?.fuelEconomy?.kmPerL, 23)
  assert.equal(efour?.fuelEconomy?.kmPerL, 22)
  assert.ok(guide.answer.includes('スペアタイヤ装着時のWLTC燃費が21.9km/L'))
  assert.equal(rows.filter(row => row.source === efour.source).length, 1)

  const html = await readFile(new URL('../voxy-90-hybrid-sg-ff-efour-parking-height.html', import.meta.url), 'utf8')
  for (const phrase of ['S-G・7人乗りE-Four', '通常WLTC 22.0km/L', 'スペアタイヤ装着時21.9km/L', 'パンク応急修理キットが付かない', 'voxy_main_s_202201_202504.pdf']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
