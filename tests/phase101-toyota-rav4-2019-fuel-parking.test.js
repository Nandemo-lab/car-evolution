import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('HYBRID X same-year same-grade FF/E-Four keeps exact catalog fuel and weight', () => {
  const rows = availableComparisonSpecs('rav4', 0)
  const ff = rows.find(row => row.source?.endsWith('/201904/10120932/'))
  const efour = rows.find(row => row.source?.endsWith('/201904/10120931/'))
  assert.deepEqual([ff.code, ff.weight, ff.length, ff.width, ff.height, ff.turningRadius, ff.fuelEconomy],
    ['6AA-AXAH52', 1620, 4600, 1855, 1685, 5.5, { cycle: 'WLTC', kmPerL: 21.4 }])
  assert.deepEqual([efour.code, efour.weight, efour.length, efour.width, efour.height, efour.turningRadius, efour.fuelEconomy],
    ['6AA-AXAH54', 1670, 4600, 1855, 1685, 5.5, { cycle: 'WLTC', kmPerL: 20.6 }])
})

test('existing hybrid buyer guide separates WLTC from JC08 and physical parking limits', async () => {
  const page = phase30Pages.find(item => item.slug === 'rav4-50-2019-hybrid-x-ff-vs-efour')
  const html = await readFile(new URL('../rav4-50-2019-hybrid-x-ff-vs-efour.html', import.meta.url), 'utf8')
  for (const phrase of ['21.4/20.6km/L', '1620kg', '1670kg', '25.2/25.0km/L', '1855×1685mm']) assert.ok(html.includes(phrase), phrase)
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})

test('existing gasoline X/G Z guide documents same WLTC but different height and turn', async () => {
  const rows = availableComparisonSpecs('rav4', 0)
  const x = rows.find(row => row.source?.endsWith('/201904/10120927/'))
  const gz = rows.find(row => row.source?.endsWith('/201904/10120925/'))
  assert.deepEqual([x.height, x.turningRadius, x.weight, x.fuelEconomy.kmPerL], [1685, 5.5, 1570, 15.2])
  assert.deepEqual([gz.height, gz.turningRadius, gz.weight, gz.fuelEconomy.kmPerL], [1690, 5.7, 1620, 15.2])
  const html = await readFile(new URL('../rav4-50-2019-x-vs-gz-parking-safety.html', import.meta.url), 'utf8')
  for (const phrase of ['1685mm', '1690mm', '5.5m', '5.7m', '15.2km/L', '513,000円']) assert.ok(html.includes(phrase), phrase)
  assert.ok(html.includes(x.source) && html.includes(gz.source))
})
