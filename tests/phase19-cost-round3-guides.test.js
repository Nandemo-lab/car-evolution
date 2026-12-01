import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { carCostRound3Guides } from '../src/data/phase19-cost-round3-guides.js'
import { buyerDecisionGuides } from '../src/data/buyer-decision-guides.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { renderBuyerDecisionGuide } from '../src/buyer-decision-guide-html.js'

test('each distinct buying decision renders exact official rows and a preserved comparison selection', async () => {
  assert.equal(carCostRound3Guides.length, 5)
  const oldSlugs = new Set(buyerDecisionGuides.map(guide => guide.slug))
  assert.equal(new Set(carCostRound3Guides.map(guide => guide.slug)).size, carCostRound3Guides.length)
  for (const guide of carCostRound3Guides) {
    assert.ok(!oldSlugs.has(guide.slug), guide.slug)
    const [[leftCar, left], [rightCar, right]] = await Promise.all([guide.left, guide.right].map(async ([slug, generation, id]) => [
      (await import(`../src/cars/${slug}.js`)).default,
      availableComparisonSpecs(slug, generation).find(spec => spec.id === id),
    ]))
    assert.ok(left?.source?.startsWith('https://toyota.jp/') && right?.source?.startsWith('https://toyota.jp/'), guide.slug)
    assert.equal(left.fuelEconomy.cycle, right.fuelEconomy.cycle, guide.slug)
    const actual = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.equal(actual, renderBuyerDecisionGuide(guide, leftCar, rightCar, left, right), guide.slug)
    assert.notEqual(left.source, right.source, guide.slug)
    for (const source of [left.source, right.source]) {
      assert.ok(actual.includes(`href="${source}"`), `${guide.slug}: official catalog source`)
    }
    for (const label of ['型式', '対象駆動方式', '動力', '定員', '全長', '全幅', '全高', `${left.fuelEconomy.cycle}公表燃費`]) {
      assert.ok(actual.includes(`<th scope="row">${label}</th>`), `${guide.slug}: ${label}`)
    }
    assert.ok(actual.includes(left.code) && actual.includes(right.code), `${guide.slug}: exact codes`)
    assert.ok(actual.includes(`leftGrade=${encodeURIComponent(left.id)}`) && actual.includes(`rightGrade=${encodeURIComponent(right.id)}`), guide.slug)
    assert.ok(guide.worked.includes('仮定') && guide.worked.length > 120, guide.slug)
    assert.ok(actual.includes('購入総額は借入元金と重複計上しません'), guide.slug)
    if (guide.imageEvidence === 'not-produced') {
      assert.ok(actual.includes('掲載可能な照合済み制作画像はありません'), guide.slug)
      assert.ok(!actual.includes('不一致が確認されたため掲載を停止'), guide.slug)
    }
  }
})

test('existing image mismatch explanation remains unchanged', async () => {
  const guide = buyerDecisionGuides.find(item => item.slug === 'used-car-three-year-vs-ten-year-resale')
  const [[leftCar, left], [rightCar, right]] = await Promise.all([guide.left, guide.right].map(async ([slug, generation, id]) => [
    (await import(`../src/cars/${slug}.js`)).default,
    availableComparisonSpecs(slug, generation).find(spec => spec.id === id),
  ]))
  const html = renderBuyerDecisionGuide(guide, leftCar, rightCar, left, right)
  assert.ok(html.includes('制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました'))
  assert.ok(!html.includes('掲載可能な照合済み制作画像はありません'))
})

test('worked examples keep sale proceeds, warranty, upfront liquidity, and concurrent loans distinct', () => {
  const [repair, warranty, cash, second, inspection] = carCostRound3Guides
  assert.ok(repair.worked.includes('修理後の手取りは55万円') && repair.worked.includes('現状売却190万円') && repair.worked.includes('修理後売却195万円'))
  assert.ok(warranty.worked.includes('5年と2年') && warranty.worked.includes('修理額の予測ではありません'))
  assert.ok(cash.worked.includes('借入180万円') && cash.worked.includes('現金は52万円') && cash.worked.includes('重ねて足さず'))
  assert.ok(cash.related.startsWith('https://www.aftc.or.jp/contents/am/shiharai/'))
  assert.ok(second.worked.includes('計30万円') && second.worked.includes('計18万円') && second.worked.includes('計48万円'))
  assert.ok(inspection.worked.includes('70万円') && inspection.worked.includes('差は10万円') && inspection.worked.includes('代替交通費'))
})
