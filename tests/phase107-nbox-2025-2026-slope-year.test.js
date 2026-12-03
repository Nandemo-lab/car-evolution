import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase107Nbox2025To2026SlopeGuide as guide } from '../src/data/phase107-nbox-2025-2026-slope-year-guide.js'

test('N-BOX slope year comparison does not turn launch prices or later equipment into used-car facts', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  const prices = Object.fromEntries(guide.facts.filter(([label]) => /2025年4月|2026年7月/.test(label)).map(([label, value]) => [label, value]))
  assert.match(prices['2025年4月・通常'], /FF1,915,000円、4WD2,036,000円/)
  assert.match(prices['2025年4月・CUSTOM'], /FF2,153,000円、4WD2,274,000円/)
  assert.match(prices['2026年7月・通常'], /FF1,946,000円、4WD2,078,000円/)
  assert.match(prices['2026年7月・CUSTOM'], /FF2,443,500円、4WD2,575,500円/)
  assert.match(guide.answer, /2026年は運転席ハイトアジャスターがスロープ全タイプで標準/)
  assert.match(guide.decision, /現在の支払総額を決めません/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /消費税非課税/)
  const prior = await readFile(new URL('../nbox-jf5-2026-slope-normal-vs-custom-wheelchair-door-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /2025年のスロープ車も候補なら年次の装備を分ける/)
})
