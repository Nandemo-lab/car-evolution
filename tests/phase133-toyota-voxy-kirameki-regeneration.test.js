import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('Voxy 2011 Kirameki II/2013 Kirameki Z inspection survives regeneration', async () => {
  const slug = 'voxy-70-2011-kirameki2-vs-2013-kiramekiz-used'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '「煌」の販売票を二つの年次へ分ける')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>「煌」の販売票を二つの年次へ分ける</h2>').length - 1, 1)
  for (const phrase of ['シャンパンゴールドリング', 'パドルシフト付きステアリング', '13.6km/L', '燃料差を計上しない']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
