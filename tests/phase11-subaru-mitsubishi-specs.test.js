import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11SubaruMitsubishiSpecs } from '../src/phase11-subaru-mitsubishi-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('eleven manufacturer grade columns select only their published generation and unique configuration', async () => {
  const all = Object.values(phase11SubaruMitsubishiSpecs).flat()
  assert.equal(all.length, 11)
  const ids = new Set(), configurations = new Set()
  for (const [key, rows] of Object.entries(phase11SubaruMitsubishiSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], `${key}:${row.id}`), [])
      assert.ok(availableComparisonSpecs(slug, +index).some(candidate => candidate.id === row.id))
      assert.ok(!ids.has(row.id)); ids.add(row.id)
      const signature = `${slug}:${row.grade}:${row.code}:${row.drive}:${row.seats}`
      assert.ok(!configurations.has(signature)); configurations.add(signature)
      assert.match(row.source, /^https:\/\/(?:ucar\.subaru\.jp|www\.subaru\.co\.jp|www\.mitsubishi-motors\.co\.jp)\//)
    }
  }
})

test('older turbo, two kinds of hybrid, seat count and fuel test cycle remain separate', () => {
  const sj = phase11SubaruMitsubishiSpecs['forester:3'][0]
  const sk = phase11SubaruMitsubishiSpecs['forester:4'][0]
  const sl = phase11SubaruMitsubishiSpecs['forester:5'][0]
  assert.deepEqual([sj.code, sk.code, sl.code], ['DBA-SJG', '5AA-SKE', '5AA-SLG'])
  assert.equal(sk.fuelEconomy, undefined)
  assert.equal(comparableFuelEconomy(sj, sl), null)
  assert.match(sk.powertrain, /マイルド/)
  assert.match(sl.powertrain, /シリーズ・パラレル/)
  const mini = phase11SubaruMitsubishiSpecs['delica-mini:1'][0]
  const turbo4wd = availableComparisonSpecs('delica-mini', 1).find(row => row.id === 'mitsubishi-202510-tpremium-delimaru-awd')
  assert.equal(mini.code, '5BA-BA1A')
  assert.equal(mini.height, 1785)
  assert.deepEqual(comparableFuelEconomy(mini, turbo4wd), { cycle: 'WLTC', difference: 3.2 })
  const d5 = phase11SubaruMitsubishiSpecs['delica-d5:1'][0]
  assert.deepEqual([d5.code, d5.seats, d5.drive], ['3DA-CV1W', 7, '4WD'])
  assert.equal(d5.weight, 1970)
  const [br25, br20] = phase11SubaruMitsubishiSpecs['legacy:4']
  assert.deepEqual([br25.code, br20.code], ['DBA-BR9', 'DBA-BRG'])
  assert.equal(br25.fuelEconomy, undefined)
  assert.equal(br20.fuelEconomy.cycle, 'JC08')
  assert.equal(phase11SubaruMitsubishiSpecs['legacy:3'][0].fuelEconomy.cycle, '10・15')
})
