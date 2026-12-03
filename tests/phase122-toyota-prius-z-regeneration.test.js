import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2023 Prius Z fuel and winter-cost table survives source regeneration', async () => {
  const slug = 'prius-60-2023-z-ff-efour-fuel-winter'
  const guide = seatDriveDecisions.find(item => item.slug === slug)
  assert.equal(guide.supplement?.title, '同年Z・HEVで燃料費を仮計算')
  assert.equal(guide.supplement?.rows?.length, 2)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const phrase of ['年約59,400円', '約63,700円', '車高は同じ1430mm', '重量1480kg']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
