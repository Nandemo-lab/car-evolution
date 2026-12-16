import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import { compareUsedOffers, borrowableOfferDifference, describeUsedOfferNet } from './used-offer-compare.js'
import { estimateAutoLoan, estimateAutoLoanYen } from './auto-loan-estimate.js'
import { compareAutoLoanTerms, compareAutoLoanPrincipalTerms, loanInputMode, loanSaleSnapshot, assessLoanPaymentCap } from './auto-loan-scenarios.js'
import { readPlanningState, updatePlanningState, removePlanningValue, clearGradeFinanceForUnboundOffer, readJourneyCandidates, writeJourneyCandidates } from './vehicle-planning-state.js'
import { verifiedVehicleRows } from './verified-vehicle-filter.js'
import { routeCandidatesForSpec } from './vehicle-selection-journey.js'
import { trackEvent } from './analytics.js'
import { createOfferLoanLink } from './offer-loan-link.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
const rows = verifiedVehicleRows(cars)
const session = () => { try { return sessionStorage } catch { return null } }
const offerLoanLink = createOfferLoanLink()

const form = document.getElementById('standalone-offer-form')
const result = document.getElementById('standalone-offer-result')
const offerToLoan = document.createElement('p')
offerToLoan.setAttribute('data-offer-to-loan', '')
offerToLoan.hidden = true
result?.after(offerToLoan)
form?.addEventListener('input', () => {
  result.textContent = ''
  offerToLoan.hidden = true
  offerToLoan.replaceChildren()
  if (offerLoanLink.offerEdited()) {
    loanForm.elements.principalMan.value = ''
    loanForm.dispatchEvent(new Event('input', { bubbles: true }))
    loanResult.textContent = '元の見積額が変わったため、転記した借入額と返済試算を消去しました。見積を比較し直してください。'
  }
})
form?.addEventListener('submit', event => {
  event.preventDefault()
  try {
    const values = Object.fromEntries(new FormData(form).entries())
    const { totalA, totalB, difference, lower } = compareUsedOffers(values)
    const lowerText = lower === 'same' ? '同額です。' : `候補${lower}が${difference}万円低い計算です。`
    result.textContent = `候補Aは${describeUsedOfferNet(totalA)}、候補Bは${describeUsedOfferNet(totalB)}。${lowerText}保証・整備・修復歴・納車条件は別に確認してください。`
    offerToLoan.replaceChildren()
    for (const candidate of ['A', 'B']) {
      const principal = borrowableOfferDifference(values, candidate)
      if (principal == null) continue
      if (offerToLoan.childNodes.length) offerToLoan.append(' ／ ')
      const link = document.createElement('a')
      link.href = '#loan-estimate-title'
      link.textContent = `候補${candidate}の差額${principal}万円を借入額へ仮入力`
      link.addEventListener('click', () => {
        if (!loanForm) return
        loanForm.elements.purchaseMan.value = ''
        loanForm.elements.downMan.value = ''
        loanForm.elements.principalMan.value = principal
        if (selectedRow) {
          clearGradeFinanceForUnboundOffer(selectedRow.key, session())
        }
        offerLoanLink.transferred()
        loanForm.dispatchEvent(new Event('input', { bubbles: true }))
        loanResult.textContent = '下取り額は差額から控除済みです。さらに使う現金の頭金や借入対象外の費用を差し引き、実際の借入額に直してください。'
      })
      offerToLoan.append(link)
    }
    offerToLoan.hidden = offerToLoan.childNodes.length === 0
  } catch {
    offerToLoan.hidden = true
    result.textContent = '六つの金額を0以上、1円単位で入力してください。未確認の費用を勝手に0円と扱わないでください。'
  }
})

const loanForm = document.getElementById('auto-loan-form')
const loanResult = document.getElementById('auto-loan-result')
const requestedSpec = new URLSearchParams(location.search).get('spec')
const selectedRow = rows.find(row => row.key === requestedSpec)
if (loanForm) {
  loanForm.elements.principalMan.required = false
  const saved = readPlanningState(session())
  const selected = selectedRow?.key || null
  if (selectedRow) {
    const context = document.createElement('p')
    context.setAttribute('data-offer-spec-context', '')
    const seats = Number.isInteger(selectedRow.spec.seats) ? `${selectedRow.spec.seats}人` : '定員未確認'
    context.append(`対象仕様：${selectedRow.car.vehicleName} ${selectedRow.generation.title}、${selectedRow.spec.grade}（${selectedRow.spec.code}、${seats}、${selectedRow.spec.drive || '駆動方式未確認'}）。`)
    const source = document.createElement('a')
    source.href = selectedRow.spec.source
    source.rel = 'noopener noreferrer'
    source.textContent = 'メーカー公表の対象諸元を確認'
    context.append(source, '。入力する購入価格とローン条件はメーカー諸元には含まれません。見積書と照合してください。')
    loanForm.before(context)
  } else if (requestedSpec) {
    const warning = document.createElement('p')
    warning.setAttribute('data-offer-spec-warning', '')
    warning.setAttribute('role', 'status')
    warning.textContent = 'URLの年式・グレードは確認済み仕様にありません。車種比較で対象仕様を選び直してください。金額は引き継ぎません。'
    loanForm.before(warning)
  }
  const price = selected && saved.purchaseByGrade?.[selected]
  const budget = saved.purchaseBudgetMan
  const guidance = document.createElement('p')
  guidance.textContent = budget != null ? `比較画面で入力した購入予算の上限：${budget.toLocaleString('ja-JP')}万円。これは見積価格ではありません。` : '借入額だけでも返済期間ごとの違いを比較できます。支払総額と頭金があれば、その差額で試算します。'
  loanForm.prepend(guidance)
  const fields = document.createElement('div')
  fields.innerHTML = `<label>支払総額（万円・任意、1円単位可）<input name="purchaseMan" type="number" min="0.0001" max="10000" step="0.0001" inputmode="decimal"></label><label>頭金・売却充当額（支払総額入力時のみ反映、万円・1円単位可）<input name="downMan" type="number" min="0" max="9999.9999" step="0.0001" inputmode="decimal"></label><label>毎月の返済へ使える現金（任意・維持費と生活費を除いた額、円）<input name="monthlyPaymentCapYen" type="number" min="0" max="100000000" step="1" inputmode="numeric"></label><label>途中で売る場合の保有月数（任意）<input name="saleAfterMonths" type="number" min="1" max="180" step="1" inputmode="numeric"></label><label>その時点の売却想定額（万円・任意、1円単位可）<input name="salePriceMan" type="number" min="0" max="10000" step="0.0001" inputmode="decimal"></label><label>一括返済時の事務手数料等（万円・任意、1円単位可）<input name="payoffFeeMan" type="number" min="0" max="10000" step="0.0001" inputmode="decimal"></label>`
  loanForm.insertBefore(fields, loanForm.querySelector('button'))
  if (price != null) loanForm.elements.purchaseMan.value = price / 10000
  const cost = selected && saved.costByGrade?.[selected]
  if (cost?.downPaymentYen != null) loanForm.elements.downMan.value = cost.downPaymentYen / 10000
  if (cost?.annualRatePercent != null) loanForm.elements.annualRatePercent.value = cost.annualRatePercent
  if (cost?.loanPrincipalYen != null) loanForm.elements.principalMan.value = cost.loanPrincipalYen / 10000
  if (cost?.loanMonths != null) loanForm.elements.months.value = cost.loanMonths
  const terms = document.createElement('div'); terms.id = 'auto-loan-terms'; terms.setAttribute('role', 'status'); terms.setAttribute('aria-live', 'polite')
  loanResult.after(terms)
  const syncLoanMode = () => {
    const purchase = loanInputMode({ purchaseMan: loanForm.elements.purchaseMan.value }) === 'purchase'
    loanForm.elements.principalMan.disabled = purchase
    loanForm.elements.downMan.disabled = !purchase
  }
  syncLoanMode()
  loanForm.addEventListener('input', event => {
    if (offerLoanLink.loanEdited(event.target.name)) loanForm.elements.principalMan.value = ''
    terms.textContent = ''
    syncLoanMode()
  })
  loanForm.addEventListener('input', event => {
    if (!selected) return
    const field = event.target
    const name = { purchaseMan: 'purchaseYen', downMan: 'downPaymentYen', annualRatePercent: 'annualRatePercent',
      principalMan: 'loanPrincipalYen', months: 'loanMonths' }[field.name]
    if (!name) return
    if (field.value === '') { removePlanningValue(name, session(), selected); return }
    if (!field.checkValidity()) { removePlanningValue(name, session(), selected); return }
    if (field.name === 'annualRatePercent' || field.name === 'months') {
      updatePlanningState({ costByGrade: { [selected]: { [name]: Number(field.value) } } }, session())
    } else {
      const yen = Math.round(Number(field.value) * 10000)
      if (Math.abs(Number(field.value) * 10000 - yen) > 1e-6) return
      if (field.name === 'purchaseMan') updatePlanningState({ purchaseByGrade: { [selected]: yen } }, session())
      else updatePlanningState({ costByGrade: { [selected]: { [name]: yen } } }, session())
    }
  })
  if (selected) {
    const keys = routeCandidatesForSpec(selected, readJourneyCandidates(rows, session()), rows)
    writeJourneyCandidates(keys, rows, session())
    const links = document.createElement('p')
    links.setAttribute('data-offer-next', '')
    for (const [index, [href, label]] of [
      [`/choose-two-vehicles.html?${new URLSearchParams({ candidates: keys.join(','), journey: 'return' })}`, '同じ候補の総費用へ'],
      [`/parking-clearance.html?${new URLSearchParams({ spec: selected })}`, '駐車枠を確認'],
      [`/used-car-condition-checklist.html?${new URLSearchParams({ spec: selected })}`, '同じ仕様の現車チェック'],
    ].entries()) {
      if (index) links.append(' ／ ')
      const a = document.createElement('a'); a.href = href; a.textContent = label; links.append(a)
    }
    terms.after(links)
  }
}
loanForm?.addEventListener('input', () => { loanResult.textContent = '' })
loanForm?.addEventListener('submit', event => {
  event.preventDefault()
  const termsResult = document.getElementById('auto-loan-terms')
  termsResult.textContent = ''
  try {
    const values = Object.fromEntries(new FormData(loanForm).entries())
    const hasTerms = loanInputMode(values) === 'purchase'
    const comparison = hasTerms ? compareAutoLoanTerms(values) : compareAutoLoanPrincipalTerms(values)
    const estimate = hasTerms ? estimateAutoLoanYen({ principalYen: comparison.principalYen,
      annualRatePercent: values.annualRatePercent, months: values.months }) : estimateAutoLoan(values)
    const yen = value => value.toLocaleString('ja-JP')
    const schedule = estimate.months === 1 ? `1回の返済は約${yen(estimate.finalPayment)}円。`
      : `初回から${estimate.months - 1}回は約${yen(estimate.regularPayment)}円、最終回は約${yen(estimate.finalPayment)}円。`
    const cap = assessLoanPaymentCap(estimate, values.monthlyPaymentCapYen)
    const capText = cap === null ? '' : cap.shortfallYen > 0
      ? ` 入力した月々の返済原資${yen(cap.capYen)}円に対し、最終回を含む最大返済額との差が${yen(cap.shortfallYen)}円あります。期間や借入額、見積条件を見直してください。`
      : ` 入力した月々の返済原資${yen(cap.capYen)}円以内に、最終回を含むこの返済額は収まります。想定外の維持費や収入変化への余裕を保証するものではありません。`
    const atSale = loanSaleSnapshot({ principalYen: comparison.principalYen,
      annualRatePercent: values.annualRatePercent, months: values.months,
      saleAfterMonths: values.saleAfterMonths, salePriceMan: values.salePriceMan,
      payoffFeeMan: values.payoffFeeMan })
    const settlement = atSale?.salePriceYen == null ? '' : atSale.settlementShortfallYen > 0
      ? ` 入力した売却想定額${yen(atSale.salePriceYen)}円を全額充当しても、残債精算に追加で${yen(atSale.settlementShortfallYen)}円が必要です。`
      : ` 入力した売却想定額${yen(atSale.salePriceYen)}円から残債を精算した後に${yen(atSale.saleProceedsAfterLoanYen)}円残る試算です。`
    const saleNote = atSale ? ` ${atSale.elapsedMonths}か月後に売却し残債を一括返済する場合、売却時残債は${yen(atSale.balanceYen)}円、入力した一括返済費用は${yen(atSale.payoffFeeYen)}円、精算合計は${yen(atSale.totalPayoffYen)}円です。それまでに支払った利息は${yen(atSale.interestYen)}円です。${settlement}査定変動と入力していない費用は含めません。` : ''
    loanResult.textContent = `${schedule}総返済額は約${yen(estimate.total)}円、うち利息は約${yen(estimate.interest)}円です。入力金利が全期間固定という仮定です。${capText}${saleNote}`
    const availableTerms = comparison.terms
      .map(item => { const capacity = assessLoanPaymentCap(item, values.monthlyPaymentCapYen); return `${item.months / 12}年：月々約${yen(item.regularPayment)}円（最終回${yen(item.finalPayment)}円）、利息合計約${yen(item.interest)}円${capacity ? `、返済原資との差${yen(capacity.shortfallYen)}円` : ''}` })
      .join('／')
    const unavailable = comparison.unavailableMonths.length
      ? `${comparison.unavailableMonths.map(months => `${months / 12}年`).join('・')}は円単位では指定期間の元利均等返済が成立しないため参考比較から除外しました。` : ''
    termsResult.textContent = [availableTerms, unavailable].filter(Boolean).join('／')
    trackEvent('estimate_vehicle_loan', { mode: hasTerms ? 'purchase-total' : 'principal', selected_spec: Boolean(selectedRow) })
  } catch {
    loanResult.textContent = '借入額、または支払総額と頭金を1円単位まで入力してください。年利0〜30%、返済回数1〜180か月、途中売却の保有月数1〜180か月です。売却想定額や一括返済費用を使う場合は保有月数も入力し、0〜10000万円を1円単位で指定してください。少額・長期で円単位の元利均等返済が成立しない場合は返済回数を短くしてください。'
  }
})
