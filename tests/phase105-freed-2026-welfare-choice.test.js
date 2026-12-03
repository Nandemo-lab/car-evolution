import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase105Freed2026WelfareChoiceGuide as guide } from '../src/data/phase105-freed-2026-welfare-choice-guide.js'

test('2026 FREED welfare variants keep rear ramp and front transfer distinct', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /3,361,000円.*3,357,000円.*4,000円/)
  assert.match(guide.answer, /通常時5人・車いす乗車時6人/)
  assert.match(guide.answer, /車いすからシートへ移る前提の6人乗り/)
  assert.ok(guide.facts.some(([label, value]) => label === '駐車場の余裕' && value.includes('後方') && value.includes('横')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /4,000円差では使用可否を決められません/)
  const prior = await readFile(new URL('../freed-2026-crosstar-slope-gas-vs-ehev-wheelchair-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /車いすから助手席へ移れる場合/)
})
