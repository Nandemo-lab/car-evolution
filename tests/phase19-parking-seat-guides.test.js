import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase19ParkingSeatGuides, phase19ParkingSeatPages, phase19ParkingSeatModelLinks } from '../src/data/phase19-parking-seat-guides.js'
import { phase13SeatDriveGuides } from '../src/data/phase13-seat-drive-guides.js'

test('each new decision compares two exact manufacturer rows and has its own route', () => {
  assert.ok(phase19ParkingSeatGuides.length >= 6)
  assert.equal(new Set(phase19ParkingSeatPages).size, phase19ParkingSeatGuides.length)
  assert.equal(phase19ParkingSeatModelLinks.length, phase19ParkingSeatGuides.length)
  for (const item of phase19ParkingSeatGuides) {
    const specs = availableComparisonSpecs(item.car, item.generation)
    const left = specs.find(spec => spec.id === item.left)
    const right = specs.find(spec => spec.id === item.right)
    assert.ok(left?.source && right?.source && left.id !== right.id, item.slug)
    assert.ok(item.matrix.length >= 3 && item.checks.length === 3, item.slug)
    assert.ok(existsSync(new URL(`..${item.related}`, import.meta.url)), item.related)
    const html = readFileSync(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    const escapedSource = source => source.replaceAll('&', '&amp;')
    assert.ok(html.includes(escapedSource(left.source)) && html.includes(escapedSource(right.source)), item.slug)
    assert.ok(html.includes(left.code) && html.includes(right.code), item.slug)
    assert.ok(item.matrix.every(([question, a, b]) => html.includes(question) && html.includes(a) && html.includes(b)), item.slug)
    assert.ok(!html.includes('<img ') && html.includes('/choose-two-vehicles.html?left='), item.slug)
  }
})

test('worked fuel examples use identical published cycles and disclose assumptions', () => {
  const bySlug = Object.fromEntries(phase19ParkingSeatGuides.map(item => [item.slug, item]))
  const freed = bySlug['freed-gb3-2008-ff-4wd-height-1730-garage']
  const sienta = phase13SeatDriveGuides.find(item => item.slug === 'sienta-ncp81-2011-dice-ff-4wd-fuel-turn')
  assert.equal(Math.round(8000 / 16.4 * 170), 82927)
  assert.equal(Math.round(8000 / 14 * 170), 97143)
  assert.equal(Math.round(8000 / 17.2 * 170), 79070)
  assert.equal(Math.round(8000 / 13.2 * 170), 103030)
  assert.match(freed.budget, /8000km・170円\/L.*実燃費予測ではなく/)
  assert.match(sienta.check, /8000km・ガソリン170円\/L.*実燃費予測や購入総額ではありません/)
  assert.match(sienta.situation, /高さ制限1675mm.*余白は5mm.*上限を超えます/)
  assert.ok(!existsSync(new URL('../sienta-2011-dice-ff-4wd-turning-garage.html', import.meta.url)))
})

test('new parking decisions do not reuse the same exact pair as an established seat and drive guide', () => {
  const pair = item => `${item.car}:${item.generation}:${[item.left, item.right].sort().join(':')}`
  const established = new Set(phase13SeatDriveGuides.map(pair))
  for (const item of phase19ParkingSeatGuides) assert.ok(!established.has(pair(item)), item.slug)
})
