import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Prius PHV four/five-seat purchasing table survives source regeneration', async () => {
  const slug = 'prius-phv-2017-four-vs-2019-five-seat-used'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '定員で中古候補が変わる日を先に数える')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>定員で中古候補が変わる日を先に数える</h2>').length - 1, 1)
  for (const phrase of ['年に数回でも5人同乗', 'この一台に5人を乗せる案は除外', '後席中央ベルト', 'V2H装備']) assert.ok(html.includes(phrase), phrase)
  assert.ok(html.includes(guide.relatedDecision.href), 'same-year PHV equipment link')
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
