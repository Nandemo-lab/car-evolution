import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('2026 Roox AUTECH LINE naturally aspirated columns do not inherit turbo type and radius', () => {
  const rows = availableComparisonSpecs('roox', 1)
  const na = rows.filter(row => row.id.startsWith('nissan-phase-p-202604-roox-autech-line-na-'))
  const turbo = rows.filter(row => row.id.startsWith('nissan-phase-p-202509-roox-autech-line-'))
  assert.equal(na.length, 4)
  assert.deepEqual(na.map(row => [row.code, row.weight, row.turningRadius]), [
    ['5BA-BB1A', 960, 4.5], ['5BA-BB1A', 970, 4.5],
    ['5BA-BB5A', 1020, 4.5], ['5BA-BB5A', 1030, 4.5],
  ])
  assert.equal(turbo.length, 4)
  assert.equal(turbo.every(row => row.turningRadius === 4.8), true)
})

test('announced P16 Utility Spec columns stay distinct from standard ROCK CREEK', () => {
  const rows = availableComparisonSpecs('kicks', 1)
  const utility = rows.filter(row => row.id.startsWith('nissan-phase-p-202608-kicks-p16-rockcreek-utility-'))
  assert.deepEqual(utility.map(row => [row.code, row.height, row.weight]), [
    ['6AA-P16', 1615, undefined], ['6AA-SNP16', 1610, undefined],
  ])
  assert.equal(rows.filter(row => row.id.startsWith('nissan-202608-kicks-p16-rock-creek-')).length, 2)
  assert.equal(utility.every(row => row.grade.includes('発売予定')), true)
})
