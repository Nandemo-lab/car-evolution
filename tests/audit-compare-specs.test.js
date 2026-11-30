import test from 'node:test'
import assert from 'node:assert/strict'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

const generation = { code: 'MZRA90W / ZWR90W', startYear: '2022' }
const spec = {
  grade: '2022年1月 S-G ガソリン 2WD・7人乗り', code: '6BA-MZRA90W',
  length: 4695, width: 1730, height: 1895, seats: 7,
  source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/202201/10141626/',
}

test('exact catalog specification accepts verified optional fields', () => {
  assert.deepEqual(validateExactSpec(spec, generation, 'voxy:3'), [])
})

test('official URL must identify the stated model and release month', () => {
  const sibling = { ...spec, source: spec.source.replace('car-VOXY/', 'car-NOAH/') }
  assert.ok(validateExactSpec(sibling, generation, 'voxy:3').some(error => error.includes('catalog vehicle differs')))
  const otherMonth = { ...spec, source: spec.source.replace('/202201/', '/202202/') }
  assert.ok(validateExactSpec(otherMonth, generation, 'voxy:3').some(error => error.includes('release month differs')))
  assert.deepEqual(validateExactSpec(spec, generation, 'voxy:3'), [])
})

test('incorrect type and unverified sliding door are rejected', () => {
  const errors = validateExactSpec({ ...spec, code: '6BA-MXUA80', slidingDoors: true }, generation, 'voxy:3')
  assert.ok(errors.some(error => error.includes('type code differs')))
  assert.ok(errors.some(error => error.includes('sliding-door source missing')))
})

test('third-party source and impossible dimensions are rejected', () => {
  const errors = validateExactSpec({ ...spec, length: 46950, source: 'https://example.com/specs' }, generation, 'voxy:3')
  assert.ok(errors.some(error => error.includes('length out of range')))
  assert.ok(errors.some(error => error.includes('official HTTPS')))
})

test('weight and drive are checked rather than inferred', () => {
  assert.deepEqual(validateExactSpec({ ...spec, weight: 1670, drive: 'FF' }, generation, 'voxy:3'), [])
  const errors = validateExactSpec({ ...spec, weight: 10000, drive: 'probably AWD' }, generation, 'voxy:3')
  assert.ok(errors.some(error => error.includes('weight out of range')))
  assert.ok(errors.some(error => error.includes('unknown drive designation')))
})

test('fuel economy has explicit measurement cycle and bounded value', () => {
  assert.deepEqual(validateExactSpec({ ...spec, fuelEconomy: { cycle: 'WLTC', kmPerL: 23.2 } }, generation, 'voxy:3'), [])
  assert.ok(validateExactSpec({ ...spec, fuelEconomy: { kmPerL: 23.2 } }, generation, 'voxy:3').some(error => error.includes('known cycle')))
  assert.ok(validateExactSpec({ ...spec, fuelEconomy: { cycle: 'WLTC', kmPerL: 123 } }, generation, 'voxy:3').some(error => error.includes('known cycle')))
})
