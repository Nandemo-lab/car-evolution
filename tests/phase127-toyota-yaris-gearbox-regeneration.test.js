import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2020 Yaris G manual/CVT/4WD choices survive regeneration', async () => {
  const slug = 'yaris-2020-g-15-six-mt-vs-cvt-used'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, 'G・1.5Lの三つの候補を混同しない')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>G・1.5Lの三つの候補を混同しない</h2>').length - 1, 1)
  for (const phrase of ['6速MT・FF', 'Direct Shift-CVT・FF', 'Direct Shift-CVT・4WD', '2020年4月発売予定']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
