import { compareOwnershipCosts } from './ownership-cost.js'
import { fuelCostEligibility } from './vehicle-running-cost.js'
import { readPlanningState, updatePlanningState, clearPlanningState, removePlanningValue } from './vehicle-planning-state.js'
import { buyerDecisionContext } from './buyer-decision-context.js'
import { ownershipPaymentSummary, ownershipMonthlyAllowance } from './ownership-payment-summary.js'
import { ownershipPeriodLeaders } from './ownership-cost-rankings.js'

const yen = value => value.toLocaleString('ja-JP')
export const ownershipNetLabel = totalYen => totalYen < 0
  ? `差引受取${yen(-totalYen)}円` : `差引負担${yen(totalYen)}円`

// Display only already-computed totals. Never estimate a missing ownership
// period, re-rank a tie, or interpret a net receipt as a negative payment.
export function ownershipOverviewModel(rows, selected) {
  return ownershipPeriodLeaders(rows).map((period, periodIndex) => ({
    ...period,
    candidates: rows.map((row, index) => ({
      label: `候補${index + 1}：${selected[index].car.vehicleName} ${selected[index].spec.grade}（${selected[index].spec.code}）`,
      totalYen: row.years[periodIndex].totalYen,
      leading: period.leaders.includes(index),
    })),
  }))
}

function ownershipText(tag, text, className = '') {
  const element = document.createElement(tag)
  element.textContent = text
  if (className) element.className = className
  return element
}

// Put the conclusion and exact, same-period figures before the detailed
// accounting table. No change to the lending or operating-cost calculation.
function renderOwnershipOverview(result, estimates, selected) {
  const overview = document.createElement('section')
  overview.className = 'cv-own-overview'
  overview.append(ownershipText('h4', '保有期間ごとの比較'))
  overview.append(ownershipText('p', '入力した条件での差引負担・受取を比較。車両状態・保証・使い勝手の優劣は含みません。', 'cv-own-explanation'))
  for (const period of ownershipOverviewModel(estimates, selected)) {
    const group = document.createElement('section')
    group.className = 'cv-own-period'
    group.append(ownershipText('h5', `${period.year}年保有した場合`, 'cv-own-period-title'))
    const headline = document.createElement('div')
    headline.className = 'cv-own-headline'
    headline.append(ownershipText('p', period.leaders.length === selected.length
      ? '全候補が同額です。'
      : `候補${period.leaders.map(index => index + 1).join('・候補')}の差引額が${period.leaders.length > 1 ? '同額で' : ''}最小`))
    if (period.leaders.length < selected.length) {
      const difference = document.createElement('p')
      difference.className = 'cv-own-difference'
      difference.append(ownershipText('span', '次の候補との差'), ownershipText('strong', `${yen(period.nextDifferenceYen)}円`))
      headline.append(difference)
    }
    group.append(headline)
    const values = document.createElement('dl')
    values.className = 'cv-own-values'
    values.dataset.candidateCount = String(selected.length)
    for (const candidate of period.candidates) {
      const cell = document.createElement('div')
      cell.className = candidate.leading ? 'cv-own-value cv-own-leading' : 'cv-own-value'
      cell.append(ownershipText('dt', candidate.label))
      const amount = document.createElement('dd')
      amount.append(ownershipText('span', candidate.totalYen < 0 ? '差引受取' : '差引負担'),
        ownershipText('strong', `${yen(Math.abs(candidate.totalYen))}円`))
      // The exact value remains readable even on two or three narrow columns.
      cell.append(amount)
      // A common zero-based visual scale supplements (never replaces) exact
      // totals. Mixed receipts and payments have no misleading positive bar.
      const maxTotal = Math.max(...period.candidates.map(entry => entry.totalYen))
      if (maxTotal > 0 && period.candidates.every(entry => entry.totalYen >= 0)) {
        const bar = document.createElement('meter')
        bar.min = 0; bar.max = maxTotal; bar.value = candidate.totalYen
        bar.setAttribute('aria-label', `${candidate.label}の差引負担`)
        cell.append(bar)
      }
      values.append(cell)
    }
    group.append(values)
    overview.append(group)
  }
  const annual = document.createElement('section')
  annual.className = 'cv-own-annual'
  annual.append(ownershipText('h4', '1年あたりの費用'))
  const rows = document.createElement('dl')
  rows.className = 'cv-own-annual-list'
  for (const [index, row] of estimates.entries()) {
    const group = document.createElement('div')
    const item = selected[index]
    group.append(ownershipText('dt', `候補${index + 1}：${item.car.vehicleName} ${item.spec.grade}`))
    const amounts = document.createElement('dd')
    amounts.className = 'cv-own-annual-amounts'
    for (const [label, amount] of [['年間燃料費', row.fuelYen], ['年間費用計', row.annualYen]]) {
      const entry = document.createElement('div')
      entry.append(ownershipText('span', label), ownershipText('strong', `${yen(amount)}円`))
      amounts.append(entry)
    }
    group.append(amounts)
    rows.append(group)
  }
  annual.append(rows)
  overview.append(annual)
  result.append(overview)
}
const storage = () => { try { return sessionStorage } catch { return null } }
const read = () => readPlanningState(storage())
const update = patch => updatePlanningState(patch, storage())
export const planningNumberInput = (name, label, min, max, value = '') => `<label>${label}<input name="${name}" type="number" inputmode="${name === 'yenPerLitre' ? 'decimal' : 'numeric'}" min="${min}" max="${max}" step="${name === 'yenPerLitre' ? '0.1' : '1'}" value="${value}" ${['distanceKm', 'yenPerLitre'].includes(name) ? 'required' : ''}></label>`
export const planningRateInput = (name, value = '') => `<input name="${name}" type="number" min="0" max="30" step="any" inputmode="decimal" value="${value}" required>`

export function loanRateRequired(purchaseYen, downPaymentYen) {
  return purchaseYen === '' || downPaymentYen === '' || Number(purchaseYen) !== Number(downPaymentYen)
}

export function enteredOwnershipYears(resaleByCandidate) {
  const supplied = value => value != null && String(value).trim() !== ''
  const years = [3, 5, 7, 10].filter(year => resaleByCandidate.some(values => supplied(values?.[year])))
  if (!years.length) throw new RangeError('比較する保有期間の売却想定額を1つ以上、全候補で入力してください。')
  for (const year of years) {
    if (resaleByCandidate.some(values => !supplied(values?.[year]))) {
      throw new RangeError(`${year}年の費用比較には、全候補の${year}年後の売却想定額を入力してください。未入力を0円とはみなしません。`)
    }
  }
  return years
}

// The nearby fuel calculator listens to input events from this section.
// Clearing only DOM values leaves its copied assumptions and result stale.
export function clearPlanningInputs(form) {
  for (const field of form.querySelectorAll('input')) {
    if (field.value === '') continue
    field.value = ''
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }
}

// Explain unusable grade combinations before the visitor fills in the many
// monetary assumptions. A catalog row without a verified fuel cycle remains
// usable for parking, the checklist and estimates, but not this cost total.
export function planningEligibility(selected, filterWarning = null) {
  if (selected.length < 2) return '費用比較には確認済み仕様を2台以上、比較リストに追加してください。'
  if (filterWarning) return filterWarning
  const reason = fuelCostEligibility(selected.map(item => item.spec))
  if (reason) {
    const unsupported = selected.find(item => fuelCostEligibility([item.spec, item.spec]))
    const cycles = [...new Set(selected.map(item => item.spec.fuelEconomy?.cycle).filter(Boolean))]
    const detail = unsupported ? `${unsupported.car.vehicleName} ${unsupported.spec.grade}：${reason}`
      : cycles.length > 1 ? `選んだ仕様の燃費測定方式が${cycles.join('と')}で異なります。${reason}` : reason
    return `${detail} 候補を変更するか、見積・ローンと現車チェックを個別に確認してください。`
  }
  return null
}

// Mount next to the existing comparison flow; no independent copy of the
// catalog registry, no default vehicle prices or operating costs.
export function mountBuyerPlanning(finder, rows, getKeys, getFilterWarning = () => null, track = () => {}) {
  const section = document.createElement('details')
  section.className = 'comparison-notebook'
  section.id = 'buyer-planning'
  const enteredFromOwnership = typeof location !== 'undefined' && location.hash === '#buyer-planning'
  if (enteredFromOwnership) section.open = true
  section.innerHTML = `<summary>候補の条件を引き継いで、入力した保有期間の費用を比べる</summary>
    <p>購入候補は確認済みの年式・グレード・駆動方式に固定します。駐車条件、年間走行距離、予算、見積額はこのタブ内だけで引き継ぎます。共有URLには候補の公開仕様キーだけが含まれます。</p>
    <p class="cv-own-eligibility" data-own-eligibility role="status" aria-live="polite" hidden></p><form data-planning-form><h3 class="cv-own-stage">共通条件</h3><div class="vehicle-filter-controls">
      ${planningNumberInput('distanceKm', '年間走行距離（km）', 1, 100000, 10000)}
      ${planningNumberInput('yenPerLitre', '燃料単価（円/L）', 1, 1000, 170)}
    </div><details class="cv-own-optional"><summary>駐車枠・購入予算も確認する（任意）</summary><div class="vehicle-filter-controls">
      ${planningNumberInput('spaceLength', '駐車枠の奥行き（mm）', 2000, 15000)}
      ${planningNumberInput('spaceWidth', '駐車枠の幅（mm）', 1200, 10000)}
      ${planningNumberInput('limitHeight', '高さ制限（mm・任意）', 1100, 6000)}
      ${planningNumberInput('sideMargin', '片側にほしい余白（mm）', 0, 1500, 0)}
      ${planningNumberInput('purchaseBudgetMan', '購入予算の上限（万円）', 0, 10000)}
    </div></details><h3 class="cv-own-stage">車両ごとの費用</h3><p class="cv-own-progress" data-own-progress role="status" aria-live="polite"></p><div data-cost-inputs></div><button type="submit">候補の保有費を比較</button> <button type="button" data-clear-assumptions>このタブの条件を消去</button></form>
    <div data-planning-result role="status" aria-live="polite"></div>
    <p>燃費は公式カタログの同じ測定モードの値だけを比較し、実燃費ではありません。購入総額、頭金、借入がある候補の固定年利、税金、保険、整備・車検、売却額は全て利用者の入力値です。全額を頭金で支払う現金購入なら年利は空欄で計算できます。年間駐車場代は任意ですが、計算に加える場合は全候補分を入力してください。空欄なら計算対象外です。3・5・7・10年のうち売却想定額を全候補に入力した期間だけ計算します。未確認の期間は推定しません。借入期間を空欄にすると各保有期間と同じ36・60・84・120か月です。借入期間を指定して途中で売る場合は、売却時の残債を精算し、その後の利息は含めません。元利均等・毎月末返済、円単位で月々の利息を丸めます。変動金利、手数料、電気代は含みません。<a href="/used-car-estimate-compare.html">見積差額とローン返済額を確認</a>。</p>`
  finder.after(section)
  if (enteredFromOwnership) {
    const note = document.createElement('p')
    note.textContent = '上の確認済み仕様一覧から比較する2～3台を選択してください。個別試算から引き継いだ場合は年間走行距離・燃料単価を下の共通条件で確認できます。車種ごとの見積・売却額は自動転記しません。'
    section.querySelector('summary').after(note)
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => finder.scrollIntoView({ block: 'start' }))
  }
  const form = section.querySelector('[data-planning-form]')
  const eligibilityNote = section.querySelector('[data-own-eligibility]')
  form.addEventListener('invalid', event => {
    for (let node = event.target.parentElement; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true
  }, true)
  let reported=false
  const inputs = section.querySelector('[data-cost-inputs]')
  const result = section.querySelector('[data-planning-result]')
  const saved = read()
  for (const key of ['spaceLength', 'spaceWidth', 'limitHeight', 'sideMargin', 'distanceKm', 'yenPerLitre', 'purchaseBudgetMan']) {
    if (saved[key] != null) form.elements[key].value = saved[key]
  }
  if (['spaceLength','spaceWidth','limitHeight','purchaseBudgetMan'].some(key => saved[key] != null) || Number(saved.sideMargin) > 0) form.querySelector('.cv-own-optional').open = true
  function candidates() { return getKeys().map(key => rows.find(row => row.key === key)).filter(Boolean) }
  // Plain status reflects native field validity and shared resale periods.
  // It is an input-progress hint, not a claim that calculation is valid.
  const progress = section.querySelector('[data-own-progress]')
  function refreshProgress() {
    const selected = candidates()
    if(selected.length < 2){progress.textContent='比較する購入候補を2～3台選んでください。';return}
    const mandatory=[...form.querySelectorAll('input[required]')]
    const valid=mandatory.filter(input=>input.validity.valid).length
    const sharedPeriod=[3,5,7,10].some(year=>selected.every((_,i)=>{const input=form.elements[`resale${year}Yen${i}`];return Boolean(input && input.value !== '' && input.validity.valid)}))
    const text=`必須入力 ${valid}/${mandatory.length} 件 ・ 同じ年数の売却想定額 ${sharedPeriod?'入力済み':'未入力'}`
    if(progress.textContent!==text)progress.textContent=text
    for (const panel of inputs.querySelectorAll('.cv-own-candidate')) {
      const required = [...panel.querySelectorAll('input[required]')]
      const count = required.filter(input => input.validity.valid).length
      const status = panel.querySelector('[data-own-candidate-status]')
      const next = `必須 ${count}/${required.length} 項目`
      if (status.textContent !== next) status.textContent = next
    }
  }
  let previousInputContext = ''
  function renderInputs() {
    const selected = candidates()
    const state = read()
    const filterWarning = getFilterWarning()
    const eligibility = planningEligibility(selected, filterWarning)
    const inputContext = JSON.stringify([selected.map(item => item.key), filterWarning, eligibility])
    // Typing a search word need not destroy a populated financial form when
    // the candidate list and eligibility have not changed.
    if (previousInputContext === inputContext) return
    previousInputContext = inputContext
    inputs.innerHTML = selected.length >= 2 ? selected.map((item, i) => {
      const price = state.purchaseByGrade?.[item.key] ?? ''
      const costs = state.costByGrade?.[item.key] || {}
      const title = `${item.car.vehicleName} ${item.generation.title} ${item.spec.grade}`
      const input = (name, label, value, required = true) => `<label>${label}<input name="${name}${i}" type="number" min="0" max="100000000" step="1" inputmode="numeric" value="${value ?? ''}" ${required ? 'required' : ''}></label>`
      return `<details class="cv-own-candidate" ${i === 0 ? 'open' : ''}><summary><span>候補 ${i+1}　${title.replace(/[&<>"']/g, '')}</span><small data-own-candidate-status></small></summary><fieldset><legend>${title.replace(/[&<>"']/g, '')}（${item.spec.code.replace(/[&<>"']/g, '')}）</legend><div class="cv-own-form-group"><h4>購入時の支払い</h4><p>購入額と頭金は必須。金利は借入がある場合のみ必須です。</p><div class="vehicle-filter-controls">
        ${input('purchaseYen', '購入時の支払総額（円）', price)}
        ${input('downPaymentYen', '頭金・売却充当額（円）', costs.downPaymentYen)}
        <label>全期間固定と仮定する年利（%）${planningRateInput(`annualRatePercent${i}`, costs.annualRatePercent ?? '')}</label>
        <label>借入期間（か月・任意）<input name="loanMonths${i}" type="number" min="1" max="180" step="1" inputmode="numeric" value="${costs.loanMonths ?? ''}"></label>
      </div></div><div class="cv-own-form-group"><h4>毎年かかる費用</h4><p>税・保険・整備費は必須。駐車場代は両候補とも入力した場合だけ加えます。</p><div class="vehicle-filter-controls">
        ${input('taxYen', '年間の税金（円）', costs.taxYen)}
        ${input('insuranceYen', '年間の保険（円）', costs.insuranceYen)}
        ${input('maintenanceYen', '年間の整備・車検（円）', costs.maintenanceYen)}
        ${input('parkingYen', '年間の駐車場代（円・任意）', costs.parkingYen, false)}
      </div></div><div class="cv-own-form-group"><h4>売却想定額</h4><p>同じ保有年数を全候補で入力すると、その期間の総費用を比較できます。</p><div class="vehicle-filter-controls">
        ${input('resale5Yen', '5年後の売却想定額（円・任意）', costs.resale5Yen, false)}
      </div><details class="cv-own-optional" ${[costs.resale3Yen,costs.resale7Yen,costs.resale10Yen].some(v=>v!=null) ? 'open' : ''}><summary>3・7・10年の費用も比べる</summary><div class="vehicle-filter-controls">
        ${input('resale3Yen', '3年後の売却想定額（円・任意）', costs.resale3Yen, false)}
        ${input('resale7Yen', '7年後の売却想定額（円・任意）', costs.resale7Yen, false)}
        ${input('resale10Yen', '10年後の売却想定額（円・任意）', costs.resale10Yen, false)}
      </div></details></div><p><a href="/parking-clearance.html?spec=${encodeURIComponent(item.key)}">この仕様の駐車条件を確認</a> ／ <a href="/used-car-condition-checklist.html?spec=${encodeURIComponent(item.key)}">現車チェック</a> ／ <a href="${item.spec.source}">メーカー諸元</a></p>${i < selected.length - 1 ? '<button type="button" data-own-next>次の候補の条件へ</button>' : ''}</fieldset></details>`
    }).join('') : '<p>比較リストに確認済み仕様を2～3台追加すると、年式とグレード別の入力欄が表示されます。</p>'
    selected.forEach((_, index) => {
      const rate = form.elements[`annualRatePercent${index}`]
      if (rate) rate.required = loanRateRequired(form.elements[`purchaseYen${index}`].value, form.elements[`downPaymentYen${index}`].value)
    })
    // Show the actual source-data limitation before any long monetary form.
    // Input values remain in the existing per-grade session state.
    const incompatible=selected.length>=2&&Boolean(eligibility)
    eligibilityNote.hidden=!incompatible
    eligibilityNote.textContent=incompatible?eligibility:''
    form.hidden=incompatible
    form.querySelector('button[type="submit"]').disabled = Boolean(filterWarning)||incompatible
    result.textContent = incompatible?'':eligibility || ''
    refreshProgress()
  }
  renderInputs()
  inputs.addEventListener('click', event => {
    const button = event.target.closest('[data-own-next]')
    if (!button) return
    const current = button.closest('.cv-own-candidate')
    const next = current?.nextElementSibling
    if (next?.matches('.cv-own-candidate')) {
      next.open = true
      next.querySelector('summary').focus({preventScroll: true})
      next.scrollIntoView({block:'start'})
    }
  })
  form.addEventListener('input', event => {
    result.textContent = ''
    const field = event.target
    if (!field.name) return
    const paymentInput = field.name.match(/^(purchaseYen|downPaymentYen)([0-2])$/)
    if (paymentInput) form.elements[`annualRatePercent${paymentInput[2]}`].required =
      loanRateRequired(form.elements[`purchaseYen${paymentInput[2]}`].value, form.elements[`downPaymentYen${paymentInput[2]}`].value)
    refreshProgress()
    const match = field.name.match(/^(purchaseYen|downPaymentYen|annualRatePercent|loanMonths|taxYen|insuranceYen|maintenanceYen|parkingYen|resale3Yen|resale5Yen|resale7Yen|resale10Yen)([0-2])$/)
    const key = match ? candidates()[Number(match[2])]?.key : null
    if (field.value === '') {
      if (key) removePlanningValue(match[1], storage(), key)
      else removePlanningValue(field.name, storage())
      return
    }
    if (!field.validity.valid) {
      if (key) removePlanningValue(match[1], storage(), key)
      else removePlanningValue(field.name, storage())
      return
    }
    if (['spaceLength', 'spaceWidth', 'limitHeight', 'sideMargin', 'distanceKm', 'yenPerLitre', 'purchaseBudgetMan'].includes(field.name)) {
      update({ [field.name]: Number(field.value) })
      return
    }
    if (!match) return
    if (!key) return
    if (match[1] === 'purchaseYen') update({ purchaseByGrade: { [key]: Number(field.value) } })
    else update({ costByGrade: { [key]: { ...(read().costByGrade?.[key] || {}), [match[1]]: Number(field.value) } } })
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      const selected = candidates()
      const eligibility = planningEligibility(selected, getFilterWarning())
      if (eligibility) throw new RangeError(eligibility)
      const periodYears = enteredOwnershipYears(selected.map((_, index) => Object.fromEntries(
        [3, 5, 7, 10].map(year => [year, form.elements[`resale${year}Yen${index}`].value]))))
      const parkingValues = selected.map((_, index) => form.elements[`parkingYen${index}`].value)
      const includeParkingCost = parkingValues.some(value => value !== '')
      if (includeParkingCost && parkingValues.some(value => value === '')) {
        throw new RangeError('駐車場代を含める場合は、全候補の年間額を入力してください。該当しない候補だけ明示的に0円を入力できます。')
      }
      const assumptions = selected.map((item, index) => ({ key: item.key, economy: item.spec.fuelEconomy, powertrain: item.spec.powertrain,
        purchaseYen: form.elements[`purchaseYen${index}`].value,
        downPaymentYen: form.elements[`downPaymentYen${index}`].value,
        annualRatePercent: form.elements[`annualRatePercent${index}`].value,
        loanMonths: form.elements[`loanMonths${index}`].value,
        taxYen: form.elements[`taxYen${index}`].value,
        insuranceYen: form.elements[`insuranceYen${index}`].value,
        maintenanceYen: form.elements[`maintenanceYen${index}`].value,
        parkingYen: form.elements[`parkingYen${index}`].value,
        resaleYen: Object.fromEntries(periodYears.map(year => [year, form.elements[`resale${year}Yen${index}`].value])) }))
      const estimate = compareOwnershipCosts({ candidates: assumptions, distanceKm: form.elements.distanceKm.value,
        yenPerLitre: form.elements.yenPerLitre.value, periodYears, includeParkingCost })
      result.replaceChildren()
      const header = document.createElement('p')
      header.textContent = `公式${estimate.cycle}モードの燃費に基づく試算。年間走行距離${yen(Number(form.elements.distanceKm.value))} km、燃料単価${yen(Number(form.elements.yenPerLitre.value))}円/L。`
      header.className = 'cv-own-context'
      result.append(header)
      renderOwnershipOverview(result, estimate.rows, selected)
      const breakdown = document.createElement('details')
      breakdown.className = 'cv-own-breakdown cv-ux-detail'
      breakdown.append(ownershipText('summary', '全期間の詳細・借入利息・月々の備えを見る'))
      const table = document.createElement('table')
      const scroll = document.createElement('div'); scroll.className = 'table-scroll'
      const heading = document.createElement('thead'); const headerRow = document.createElement('tr')
      for (const name of ['候補（対象仕様）', '年間燃料費', '年間費用計', ...periodYears.map(year => `${year}年`)]) { const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = name; headerRow.append(cell) }
      heading.append(headerRow); table.append(heading)
      const body = document.createElement('tbody')
      for (const [index, row] of estimate.rows.entries()) {
        const tr = document.createElement('tr')
        const item = selected[index]
        for (const text of [`候補${index + 1}：${item.car.vehicleName} ${item.spec.grade}（${item.spec.code}）`, `${yen(row.fuelYen)}円`, `${yen(row.annualYen)}円`, ...row.years.map(period => `${ownershipNetLabel(period.totalYen)}（借入利息${yen(period.loanInterestYen)}円${period.remainingLoanYen ? `・売却時残債${yen(period.remainingLoanYen)}円を精算` : ''}${period.saleCashGapYen ? `・売却額を全額充当しても${yen(period.saleCashGapYen)}円不足` : ''}）`)]) {
          const td = document.createElement('td'); td.textContent = text; tr.append(td)
        }
        body.append(tr)
      }
      table.append(body); scroll.append(table); breakdown.append(scroll)
      for (const [index, row] of estimate.rows.entries()) {
        const paragraph = document.createElement('p')
        paragraph.textContent = `${selected[index].car.vehicleName} ${selected[index].spec.grade}の返済：${ownershipPaymentSummary(row.years, assumptions[index].loanMonths)}`
        breakdown.append(paragraph)
        const allowance = document.createElement('p')
        allowance.textContent = `${selected[index].car.vehicleName} ${selected[index].spec.grade}の月々の備え：${ownershipMonthlyAllowance(row, assumptions[index].loanMonths)}`
        breakdown.append(allowance)
      }
      const paymentNote = document.createElement('p')
      paymentNote.textContent = '月々の備えは年額費用を12か月に均した家計上の目安です。税金・保険・整備・駐車場代の実際の支払月は異なります。頭金、売却時の残債精算・売却代金、返済の最終回差額は含みません。'
      breakdown.append(paymentNote)
      result.append(breakdown)
      const decision = document.createElement('section')
      const title = document.createElement('h4'); title.textContent = '同じ候補の予算・駐車寸法も確認'; decision.append(title)
      for (const [index, item] of selected.entries()) {
        const context = buyerDecisionContext(item.spec, {
          purchaseYen: assumptions[index].purchaseYen,
          purchaseBudgetMan: form.elements.purchaseBudgetMan.value,
          spaceLength: form.elements.spaceLength.value, spaceWidth: form.elements.spaceWidth.value,
          limitHeight: form.elements.limitHeight.value, sideMargin: form.elements.sideMargin.value,
        })
        const paragraph = document.createElement('p')
        paragraph.textContent = `${item.car.vehicleName} ${item.spec.grade}：${context.budgetText}。${context.parkingText}。`
        decision.append(paragraph)
      }
      result.append(decision)
      const note = document.createElement('p'); note.textContent = `頭金＋保有期間中の返済額＋売却時の残債精算＋保有年数分の燃料・税金・保険・整備費${includeParkingCost ? '・入力した駐車場代' : ''}－その年数の売却想定額。${includeParkingCost ? '駐車場代は全候補の入力額を含みます。' : '駐車場代は含めていません。'}不足額は総費用に含まれており、重ねて加算しません。借入元金と購入総額も重複して加算していません。将来の価格や実費を保証しません。`; result.append(note)
      // The submit button remains reachable; the explicit calculation takes
      // the user to the new result rather than leaving it below a long form.
      result.scrollIntoView?.({ block: 'start' })
      if(!reported){reported=true;try{track('use_multi_vehicle_ownership',{calculation_scope:'multi-car-total'})}catch{/* analytics must never block comparison */}}
    } catch (error) { result.textContent = error instanceof Error ? error.message : '入力値を確認してください' }
  })
  section.querySelector('[data-clear-assumptions]').addEventListener('click', () => {
    clearPlanningState(storage())
    clearPlanningInputs(form)
    refreshProgress()
    result.textContent = 'このタブの入力条件を消去しました。'
  })
  return { section, renderInputs }
}
