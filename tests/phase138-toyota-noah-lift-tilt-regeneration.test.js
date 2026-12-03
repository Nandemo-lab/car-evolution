import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2017 Noah X lift-up tilt seat real-car check survives regeneration', async () => {
  const slug = 'noah-80-2017-side-lift-tilt-vs-regular-x'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '通常Xとの価格比較より先に機構を確かめる')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>通常Xとの価格比較より先に機構を確かめる</h2>').length - 1, 1)
  for (const phrase of ['サイドリフトアップチルトシート', '2017年10月', '介助者と本人で着座・起立', '専用部品の点検・補修見積り']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
