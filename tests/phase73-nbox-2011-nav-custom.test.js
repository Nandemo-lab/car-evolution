import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase73HondaNbox2011NavCustomSpecs } from '../src/phase73-honda-nbox-2011-nav-custom-specs.js'
import { phase73Nbox2011NavCustomGuide } from '../src/data/phase73-nbox-2011-nav-custom-guide.js'

test('2011 N BOX navigation-preparation option height is not the 2015 rear slide', async () => {
  const rows = phase73HondaNbox2011NavCustomSpecs['n-box:0']
  const all = availableComparisonSpecs('n-box', 0)
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(x => [x.height, x.weight, x.fuelEconomy.kmPerL]),
    [[1780, 940, 22.2], [1800, 1000, 20.8], [1780, 960, 22.0], [1800, 1010, 20.6]])
  assert.equal(new Set(rows.map(x => x.sourceTableColumn)).size, 4)
  for (const row of rows) assert.equal(all.filter(x => x.id === row.id).length, 1)
  assert.ok(rows.slice(0, 2).every(x => x.grade.includes('ナビ装着用スペシャルパッケージ装着')))
  assert.ok(rows.slice(2).every(x => x.grade.includes('主要諸元の標準値')))
  const html = await readFile(new URL(`../${phase73Nbox2011NavCustomGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('10mm') && html.includes('ナビ本体') && html.includes('後席スライド'))
  assert.ok(html.includes('honda-201111-custom-gl-ff-phase73'))
  assert.ok(!html.includes('<img '))
  const prior = await readFile(new URL('../nbox-jf1-2015-gl-na-slide-vs-custom-family.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`${phase73Nbox2011NavCustomGuide.slug}.html`))
})
