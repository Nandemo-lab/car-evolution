import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Corolla Cross 2021/2023 hybrid S price and model-year judgement survive regeneration', async () => {
  const slug = 'corollacross-2021-vs-2023-gas-engine-hybrid-update'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '同じハイブリッドSの23万円差を分解する')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const heading of ['排気量が同じハイブリッドSでも改良費用を分ける', '同じハイブリッドSの23万円差を分解する']) {
    assert.equal(html.split(`<h2>${heading}</h2>`).length - 1, 1, heading)
  }
  for (const phrase of ['2,750,000円', '2,980,000円', '差230,000円', '6AA-ZVG11', '6AA-ZVG13']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
