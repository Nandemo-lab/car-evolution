import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { phase19DistinctGuides } from '../src/data/phase19-distinct-guides.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { relatedEditorialGuides } from '../src/related-editorial-guides.js'

test('thirteen distinct manufacturer questions have direct model links and no unaudited car artwork', async () => {
  assert.equal(phase19DistinctGuides.length, 13)
  assert.equal(new Set(phase19DistinctGuides.map(item => item.slug)).size, phase19DistinctGuides.length)
  for (const guide of phase19DistinctGuides) {
    assert.equal(gradeDecisionGuides.filter(item => item.slug === guide.slug).length, 1)
    const car = (await import(`../src/cars/${guide.car}.js`)).default
    assert.ok(relatedEditorialGuides(car, guide.car).some(item => item.href === `/${guide.slug}.html`), guide.slug)
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(guide.answer) && html.includes(guide.inspection), guide.slug)
    assert.ok(html.includes('照合済み制作画像はありません') && !html.includes('<img '), guide.slug)
    assert.equal((html.match(/照合済み制作画像はありません/g) ?? []).length, 1, guide.slug)
    assert.ok(guide.checkSteps.every(step => html.includes(step)), guide.slug)
    assert.ok(!html.includes('候補車の車検証・グレード・登録年月を控える。'), guide.slug)
    for (const [, source] of guide.sources) assert.ok(html.includes(source), guide.slug)
    await access(new URL(`..${guide.related}`, import.meta.url))
  }
})

test('seats, transmission and package boundaries are each described explicitly', () => {
  const bySlug = Object.fromEntries(phase19DistinctGuides.map(item => [item.slug, item]))
  assert.match(bySlug['prius-phv-2017-four-vs-2019-five-seat-used'].answer, /4名.*5名|4人.*5人/)
  assert.match(bySlug['elgrand-e52-vip-four-vs-seven-seat-used'].answer, /4人.*7人/)
  assert.match(bySlug['yaris-2020-g-15-six-mt-vs-cvt-used'].answer, /MT.*CVT|CVT.*MT/)
  assert.match(bySlug['esquire-2016-vs-2019-black-tailored-name'].answer, /2016年.*2019年/)
  assert.match(bySlug['noah-80-2017-side-lift-tilt-vs-regular-x'].answer, /チルト/)
  assert.match(bySlug['pajero-2008-vs-2010-diesel-clean-change'].answer, /2008年.*2010年/)
  assert.match(bySlug['elgrand-e52-2010-rider-vs-2020-autech-used'].answer, /2010年.*2020年/)
  assert.match(bySlug['crosstrek-gu-2023-mild-vs-2024-strong-hev-cargo'].answer, /2.0L.*2.5L/)
  assert.match(bySlug['crosstrek-gu-2023-fwd-vs-awd-city-winter'].answer, /16.4km\/L.*15.8km\/L/)
  assert.match(bySlug['yaris-2020-turn-tilt-seat-type-one-two-used'].answer, /タイプⅠ.*タイプⅡ/)
  assert.match(bySlug['pajero-2018-gr-vs-exceed-rail-lamp-options'].answer, /GR.*EXCEED/)
  assert.match(bySlug['elgrand-e52-2015-step-vs-slide-up-seat-care'].answer, /ステップ.*スライドアップシート/)
  assert.match(bySlug['pajero-fourth-short-vs-long-parking-family'].answer, /4385mm.*4900mm/)
})
