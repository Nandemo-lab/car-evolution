import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase68HondaFreed2022CrosstarSpecs } from '../src/phase68-honda-freed-2022-crosstar-specs.js'
import { phase68FreedCrosstar2022Guide } from '../src/data/phase68-freed-crosstar-2022-guide.js'

test('2022 six-seat CROSSTAR completes the gas/i-DCD FF/4WD choices', async () => {
  const all = availableComparisonSpecs('freed', 1)
  const additions = phase68HondaFreed2022CrosstarSpecs['freed:1']
  assert.equal(additions.length, 2)
  for (const row of additions) {
    assert.equal(row.seats, 6)
    assert.equal(row.height, row.drive === '4WD' ? 1735 : 1710)
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
    assert.equal(row.weight, undefined)
  }
  for (const id of ['honda-202206-freed-archive-5', 'honda-202206-freed-archive-6']) {
    assert.ok(all.some(spec => spec.id === id))
  }
  assert.equal(new Set(all.filter(spec => spec.grade.startsWith('2022年6月') && spec.grade.includes('CROSSTAR')).map(spec => `${spec.drive}:${spec.powertrain.includes('i-DCD')}`)).size, 4)
  const html = await readFile(new URL(`../${phase68FreedCrosstar2022Guide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('330,000円') && html.includes('165,000円') && html.includes('車検証'))
  assert.ok(html.includes('honda-202206-freed-hybrid-crosstar-ff-six-phase68'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../freed-gb7-2016-idcd-vs-gt-2024-ehev-used.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase68FreedCrosstar2022Guide.slug}.html`))
})
