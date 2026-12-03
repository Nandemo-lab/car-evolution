import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase111Honda2026WheelchairFamilyGuide as guide } from '../src/data/phase111-honda-2026-wheelchair-family-guide.js'

test('N-BOX and FREED wheelchair family choice counts ordinary seats and launch price dates separately', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /通常席2名＋車いす1名の計3名/)
  assert.match(guide.answer, /通常席5名＋車いす1名の計6名/)
  assert.match(guide.answer, /FF1,946,000円（7月）、FREEDガソリンFF3,361,000円（11月）/)
  assert.match(guide.answer, /希望価格差は1,415,000円/)
  assert.match(guide.decision, /通常席が3～5人必要な日に車いすで同乗するならN-BOXの人数上限では足りず/)
  assert.match(guide.answer, /全幅上限がN-BOX 685mm、FREED 670mm/)
  assert.match(guide.facts.find(([label]) => label === '後方突出・ゲート')?.[1] ?? '', /1,365mm.*1,265mm.*1,410mm.*995mm.*単純加算せず/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /車いすに座ったまま乗る人と家族/)
  const prior = await readFile(new URL('../nbox-jf5-2026-slope-four-vs-three-wheelchair-family-seat-plan.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
})
