import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2026 Noah S-X/S-G seven-seat FF price and hypothetical fuel decision survive regeneration', async () => {
  const slug = 'noah-90-2026-hybrid-sx-vs-sg-seven-budget'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '燃料差だけでは43万8900円を説明できない')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>燃料差だけでは43万8900円を説明できない</h2>').length - 1, 1)
  for (const phrase of ['3,261,500円', '3,700,400円', '438,900円', '約600円', '170円/L', 'オプション装着例']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
