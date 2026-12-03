import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2016 Roomy G S FF/4WD retains shared height and distinguishes official list price', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'roomy-2016-gs-ff-4wd-used-choice')
  const rows = availableComparisonSpecs('roomy', 0)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.height, awd.height], [1735, 1735])
  assert.deepEqual([ff.weight, awd.weight], [1070, 1130])
  const html = await readFile(new URL('../roomy-2016-gs-ff-4wd-used-choice.html', import.meta.url), 'utf8')
  for (const phrase of ['1,684,800円', '1,857,600円', '172,800円', '1700mm制限', '1750mm制限', '名目15mm', '中古車の支払総額']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
