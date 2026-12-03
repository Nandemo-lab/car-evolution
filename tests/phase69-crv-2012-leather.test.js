import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase69HondaCrv2012LeatherSpecs } from '../src/phase69-honda-crv-2012-leather-specs.js'
import { phase69Crv2012LeatherGuide } from '../src/data/phase69-crv-2012-leather-guide.js'

test('2012 RM leather grades retain drivetrain and option-dependent weight boundary', async () => {
  const all = availableComparisonSpecs('cr-v', 3)
  const additions = phase69HondaCrv2012LeatherSpecs['cr-v:3']
  assert.equal(additions.length, 2)
  for (const row of additions) {
    assert.equal(row.seats, 5)
    assert.equal(row.weight, undefined)
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
    assert.ok(all.some(spec => spec.drive === row.drive && spec.code === row.code && !spec.grade.includes('レザーパッケージ')))
  }
  assert.deepEqual(additions.map(row => row.fuelEconomy.kmPerL), [14.4, 11.6])
  const html = await readFile(new URL(`../${phase69Crv2012LeatherGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('50万円') && html.includes('前席ヒーター') && html.includes('車検証'))
  assert.ok(html.includes('honda-201210-crv-20g-leather-ff-phase69'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../crv-rm-2011-20g-ff-vs-24g-awd-used.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase69Crv2012LeatherGuide.slug}.html`))
})
