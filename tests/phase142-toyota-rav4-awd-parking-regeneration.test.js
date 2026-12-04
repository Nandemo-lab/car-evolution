import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2019 RAV4 three AWD systems and Adventure/Z package parking judgement survive regeneration', async () => {
  const slug = 'rav4-50-2019-three-awd-systems-used-choice'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '2019年発売期の4WDを走る道と整備で選ぶ')
  assert.equal(guide.decisionNote?.title, '同じベクタリングAWDのAdventureとG Z packageを車庫で分ける')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  for (const heading of ['2019年発売期の4WDを走る道と整備で選ぶ', '同じベクタリングAWDのAdventureとG Z packageを車庫で分ける', 'HYBRID Xの駆動を選ぶ']) assert.equal(html.split(`<h2>${heading}</h2>`).length - 1, 1, heading)
  for (const phrase of ['3,137,400円', '3,348,000円', '210,600円', '全幅1865mmが上限を超え', '1855mmは数値上5mm', 'E-Four']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
