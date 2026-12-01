import assert from 'node:assert/strict'
import { phase19Round3SpecsF } from '../src/phase19-round3-specs-f.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const all = Object.entries(phase19Round3SpecsF).flatMap(([key, rows]) => rows.map(row => ({ key, row })))
assert.ok(all.length >= 7, 'the first sourced minivan batch remains available')
assert.equal(new Set(all.map(({ row }) => row.id)).size, all.length, 'new ids unique')
assert.equal(new Set(all.map(({ row }) => row.source)).size, all.length, 'one catalog source per distinct grade row')

for (const [key, rows] of Object.entries(phase19Round3SpecsF)) {
  const [slug, generation] = key.split(':')
  const existing = availableComparisonSpecs(slug, Number(generation))
  for (const row of rows) {
    const catalogName = slug === 'alphard' ? 'ALPHARD(?:_HYBRID)?' : slug.toUpperCase()
    assert.match(row.source, new RegExp(`^https://toyota\\.jp/ucar/catalog/brand-TOYOTA/car-${catalogName}/\\d{6}/\\d+/$`))
    assert.ok(row.sourceColumn.includes(row.code) && row.sourceColumn.includes(`${row.seats}人`), `${row.id}: source column fixed`)
    assert.ok(row.grade.includes(row.drive) && row.grade.includes(`${row.seats}人乗り`), `${row.id}: grade conditions fixed`)
    assert.equal(row.fuelEconomy.cycle, /202106|202306|202605/.test(row.id) ? 'WLTC' : 'JC08', `${row.id}: source mode`)
    for (const field of ['length', 'width', 'height', 'wheelbase', 'turningRadius', 'weight']) {
      assert.ok(Number.isFinite(row[field]) && row[field] > 0, `${row.id}: ${field}`)
    }
    assert.ok(row.fuelEconomy.kmPerL > 0)
    const releaseMonth = row.source.match(/\/car-[^/]+\/(\d{6})\//)?.[1]
    const variantName = row.sourceColumn.split('/')[1]?.replace(/[\s　・－−-]/g, '').toLowerCase()
    assert.ok(releaseMonth && variantName, `${row.id}: official variant fixed`)
    for (const old of existing) {
      if (old.id === row.id) {
        // Once the root registry imports this file, the same record appears in
        // availableComparisonSpecs. It must still match its source and values.
        for (const field of ['source', 'code', 'length', 'width', 'height', 'weight', 'drive', 'seats']) {
          assert.equal(old[field], row[field], `${row.id}: integrated ${field}`)
        }
        assert.deepEqual(old.fuelEconomy, row.fuelEconomy, `${row.id}: integrated economy`)
        continue
      }
      assert.notEqual(old.source, row.source, `${row.id}: another id has the same official row`)
      const sameMonth = old.source?.includes(`/${releaseMonth}/`)
      const sameTrim = old.grade?.replace(/[\s　・－−-]/g, '').toLowerCase().includes(variantName)
      assert.ok(!(sameMonth && sameTrim && old.code === row.code && old.drive === row.drive && old.seats === row.seats),
        `${row.id}: duplicate physical grade/date/drive/seats under another source`)
    }
  }
}
console.log(`Verified ${all.length} distinct Toyota source rows across ${Object.keys(phase19Round3SpecsF).length} model generations`)
