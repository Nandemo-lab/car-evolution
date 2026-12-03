import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableComparisonSpecs } from '../src/compare-selection.js'

test('Black Edition 2026 does not inherit normal grade WLTC from an earlier source', () => {
  const normal = availableComparisonSpecs('serena', 5).find(s => s.id === 'nissan-202602-serena-c28-e4orce-highway-star-v-4wd')
  assert.ok(normal)
  assert.match(normal.powertrain, /EM57前輪／MM48後輪/)
  assert.equal(normal.fuelEconomy.kmPerL, 16.0)
  const html = readFileSync(new URL('../serena-c28-2026-black-epower-2wd-e4orce-snow.html', import.meta.url), 'utf8')
  assert.equal((html.match(/data-phase74-black-source-boundary/g) ?? []).length, 1)
  assert.match(html, /HR14DDe-EM57-MM48/)
  assert.match(html, /HR14DDe-EM47-MM48/)
  assert.match(html, /記号差が仕様変更か誤記かは確定できません/)
  assert.doesNotMatch(html, /Black Edition[^<]{0,40}16\.0km\/L/)
  assert.match(html, /serena-c28-2026-highwaystar-v-gas-4wd-vs-e4orce-seats-height\.html/)
})
