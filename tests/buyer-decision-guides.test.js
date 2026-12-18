import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderBuyerDecisionGuide } from '../src/buyer-decision-guide-html.js'

test('buyer questions use exact published grade rows and generation-locked comparison links', async () => {
  assert.equal(buyerDecisionGuides.length, 21)
  assert.equal(new Set(buyerDecisionGuides.map(item => item.slug)).size, buyerDecisionGuides.length)
  assert.equal(new Set(buyerDecisionGuides.map(item => item.title)).size, buyerDecisionGuides.length)
  for (const item of buyerDecisionGuides) {
    const [[lSlug, lGeneration, lId], [rSlug, rGeneration, rId]] = [item.left, item.right]
    const leftCar = (await import(`../src/cars/${lSlug}.js`)).default
    const rightCar = (await import(`../src/cars/${rSlug}.js`)).default
    const left = availableComparisonSpecs(lSlug, lGeneration).find(spec => spec.id === lId)
    const right = availableComparisonSpecs(rSlug, rGeneration).find(spec => spec.id === rId)
    assert.ok(left?.source && right?.source, item.slug)
    const actual = await readFile(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    assert.equal(actual, renderBuyerDecisionGuide(item, leftCar, rightCar, left, right), item.slug)
    for (const source of [left.source, right.source]) assert.ok(actual.includes(source), item.slug)
    assert.ok(actual.includes(`leftGrade=${encodeURIComponent(lId)}`) && actual.includes(`rightGrade=${encodeURIComponent(rId)}`), item.slug)
    for (const slug of new Set([lSlug, rSlug])) {
      assert.equal((actual.match(new RegExp(`href="/cars/${slug}\\.html"`, 'g')) ?? []).length, 1, `${item.slug}: one generation link per model`)
    }
    assert.ok(actual.includes('購入総額は借入元金と重複計上しません'), item.slug)
    assert.ok(item.worked.includes('仮定') && item.worked.length > 110, item.slug)
    assert.ok(actual.includes('見積りを自分の条件へ置き換える例') && actual.includes(item.worked), item.slug)
  }
})

test('worked examples distinguish quoted cost from fuel calculation and parking constraint', () => {
  const rav4 = buyerDecisionGuides.find(item => item.slug === 'hybrid-purchase-gap-total-ownership')
  assert.ok(rav4.worked.includes('約33787円') && rav4.worked.includes('約8.9年'))
  const yaris = buyerDecisionGuides.find(item => item.slug === 'commute-distance-change-car-fuel-budget')
  assert.ok(yaris.worked.includes('約4719円') && yaris.worked.includes('約6607円'))
  const parking = buyerDecisionGuides.find(item => item.slug === 'seven-seat-compact-vs-minivan-total-budget')
  assert.ok(parking.worked.includes('合計5mm') && parking.worked.includes('幅30mm超過') && parking.worked.includes('保証しません'))
  const utility = buyerDecisionGuides.find(item => item.slug === 'noah-2026-multi-utility-five-vs-sg-seven-cargo-budget')
  assert.ok(utility.worked.includes('約72034円') && utility.worked.includes('回収材料にはなりません'))
  const seats = buyerDecisionGuides.find(item => item.slug === 'noah-2026-sx-seven-vs-eight-family-seat-budget')
  assert.ok(seats.worked.includes('年2回') && seats.worked.includes('6万円') && seats.worked.includes('メーカー価格'))
  const rs = buyerDecisionGuides.find(item => item.slug === 'legacy-1997-rs-mt-vs-at-twin-turbo-used-budget')
  assert.ok(rs.worked.includes('220万円') && rs.worked.includes('230万円') && rs.worked.includes('30kg差'))
  const lx = buyerDecisionGuides.find(item => item.slug === 'legacy-1997-lx-ff-vs-4wd-winter-used-budget')
  assert.ok(lx.worked.includes('162万円') && lx.worked.includes('165万円') && lx.worked.includes('70kg差'))
  const body = buyerDecisionGuides.find(item => item.slug === 'legacy-1998-wagon-tsr-vs-b4-rs-body-garage-budget')
  assert.ok(body.worked.includes('201万円') && body.worked.includes('16万円差') && body.worked.includes('50kg差'))
  const suspension = buyerDecisionGuides.find(item => item.slug === 'legacy-1998-250t-ep-suspension-vs-250tb-roof-turn-budget')
  assert.ok(suspension.worked.includes('183万円') && suspension.worked.includes('167万円') && suspension.worked.includes('0.1m'))
  const turbo = buyerDecisionGuides.find(item => item.slug === 'legacy-2001-tsr-na-vs-gt-turbo-at-used-budget')
  assert.ok(turbo.worked.includes('176万円') && turbo.worked.includes('21万円差') && turbo.worked.includes('40kg差'))
  const fuelType = buyerDecisionGuides.find(item => item.slug === 'legacy-2001-brighton-vs-250s-fuel-type-used-budget')
  assert.ok(fuelType.worked.includes('153万円ずつ') && fuelType.worked.includes('170円/L') && fuelType.worked.includes('燃料差を計算しません'))
})

test('the existing estimate hub links every buyer guide without producing orphans', async () => {
  const hub = await readFile(new URL('../used-car-estimate-compare.html', import.meta.url), 'utf8')
  for (const guide of buyerDecisionGuides) assert.ok(hub.includes(`href="/${guide.slug}.html"`), guide.slug)
})

test('insurance explainers stay in canonical generated guides with independent source and distinct decisions', async()=>{
  const {carCostRound3Guides}=await import('../src/data/phase19-cost-round3-guides.js')
  const candidates=[...buyerDecisionGuides,...carCostRound3Guides].filter(g=>g.insuranceReview)
  assert.deepEqual(candidates.map(g=>g.slug).sort(),['car-tax-insurance-maintenance-budget','second-car-household-first-year-overlapping-cost','seven-seat-compact-vs-minivan-total-budget','used-car-delivery-cash-optional-insurance-loan'])
  for (const guide of candidates) {
    const actual=await readFile(new URL(`../${guide.slug}.html`,import.meta.url),'utf8')
    const {heading,href}=guide.insuranceReview
    assert.ok(href.includes('sonpo.or.jp/'))
    assert.ok(actual.includes(`<h2>${heading}</h2>`))
    assert.ok(actual.includes(`href="${href}"`))
    if (guide.insuranceReview.budgetHref) assert.ok(actual.includes(`href="${guide.insuranceReview.budgetHref}"`))
  }
})
