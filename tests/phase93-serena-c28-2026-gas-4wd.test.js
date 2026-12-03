import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs, comparableFuelEconomy, parseComparisonQuery } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import { phase69SerenaXvPackageGuide } from '../src/data/phase69-serena-xv-package-guide.js'
import serena from '../src/cars/serena.js'

test('2026 C28 gas X 4WD compares with XV Package without borrowing the 2024 release', () => {
  const all = availableComparisonSpecs('serena', 5)
  const x = all.find(s => s.id === 'nissan-202602-serena-c28-x-gas-awd-eight')
  const xv = all.find(s => s.id === 'nissan-202602-serena-c28-xv-gas-4wd')
  assert.ok(x && xv)
  assert.deepEqual(validateExactSpec(x, serena.generations[5], `serena:5:${x.id}`), [])
  assert.equal(x.code, xv.code)
  assert.deepEqual([x.weight, xv.weight], [1780, 1790])
  assert.deepEqual([x.fuelEconomy.kmPerL, xv.fuelEconomy.kmPerL], [11.6, 11.6])
  assert.deepEqual(comparableFuelEconomy(x, xv), { cycle: 'WLTC', difference: 0 })
  assert.ok(validateExactSpec({ ...x, weight: 1790 }, serena.generations[5], 'serena:5:wrong X').length)
  const params = new URL(phase69SerenaXvPackageGuide.nextGuide.href, 'https://carvista.example').searchParams
  assert.deepEqual(parseComparisonQuery(params, [{ ...serena, slug: 'serena' }]).map(item => item.specId), [x.id, xv.id])
  assert.notEqual(x.source, all.find(s => s.id === 'nissan-202410-serena-x-gas-awd-eight').source)
})
