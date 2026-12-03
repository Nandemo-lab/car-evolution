import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase95ToyotaVellfire2008ZFourSevenSpec } from '../src/phase95-toyota-vellfire-2008-z-four-seven-spec.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('May 2008 3.5Z 4WD seven remains distinct from eight-seat official row', () => {
  const all = availableComparisonSpecs('vellfire', 0)
  const [seven] = phase95ToyotaVellfire2008ZFourSevenSpec['vellfire:0']
  const eight = all.find(row => row.source?.endsWith('/200805/10047837/'))
  assert.deepEqual([seven.code, seven.length, seven.width, seven.height, seven.turningRadius, seven.seats, seven.weight, seven.fuelEconomy],
    ['DBA-GGH25W', 4865, 1840, 1915, 5.9, 7, 2030, { cycle: '10・15', kmPerL: 9.1 }])
  assert.deepEqual([eight.seats, eight.weight, eight.fuelEconomy], [8, 2010, { cycle: '10・15', kmPerL: 9.4 }])
  assert.equal(all.filter(row => row.source === seven.source).length, 1)
  assert.equal(all.filter(row => row.code === seven.code && row.length === seven.length && row.width === seven.width && row.height === seven.height && row.weight === seven.weight && row.seats === seven.seats).length, 1)
})

test('3.5Z 4WD seat guide distinguishes unusual cycle difference and links sources', async () => {
  const page = phase30Pages.find(item => item.slug === 'vellfire-20-2008-35z-four-seven-vs-eight')
  const html = await readFile(new URL('../vellfire-20-2008-35z-four-seven-vs-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../vellfire-20-2008-35z-vs-35v-ff-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['2030kg', '2010kg', '9.1km/L', '9.4km/L', '4万円', '1915mm', 'DBA-GGH25W']) assert.ok(html.includes(phrase), phrase)
  assert.ok(linked.includes('/vellfire-20-2008-35z-four-seven-vs-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
