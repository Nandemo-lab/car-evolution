import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import legacy from '../src/cars/legacy.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase140SubaruLegacy2005SpecialSpecs } from '../src/phase140-subaru-legacy-2005-special-specs.js'
import { phase140SubaruLegacy2005SpecialGuides } from '../src/data/phase140-subaru-legacy-2005-special-guides.js'

test('four separate 2005 special grades keep the official Subaru measurements and source dates', () => {
  const rows = phase140SubaruLegacy2005SpecialSpecs['legacy:3']
  const expected = {
    '10029165': ['TA-BP5', 4680, 1470, 1460, '5AT', '215/45R17', '05_08_17_1'],
    '10029161': ['TA-BL5', 4635, 1425, 1440, '5AT', '215/45R17', '05_08_17_1'],
    '10030915': ['TA-BP5', 4680, 1470, 1450, '5AT', '215/45R17', '05_12_01'],
    '10030916': ['CBA-BP5', 4680, 1470, 1370, '4AT', '205/55R16', '05_12_01'],
  }
  assert.equal(rows.length, Object.keys(expected).length)
  const all = availableComparisonSpecs('legacy', 3)
  for (const [id, [code, length, height, weight, gearbox, tire, release]] of Object.entries(expected)) {
    const row = rows.find(item => item.source.endsWith(`cat_id=${id}`))
    assert.ok(row, id)
    assert.equal(all.filter(item => item.id === row.id).length, 1)
    assert.deepEqual([row.code, row.length, row.height, row.weight, row.tireSize], [code, length, height, weight, tire])
    assert.match(row.powertrain, new RegExp(gearbox))
    assert.match(row.releaseSource, new RegExp(release))
    assert.equal(row.fuelEconomy, undefined)
  }
})

test('two special-grade purchase guides cite each exact grade and both launch documents', async () => {
  const hrefs = new Set(legacy.guides.map(guide => guide.href))
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(phase140SubaruLegacy2005SpecialGuides.length, 2)
  for (const guide of phase140SubaruLegacy2005SpecialGuides) {
    assert.ok(hrefs.has(`/${guide.slug}.html`))
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    for (const id of [guide.left, guide.right]) {
      const row = all.find(item => item.id === id)
      assert.ok(row)
      assert.ok(html.includes(`href="${row.source}"`))
      assert.ok(html.includes(`href="${row.releaseSource}"`))
    }
    assert.ok(html.includes('<a href="/legacy-bp-2005-20gt-at-vs-mt-ownership.html">2005年2.0GTの5ATと5MTを比較</a>'))
    assert.ok(html.includes('<a href="/legacy-bp-2003-vs-2006-face.html">2003年と2006年の外観条件</a>'))
    assert.ok(!html.includes('<img'))
    assert.ok(html.includes('/used-car-estimate-compare.html'))
  }
  const checked = spawnSync(process.execPath, ['scripts/render-phase140-subaru-legacy-2005-special-guides.mjs', '--check'], { encoding: 'utf8' })
  assert.equal(checked.status, 0, checked.stderr || checked.stdout)
})
