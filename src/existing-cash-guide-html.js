const input = (name, label, max = 100000000, min = 0, required = true) => `<label>${label}<input name="${name}" type="number" inputmode="numeric" min="${min}" max="${max}" step="1"${required ? ' required' : ''}></label>`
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
    help: '旧車の返済は残り月数まで、売る案では売却月まで計上します。清算額は売却時点の金融機関の見積りを入力し、旧車を保有し続けた案の残存価値はこの現金比較に含みません。売却代金の入金予定が後日なら、購入後の入金月を入力すると残債清算月と分けて試算できます。空欄は売却月と同月という仮定（未確認）です。13か月目以降の入金は初年度から除きます。維持費は各車の燃料・保険・税・整備などを月平均の予算に換算し、重複入力を避けます。追加駐車場は2台保有時だけ発生し売却後に解約できる前提。追加車の維持費・初回現金支払は任意入力ですが、空欄は0円ではなく未計上です。実際の保険料などの支払月は別にご確認ください。 資金不足の試算は任意です。生活費等に必要な資金を除き、車用に購入時点で確保できる現金と、毎月末に追加できる現金の両方を入力します。追加なしの場合だけ0円とし、予定不明なら空欄。売却金は別欄のみで入力し、ここに重複させません。',
    fields: [
      ['oldLoanMonthlyYen', '旧車ローン月額（円）'], ['oldLoanMonths', '旧車の残り返済月数', 120],
      ['newLoanMonthlyYen', '追加車ローン月額（円）'], ['oldRunningMonthlyYen', '旧車の月額維持費（保険等込み、円）'],
      ['newRunningMonthlyYen', '追加車の月額維持費（保険等込み、円・任意）', 100000000, false],
      ['newInitialCashYen', '追加車の初回現金支払（ローン・維持費と重複しない頭金等、円・任意）', 100000000, false],
      ['parkingMonthlyYen', '追加駐車場月額（円）'], ['saleAfterMonths', '旧車を売る月（購入後、0〜12）', 12],
      ['payoffYen', '売却時点の残債清算額（円）'], ['saleProceedsYen', '売却金（円）'],
      ['saleReceiptAfterMonths', '売却代金の入金月（購入後0〜24、任意・空欄は売却月と同月の仮定）', 24, false],
      ['availableCarCashYen', '購入時点で車用に確保する現金（円・任意）', 100000000, false],
      ['monthlyCarCashInflowYen', '毎月末に車用へ追加できる現金（円・任意）', 100000000, false],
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

const sameHorizonSection = () => `<section class="offer-compare" data-existing-cash-decision="inspection-before-replacement-repair-or-sell-horizon" aria-labelledby="keep-replace-horizon-title"><h2 id="keep-replace-horizon-title">現車を乗り続けるか今乗り換えるか、同じ期間の費用で比較</h2>
<p>上の計算は車検前後の売却までの現金比較です。こちらは「今日から同じ年数だけ車を使い、期間末に売る」という仮定で、今の車の価値低下と買替候補の購入・維持・売却費を比較します。現車は今売れば得られる金額を開始価値とし、過去の購入額は入れません。</p>
<form><label data-keep-replace-term>比較期間（1〜10年、3・5・7・10年など）<input name="years" type="number" min="1" max="10" step="1" inputmode="numeric" required></label>
<fieldset><legend>現車を維持</legend>${input('currentValueNowYen','現在売却した場合の手取り見込み（円）')}${input('keepEndValueYen','同じ年数後の売却手取り仮定（円）')}${input('keepAnnualYen','年額維持費（燃料・税・保険・定期整備、円）',10000000)}${input('keepOneOffYen','この期間だけの車検・追加修理等（年額と重複しない、円）')}${input('keepFinancingYen','今後の利息・別料金（元金を除く、円）')}</fieldset>
<fieldset><legend>今買い替える</legend>${input('replacementPurchaseYen','次の車の支払総額（下取り控除前・元金込み、円）',100000000,1)}${input('replaceEndValueYen','同じ年数後の売却手取り仮定（円）')}${input('replaceAnnualYen','年額維持費（燃料・税・保険・定期整備、円）',10000000)}${input('replaceOneOffYen','支払総額・年額にない整備や納車までの交通費等（円）')}${input('replaceFinancingYen','新契約の利息と別料金・旧車の早期精算手数料等（元金を除く、円）')}</fieldset>
<button type="submit">同じ期間の費用差と車検・修理費の境目を計算</button></form>
<p role="status" aria-live="polite"></p>
<p class="note">現車の現在価値と各期間末の売却手取りは売却用の確定費用を引いた、ローン元金精算前の金額を入力します。元金・頭金・月々の返済額を加えないのは比較期間の価値減少を既に計上するためです。利息・手数料は他の欄と重複しない額を入力します。将来の売値・維持費は利用者の仮定であり、査定額予測や故障確率ではありません。不要な費用だけ0円とし、未確認値は空欄にしてください。入力値は保存・送信しません。</p>
<p>仮定の例（3年）：現車の現在価値100万円、期間末60万円、年額25万円、車検・追加修理20万円、今後の利息0円なら費用は135万円。買替候補の支払総額250万円、期間末160万円、年20万円、一時費用・利息0円なら費用は150万円。他条件が変わらなければ現車の一時費用35万円が境目ですが、安全上必要な整備を省略してよいという意味ではありません。実際の引渡日・ローン完済までの資金は別に確かめてください。</p>
</section>
`
const cashCalendarSection = () => `<section data-cash-calendar hidden aria-label="初年度の月別現金支払">
<h3>初年度の月別現金支払（購入時〜12か月目）</h3>
<p class="note" data-cash-calendar-note>金額は月平均・月末の差引試算です。実際の支払日や必要な手元資金とは異なります。マイナスは受取りが支払を上回る月または累計です。</p>
<div class="cash-calendar-scroll" role="region" tabindex="0" aria-label="月別現金支払の表（横スクロール可）"><table><caption>金額：円（入力された条件）</caption><thead><tr><th scope="col">月</th><th scope="col">旧車を残す案：支払</th><th scope="col">売る案：初回・月額支払</th><th scope="col">売る案：残債清算</th><th scope="col">売る案：売却入金</th><th scope="col">売る案：差引支払</th><th scope="col">売る案：累積差引支払</th></tr></thead><tbody data-cash-calendar-rows></tbody></table></div>
<p class="note">実際の売却入金が清算より後の場合、月内の不足資金は別途用意してください。この表は保有費全体の優劣や返済可能性を判定しません。</p></section>`
export const hasExistingCashGuide = slug => Object.hasOwn(configurations, slug)
export function existingCashGuideSection(slug) {
  const config = configurations[slug]
  if (!config) return ''
  const section = `<section class="offer-compare" data-existing-cash-decision="${slug}"><h2>${config.title}</h2><p>${config.help}</p><form>${config.fields.map(([name, label, max, required = true]) => input(name, label, max, 0, required)).join('')}<button type="submit">${config.button}</button></form><p role="status" aria-live="polite"></p>${slug === 'second-car-household-first-year-overlapping-cost' ? cashCalendarSection() : ''}<p class="note">金額と日付は利用者が書面で確認した値です。未確認値は空欄のままにし、仮に0円である場合だけ0を入力してください。入力値は保存・送信しません。</p></section>\n`
  return slug === 'inspection-before-replacement-repair-or-sell' ? section + sameHorizonSection() : section
}

