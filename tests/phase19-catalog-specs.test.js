import test from 'node:test'
import assert from 'node:assert/strict'
import { phase19CatalogSpecs } from '../src/phase19-catalog-specs.js'
import { availableComparisonSpecs, verifiedSeatCandidates } from '../src/compare-selection.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('2017 facelift, engine alternatives and 2018 Prius grades remain grade- and cycle-specific', async () => {
  let count = 0
  for (const [key, rows] of Object.entries(phase19CatalogSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    for (const row of rows) {
      count++
      assert.deepEqual(validateExactSpec(row, car.generations[+index], `${key}:${row.id}`), [])
      assert.equal(availableComparisonSpecs(slug, +index).filter(spec => spec.id === row.id).length, 1)
      assert.match(row.source, /^https:\/\/(?:toyota\.jp\/ucar\/catalog\/brand-TOYOTA\/|www\.honda\.co\.jp\/(?:auto-archive|factbook)\/|ucar\.subaru\.jp\/|www\.mazda\.co\.jp\/globalassets\/|history\.nissan\.co\.jp\/ARCHIVES\/)/)
    }
  }
  assert.equal(count, 29)
  const voxy = (await import('../src/cars/voxy.js')).default
  assert.equal(verifiedSeatCandidates([{ ...voxy, slug: 'voxy' }], 8)
    .filter(({ spec }) => spec.id === 'toyota-201707-voxy-zs-4wd-eight').length, 1)
  const prius = availableComparisonSpecs('prius', 3)
  const ff = prius.find(row => row.id === 'toyota-201812-prius-a-premium-ff')
  const efour = prius.find(row => row.id === 'toyota-201812-prius-a-premium-efour')
  assert.equal(efour.height - ff.height, 5)
  assert.equal(efour.weight - ff.weight, 70)
  assert.deepEqual([ff.fuelEconomy.cycle, efour.fuelEconomy.cycle], ['JC08', 'JC08'])
  const levorg = availableComparisonSpecs('levorg', 0).filter(row => /^subaru-201(?:708|906)/.test(row.id))
  assert.deepEqual(levorg.map(row => [row.code, row.weight, row.fuelEconomy.kmPerL]), [
    ['DBA-VM4', 1560, 16.0], ['DBA-VMG', 1570, 13.2],
    ['DBA-VM4', 1540, 16.0], ['DBA-VMG', 1570, 13.2],
  ])
  const forester = availableComparisonSpecs('forester', 3).filter(row => row.id.startsWith('subaru-201511'))
  assert.equal(forester[0].length - forester[1].length, 15)
  assert.equal(forester[1].weight - forester[0].weight, 100)
  const legacy = availableComparisonSpecs('legacy', 5).filter(row => /^subaru-(?:201710|201810|202010)/.test(row.id))
  assert.deepEqual(legacy.map(row => row.code), ['DBA-BS9', 'DBA-BS9', '4BA-BS9'])
  const vezel = availableComparisonSpecs('vezel', 1)
  const x4wd = vezel.find(row => row.id === 'honda-202104-vezel-ehev-x-4wd')
  const zff = vezel.find(row => row.id === 'honda-202104-vezel-ehev-z-ff')
  const z4wd = vezel.find(row => row.id === 'honda-202104-vezel-ehev-z-4wd')
  assert.deepEqual([zff.height, z4wd.height], [1580, 1590])
  assert.deepEqual([x4wd.height, z4wd.height], [1580, 1590])
  assert.deepEqual([x4wd.weight, z4wd.weight], [1430, 1450])
  const mazda = availableComparisonSpecs('cx-5', 0).filter(row => row.id.startsWith('mazda-201811'))
  assert.deepEqual(mazda.map(row => row.fuelEconomy.kmPerL), [14.6, 12.6, 12.2, 19.4, 18.6])
  const originalIds = new Set(phase19CatalogSpecs['roox:0'].map(row => row.id))
  const roox = availableComparisonSpecs('roox', 0).filter(row => originalIds.has(row.id))
  assert.deepEqual(roox.map(row => [row.code, row.height, row.weight]), [
    ['5AA-B44A', 1780, 950], ['4AA-B45A', 1780, 970], ['5AA-B47A', 1800, 1010],
  ])
})
