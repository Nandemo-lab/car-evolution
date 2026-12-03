import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase72HondaNbox2015NaSlideSpecs } from '../src/phase72-honda-nbox-2015-na-slide-specs.js'
import { phase72Nbox2015NaSlideGuide } from '../src/data/phase72-nbox-2015-na-slide-guide.js'

test('2015 naturally aspirated N-BOX rear slide uses option weight separately from turbo', async () => {
  const all = availableComparisonSpecs('n-box', 0)
  const rows = phase72HondaNbox2015NaSlideSpecs['n-box:0']
  assert.equal(rows.length, 4)
  assert.equal(new Set(rows.map(row => row.sourceTableColumn)).size, 4)
  assert.deepEqual(rows.map(row => row.weight), [960, 1010, 970, 1020])
  for (const row of rows) {
    assert.equal(row.code, row.drive === '4WD' ? 'DBA-JF2' : 'DBA-JF1')
    assert.equal(row.height, row.drive === '4WD' ? 1800 : 1780)
    assert.equal(all.filter(spec => spec.id === row.id).length, 1)
  }
  const html = await readFile(new URL(`../${phase72Nbox2015NaSlideGuide.slug}.html`, import.meta.url), 'utf8')
  assert.ok(html.includes('10kg') && html.includes('190,000円') && html.includes('車検証'))
  assert.ok(html.includes('honda-201502-custom-gl-ff-slide-phase72'))
  assert.ok(!html.includes('<img '))
  const preceding = await readFile(new URL('../nbox-jf1-2015-turbo-slide-rear-seat-used.html', import.meta.url), 'utf8')
  assert.ok(preceding.includes(`${phase72Nbox2015NaSlideGuide.slug}.html`))
})
