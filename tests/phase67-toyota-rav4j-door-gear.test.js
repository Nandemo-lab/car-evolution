import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase67ToyotaRav4jSpecs } from '../src/phase67-toyota-rav4j-1994-1995-specs.js'
import { phase67Rav4jDoorGearGuide } from '../src/data/phase67-rav4j-door-gear-guide.js'

test('1994 RAV4 J 4AT and 1995 J V 5MT add distinct physical specifications', () => {
  const [threeAt, fiveMt] = phase67ToyotaRav4jSpecs['rav4:2']
  const all = availableComparisonSpecs('rav4', 2)
  const threeMt = all.find(row => row.source?.endsWith('/199405/1006280/'))
  const fiveAtE = all.find(row => row.source?.endsWith('/199504/1006279/'))
  assert.deepEqual([threeAt.seats, threeAt.length, threeAt.weight, threeAt.fuelEconomy.kmPerL], [4, 3695, 1180, 11.0])
  assert.deepEqual([fiveMt.seats, fiveMt.length, fiveMt.weight, fiveMt.fuelEconomy.kmPerL], [5, 4105, 1220, 12.6])
  assert.deepEqual([threeMt.weight, threeMt.fuelEconomy.kmPerL, fiveAtE.weight, fiveAtE.fuelEconomy.kmPerL], [1150, 12.6, 1230, 11.0])
  assert.equal(fiveMt.length - threeAt.length, 410)
  assert.equal(Math.round((fiveMt.turningRadius - threeAt.turningRadius) * 10), 4)
  for (const row of [threeAt, fiveMt]) assert.equal(all.filter(item => item.source === row.source).length, 1)
})

test('historical door/gear guide cites every exact manufacturer record', async () => {
  const guide = phase67Rav4jDoorGearGuide
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  for (const [, source] of guide.sources) assert.ok(html.includes(source))
  assert.ok(html.includes('5MT') && html.includes('4AT') && html.includes('410mm') && html.includes('10・15'))
  assert.ok(guide.imageOmittedReason.includes('制作画像はありません'))
  assert.ok((await readFile(new URL('../cars/rav4.html', import.meta.url), 'utf8')).includes(`/${guide.slug}.html`))
})
