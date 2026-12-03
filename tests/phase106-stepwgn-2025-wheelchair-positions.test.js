import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase106Stepwgn2025WheelchairPositionsGuide as guide } from '../src/data/phase106-stepwgn-2025-wheelchair-positions-guide.js'

test('2025 SPADA welfare purchase keeps second, third and two-wheelchair configurations distinct', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /2列目FF3,889,000円／4WD4,093,000円/)
  assert.match(guide.answer, /3列目FF3,926,000円／4WD4,129,000円/)
  assert.match(guide.answer, /2・3列目FF3,982,000円/)
  assert.match(guide.answer, /通常席4名＋車いす2名.*通常席3名＋車いす2名/)
  assert.ok(guide.facts.some(([label, value]) => label === '通常SPADAとの違い' && value.includes('オットマンなし')))
  assert.match(guide.facts.find(([label]) => label === '3列目の席と車いす幅')?.[1] ?? '', /使うと.*550mm以下.*使わない時は700mm以下/)
  assert.match(guide.facts.find(([label]) => label === '2列目の前席位置と全長')?.[1] ?? '', /1,510mm以下.*1,265mm以下.*2台同時.*1,230mm／後端985mm以下/)
  assert.match(guide.fieldCheck, /寸法を満たしても形状によって乗れない/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /消費税非課税/)
  const prior = await readFile(new URL('../stepwgn-rp6-spada-vs-premium-line.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /車いす仕様のSPADAは席と装備を選び直す/)
})
