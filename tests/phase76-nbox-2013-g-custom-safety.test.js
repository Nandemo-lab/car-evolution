import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase76HondaNbox2013NaGSpecs } from '../src/phase76-honda-nbox-2013-na-g-specs.js'
import { phase76Nbox2013GCustomSafetyGuide } from '../src/data/phase76-nbox-2013-g-custom-safety-guide.js'

test('2013 naturally aspirated G grades separate Custom mass and A-package safety condition', async () => {
  const rows = phase76HondaNbox2013NaGSpecs['n-box:0']
  const all = availableComparisonSpecs('n-box', 0)
  assert.deepEqual(rows.map(x => [x.weight, x.fuelEconomy.kmPerL, x.turningRadius]),
    [[950, 25.2, 4.5], [990, 23.2, 4.7], [960, 25.2, 4.5], [1010, 23.2, 4.7]])
  assert.equal(new Set(rows.map(x => x.sourceTableColumn)).size, 4)
  for (const row of rows) assert.equal(all.filter(x => x.id === row.id).length, 1)
  assert.ok(rows.every(x => x.grade.includes('自然吸気') && !x.grade.includes('Aパッケージ')))
  const html = await readFile(new URL(`../${phase76Nbox2013GCustomSafetyGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('22万円') && html.includes('あんしんパッケージ') && html.includes('オプション'))
  assert.ok(html.includes('honda-201312-custom-g-ff-phase76'))
  assert.ok(!html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf1-2013-turbo-l-vs-custom-turbo-a-parking.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase76Nbox2013GCustomSafetyGuide.slug}.html`))
})
