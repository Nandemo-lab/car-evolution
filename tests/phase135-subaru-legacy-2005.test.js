import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import legacy from '../src/cars/legacy.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase135SubaruLegacy2005Specs } from '../src/phase135-subaru-legacy-2005-specs.js'
import { phase135SubaruLegacy2005Guides } from '../src/data/phase135-subaru-legacy-2005-guides.js'

const rows = phase135SubaruLegacy2005Specs['legacy:3']

test('phase135 registers 30 distinct official Legacy 2005 grade rows', () => {
  assert.equal(rows.length, 30)
  assert.equal(new Set(rows.map(row => row.id)).size, 30)
  assert.equal(new Set(rows.map(row => row.source)).size, 30)
  for (const row of rows) {
    assert.match(row.source, /^https:\/\/ucar\.subaru\.jp\/php\/catalog\/grade\.php\?cat_id=\d+$/)
    assert.equal(row.releaseSource, 'https://www.subaru.co.jp/news/archives/05_04_06/05_05_24_1.html')
    assert.match(row.sourceCondition, /旧10モード／10・15モード燃費/)
    assert.equal(row.fuelEconomy, undefined)
    assert.match(row.tireSize, /^\d{3}\/\d{2}R\d{2}$/)
  }
})

test('phase135 rows are appended once without overwriting earlier Legacy evidence', () => {
  const all = availableComparisonSpecs('legacy', 3)
  assert.equal(all.length, 84)
  for (const expected of rows) assert.equal(all.filter(row => row.id === expected.id).length, 1)
  const earlier = all.filter(row => !rows.some(expected => expected.id === row.id))
  const earlierSources = new Set(earlier.map(row => row.source))
  for (const row of rows) assert.equal(earlierSources.has(row.source), false, row.source)
})

test('phase135 preserves transmission-specific official measurements', () => {
  const bySource = id => rows.find(row => row.source.endsWith(`cat_id=${id}`))
  assert.deepEqual(
    (({ code, length, width, height, weight, tireSize }) => ({ code, length, width, height, weight, tireSize }))(bySource('10027949')),
    { code: 'CBA-BPE', length: 4680, width: 1730, height: 1475, weight: 1490, tireSize: '215/45R18' },
  )
  assert.match(bySource('10027953').powertrain, /260ps.*5AT/)
  assert.match(bySource('10027954').powertrain, /280ps.*5MT/)
  assert.equal(bySource('10027961').code, 'CBA-BL5')
  assert.equal(bySource('10027957').code, 'TA-BL5')
})

test('phase135 defines six distinct, linked purchase decisions', async () => {
  assert.equal(phase135SubaruLegacy2005Guides.length, 6)
  assert.equal(new Set(phase135SubaruLegacy2005Guides.map(guide => guide.slug)).size, 6)
  assert.equal(new Set(phase135SubaruLegacy2005Guides.map(guide => `${guide.left}:${guide.right}`)).size, 6)
  const hrefs = new Set(legacy.guides.map(guide => guide.href))
  const all = availableComparisonSpecs('legacy', 3)
  for (const guide of phase135SubaruLegacy2005Guides) {
    assert.equal(guide.steps.length, 3)
    assert.ok(guide.answer.length >= 65)
    assert.ok(guide.inspection.length >= 35)
    assert.ok(hrefs.has(`/${guide.slug}.html`), guide.slug)
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    for (const id of [guide.left, guide.right]) {
      const row = all.find(spec => spec.id === id)
      assert.ok(row)
      assert.ok(html.includes(`href="${row.source}"`))
      assert.ok(html.includes(row.code))
    }
    assert.ok(html.includes('<a href="/legacy-bp-2003-vs-2006-face.html">2003年と2006年の外観条件</a>'))
    assert.ok(html.includes('<a href="/legacy-bp-bl-2006-20i-vs-20gt-specb-used-cost.html">2006年2.0iとGT spec.Bの購入判断</a>'))
    assert.ok(html.includes('<h2>対象のメーカー公式個別諸元</h2>'))
    assert.ok(!html.includes('<img'))
  }
})

test('phase135 generated guide files stay synchronized', () => {
  const checked = spawnSync(process.execPath, ['scripts/render-phase135-subaru-legacy-2005-guides.mjs', '--check'], { encoding: 'utf8' })
  assert.equal(checked.status, 0, checked.stderr || checked.stdout)
})
