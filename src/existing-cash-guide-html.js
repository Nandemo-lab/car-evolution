const input = (name, label, max = 100000000) => `<label>${label}<input name="${name}" type="number" inputmode="numeric" min="0" max="${max}" step="1" required></label>`
const configurations = {
  'used-car-estimate-repair-warranty-total': {
    title: '二つの見積書で別料金だけを加える', button: '納車時支払額を比較',
    help: '支払総額へ含まれる整備・保証は各「別料金」欄に再入力しません。注文書に載らない確定済み料金のみを入力してください。保証内容や将来の故障リスクを金額換算する機能ではありません。',
    fields: [
      ['aTotalYen', 'A 支払総額（円）'], ['aOutsideRepairYen', 'A 支払総額の外で必要な整備（円）'],
      ['aOutsideWarrantyYen', 'A 支払総額の外で選ぶ保証（円）'],
      ['bTotalYen', 'B 支払総額（円）'], ['bOutsideRepairYen', 'B 支払総額の外で必要な整備（円）'],
      ['bOutsideWarrantyYen', 'B 支払総額の外で選ぶ保証（円）'],
    ],
  },
  'second-car-household-first-year-overlapping-cost': {
    title: '旧車を残す月と売る月の現金を分ける', button: '初年度の現金支払を試算',
    help: '旧車の返済は残り月数まで、売る案では売却月まで計上します。清算額は売却時点の金融機関の見積りを入力し、旧車を保有し続けた案の残存価値はこの現金比較に含みません。旧車の維持費は月平均の確定した契約額だけを入力してください。',
    fields: [
      ['oldLoanMonthlyYen', '旧車ローン月額（円）'], ['oldLoanMonths', '旧車の残り返済月数', 120],
      ['newLoanMonthlyYen', '追加車ローン月額（円）'], ['oldRunningMonthlyYen', '旧車の月額維持費（円）'],
      ['parkingMonthlyYen', '追加駐車場月額（円）'], ['saleAfterMonths', '旧車を売る月（購入後、0〜12）', 12],
      ['payoffYen', '売却時点の残債清算額（円）'], ['saleProceedsYen', '売却金（円）'],
    ],
  },
  'inspection-before-replacement-repair-or-sell': {
    title: '車検前後の手取りと移動費を比べる', button: 'それぞれの現金残額を試算',
    help: '車検前売却では代替交通費、車検後売却では車検と使用中の維持費をそれぞれ控除します。売却日は異なるため、将来査定を確定額と扱わず、査定条件・新車の納車日を確認してください。新しい車の購入費やローンは含みません。',
    fields: [
      ['earlySaleYen', '車検前の売却額（円）'], ['transitMonthlyYen', '代替交通月額（円）'],
      ['transitMonths', '代替交通月数', 120], ['inspectionYen', '車検支払額（円）'],
      ['oldRunningMonthlyYen', '旧車の月額維持費（円）'], ['delayedMonths', '車検後の使用月数', 120],
      ['laterSaleYen', '車検後の売却額（円）'],
    ],
  },
}

export const hasExistingCashGuide = slug => Object.hasOwn(configurations, slug)
export function existingCashGuideSection(slug) {
  const config = configurations[slug]
  if (!config) return ''
  return `<section class="offer-compare" data-existing-cash-decision="${slug}"><h2>${config.title}</h2><p>${config.help}</p><form>${config.fields.map(([name, label, max]) => input(name, label, max)).join('')}<button type="submit">${config.button}</button></form><p role="status" aria-live="polite"></p><p class="note">金額と日付は利用者が書面で確認した値です。未確認値は空欄のままにし、仮に0円である場合だけ0を入力してください。入力値は保存・送信しません。</p></section>\n`
}
