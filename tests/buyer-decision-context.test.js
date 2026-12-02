import test from 'node:test'
import assert from 'node:assert/strict'
import { buyerDecisionContext } from '../src/buyer-decision-context.js'

const grade = { length: 4695, width: 1730, height: 1895 }
const plan = { purchaseYen: '2900000', purchaseBudgetMan: '280', spaceLength: '5000', spaceWidth: '2000', limitHeight: '2000', sideMargin: '140' }

test('budget and parking use the same specified grade and never certify actual access', () => {
  const result = buyerDecisionContext(grade, plan)
  assert.match(result.budgetText, /100,000円超過/)
  assert.match(result.parkingText, /奥行き305 mmの差、幅270 mmの差、高さ105 mmの差/)
  assert.match(result.parkingText, /片側余白が不足/)
  assert.match(result.parkingText, /実際の駐車・乗降は別途確認/)
  const smaller = buyerDecisionContext({ ...grade, width: 1695 }, plan)
  assert.match(smaller.parkingText, /幅305 mmの差.*片側余白を満たす計算/)
})

test('unknown dimensions, missing conditions and exceeding a limit remain explicit', () => {
  assert.match(buyerDecisionContext({ ...grade, height: undefined }, plan).parkingText, /外寸がそろっていません/)
  assert.match(buyerDecisionContext(grade, { ...plan, spaceWidth: '' }).parkingText, /両方入力/)
  assert.match(buyerDecisionContext(grade, { ...plan, spaceWidth: '1650', limitHeight: '' }).parkingText, /幅80 mm超過、高さ制限は未入力/)
  assert.match(buyerDecisionContext(grade, { ...plan, spaceLength: 'bad' }).parkingText, /入力条件を確認/)
  assert.equal(buyerDecisionContext(grade, { ...plan, purchaseBudgetMan: '' }).budgetText, '予算上限は未入力')
})

test('a side clearance alone cannot read as a parking pass when length or height exceeds the limit', () => {
  for (const values of [{ spaceLength: '4600' }, { limitHeight: '1800' }]) {
    const result = buyerDecisionContext(grade, { ...plan, sideMargin: '100', ...values })
    assert.match(result.parkingText, /車両外寸が入力した駐車枠または高さ制限を超過/)
    assert.doesNotMatch(result.parkingText, /片側余白を満たす計算/)
  }
  const fits = buyerDecisionContext(grade, { ...plan, sideMargin: '100' })
  assert.match(fits.parkingText, /片側余白を満たす計算/)
})

test('an unknown purchase quote cannot become a zero-yen bargain against the entered budget', () => {
  for (const purchaseYen of ['', '   ', null, undefined]) {
    assert.equal(buyerDecisionContext(grade, { ...plan, purchaseYen }).budgetText,
      '購入総額を入力して予算との差を確認')
  }
  for (const purchaseYen of [false, 0, '0', 'bad']) {
    assert.equal(buyerDecisionContext(grade, { ...plan, purchaseYen }).budgetText, '入力条件を確認')
  }
  assert.equal(buyerDecisionContext(grade, { ...plan, purchaseBudgetMan: false }).budgetText, '入力条件を確認')
  assert.match(buyerDecisionContext(grade, { ...plan, purchaseYen: 2600000 }).budgetText, /200,000円の余裕/)
})
