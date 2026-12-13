import test from 'node:test'
import assert from 'node:assert/strict'
import { phase11SubaruMitsubishiMoreSpecs } from '../src/phase11-subaru-mitsubishi-more-specs.js'
import { availableComparisonSpecs, comparableFuelEconomy, parseComparisonQuery, comparisonQuery } from '../src/compare-selection.js'
import forester from '../src/cars/forester.js'
import rav4 from '../src/cars/rav4.js'
import { validateExactSpec } from '../scripts/audit-compare-specs.mjs'

test('seven distinct official columns resolve to the intended generation and grade', async () => {
  const all = Object.values(phase11SubaruMitsubishiMoreSpecs).flat()
  assert.equal(all.length, 7)
  const urls = new Set(), signatures = new Set()
  for (const [key, entries] of Object.entries(phase11SubaruMitsubishiMoreSpecs)) {
    const [slug, index] = key.split(':')
    const car = (await import(`../src/cars/${slug}.js`)).default
    const existing = availableComparisonSpecs(slug, +index)
    for (const row of entries) {
      assert.deepEqual(validateExactSpec(row, car.generations[+index], `${key}:${row.id}`), [])
      assert.equal(existing.filter(candidate => candidate.id === row.id).length, 1)
      assert.ok(!urls.has(row.source)); urls.add(row.source)
      const signature = `${slug}:${row.grade}:${row.code}:${row.drive}:${row.seats}`
      assert.ok(!signatures.has(signature)); signatures.add(signature)
    }
  }
})

test('old diesel, turbo and hybrid configurations keep their fuel cycles and body types', () => {
  const bh = phase11SubaruMitsubishiMoreSpecs['legacy:2'][0]
  const bs = phase11SubaruMitsubishiMoreSpecs['legacy:5'][0]
  assert.equal(bh.fuelEconomy.cycle, '10・15')
  assert.equal(bs.code, 'DBA-BS9')
  assert.equal(bs.height, 1605)
  const d5 = phase11SubaruMitsubishiMoreSpecs['delica-d5:0'][0]
  assert.deepEqual([d5.code, d5.seats, d5.weight], ['LDA-CV1W', 8, 1890])
  const gas = availableComparisonSpecs('delica-d5', 0).find(row => row.code === 'DBA-CV5W' && row.grade.includes('ROADEST'))
  assert.deepEqual(comparableFuelEconomy(d5, gas), { cycle: 'JC08', difference: 2.4 })
  const gp = phase11SubaruMitsubishiMoreSpecs['crosstrek:0'][0]
  const gt = phase11SubaruMitsubishiMoreSpecs['crosstrek:1'][0]
  const gu = phase11SubaruMitsubishiMoreSpecs['crosstrek:2'][0]
  assert.deepEqual([gp.code, gt.code, gu.code], ['DAA-GPE', '5AA-GTE', '5AA-GUE'])
  for (const row of [gp, gt, gu]) assert.match(row.powertrain, /マイルドハイブリッド/)
  const xt = availableComparisonSpecs('forester', 1).filter(row => row.source.includes('cat_id=4502592'))
  assert.deepEqual(xt.map(row => [row.id, row.turningRadius, row.fuelEconomy]), [
    ['subaru-200202-forester-xt-awd-4at', 5.3, { cycle: '10・15', kmPerL: 13.0 }],
  ])
})

test('old Forester XT comparison URL resolves to the retained grade ID', () => {
  const old = '?left=forester%3A1&leftGrade=subaru-200202-forester-xt-4at-awd&right=rav4%3A0'
  const selection = parseComparisonQuery(old, [{ ...forester, slug: 'forester' }, { ...rav4, slug: 'rav4' }])
  assert.ok(selection)
  assert.equal(selection[0].specId, 'subaru-200202-forester-xt-awd-4at')
  const canonical = comparisonQuery(...selection)
  assert.ok(canonical.includes('leftGrade=subaru-200202-forester-xt-awd-4at'))
  assert.equal(canonical.includes('xt-4at-awd'), false)
})
