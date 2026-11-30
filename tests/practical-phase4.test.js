import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parkingScenarios } from '../src/data/parking-scenarios.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const read = slug => readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')

test('parking scenarios use distinct decisions and source-locked exact grades', () => {
  assert.equal(new Set(parkingScenarios.map(item => item.slug)).size, parkingScenarios.length)
  for (const item of parkingScenarios) {
    const html = read(item.slug)
    assert.match(html, /年式・型式・グレードを固定した数値/)
    assert.match(html, /制作画像です。実車の年式、仕様、寸法比の証拠には使用できません/)
    assert.match(html, /管理者/)
    for (const key of item.vehicles) {
      const [slug,index] = key.split(':')
      const spec = availableComparisonSpecs(slug, Number(index))[0]
      assert.match(spec.source, /^https:\/\/toyota.jp\//)
      assert.ok(Number.isFinite(spec[item.dimension]))
      assert.ok(html.includes(spec.source) && html.includes(spec.code))
    }
  }
})

test('exact grade supplement and practical pages remain linked', () => {
  const cases = [
    ['prius-60-aqua-mxpk-hybrid-use', 'parking-height-1550-compact-hybrid'],
    ['raize-a202-corollacross-family-parking', 'parking-width-1800-family-suv'],
    ['voxy90-alphard40-family-budget', 'parking-height-1900-minivan'],
    ['noah-voxy-90-used-check', 'parking-weight-2000-minivan'],
  ]
  for (const [existing, scenario] of cases) {
    const html = read(existing)
    assert.match(html, /data-exact-practical-specs/)
    assert.match(html, /data-exact-practical-specs>[\s\S]*?<div class="table-scroll"><table>/)
    assert.ok(html.includes(`href="/${scenario}.html"`))
  }
  assert.ok(read('family-car-bicycle-loading').includes('/stroller-and-shopping-cargo-plan.html'))
  assert.ok(read('kei-car-or-compact-family-five').includes('/family-two-car-roles-kei-minivan.html'))
})
