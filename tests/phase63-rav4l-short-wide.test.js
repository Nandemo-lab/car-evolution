import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase63Rav4lShortWideGuide } from '../src/data/phase63-rav4l-short-wide-guide.js'

test('2004 RAV4 L same code can have 50mm wider body, and 3/5 doors differ 395mm', async () => {
  const rows = availableComparisonSpecs('rav4', 3)
  const source = id => rows.find(row => row.source?.endsWith(`/200404/${id}/`))
  const shortFf = source('10018985')
  const longFf = source('10018982')
  const short4wd = source('10018976')
  const wideShort = source('10018981')
  const wideLong = source('10018971')
  assert.equal(longFf.length - shortFf.length, 395)
  assert.deepEqual([shortFf.seats, longFf.seats], [4, 5])
  assert.equal(wideShort.code, short4wd.code)
  assert.equal(wideShort.width - short4wd.width, 50)
  assert.deepEqual([shortFf.turningRadius, longFf.turningRadius], [5.0, 5.3])
  assert.deepEqual([wideShort.width, wideLong.width], [1785, 1785])
  const html = await readFile(new URL('../rav4l-2004-three-five-door-wide-parking.html', import.meta.url), 'utf8')
  for (const id of ['10018985', '10018982', '10018976', '10018964', '10018981', '10018971']) {
    assert.ok(html.includes(source(id).source))
  }
  assert.ok(html.includes('室内長') && html.includes('395mm') && html.includes('50mm'))
  assert.ok(phase63Rav4lShortWideGuide.imageOmittedReason.includes('制作画像はありません'))
})
