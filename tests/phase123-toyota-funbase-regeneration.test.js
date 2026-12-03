import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('2018 Sienta FUNBASE cross-grade fuel-cost caveat survives source regeneration', async () => {
  const slug = 'sienta-170-2018-funbase-gas-vs-hybrid-five'
  const guide = seatDriveDecisions.find(item => item.slug === slug)
  assert.equal(guide.supplement?.title, '燃料費は同じJC08の二仕様で仮計算')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const phrase of ['約84,200円', '約59,000円', '差は約25,100円', 'ハイブリッド機構だけの効果と呼びません']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/generate-seat-drive-decisions.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
