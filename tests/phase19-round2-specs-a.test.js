import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19Round2SpecsA } from '../src/phase19-round2-specs-a.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('dated manufacturer grade sheets are unique and selectable in their own generations', async () => {
  const urls = new Set()
  for (const [key, rows] of Object.entries(phase19Round2SpecsA)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const spec of rows) {
      assert.deepEqual(validateExactSpec(spec, car.generations[+index], `${key}:${spec.id}`), [])
      assert.equal(availableComparisonSpecs(slug, +index).filter(row => row.id === spec.id).length, 1)
      const sourceColumn = `${spec.source}:${spec.sourceColumn ?? ''}`
      assert.ok(!urls.has(sourceColumn))
      urls.add(sourceColumn)
    }
  }
  assert.equal(urls.size, 74)
})

test('older Subaru fuel measurements keep their original cycle', () => {
  const old = availableComparisonSpecs('forester', 0).find(row => row.id === 'subaru-200001-forester-stb-awd-4at')
  const recent = availableComparisonSpecs('forester', 3).find(row => row.id === 'subaru-201511-forester-20xt-eyesight-awd')
  assert.deepEqual([old.code, old.weight, old.fuelEconomy], ['GF-SF5', 1420, { cycle: '10・15', kmPerL: 10.6 }])
  assert.equal(comparableFuelEconomy(old, recent), null)
})

test('Insight 1.3L and EXCLUSIVE 1.5L use distinct Honda specification columns', () => {
  const old = availableComparisonSpecs('insight', 1).find(row => row.id === 'honda-201110-insight-g-ima-ff-cvt')
  const exclusive = availableComparisonSpecs('insight', 1).find(row => row.id === 'honda-201305-insight-exclusive-xg-ima-ff-cvt')
  assert.deepEqual([old.code, old.length, old.height, old.weight, old.fuelEconomy],
    ['DAA-ZE2', 4390, 1425, 1190, { cycle: 'JC08', kmPerL: 27.2 }])
  assert.deepEqual([exclusive.code, exclusive.length, exclusive.height, exclusive.weight, exclusive.fuelEconomy],
    ['DAA-ZE3', 4395, 1435, 1200, { cycle: 'JC08', kmPerL: 23.2 }])
})

test('Hustler S-Ene Charge comparison keeps 2015 type and verified partial fields', () => {
  const rows = availableComparisonSpecs('hustler', 0).filter(row => row.id.startsWith('suzuki-2015-hustler-s-enecharge-'))
  assert.deepEqual(rows.map(({ code, drive, weight, fuelEconomy }) => [code, drive, weight, fuelEconomy]), [
    ['DAA-MR41S', 'FF', 790, { cycle: 'JC08', kmPerL: 32.0 }],
    ['DAA-MR41S', '4WD', 840, { cycle: 'JC08', kmPerL: 30.4 }],
    ['DAA-MR41S', 'FF', 820, { cycle: 'JC08', kmPerL: 27.8 }],
    ['DAA-MR41S', '4WD', 870, { cycle: 'JC08', kmPerL: 26.2 }],
  ])
  assert.ok(rows.every(row => row.length === undefined && row.width === undefined && row.height === undefined))
})

test('Spacia Custom Z standard equipment excludes optional added mass', () => {
  const rows = availableComparisonSpecs('spacia', 0).filter(row => row.id.startsWith('suzuki-201612-spacia-custom-z-'))
  assert.deepEqual(rows.map(({ code, drive, height, weight, turningRadius, fuelEconomy }) =>
    [code, drive, height, weight, turningRadius, fuelEconomy.kmPerL]), [
    ['DAA-MK42S', 'FF', 1735, 890, 4.6, 26.8],
    ['DAA-MK42S', '4WD', 1740, 940, 4.6, 25.6],
    ['DAA-MK42S', 'FF', 1735, 870, 4.4, 30.6],
    ['DAA-MK42S', '4WD', 1740, 920, 4.4, 29.0],
  ])
})

test('Legacy 2012 FB25 sedan, wagon and Outback remain separate body conditions', () => {
  const rows = availableComparisonSpecs('legacy', 4).filter(row => row.id.includes('25i-fb25'))
  assert.deepEqual(rows.map(({ code, length, width, height, wheelbase, weight }) =>
    [code, length, width, height, wheelbase, weight]), [
    ['DBA-BMM', 4745, 1780, 1505, 2750, 1440],
    ['DBA-BRM', 4790, 1780, 1535, 2750, 1480],
    ['DBA-BRM', 4790, 1820, 1605, 2745, 1520],
  ])
})

test('Legacy fourth-generation Outback facelift keeps engine output and type distinct', () => {
  const rows = availableComparisonSpecs('legacy', 3).filter(row => row.id.includes('legacy-outback-25i'))
  assert.deepEqual(rows.map(({ grade, code, weight, fuelEconomy }) =>
    [grade.match(/\d+PS/)?.[0], code, weight, fuelEconomy]), [
    ['165PS', 'UA-BP9', 1410, { cycle: '10・15', kmPerL: 13.0 }],
    ['177PS', 'DBA-BP9', 1430, { cycle: '10・15', kmPerL: 13.0 }],
  ])
})
