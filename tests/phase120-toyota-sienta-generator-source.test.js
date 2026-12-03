import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2003 Sienta X official cycle and G contrast survive generation from data', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'sienta-2003-x-ff-4wd-small-turn')
  const rows = availableComparisonSpecs('sienta', 0)
  const ff = rows.find(item => item.id === guide.left)
  const awd = rows.find(item => item.id === guide.right)
  assert.deepEqual([ff.fuelEconomy, awd.fuelEconomy], [
    { cycle: '10・15', kmPerL: 19 }, { cycle: '10・15', kmPerL: 14 },
  ])
  assert.equal(guide.supplement?.title, '同年Gへ選択を広げるとき')
  const html = await readFile(new URL('../sienta-2003-x-ff-4wd-small-turn.html', import.meta.url), 'utf8')
  assert.ok(html.includes('同年Gへ選択を広げるとき'))
  assert.ok(html.includes('10・15 19.0 km/L'))
  assert.ok(html.includes('10・15 14.0 km/L'))
  execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', '--slug=sienta-2003-x-ff-4wd-small-turn'])
})
