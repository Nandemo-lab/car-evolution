import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round3SpecsE as rows } from '../src/phase19-round3-specs-e.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2007 STEP WGN end-of-sale G/B keeps trim, drive, options and cycle fixed', () => {
  const a = rows['stepwgn:2']
  assert.equal(a.length, 4)
  assert.deepEqual(a.map(x => [x.code, x.weight, x.height, x.fuelEconomy.kmPerL]), [
    ['DBA-RG1', 1540, 1770, 12.6], ['DBA-RG2', 1620, 1785, 11.6],
    ['DBA-RG1', 1520, 1770, 12.6], ['DBA-RG2', 1600, 1785, 11.6],
  ])
  assert(a.every(x => x.grade.includes('8人') && x.grade.includes('4AT')))
})

test('2015 N-BOX Modulo X is lower and has no published fuel value', () => {
  const a = rows['n-box:0']
  const modulo = a.filter(x => x.id.includes('modulox'))
  assert.deepEqual(modulo.map(x => [x.height, x.weight, x.turningRadius, x.fuelEconomy]), [
    [1765, 970, 4.5, undefined], [1765, 980, 4.7, undefined],
  ])
  assert.equal(a.find(x => x.id.includes('custom-turbo')).fuelEconomy.kmPerL, 20.8)
})

test('2012 STEP WGN keeps RK2 5AT separate from RK1 CVT', () => {
  const a = rows['stepwgn:3']
  assert.deepEqual(a.map(x => [x.code, x.drive, x.height, x.weight, x.fuelEconomy.kmPerL]), [
    ['DBA-RK2', '4WD', 1830, 1670, 11.6],
    ['DBA-RK1', 'FF', 1815, 1640, 13.4],
  ])
  assert(a.every(x => x.grade.includes('メーカーオプション非装着')))
})

test('2012 N-ONE adds missing engine and drive pairs without repeating indexed FF G', () => {
  const a = rows['n-one:0']
  assert.deepEqual(a.map(x => [x.code, x.drive, x.height, x.weight, x.fuelEconomy.kmPerL]), [
    ['DBA-JG2', '4WD', 1630, 890, 25],
    ['DBA-JG1', 'FF', 1610, 850, 23.2],
    ['DBA-JG2', '4WD', 1630, 900, 21.8],
  ])
  assert.equal(a.filter(x => x.powertrain.includes('ターボ')).length, 2)
  assert(!a.some(x => x.drive === 'FF' && x.powertrain === 'S07A 0.658L ガソリン・CVT'))
})

test('VEZEL launch hybrid columns are not swapped with Hybrid X', () => {
  const initial = availableComparisonSpecs('vezel', 0)
  assert.equal(initial.find(x => x.id === 'honda-201312-vezel-hybrid-ff').fuelEconomy.kmPerL, 27)
  assert.equal(initial.find(x => x.id === 'honda-201312-vezel-hybrid-4wd').fuelEconomy.kmPerL, 23.2)
  const a = rows['vezel:0']
  assert.deepEqual(a.map(x => [x.code, x.weight, x.fuelEconomy.kmPerL]), [
    ['DAA-RU3', 1280, 26], ['DAA-RU4', 1370, 21.6], ['DAA-RU3', 1300, 24.2],
    ['DBA-RU1', 1190, 20.6], ['DBA-RU1', 1210, 19.2],
  ])
})
