import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Noah 80 FF/90 E-Four snow-use choice survives regeneration', async () => {
  const slug = 'noah-80-2014-hev-ff-vs-90-2022-e-four-snow'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '冬の駆動条件から候補を減らす')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>冬の駆動条件から候補を減らす</h2>').length - 1, 1)
  for (const phrase of ['発売時はFFのみ', 'E-Fourを候補に残す', 'JC08だけをWLTCから引かない', '停止距離を保証しません']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
