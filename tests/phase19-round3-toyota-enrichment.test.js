import test from 'node:test'
import assert from 'node:assert/strict'
import { phase5CatalogSpecs } from '../src/phase5-catalog-specs.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'
import corollaCross from '../src/cars/corolla-cross.js'
import yaris from '../src/cars/yaris.js'

const examples = [
  ['corolla-cross:0', 'catalog-202310-10150894', corollaCross.generations[0], 'M20A-FKS 1.986L ガソリン・Direct Shift-CVT'],
  ['corolla-cross:0', 'catalog-202508-10158205', corollaCross.generations[0], 'M20A-FXS 1.986L ハイブリッド・E-Four・電気式無段変速機'],
  ['yaris:3', 'catalog-202401-10151988', yaris.generations[3], 'M15A-FKS 1.490L ガソリン・Direct Shift-CVT'],
]

test('official Toyota powertrains enrich established catalog IDs without adding duplicate specifications', () => {
  for (const [key, id, generation, powertrain] of examples) {
    const list = phase5CatalogSpecs[key].filter(row => row.id === id)
    assert.equal(list.length, 1, `${id} remains one exact row`)
    const [row] = list
    assert.equal(row.powertrain, powertrain)
    assert.equal(availableComparisonSpecs(...key.split(':')).filter(spec => spec.id === id).length, 1)
    assert.deepEqual(validateExactSpec(row, generation, key), [])
    assert.match(row.source, /^https:\/\/toyota\.jp\/ucar\/catalog\/brand-TOYOTA\//)
  }
  const gr = phase5CatalogSpecs['corolla-cross:0'].find(row => row.id === 'catalog-202508-10158205')
  assert.match(gr.sourceSpecPdf, /^https:\/\/toyota\.jp\/.*corollacross_spec_202509\.pdf#page=1$/)
  assert.deepEqual([gr.length, gr.width, gr.height, gr.weight, gr.fuelEconomy], [4460, 1825, 1600, 1500, { cycle: 'WLTC', kmPerL: 23.3 }])
})
