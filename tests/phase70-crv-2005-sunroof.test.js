import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase70HondaCrv2005SunroofSpecs } from '../src/phase70-honda-crv-2005-sunroof-specs.js'
import { phase70Crv2005SunroofGuide } from '../src/data/phase70-crv-2005-sunroof-guide.js'

test('2005 iL-D sunroof option preserves measured 20kg change and rear-spare boundary', async () => {
  const all = availableComparisonSpecs('cr-v', 1)
  const additions = phase70HondaCrv2005SunroofSpecs['cr-v:1']
  assert.equal(additions.length, 2)
  for (const row of additions) {
    const standard = all.find(spec => spec.id === `honda-200510-crv-il-d-${row.drive.toLowerCase()}`)
    assert.ok(standard)
    assert.equal(row.weight - standard.weight, 20)
    assert.equal(row.length, 4420)
    assert.equal(row.code, standard.code)
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
  }
  assert.deepEqual(additions.map(row => row.weight), [1470, 1540])
  const html = await readFile(new URL(`../${phase70Crv2005SunroofGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('94,500円') && html.includes('1210mm') && html.includes('車検証'))
  assert.ok(html.includes('honda-200510-crv-il-d-4wd-sunroof-phase70'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../crv-rm-2012-20g-24g-leather-package-used.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase70Crv2005SunroofGuide.slug}.html`))
})
