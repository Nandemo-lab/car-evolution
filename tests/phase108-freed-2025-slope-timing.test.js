import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase108Freed2025SlopeGasEhevGuide as guide } from '../src/data/phase108-freed-2025-slope-gas-ehev-guide.js'

test('2025 FREED slope comparison keeps February hybrid and July gasoline option timing distinct', async () => {
  assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
  assert.match(guide.answer, /2月6日から非課税本体3,445,000円、ガソリンスロープを7月24日から3,082,000円/)
  assert.match(guide.answer, /メーカーオプション設定可能範囲/)
  assert.match(guide.inspection, /2025年前半のガソリン登録車を7月改良後の装備と決め付けず/)
  assert.match(guide.facts.find(([label]) => label === '公表時点の差')?.[1] ?? '', /363,000円.*電池やモーター単体の代金と扱わない/)
  assert.match(guide.facts.find(([label]) => label === '同じ車いす定員表記')?.[1] ?? '', /Hondaの車いす仕様車紹介は通常席5名＋車いす1名の乗車が可能/)
  assert.doesNotMatch(guide.facts.find(([label]) => label === '同じ車いす定員表記')?.[1] ?? '', /車いす席を足せる表示ではない/)
  assert.match(guide.fieldCheck, /通常席5人と車いす1人の同時乗車、全員のベルト、荷物置き場/)
  assert.ok(guide.sources.some(([, url]) => url === 'https://www.honda.co.jp/welfare/freed/wheelchair/'))
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /通常時5名／車いす乗車時6名/)
  const prior = await readFile(new URL('../freed-gt-2024-crosstar-slope-vs-lift-up-seat.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
})
