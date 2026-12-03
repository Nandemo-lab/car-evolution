import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase104Freed2026SlopeGuide as guide } from '../src/data/phase104-freed-2026-slope-guide.js'

test('2026 FREED CROSSTAR slope separates FF powertrains, tax and wheelchair seating', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /3,361,000円.*3,679,000円.*318,000円/)
  assert.match(guide.answer, /FF・同じ定員/)
  assert.match(guide.answer, /通常時5人／車いす乗車時6人/)
  assert.ok(guide.facts.some(([label, value]) => label === '通常5人車との差' && value.includes('エクステンションボードを装備しない')))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /消費税を再度加えず/)
  const prior = await readFile(new URL('../freed-gt-2024-crosstar-five-4wd-gas-ehev.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /車いすで乗る場合はスロープ仕様を選び直す/)
})
