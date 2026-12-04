import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2010 Noah YY/Si seating and garage table survives regeneration', async () => {
  const slug = 'noah-70-2010-yy-five-vs-si-seven-parking'
  const guide = seatDriveDecisions.find(item => item.slug === slug)
  assert.equal(guide.supplement?.title, '5人と7人の日を車庫幅と同時に判定')
  assert.equal(guide.supplement?.rows?.length, 3)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const phrase of ['車幅1700mm上限の設備', '公表1695mmで5mm下回る', '公表1720mmで20mm超過']) {
    assert.ok(html.includes(phrase), phrase)
  }
  execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
