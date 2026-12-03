import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2011 Alphard hybrid G/350S four-column fuel and parking judgement survives regeneration', async () => {
  const slug = 'alphard-20-2011-hybrid-g-vs-350s-4wd-running'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '年1万kmの公表燃費を同じ条件で試算する')
  assert.equal(guide.decisionTable?.columns.length, 4)
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>年1万kmの公表燃費を同じ条件で試算する</h2>').length - 1, 1)
  for (const phrase of ['10,000÷17.0＝約588L', '10,000÷9.1＝約1,099L', '約86,800円', '1,850−1,830＝20mm', '1,850−1,840＝10mm', '無鉛プレミアムガソリン', '燃料種ごとの単価']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
