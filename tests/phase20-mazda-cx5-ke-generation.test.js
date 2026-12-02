import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import cx5 from '../src/cars/cx-5.js'
import { phase20MazdaCx5KeLaunchSpecs } from '../src/phase20-mazda-cx5-ke-launch-specs.js'
import { chronologicalGenerationEntries } from '../src/generation-order.js'
import { availableComparisonSpecs, comparableFuelEconomy, comparisonQuery, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { verifiedVehicleRows } from '../src/verified-vehicle-filter.js'
import { saveCandidateList, restoreCandidateList } from '../src/vehicle-selection-journey.js'

const car = { ...cx5, slug: 'cx-5' }

test('Mazda 2012 KE launch becomes comparable without moving published KF/KM indexes', () => {
  assert.deepEqual(car.generations.map(generation => generation.title), ['KF系', 'KM系', 'KE系'])
  assert.deepEqual(chronologicalGenerationEntries(car.generations).map(({ generation }) => generation.title), ['KE系', 'KF系', 'KM系'])
  assert.equal(car.generations[2].image, undefined)
  const rows = phase20MazdaCx5KeLaunchSpecs['cx-5:2']
  assert.equal(rows.length, 3)
  for (const row of rows) {
    assert.deepEqual(validateExactSpec(row, car.generations[2], `cx-5:2:${row.id}`), [])
    assert.equal(availableComparisonSpecs('cx-5', 2).filter(candidate => candidate.id === row.id).length, 1)
  }
  assert.deepEqual(comparableFuelEconomy(rows[1], rows[0]), { cycle: 'JC08', difference: 2.6 })
  assert.equal(rows[2].weight - rows[1].weight, 100)
  assert.equal(availableComparisonSpecs('cx-5', 0).some(row => row.code.includes('KF')), true)
  assert.equal(availableComparisonSpecs('cx-5', 1).some(row => row.code.includes('KM')), true)
})

test('existing CX-5 KF/KM share coordinates retain their exact grade', () => {
  for (const index of [0, 1]) {
    const specId = availableComparisonSpecs('cx-5', index)[0].id
    const other = index === 0 ? 1 : 0
    const query = comparisonQuery(
      { car, generation: car.generations[index], index, specId },
      { car, generation: car.generations[other], index: other, specId: availableComparisonSpecs('cx-5', other)[0].id },
    )
    const restored = parseComparisonQuery(query, [car])
    assert.equal(restored[0].index, index)
    assert.equal(restored[0].specId, specId)
  }
})

test('saved KF/KM grade keys survive adding the earlier KE generation', () => {
  const rows = verifiedVehicleRows([car])
  const previousKeys = [0, 1].map(index => `${car.slug}:${index}:${availableComparisonSpecs(car.slug, index)[0].id}`)
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  assert.equal(saveCandidateList(previousKeys, rows, storage), true)
  assert.deepEqual(restoreCandidateList(rows, storage), previousKeys)
  assert.ok(rows.some(row => row.key.startsWith('cx-5:2:mazda-201202-cx5-ke-')))
})

test('static CX-5 answer puts initial KE before KF/KM and cites Mazda launch source', () => {
  const html = readFileSync(new URL('../dist/cars/cx-5.html', import.meta.url), 'utf8')
  const positions = ['初代・KE系', '2代目・KF系', '3代目・KM系'].map(label => html.indexOf(label))
  assert.ok(positions[0] >= 0 && positions[0] < positions[1] && positions[1] < positions[2])
  assert.ok(html.includes('https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html'))
  assert.ok(html.includes('公式画像未掲載'))
})
