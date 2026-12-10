import test from 'node:test'
import assert from 'node:assert/strict'
import { powertrainGuides } from '../src/data/powertrain-guides.js'
import { readMechanicalParkingBodies, mechanicalParkingDifferences } from '../src/mechanical-parking-arithmetic.js'
import { garageCarBodies, compareGarageBodies } from '../src/compact-minivan-garage-arithmetic.js'
import corolla2023To2025 from '../src/data/comparisons/corolla-cross-2023-vs-2025.js'

const guide = powertrainGuides.find(item => item.slug === 'corolla-cross-2025-z-vs-gr-sport')

test('the 2023/2025 same-grade Corolla Cross comparison gives a different depth result at a measured threshold', () => {
  const bodies = garageCarBodies(corolla2023To2025.dimensions, corolla2023To2025.cars)
  assert.deepEqual(bodies.map(body => [body.length, body.width]), [[4490, 1825], [4455, 1825]])
  const rows = compareGarageBodies(bodies, { width: 2000, depth: 4480, sideMargin: 70, lengthMargin: 0 })
  assert.deepEqual(rows.map(row => [row.widthRemaining, row.lengthRemaining, row.meetsInputMargins]), [[175, -10, false], [175, 25, true]])
})

test('Toyota Z and GR SPORT individual grades supply exact dimensions and weights', () => {
  assert.equal(guide.parkingWorksheet, true)
  assert.deepEqual(readMechanicalParkingBodies(guide.rows, [guide.left, guide.right]).map(body => [body.length, body.width, body.height, body.weight]), [[4455, 1825, 1620, 1400], [4460, 1825, 1600, 1500]])
})

test('a parking height limit and weight limit can favor different grades without a fit promise', () => {
  const bodies = readMechanicalParkingBodies(guide.rows, [guide.left, guide.right])
  const rows = mechanicalParkingDifferences(bodies, { width: 1900, depth: 4500, height: 1610, weight: 1450 })
  assert.deepEqual(rows.map(row => [row.widthDifference, row.depthDifference, row.heightDifference, row.weightDifference]), [[75, 45, -10, 50], [75, 40, 10, -50]])
})

test('unknown weight stays unknown, bad inputs never become zero or a fit result', () => {
  const bodies = readMechanicalParkingBodies(guide.rows, [guide.left, guide.right])
  assert.deepEqual(mechanicalParkingDifferences(bodies, { width: 1900, depth: 4500, height: 1700, weight: null }).map(row => row.weightDifference), [null, null])
  assert.equal(mechanicalParkingDifferences(bodies, { width: 1900, depth: 4500, height: 0, weight: null }), null)
  assert.equal(readMechanicalParkingBodies([['全長×全幅×全高', '4,455×1,825×1,620 mm', 'unknown'], ['車両重量', '1,400 kg', '1,500 kg']], [guide.left, guide.right]), null)
})
