import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Aqua 2011/2021 battery type and condition table survives regeneration', async () => {
  const slug = 'aqua-nhp10-2011-vs-mxpk-2021-battery-power'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '電池の種類と電池の状態を別の質問にする')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>電池の種類と電池の状態を別の質問にする</h2>').length - 1, 1)
  assert.equal(html.split('<h2>補機電池の交換と駆動用電池を分ける</h2>').length - 1, 1)
  assert.ok(html.includes(guide.relatedDecision.href))
  for (const phrase of ['2021年MXPK系B', '搭載の対象から除外', '電池の現時点の状態', '健全性']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
