import test from 'node:test'
import assert from 'node:assert/strict'
import { compareGarageBodies, garageCarBodies } from '../src/compact-minivan-garage-arithmetic.js'
import sienta12 from '../src/data/comparisons/sienta-gen1-vs-gen2.js'
import sienta23 from '../src/data/comparisons/sienta-gen2-vs-gen3.js'
import freed23 from '../src/data/comparisons/freed-gen2-vs-gen3.js'

test('existing official comparison rows supply exact length and width for three guides', () => {
  assert.deepEqual(garageCarBodies(sienta12.dimensions, sienta12.cars).map(({ length, width }) => [length, width]), [[4100, 1695], [4235, 1695]])
  assert.deepEqual(garageCarBodies(sienta23.dimensions, sienta23.cars).map(({ length, width }) => [length, width]), [[4235, 1695], [4260, 1695]])
  assert.deepEqual(garageCarBodies(freed23.dimensions, freed23.cars).map(({ length, width }) => [length, width]), [[4265, 1695], [4310, 1695]])
})

test('different garage depth decides whether the chosen front/back margin is met', () => {
  const cars = garageCarBodies(sienta23.dimensions, sienta23.cars)
  const rows = compareGarageBodies(cars, { width: 1900, depth: 4500, sideMargin: 100, lengthMargin: 250 })
  assert.deepEqual(rows.map(row => [row.widthRemaining, row.lengthRemaining, row.meetsInputMargins]), [[205, 265, true], [205, 240, false]])
})

test('negative margins, decimal inputs and missing dimensions cannot be interpreted as a fit', () => {
  const cars = garageCarBodies(freed23.dimensions, freed23.cars)
  assert.equal(compareGarageBodies(cars, { width: 2000, depth: 4500, sideMargin: -1, lengthMargin: 0 }), null)
  assert.equal(compareGarageBodies(cars, { width: 2000.5, depth: 4500, sideMargin: 0, lengthMargin: 0 }), null)
  assert.equal(garageCarBodies([['全長', '4,265 mm', '4,310 mm']], freed23.cars), null)
})
