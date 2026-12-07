import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('Kicks 2021 AUTECH keeps first-generation EM57 separate from later EM47', () => {
  const rows = availableComparisonSpecs('kicks', 0)
  const early = rows.find(row => row.id === 'nissan-phase-p-202101-kicks-p15-autech-ff')
  const later = rows.find(row => row.id === 'nissan-202211-kicks-p15-autech-2wd')
  assert.deepEqual([early.code, early.length, early.height], ['6AA-P15', 4330, 1610])
  assert.match(early.powertrain, /EM57/)
  assert.match(later.powertrain, /EM47/)
  assert.equal(early.fuelEconomy, undefined)
})

test('Roox AUTECH model years and ProPILOT weight columns remain separate', () => {
  const old = availableComparisonSpecs('roox', 0)
  const launch = old.find(row => row.id === 'nissan-phase-p-202002-roox-autech-ff')
  const facelift = old.find(row => row.id === 'nissan-phase-p-202209-roox-autech-na-ff')
  const turbo = old.find(row => row.id === 'nissan-phase-p-202209-roox-autech-turbo-4wd')
  assert.deepEqual([launch.code, launch.weight, launch.fuelEconomy], ['5AA-B44A', 960, undefined])
  assert.deepEqual([facelift.code, facelift.fuelEconomy], ['5AA-B44A', { cycle: 'WLTC', kmPerL: 20.9 }])
  assert.deepEqual([turbo.code, turbo.weight, turbo.fuelEconomy.kmPerL], ['4AA-B48A', 1030, 17.5])

  const newer = availableComparisonSpecs('roox', 1)
    .filter(row => row.id.startsWith('nissan-phase-p-202509-roox-autech-line-'))
  assert.deepEqual(newer.map(row => row.weight), [980, 990, 1030, 1040])
  assert.deepEqual(newer.map(row => row.code), ['4BA-BB2A', '4BA-BB2A', '4BA-BB6A', '4BA-BB6A'])
})

test('2026 Elgrand AUTECH body and AUTECH LINE packages do not inherit the standard 4995 mm body', () => {
  const rows = availableComparisonSpecs('elgrand', 3)
  const custom = rows.filter(row => row.id.startsWith('nissan-phase-p-202607-elgrand-e53-'))
  assert.deepEqual(custom.map(row => [row.length, row.width, row.weight]), [
    [5045, 1910, 2440], [5020, 1895, 2430], [5020, 1895, 2440],
  ])
  assert.equal(custom.every(row => row.code === '6AA-NE53' && row.seats === 7 && row.fuelEconomy === undefined), true)
  assert.equal(new Set(custom.map(row => row.sourceTableColumn)).size, 3)
})

test('2026 Serena AUTECH LINE keeps supported gasoline codes distinct from electric codes', () => {
  const rows = availableComparisonSpecs('serena', 5)
    .filter(row => row.id.startsWith('nissan-phase-p-202611-serena-c28-autech-line-gas-'))
  assert.deepEqual(rows.map(row => [row.code, row.height, row.weight, row.seats]), [
    ['4BA-FC28', 1870, 1690, 8], ['4BA-FNC28', 1895, 1790, 8],
  ])
  assert.equal(rows.some(row => /HFC28|TFNC28/.test(row.code)), false)
})
