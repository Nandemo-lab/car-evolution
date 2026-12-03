import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase94ToyotaVellfire2008VFourZSevenSpecs } from '../src/phase94-toyota-vellfire-2008-v-four-z-seven-specs.js'
import { phase30Pages } from '../scripts/phase30-page-source.mjs'

test('3.5V 4WD eight and 3.5Z FF seven remain distinct official physical rows', () => {
  const all = availableComparisonSpecs('vellfire', 0)
  const [vFour, zSeven] = phase94ToyotaVellfire2008VFourZSevenSpecs['vellfire:0']
  assert.deepEqual([vFour.code, vFour.length, vFour.width, vFour.height, vFour.turningRadius, vFour.seats, vFour.weight, vFour.fuelEconomy],
    ['DBA-GGH25W', 4850, 1830, 1905, 5.7, 8, 2010, { cycle: '10・15', kmPerL: 9.4 }])
  assert.deepEqual([zSeven.code, zSeven.length, zSeven.width, zSeven.height, zSeven.turningRadius, zSeven.seats, zSeven.weight, zSeven.fuelEconomy],
    ['DBA-GGH20W', 4865, 1840, 1900, 5.9, 7, 1950, { cycle: '10・15', kmPerL: 9.5 }])
  for (const row of [vFour, zSeven]) {
    assert.equal(all.filter(other => other.source === row.source).length, 1)
    assert.equal(all.filter(other => other.code === row.code && other.length === row.length && other.width === row.width && other.height === row.height && other.weight === row.weight && other.seats === row.seats).length, 1)
    assert.match(row.powertrain, /プレミアムガソリン・6 Super ECT/)
  }
})

test('3.5V drive guide links exact rows and separates parking from fuel assumptions', async () => {
  const page = phase30Pages.find(item => item.slug === 'vellfire-20-2008-35v-ff-vs-four-eight')
  const html = await readFile(new URL('../vellfire-20-2008-35v-ff-vs-four-eight.html', import.meta.url), 'utf8')
  const linked = await readFile(new URL('../vellfire-20-2008-35z-vs-35v-ff-eight.html', import.meta.url), 'utf8')
  for (const phrase of ['1890mm', '1905mm', '1950kg', '2010kg', '9.5km/L', '9.4km/L', '18万9000円', 'DBA-GGH25W']) assert.ok(html.includes(phrase), phrase)
  assert.ok(linked.includes('/vellfire-20-2008-35v-ff-vs-four-eight.html'))
  for (const [, source] of page.sources) assert.ok(html.includes(source), source)
})
