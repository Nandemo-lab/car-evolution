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
  assert.match(guide.facts.find(([label]) => label === '2026年の駆動別車庫条件')?.[1] ?? '', /JF5（FF）の全高1,790mm・最小回転半径4.5m、JF6（4WD）の全高1,815mm・4.8m.*2025年個体に現行PDFの値を年式照合なしで転用しない/)
  assert.match(guide.facts.find(([label]) => label === '2026年のボディ・駆動別標準車重')?.[1] ?? '', /通常スロープFF960kg／4WD1,020kg、CUSTOMスロープFF980kg／4WD1,030kg.*2025年車の標準値をこの表から推定しない/)
  assert.match(guide.fieldCheck, /2025年の値とオプション装着時の車重を現行PDFから推定せず/)
  const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
  assert.match(html, /消費税非課税/)
  const prior = await readFile(new URL('../nbox-jf5-2026-slope-normal-vs-custom-wheelchair-door-budget.html', import.meta.url), 'utf8')
  assert.ok(prior.includes(`/${guide.slug}.html`))
  assert.match(prior, /2025年のスロープ車も候補なら年次の装備を分ける/)
})
