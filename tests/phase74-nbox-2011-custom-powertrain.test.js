import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase74HondaNbox2011CustomPowertrainSpecs } from '../src/phase74-honda-nbox-2011-custom-powertrain-specs.js'
import { phase74Nbox2011CustomTurboGuide } from '../src/data/phase74-nbox-2011-custom-turbo-guide.js'

test('2011 Custom G and turbo distinguish 30 kg without inheriting 2015 slide-seat option', async () => {
  const rows = phase74HondaNbox2011CustomPowertrainSpecs['n-box:0']
  const all = availableComparisonSpecs('n-box', 0)
  assert.deepEqual(rows.map(x => [x.weight, x.fuelEconomy.kmPerL]),
    [[950, 22.0], [1000, 20.6], [980, 18.8], [1030, 18.2]])
  assert.equal(new Set(rows.map(x => x.sourceTableColumn)).size, 4)
  for (const row of rows) assert.equal(all.filter(x => x.id === row.id).length, 1)
  assert.ok(rows.slice(2).every(x => x.powertrain.includes('ターボ') && x.grade.includes('G・ターボパッケージ')))
  assert.ok(rows.every(x => !x.grade.includes('スライドリアシート')))
  const html = await readFile(new URL(`../${phase74Nbox2011CustomTurboGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('30kg') && html.includes('22万円') && html.includes('整備履歴'))
  assert.ok(html.includes('honda-201111-custom-turbo-ff-phase74'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../nbox-jf1-2011-navigation-package-height-custom-gl.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase74Nbox2011CustomTurboGuide.slug}.html`))
})
