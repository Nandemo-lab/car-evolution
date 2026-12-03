import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase71HondaNbox2015SlideSpecs } from '../src/phase71-honda-nbox-2015-slide-specs.js'
import { phase71Nbox2015SlideGuide } from '../src/data/phase71-nbox-2015-slide-guide.js'

test('2015 N-BOX rear slide adds 10kg while Custom turbo adds 20kg', async () => {
  const all = availableComparisonSpecs('n-box', 0)
  const rows = phase71HondaNbox2015SlideSpecs['n-box:0']
  assert.equal(rows.length, 4)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, 4)
  for (const row of rows) {
    assert.equal(row.code, row.drive === '4WD' ? 'DBA-JF2' : 'DBA-JF1')
    assert.equal(row.height, row.drive === '4WD' ? 1800 : 1780)
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
  }
  assert.deepEqual(rows.map(row => row.weight), [970, 1020, 1000, 1050])
  const html = await readFile(new URL(`../${phase71Nbox2015SlideGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('10kg') && html.includes('20kg') && html.includes('車検証'))
  assert.ok(html.includes('honda-201502-nbox-turbo-l-4wd-slide-phase71'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../nbox-jf1-2015-modulox-vs-regular-parking-height.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase71Nbox2015SlideGuide.slug}.html`))
})
