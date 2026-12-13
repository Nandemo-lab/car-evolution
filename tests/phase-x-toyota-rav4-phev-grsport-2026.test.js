import test from 'node:test'
import assert from 'node:assert/strict'
import rav4 from '../src/cars/rav4.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseXToyotaRav4PhevGrSport2026Specs } from '../src/phase-x-toyota-rav4-phev-grsport-2026-specs.js'
import { phase6CatalogSpecs } from '../src/phase6-catalog-specs.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2026 RAV4 PHEV GR SPORT keeps its individual Toyota body separate from Z', () => {
  const [gr] = phaseXToyotaRav4PhevGrSport2026Specs['rav4:1']
  const z = phase6CatalogSpecs['rav4:1'].find(row => row.id === 'catalog-202603-10162153')
  const registered = availableComparisonSpecs('rav4', 1)
  assert.ok(z)
  assert.deepEqual(validateExactSpec(gr, rav4.generations[1], 'rav4:1:2026-gr-sport'), [])
  assert.equal(registered.filter(row => row.id === gr.id).length, 1)
  assert.equal(registered.filter(row => row.source === gr.source).length, 1)
  assert.equal(registered.filter(row => row.grade.startsWith('2026年3月') && /GR SPORT|ＧＲスポーツ/.test(row.grade) && row.code === gr.code && row.drive === gr.drive).length, 1)
  assert.equal(gr.source.endsWith('/202603/10162154/'), true)
  assert.equal(z.source.endsWith('/202603/10162153/'), true)
  assert.deepEqual([gr.code, gr.drive, gr.seats, gr.length, gr.width, gr.height, gr.weight, gr.fuelEconomy], [
    '6LA-AXAP64', '4WD', 5, 4645, 1880, 1685, 1990, { cycle: 'WLTC', kmPerL: 21.5 },
  ])
  assert.deepEqual([gr.length - z.length, gr.width - z.width, gr.weight - z.weight], [45, 25, 10])
})
