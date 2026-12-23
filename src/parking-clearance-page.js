import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './parking-clearance.css'
import { parkingClearance, parkingFootprintClearance, hasVerifiedFootprint, parkingUnequalSideMargins } from './parking-clearance.js'
import { verifiedVehicleRows, filterVerifiedVehicles } from './verified-vehicle-filter.js'
import { readPlanningState, updatePlanningState, removePlanningValue } from './vehicle-planning-state.js'
import { readJourneyCandidates, writeJourneyCandidates } from './vehicle-planning-state.js'
import { routeCandidatesForSpec } from './vehicle-selection-journey.js'
import { bindResultFreshness } from './calculation-freshness.js'
import { setSelectedVehicleDimensions, parkingPickerWindow } from './parking-vehicle-selection.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))

const form = document.querySelector('#parking-clearance-form')
const result = document.querySelector('#parking-clearance-result')
if (form && result) {
  const session = () => { try { return sessionStorage } catch { return null } }
  // A previous clearance belongs to the previous vehicle and parking inputs.
  // Never leave it visible after the visitor changes either side of the comparison.
  const invalidateResult = bindResultFreshness(form, result, '入力条件が変わりました。寸法の差を確認し直してください。')
  const saved = readPlanningState(session())
  for (const name of ['spaceLength', 'spaceWidth', 'limitHeight', 'sideMargin']) {
    if (saved[name] != null) form.elements[name].value = saved[name]
    form.elements[name].addEventListener('input', () => {
      if (form.elements[name].value === '') { removePlanningValue(name, session()); return }
      if (!form.elements[name].checkValidity()) { removePlanningValue(name, session()); return }
      if (form.elements[name].value !== '') {
        updatePlanningState({ [name]: Number(form.elements[name].value) }, session())
      }
    })
  }
  const picker = document.querySelector('#parking-verified-spec')
  const source = document.querySelector('#parking-spec-source')
  const rows = verifiedVehicleRows(cars)
  const verified = rows.filter(row => hasVerifiedFootprint(row.spec))
  const query = document.querySelector('#parking-spec-query')
  const count = document.querySelector('#parking-spec-count')
  // Search narrows the same verified data, not a reduced data set.
  // The initial select is bounded; the full matching list is opt-in.
  const requestedSpec = new URLSearchParams(location.search).get('spec')
  const expand = document.createElement('button')
  expand.type = 'button'
  expand.className = 'parking-expand-specs'
  expand.setAttribute('aria-controls', 'parking-verified-spec')
  count?.after(expand)
  let showAll = false
  function renderPicker(selected = picker.value) {
    const matching = query?.value.trim() ? filterVerifiedVehicles(verified, { vehicleQuery: query.value }) : verified
    const choices = parkingPickerWindow(verified, matching, selected, showAll)
    const options = document.createDocumentFragment()
    options.append(new Option('自分で入力する', ''))
    for (const row of choices.rows) options.append(new Option(`${row.key === choices.retainedKey ? '選択中：' : ''}${row.car.vehicleName} ${row.spec.grade}`, row.key))
    picker.replaceChildren(options)
    picker.value = choices.selectedKey
    if (count) count.textContent = `一致する仕様 ${choices.matchingCount.toLocaleString('ja-JP')} 件／全 ${verified.length.toLocaleString('ja-JP')} 件${choices.truncated ? `（先頭${choices.shownMatches}件を表示。検索で絞れます）` : ''}${choices.retainedKey ? '（選択中の仕様を保持）' : ''}${matching.length === 0 ? '。車名や型式を短くして再検索してください。' : ''}`
    expand.hidden = !choices.truncated
    expand.textContent = `一致する全${choices.matchingCount.toLocaleString('ja-JP')}件を表示`
  }
  expand.addEventListener('click', () => { showAll = true; renderPicker() })
  renderPicker(requestedSpec ?? '')
  query?.addEventListener('input', () => { showAll = false; renderPicker() })
  let chosen = null
  let journeyChoice = null
  const next = document.createElement('p')
  next.setAttribute('data-parking-next', '')
  result.after(next)
  function updateNext() {
    next.replaceChildren()
    if (!journeyChoice) return
    const keys = routeCandidatesForSpec(journeyChoice.key, readJourneyCandidates(rows, session()), rows)
    writeJourneyCandidates(keys, rows, session())
    const destinations = [
      [`/choose-two-vehicles.html?${new URLSearchParams({ candidates: keys.join(','), journey: 'return' })}`, keys.length > 1 ? 'この候補の総費用を比較' : '候補を追加して総費用を比較'],
      [`/used-car-estimate-compare.html?${new URLSearchParams({ spec: journeyChoice.key })}`, '見積・ローンの確認'],
      [`/used-car-condition-checklist.html?${new URLSearchParams({ spec: journeyChoice.key })}`, '先ほど選んだ年式・グレードの現車チェック'],
    ]
    for (const [index, [href, label]] of destinations.entries()) {
      if (index) next.append(' ／ ')
      const a = document.createElement('a'); a.href = href; a.textContent = label; next.append(a)
    }
  }
  picker.addEventListener('change', () => {
    invalidateResult()
    chosen = verified.find(row => row.key === picker.value) || null
    renderPicker()
    journeyChoice = chosen
    setSelectedVehicleDimensions(form.elements, chosen?.spec)
    if (!chosen) { source.textContent = '数値は手入力です。メーカーの対象年式・グレードの諸元表と照合してください。'; updateNext(); return }
    source.replaceChildren()
    source.append(`選択した仕様：${chosen.car.vehicleName} ${chosen.spec.grade}（${chosen.spec.code}）。車高：${Number.isSafeInteger(chosen.spec.height) ? `${chosen.spec.height.toLocaleString('ja-JP')} mm` : '未確認・高さ判定は保留'}。車両重量：${chosen.spec.weight == null ? '未確認' : `${chosen.spec.weight.toLocaleString('ja-JP')} kg`}。`)
    const a = document.createElement('a'); a.href = chosen.spec.source; a.rel = 'noopener noreferrer'; a.textContent = 'メーカー公表の対象諸元'; source.append(a)
    updateNext()
  })
  if (verified.some(row => row.key === requestedSpec)) {
    picker.value = requestedSpec
    picker.dispatchEvent(new Event('change'))
  }
  for (const name of ['carLength', 'carWidth', 'carHeight']) form.elements[name].addEventListener('input', () => {
    if (!chosen) return
    chosen = null
    picker.value = ''
    renderPicker()
    source.textContent = '外寸を手入力で変更しました。以下のリンクは先ほど選んだ年式・グレードを引き継ぎます。入力値はメーカー諸元ではないため購入する個体と照合してください。'
    updateNext()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      const values = Object.fromEntries(['carLength', 'carWidth', 'spaceLength', 'spaceWidth', 'limitHeight', 'sideMargin']
        .map(name => [name, form.elements[name].value.trim() === '' && name === 'limitHeight' ? 0 : Number(form.elements[name].value)]))
      if (Object.keys(values).some(name => form.elements[name].value.trim() === '' && name !== 'limitHeight')) throw new RangeError('空欄があります')
      const heightKnown = form.elements.carHeight.value.trim() !== ''
      const clearance = heightKnown ? parkingClearance({ ...values, carHeight: Number(form.elements.carHeight.value) })
        : parkingFootprintClearance(values)
      const preferred = form.elements.preferredSideMargin.value.trim(), opposite = form.elements.oppositeSideMargin.value.trim()
      const unequal = preferred === '' && opposite === '' ? null : (() => {
        if (preferred === '' || opposite === '') throw new RangeError('片側に広く余白を取る場合は左右両方を入力してください。不要なら両方空欄にします。')
        return parkingUnequalSideMargins({...values,preferredSideMargin:Number(preferred),oppositeSideMargin:Number(opposite)})
      })()
      const fmt = number => Number.isInteger(number) ? `${number.toLocaleString('ja-JP')} mm` : `${number.toLocaleString('ja-JP', { maximumFractionDigits: 1 })} mm`
      result.replaceChildren()
      const heading = document.createElement('h2'); heading.textContent = '寸法の差'; result.append(heading)
      const valuesGrid = document.createElement('div'); valuesGrid.className = 'heritage-dimension-values'; result.append(valuesGrid)
      for (const [label, value] of [['前後方向の差', clearance.lengthLeft], ['左右方向の差', clearance.widthLeft], ['中央に置いた場合の片側の差', clearance.eachSideIfCentered], ['高さ制限との差', heightKnown ? clearance.heightLeft : null]]) {
        const p = document.createElement('p')
        const title = document.createElement('span'); title.textContent = label + '：'
        const reading = document.createElement('strong')
        reading.textContent = !heightKnown && label === '高さ制限との差' ? '車高未確認のため判定保留' : value === null ? '高さ制限の入力なし' : fmt(value)
        if (value === null) p.dataset.reading = 'unknown'
        else if (value < 0) p.dataset.reading = 'negative'
        p.append(title, reading); valuesGrid.append(p)
      }
      const note = document.createElement('p')
      note.textContent = !heightKnown ? clearance.exceedsFootprint
        ? '確認済みの全長・全幅が駐車枠を超えています。車高は未確認です。'
        : clearance.meetsEnteredSideMarginIfCentered
          ? '確認済みの全長・全幅と余白は枠内です。車高は未確認のため、高さを含めた駐車可否は判定できません。'
          : '確認済みの全長・全幅では、左右中央置きでも入力した片側余白を確保できません。車高は未確認です。' :
        clearance.exceedsAnyLimit ? '入力した車両の外寸が、駐車枠または高さ制限を超えています。' :
        clearance.meetsEnteredSideMarginIfCentered ? '入力した外寸と余白では計算上の差があります。実際に駐車・乗降できるという判定ではありません。' :
          '左右中央置きの仮定でも、入力した片側余白を確保できません。'
      result.append(note)
      const weightNote = document.createElement('p')
      weightNote.textContent = chosen?.spec.weight != null ? `メーカー資料の車両重量は${chosen.spec.weight.toLocaleString('ja-JP')} kgです。機械式駐車場の重量制限と装着品を別に確認してください。` : '機械式駐車場の重量制限はこの寸法計算に含まれません。対象車両の車両重量を別に確認してください。'
      result.append(weightNote)
      if (unequal) {
        const h = document.createElement('h3'); h.textContent = '片側を広くする場合の幅だけの計算'; result.append(h)
        const p = document.createElement('p')
        p.textContent = `左右の希望余白を合計すると必要な幅は${fmt(unequal.requiredWidthMm)}。実測枠との差は${fmt(unequal.widthDifferenceMm)}で、${unequal.meetsBothInWidthOnly ? '幅の計算上は両方の希望余白を同時に取れます' : '両方の希望余白を同時に取るには幅が不足します'}。`
        result.append(p)
        const limits = document.createElement('p')
        const label = n=>n===null?'この条件では確保できません':fmt(n)
        limits.textContent = `反対側の希望余白を残した場合の広い側の最大値：${label(unequal.preferredSideMaxIfOppositeReservedMm)}。広い側の希望余白を残した場合の反対側の最大値：${label(unequal.oppositeSideMaxIfPreferredReservedMm)}。`
        result.append(limits)
        const safety = document.createElement('p')
        safety.textContent = '車体の全幅と長方形の実測枠だけの計算です。ミラー・柱・ドア開閉・切り返し・高さ・前後・重量は別条件で、実車の乗降や駐車可否を保証しません。'
        result.append(safety)
      }
    } catch (error) {
      result.replaceChildren()
      const p = document.createElement('p'); p.setAttribute('role', 'alert'); p.textContent = error instanceof Error ? error.message : '入力を確認してください'; result.append(p)
    }
  })
}
