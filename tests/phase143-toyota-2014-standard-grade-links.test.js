import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const byId = (model, id) => availableComparisonSpecs(model, 2).find(row => row.id === id)

test('2014 standard-grade comparison reuses three existing exact conditions without duplicate rows', () => {
  const noahX8Ff = byId('noah', 'representative')
  const voxyV7Ff = byId('voxy', 'representative')
  const voxyV7Four = byId('voxy', '2014-10086694')

  assert.equal(noahX8Ff.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201401/10086710/')
  assert.deepEqual([noahX8Ff.code, noahX8Ff.seats, noahX8Ff.drive, noahX8Ff.weight, noahX8Ff.fuelEconomy],
    ['DBA-ZRR80G', 8, 'FF', 1570, { cycle: 'JC08', kmPerL: 16 }])

  assert.equal(voxyV7Ff.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086693/')
  assert.deepEqual([voxyV7Ff.code, voxyV7Ff.seats, voxyV7Ff.drive, voxyV7Ff.weight, voxyV7Ff.fuelEconomy],
    ['DBA-ZRR80G', 7, 'FF', 1570, { cycle: 'JC08', kmPerL: 16 }])

  assert.equal(voxyV7Four.source, 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201401/10086694/')
  assert.deepEqual([voxyV7Four.code, voxyV7Four.seats, voxyV7Four.drive, voxyV7Four.weight, voxyV7Four.fuelEconomy],
    ['DBA-ZRR85G', 7, '4WD', 1660, { cycle: 'JC08', kmPerL: 14.8 }])

  const signature = row => [row.source, row.code, row.seats, row.drive].join('|')
  for (const [model, row] of [['noah', noahX8Ff], ['voxy', voxyV7Ff], ['voxy', voxyV7Four]])
    assert.equal(availableComparisonSpecs(model, 2).filter(candidate => signature(candidate) === signature(row)).length, 1)
})

test('model-code guides link only to registered comparison IDs for the fixed 2014 conditions', async () => {
  const noah = await readFile(new URL('../noah-80-90-model-codes.html', import.meta.url), 'utf8')
  assert.match(noah, /leftGrade=representative&amp;rightCar=noah[^"\s]+rightGrade=toyota-201401-noah-x-4wd-8/)
  assert.doesNotMatch(noah, /leftGrade=toyota-201401-noah-x-ff-8/)

  const voxy = await readFile(new URL('../voxy-80-90-model-codes.html', import.meta.url), 'utf8')
  assert.match(voxy, /data-2014-v-seven-drive-comparison/)
  assert.match(voxy, /leftGrade=representative&amp;rightCar=voxy[^"\s]+rightGrade=2014-10086694/)
  assert.match(voxy, /1825mm・1570kg・JC08 16\.0km\/L/)
  assert.match(voxy, /1865mm・1660kg・14\.8km\/L/)
})
