import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase109Stepwgn2025SlopeVsLiftGuide as guide } from '../src/data/phase109-stepwgn-2025-slope-vs-lift-guide.js'

test('2025 STEP WGN welfare choice distinguishes wheelchair riding from second-row transfer', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /2列目スロープFF3,889,000円／4WD4,093,000円/)
  assert.match(guide.answer, /2列目リフトアップシートFF3,726,000円／4WD3,929,000円/)
  assert.match(guide.answer, /価格差FF163,000円／4WD164,000円は装置単体の代金ではありません/)
  assert.match(guide.facts.find(([label]) => label === '2025年・2列目スロープ')?.[1] ?? '', /通常時6名／車いす乗車時7名/)
  assert.match(guide.facts.find(([label]) => label === '2025年・2列目リフト')?.[1] ?? '', /7名.*車いすから座席へ移乗/)
  assert.match(guide.fieldCheck, /2022年写真と福祉寸法表の年次を2025年候補へ無条件に転用せず/)
  assert.match(guide.facts.find(([label]) => label === 'スロープ2列目の実寸条件')?.[1] ?? '', /全幅700mm以下.*前端1,510mm以下、後端1,265mm以下/)
  assert.match(guide.fieldCheck, /運転者の安全な着座位置を確保/)
  assert.match(guide.facts.find(([label]) => label === '2列目リフトの車外突出')?.[1] ?? '', /座席最大突出810mm、フットプレート込み955mm.*左後席/)
  assert.match(guide.fieldCheck, /設備・利用者込みの必要幅は現車で確認/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /非課税/)
  const prior = await readFile(new URL('../stepwgn-2025-spada-slope-second-third-wheelchair-layout.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
})
