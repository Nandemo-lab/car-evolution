import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'

test('2015/2022 Sienta childcare doorway decision survives regeneration', async () => {
  const slug = 'sienta-170-2015-vs-10-2022-rear-door-cycle'
  const guide = gradeDecisionGuides.find(item => item.slug === slug)
  assert.equal(guide.decisionTable?.title, '床の高さとドア開口を別々に試す')
  const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
  assert.equal(html.split('<h2>床の高さとドア開口を別々に試す</h2>').length - 1, 1)
  for (const phrase of ['330mm', '1,200mm', '60mm増', 'Z標準', 'Gメーカーオプション', '5人と7人の荷室']) assert.ok(html.includes(phrase), phrase)
  execFileSync(process.execPath, [new URL('../scripts/render-grade-decision-guides.mjs', import.meta.url).pathname, '--check', `--slug=${slug}`])
})
