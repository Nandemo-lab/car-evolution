import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2026 Noah S-X FF/E-Four parking and hypothetical fuel calculation survive regeneration', async () => {
  const slug = 'noah-90-2026-hybrid-sx-ff-efour-parking-winter'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '同じ2026年S-Xの燃料差を仮計算')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>同じ2026年S-Xの燃料差を仮計算</h2>').length - 1, 1)
  for (const phrase of ['10,000÷WLTC×170', '約71,400円', '約76,900円', '差約5,500円', '1895mmで数値上5mm', '1925mmで25mm超過', '契約費を購入候補の見積りへ一度だけ']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
