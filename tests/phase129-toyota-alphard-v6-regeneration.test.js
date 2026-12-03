import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Alphard 2015/2018 V6 gearbox inspection table survives regeneration', async () => {
  const slug = 'alphard-30-2015-vs-2018-v6-eight-speed-used'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, 'V6の二候補を見積書に書き分ける')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>V6の二候補を見積書に書き分ける</h2>').length - 1, 1)
  for (const phrase of ['2GR-FEと6 Super ECT', '2GR-FKSとDirect Shift-8AT', '初度登録が2018年']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
