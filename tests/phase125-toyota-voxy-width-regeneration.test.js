import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2010 Voxy V/ZS width-boundary table survives source regeneration', async () => {
  const slug = 'voxy-70-2010-v-vs-zs-seven-width'
  const guide = seatDriveDecisions.find(item => item.slug === slug)
  assert.equal(guide.supplement?.title, '駐車場の車幅上限を先に照合')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>駐車場の車幅上限を先に照合</h2>').length - 1, 1)
  for (const phrase of ['1700mm', '20mm超過', '1725mm', '5mm下回る']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
