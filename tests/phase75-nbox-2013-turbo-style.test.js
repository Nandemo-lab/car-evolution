import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase75HondaNbox2013TurboStyleSpecs } from '../src/phase75-honda-nbox-2013-turbo-style-specs.js'
import { phase75Nbox2013TurboStyleGuide } from '../src/data/phase75-nbox-2013-turbo-style-guide.js'

test('2013 N-BOX turbo L and Custom turbo A preserve tire and turning distinctions', async () => {
  const rows = phase75HondaNbox2013TurboStyleSpecs['n-box:0']
  const all = availableComparisonSpecs('n-box', 0)
  assert.deepEqual(rows.map(x => [x.weight, x.fuelEconomy.kmPerL, x.turningRadius]),
    [[970, 23.4, 4.5], [1010, 21.2, 4.7], [980, 21.6, 4.7], [1030, 20.6, 4.7]])
  assert.equal(new Set(rows.map(x => x.sourceTableColumn)).size, 4)
  for (const row of rows) assert.equal(all.filter(x => x.id === row.id).length, 1)
  assert.ok(rows.slice(2).every(x => x.grade.includes('G・ターボAパッケージ')))
  assert.ok(rows.every(x => !x.grade.includes('スライドリアシート')))
  const html = await readFile(new URL(`../${phase75Nbox2013TurboStyleGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('23万円') && html.includes('165/55R15') && html.includes('あんしんパッケージ'))
  assert.ok(html.includes('honda-201312-custom-turbo-a-ff-phase75'))
  assert.ok(!html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf1-2011-custom-g-vs-turbo-driving-cost.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase75Nbox2013TurboStyleGuide.slug}.html`))
})
