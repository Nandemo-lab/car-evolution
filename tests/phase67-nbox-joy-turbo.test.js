import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase67HondaNboxJoyTurboSpecs } from '../src/phase67-honda-nbox-joy-turbo-specs.js'
import { phase67NboxJoyTurboGuide } from '../src/data/phase67-nbox-joy-turbo-guide.js'

test('2024 JOY turbo remains distinct from JOY NA and CUSTOM turbo', async () => {
  const specs = availableComparisonSpecs('n-box', 2)
  const turbo = phase67HondaNboxJoyTurboSpecs['n-box:2']
  assert.equal(turbo.length, 2)
  for (const row of turbo) {
    const na = specs.find(spec => spec.id === `honda-202409-nbox-joy-${row.drive === 'FF' ? 'ff' : '4wd'}-phase42`)
    assert.ok(na)
    assert.equal(row.weight - na.weight, 10)
    assert.equal(row.code, na.code)
    assert.equal(row.height, na.height)
    assert.equal(row.seats, na.seats)
    assert.equal(row.turningRadius, row.drive === 'FF' ? 4.7 : 4.8)
    assert.equal(na.turningRadius, row.drive === 'FF' ? 4.5 : 4.8)
    assert.equal(specs.filter(spec => spec.id === row.id).length, 1)
  }
  assert.equal(turbo[0].fuelEconomy.kmPerL, 20.2)
  assert.equal(turbo[1].fuelEconomy.kmPerL, 18.4)
  const html = await readFile(new URL(`../${phase67NboxJoyTurboGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('200,200円') && html.includes('パドルシフト') && html.includes('車検証'))
  assert.ok(html.includes('honda-202409-nbox-joy-turbo-ff-phase67'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../nbox-joy-2026-black-style-vs-2024-joy.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase67NboxJoyTurboGuide.slug}.html`))
})
