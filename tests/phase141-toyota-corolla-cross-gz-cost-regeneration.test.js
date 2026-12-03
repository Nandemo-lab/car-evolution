import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2025 Corolla Cross G/Z FF price and equipment checks survive regeneration', async () => {
  const slug = 'corollacross-2025-hybrid-g-vs-z-ff-equipment-budget'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '67万円差の中身を装備票で分ける')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>67万円差の中身を装備票で分ける</h2>').length - 1, 1)
  for (const phrase of ['2,760,000円', '3,430,000円', '670,000円', 'WLTC26.4km/L', 'アダプティブハイビーム・床下透過表示', 'メーカーオプション']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
