import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'

test('E53 standard G and NMC VIP keep their documented weight and fuel limits separate', async () => {
  const rows = availableComparisonSpecs('elgrand', 3)
  const g = rows.find(row => row.id === 'nissan-202607-elgrand-g-e4orce-standard')
  const vip = rows.find(row => row.id === 'nissan-202607-elgrand-vip-e4orce-design-value')
  const x = rows.find(row => row.id === 'nissan-202607-elgrand-x-e4orce-4wd')
  assert.ok(g && vip && x)
  assert.deepEqual([x.weight, g.weight, vip.weight], [2430, 2440, undefined])
  assert.deepEqual([g.length, g.width, g.height, g.seats, g.turningRadius], [4995, 1895, 1975, 7, 5.8])
  assert.deepEqual([vip.code, vip.height, vip.drive, vip.fuelEconomy], ['6AA-NE53', 1975, '4WD', undefined])
  assert.equal(g.fuelEconomy.kmPerL, 16.8)
  assert.equal(comparableFuelEconomy(g, vip), null)
  assert.match(vip.sourceCondition, /実測値/)
  const html = await readFile(new URL('../elgrand-e53-2026-g-vip-weight-height-garage.html', import.meta.url), 'utf8')
  assert.ok(html.includes(g.source))
  assert.match(html, /2510kgは設計値/)
  assert.match(html, /WLTC/)
  const prior = await readFile(new URL('../elgrand-e53-2026-vip-vs-g-rear-seat.html', import.meta.url), 'utf8')
  assert.ok(prior.includes('/elgrand-e53-2026-g-vip-weight-height-garage.html'))
})
