import test from 'node:test'
import assert from 'node:assert/strict'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseQNissanKicks2022StyleSpecs } from '../src/phase-q-nissan-kicks-2022-style-specs.js'

test('2022 Kicks Style Edition is distinct from the launch X and preserves drive-specific figures', () => {
  const [ff, awd] = phaseQNissanKicks2022StyleSpecs['kicks:0']
  assert.deepEqual([ff.code, awd.code], ['6AA-RP15', '6AA-SNP15'])
  assert.deepEqual([ff.weight, awd.weight], [1360, 1480])
  assert.deepEqual([ff.fuelEconomy.kmPerL, awd.fuelEconomy.kmPerL], [23.0, 19.2])
  assert.ok(ff.grade.includes('スタイルエディション'))
  assert.ok(awd.grade.includes('スタイルエディション'))
  assert.ok(ff.releaseSource.includes('nissannews.com'))
  const existing = availableComparisonSpecs('kicks', 0)
  assert.ok(existing.filter(row => row.id === ff.id).length <= 1)
  assert.ok(existing.filter(row => row.id === awd.id).length <= 1)
  assert.equal(existing.some(row => row.id !== ff.id && row.sourceTableColumn === ff.sourceTableColumn), false)
  assert.equal(existing.some(row => row.id !== awd.id && row.sourceTableColumn === awd.sourceTableColumn), false)
  assert.ok(existing.some(row => row.id === 'nissan-202207-kicks-p15-x-2wd'))
  assert.ok(existing.some(row => row.id === 'nissan-202207-kicks-p15-x-4wd'))
})
