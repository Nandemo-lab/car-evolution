import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2021 Corolla Cross G/Z price, tailgate and tire decision survives regeneration', async () => {
  const slug = 'corolla-cross-2021-hybrid-g-vs-z'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '40万円差はバックドア一つの価格ではない')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const heading of [
    '40万円差はバックドア一つの価格ではない',
    '2026年のZ系特別仕様を2021年Zと混同しない',
    '同じ車種の別の選択',
  ]) assert.equal(html.split(`<h2>${heading}</h2>`).length - 1, 1, heading)
  for (const value of ['2,590,000円', '2,990,000円', '差400,000円は装備全体', '487L', '2026年の特別仕様へ乗り換えるなら']) assert.ok(html.includes(value), value)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
