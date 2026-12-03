import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase110Nbox2026WheelchairSeatingGuide as guide } from '../src/data/phase110-nbox-2026-wheelchair-seating-guide.js'

test('N-BOX welfare seating does not add the wheelchair occupant to four ordinary seats', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /4名（通常時／車いす乗車時3名）/)
  assert.match(guide.answer, /通常席2名＋車いす1名/)
  assert.match(guide.decision, /車いす乗車時にも4人目の同乗が必要ならこの定員配置では満たせない/)
  assert.match(guide.facts.find(([label]) => label === '対象')?.[1] ?? '', /FFのJF5、4WDのJF6/)
  assert.match(guide.facts.find(([label]) => label === '車いすと車庫の実寸')?.[1] ?? '', /全幅685mm以下.*FFのスロープ突出長1,365mmとゲート全開時最後端長1,265mmは別項目/)
  assert.match(guide.fieldCheck, /加算して車庫必要長を断定しません/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /通常席4人に車いす席を足さない/)
  const prior = await readFile(new URL('../nbox-jf5-2026-slope-normal-vs-custom-wheelchair-door-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
})
