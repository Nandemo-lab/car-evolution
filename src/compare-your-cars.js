import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './verified-vehicle-filter.css'
import './compare-workspace-vnext.css'
import './purchase-results-vnext.css'
import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { availableComparisonSpecs, comparableFuelEconomy, compareSelection, comparisonQuery, parseComparisonQuery } from './compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles, filterInputConflict, verifiedYearLimits, validGenerationPrefill, powertrainCategory, candidateComparisonFacts } from './verified-vehicle-filter.js'
import { addCandidate, alignSharedComparisonKeys, candidateShareQuery, comparisonChecklistLinks, exactComparisonKeys, resolvedComparisonKeys, selectCandidateKeys, shortlistFilterStatus, specJourneyLinks, saveCandidateList, restoreCandidateList, restoreCandidateListStatus, clearSavedCandidates, readJourneyFilters, writeJourneyFilters, sameTabJourneyReturn, verifiedResultPage, VERIFIED_RESULT_PAGE_SIZE } from './vehicle-selection-journey.js'
import { annualFuelComparison, fuelCostEligibility } from './vehicle-running-cost.js'
import { readPlanningState, updatePlanningState, removePlanningValue, readJourneyCandidates, writeJourneyCandidates } from './vehicle-planning-state.js'
import { mountBuyerPlanning, planningEligibility } from './buyer-planning-ui.js'
import { bindResultFreshness, syncCalculatedInput } from './calculation-freshness.js'
import { candidateFuelNote } from './candidate-fuel-note.js'
import { purchaseCandidateView } from './purchase-candidate-search.js'
import { chronologicalGenerationEntries } from './generation-order.js'
import { hasVerifiedFootprint } from './parking-clearance.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
const bySlug = new Map(cars.map(car => [car.slug, car]))
const safe = value => escapeText(String(value ?? ''))
const local = () => { try { return localStorage } catch { return null } }
const session = () => { try { return sessionStorage } catch { return null } }

const form = document.querySelector('#custom-compare')
if (form) {
  const result = document.querySelector('#custom-compare-result')
  const editor = document.querySelector('#cv-compare-editor')
  const purchaseSection = document.querySelector('#verified-vehicle-finder')
  const revealEditor = () => { if (editor) editor.open = true }
  const swap = document.querySelector('#swap-comparison')
  const selectors = ['left', 'right'].map(side => {
    const generation = form.elements[`${side}Generation`]
    const label = document.createElement('label')
    label.textContent = '確認済み仕様 '
    const spec = document.createElement('select')
    spec.name = `${side}Spec`
    label.append(spec)
    generation.closest('label').after(label)
    label.hidden = true
    // Show the exact existing generation visual next to its selector. No
    // generated image, fallback specification, or inferred year is introduced.
    const preview = document.createElement('figure')
    preview.className = 'cv-selection-preview'
    preview.hidden = true
    const image = document.createElement('img')
    image.alt = ''
    image.decoding = 'async'
    const caption = document.createElement('figcaption')
    preview.append(image, caption)
    generation.closest('fieldset').querySelector('legend').after(preview)
    return { car: form.elements[`${side}Car`], generation, spec, label, preview, image, caption }
  })
  function populateSpecs({ car, generation, spec, label, preview, image, caption }) {
    const variants = generation.value === '' ? [] : availableComparisonSpecs(car.value, Number(generation.value))
    spec.replaceChildren(...variants.map(item => new Option(item.grade, item.id)))
    label.hidden = variants.length < 2
    const selected = generation.value === '' ? null : bySlug.get(car.value)?.generations[Number(generation.value)]
    preview.hidden = !selected?.image
    if (selected?.image) {
      if (image.getAttribute('src') !== selected.image) image.src = selected.image
      image.alt = `${bySlug.get(car.value).vehicleName} ${selected.title}の制作画像`
      caption.textContent = `${selected.era} ${selected.title} ・ ${selected.period}`
    } else { image.removeAttribute('src'); caption.textContent = '' }
  }
  function populateGenerations(pair) {
    const { car, generation } = pair
    const selected = bySlug.get(car.value)
    generation.replaceChildren(new Option(selected ? '世代を選ぶ' : '先に車種を選ぶ', ''))
    generation.disabled = !selected
    for (const { index, generation: item } of chronologicalGenerationEntries(selected?.generations || [])) {
      generation.add(new Option(`${item.era} ${item.title}（${item.period}）`, String(index)))
    }
    populateSpecs(pair)
  }
  for (const pair of selectors) {
    pair.car.add(new Option('車種を選ぶ', ''))
    for (const car of cars) pair.car.add(new Option(`${car.brand || car.maker} ${car.vehicleName}`, car.slug))
    populateGenerations(pair)
    pair.car.addEventListener('change', () => { populateGenerations(pair); clearResult() })
    pair.generation.addEventListener('change', () => { populateSpecs(pair); clearResult() })
    pair.spec.addEventListener('change', clearResult)
  }

  // Build the catalog once. Row keys are stable for this page lifetime.
  // Candidate reads should not repeatedly scan the thousands of grade rows.
  const verifiedRows = verifiedVehicleRows(cars)
  const verifiedByKey = new Map(verifiedRows.map(row => [row.key, row]))
  const yearLimits = verifiedYearLimits(verifiedRows)
  const powertrainOptions = ['ガソリン', 'ハイブリッド', 'プラグインハイブリッド', 'ディーゼル', '電気自動車']
    .filter(category => verifiedRows.some(row => powertrainCategory(row.spec.powertrain) === category))
  const initial = parseComparisonQuery(location.search, cars)
  const incoming = new URLSearchParams(location.search)
  const hasSharedCandidates = incoming.has('candidates')
  const exactInitial = exactComparisonKeys(initial, verifiedRows)
  let candidateKeys = hasSharedCandidates ? selectCandidateKeys(incoming.get('candidates'), verifiedRows)
    : exactInitial.length ? exactInitial : readJourneyCandidates(verifiedRows, session()) ?? restoreCandidateList(verifiedRows, local())
  const rejectedSharedCandidates = hasSharedCandidates && !candidateKeys.length && Boolean(incoming.get('candidates'))
  const sharedAlignment = hasSharedCandidates && exactInitial.length
    ? alignSharedComparisonKeys(candidateKeys, exactInitial, verifiedRows) : { keys: candidateKeys, changed: false }
  candidateKeys = sharedAlignment.keys
  const finder = document.createElement('details')
  finder.className = 'comparison-notebook'
  // Search remains closed for a confirmed shortlist; no unrelated catalog dump.
  if (location.hash === '#verified-vehicle-finder' && !candidateKeys.length) finder.open = true
  finder.innerHTML = `<summary>購入候補を探す</summary>
    <p class="cv-catalog-note">メーカー公表の確認済み仕様から探します。掲載車種の全仕様を網羅していません。未確認の値を条件に合うものとはみなしません。絞り込み条件はこのタブ内で引き継ぎます。</p>
    <div class="vehicle-filter-controls">
      <label>車名・型式・世代・グレード <input name="vehicleQuery" type="search" autocomplete="off" placeholder="例：ヴォクシー ZRR80W"></label>
      <details class="cv-ux-advanced"><summary>条件で絞り込む（メーカー・定員・寸法など）</summary><label>メーカー <select name="maker"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.car.brand || row.car.maker))].sort().map(value => `<option>${safe(value)}</option>`).join('')}</select></label>
      <label>乗車定員 <select name="seats"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.spec.seats).filter(Number.isInteger))].sort((a, b) => a - b).map(value => `<option value="${value}">${value}人</option>`).join('')}</select></label>
      <label>駆動方式 <select name="drive"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.spec.drive).filter(Boolean))].sort().map(value => `<option>${safe(value)}</option>`).join('')}</select></label>
      <label>動力方式 <select name="powertrain"><option value="">指定なし</option>${powertrainOptions.map(category => `<option>${category}</option>`).join('')}</select></label>
      <label>発売年以降 <input name="yearMin" type="number" min="${yearLimits.min}" max="${yearLimits.max}" inputmode="numeric" placeholder="例：2020"></label>
      <label>発売年以前 <input name="yearMax" type="number" min="${yearLimits.min}" max="${yearLimits.max}" inputmode="numeric" placeholder="例：2024"></label>
      <label>全長の上限（mm） <input name="lengthMax" type="number" min="2000" max="7000" inputmode="numeric" placeholder="例：4700"></label>
      <label>全幅の上限（mm） <input name="widthMax" type="number" min="1200" max="2600" inputmode="numeric" placeholder="例：1800"></label>
      <label>全高の上限（mm） <input name="heightMax" type="number" min="1100" max="3500" inputmode="numeric" placeholder="例：1900"></label>
      <label>最小回転半径の上限（m） <input name="turningRadiusMax" type="number" min="3" max="9" step="0.1" inputmode="decimal" placeholder="例：5.5"></label>
      <label>燃費の測定方式 <select name="fuelCycle"><option value="">指定なし</option><option value="WLTC">WLTC公表値</option><option value="JC08">JC08公表値</option><option value="10・15">旧10・15公表値</option></select></label>
      <label><input name="slidingDoors" type="checkbox"> スライドドアを公式資料で確認済み</label></details>
    </div><p data-shared-candidates-status role="status" aria-live="polite"></p><div data-verified-candidates aria-live="polite"><p>条件を入力すると候補が表示されます。</p></div>
    <section class="candidate-shortlist cv-selected-shortlist" aria-label="比較候補"><h3>選んだ車（最大3台）</h3><div data-candidate-list aria-live="polite"></div><details class="cv-ux-detail"><summary>候補の保存・復元</summary><p>「端末に保存」を押すと公開済み仕様のキーだけをこの端末に保存します。保存候補はいつでも復元・消去できます。金額と駐車条件は共有URLに入りません。</p><button type="button" data-save-candidates>候補を端末に保存</button> <button type="button" data-restore-candidates>保存候補を復元</button> <button type="button" data-clear-candidates>保存候補を消去</button><p data-save-status role="status" aria-live="polite"></p></details></section>`
  const shortlist = finder.querySelector('.candidate-shortlist')
  const sharedStatus = finder.querySelector('[data-shared-candidates-status]')
  shortlist.prepend(sharedStatus)
  purchaseSection.append(shortlist, finder)
  const searchAction = document.createElement('button')
  searchAction.type = 'button'
  searchAction.className = 'cv-open-catalog'
  searchAction.textContent = '車両・グレードを追加・検索'
  searchAction.addEventListener('click', () => { finder.open = true; finder.scrollIntoView({ block: 'start' }); finder.querySelector('[name=vehicleQuery]').focus({ preventScroll: true }) })
  shortlist.append(searchAction)
  const modeLinks = [...document.querySelectorAll('[data-compare-mode]')]
  let purchaseMode = false
  let modeReady = false
  let includeUnavailable = false
  function setMode(purchase) {
    const changed = purchaseMode !== Boolean(purchase)
    purchaseMode = Boolean(purchase)
    finder.dataset.candidateMode = purchaseMode ? 'purchase' : 'visual'
    for (const link of modeLinks) {
      if ((link.dataset.compareMode === 'purchase') === purchase) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
    if (changed && modeReady) {
      visibleCandidateCount = catalogPageSize
      includeUnavailable = false
      renderCandidates()
    }
  }
  // The isolated stage shell may navigate without changing the hash.
  // All navigation paths use the same native mode/eligibility rendering.
  document.addEventListener('cv-purchase-mode', event => setMode(Boolean(event.detail?.purchase)))
  setMode(['#verified-vehicle-finder', '#buyer-planning'].includes(location.hash))
  for (const link of modeLinks) link.addEventListener('click', () => {
    const purchase = link.dataset.compareMode === 'purchase'
    setMode(purchase)
    if (!purchase) revealEditor()
  })
  const revealFinder = () => {
    if (location.hash === '#custom-compare') { revealEditor(); setMode(false) }
    if (['#verified-vehicle-finder', '#buyer-planning'].includes(location.hash)) {
      setMode(true)
      if (!candidateKeys.length) finder.open = true
    }
  }
  window.addEventListener('hashchange', revealFinder)
  revealFinder()
  const filterControls = finder.querySelector('.vehicle-filter-controls')
  const candidateResults = finder.querySelector('[data-verified-candidates]')
  const catalogProgress = document.createElement('div')
  catalogProgress.className='cv-catalog-progress'
  catalogProgress.setAttribute('aria-label','購入候補の選択状況')
  candidateResults.before(catalogProgress)
  // The registry remains complete. Render only 12 matching specifications at
  // a time; the existing load-more mechanism still reaches every match.
  const catalogPageSize = Math.min(12, VERIFIED_RESULT_PAGE_SIZE)
  let visibleCandidateCount = catalogPageSize
  let browseAllRequested = false
  const candidateList = shortlist.querySelector('[data-candidate-list]')
  if (rejectedSharedCandidates || sharedAlignment.changed) {
    sharedStatus.textContent = rejectedSharedCandidates && !sharedAlignment.changed
      ? '共有URLの候補に公開済みの仕様が見つかりません。候補を改めて選んでください。'
      : '共有URLの候補と比較中の仕様が一致しなかったため、比較中の確認済み2仕様を候補の先頭に揃えました。'
  }
  let activeFilterWarning = null
  const planning = mountBuyerPlanning(finder, verifiedRows, () => candidateKeys, () => activeFilterWarning, trackEvent)
  if ('IntersectionObserver' in window) {
    const ownershipResult = planning.section.querySelector('[data-planning-result]')
    const fuelObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute('data-cv-on-screen', entry.isIntersecting && entry.boundingClientRect.height > 0)
    })
    fuelObserver.observe(ownershipResult)
  }

  const revealOwnership = () => { if (location.hash === '#buyer-planning') { planning.section.open = true; requestAnimationFrame(() => planning.section.scrollIntoView({ block: 'start' })) } }
  window.addEventListener('hashchange', revealOwnership)
  revealOwnership()
  planning.section.addEventListener('input', event => {
    const field = event.target
    const fuelForm = result.querySelector('[data-fuel-planning]')
    if (!fuelForm) return
    const fuelOutput = result.querySelector('[data-fuel-result]')
    const staleFuel = '入力条件が変わりました。燃料費を計算し直してください。'
    if (['distanceKm', 'yenPerLitre'].includes(field.name)) {
      syncCalculatedInput(fuelForm.elements[field.name], field.value, fuelOutput, 'p', staleFuel)
    }
    const match = field.name?.match(/^purchaseYen([0-2])$/)
    if (match) {
      const key = candidateKeys[Number(match[1])]
      const selection = selectedVehicles()
      selection.forEach((item, index) => {
        if (`${item.car?.slug}:${item.index}:${item.specId}` === key) {
          syncCalculatedInput(fuelForm.elements[index === 0 ? 'leftPriceYen' : 'rightPriceYen'], field.value,
            fuelOutput, 'p', staleFuel)
        }
      })
    }
  })
  const selectedFilters = () => Object.fromEntries([...filterControls.querySelectorAll('select,input')]
    .map(input => [input.name, input.type === 'checkbox' ? input.checked : input.value]))
  const sharedQuery = selection => candidateShareQuery(candidateKeys, verifiedRows, selectedFilters(), selection ? comparisonQuery(...selection) : '')
  function threeGradeSummary(selected) {
    if (selected.length < 2) return ''
    const { commonFuelCycle } = candidateComparisonFacts(selected.map(item => item.key), verifiedRows)
    const columns = selected.map(item => `<th scope="col">${safe(item.car.vehicleName)}<br>${safe(item.spec.grade)}</th>`).join('')
    const row = (label, read) => `<tr><th scope="row">${label}</th>${selected.map(item => `<td>${safe(read(item.spec) ?? '未確認')}</td>`).join('')}</tr>`
    const mm = value => Number.isFinite(value) ? `${value} mm` : null
    const fuel = spec => Number.isFinite(spec.fuelEconomy?.kmPerL) && ['WLTC', 'JC08', '10・15'].includes(spec.fuelEconomy?.cycle)
      ? `${spec.fuelEconomy.kmPerL} km/L（${spec.fuelEconomy.cycle}）` : null
    return `<div class="guide-table-wrap"><table class="guide-table"><caption>比較リストの確認済みグレード ${selected.length}台</caption><thead><tr><th scope="col">確認項目</th>${columns}</tr></thead><tbody>
      ${row('型式', spec => spec.code)}${row('全長', spec => mm(spec.length))}${row('全幅', spec => mm(spec.width))}${row('全高', spec => mm(spec.height))}
      ${row('最小回転半径', spec => Number.isFinite(spec.turningRadius) ? `${spec.turningRadius} m` : null)}${row('定員', spec => Number.isInteger(spec.seats) ? `${spec.seats}人` : null)}
      ${row('駆動', spec => spec.drive)}${row('動力', spec => spec.powertrain)}${row('公表燃費', fuel)}</tbody></table></div>
      <p>${safe(candidateFuelNote(selected.map(item => item.spec), commonFuelCycle))} 燃料種・実燃費・年間走行距離・単価は、次の費用計算で個別に確認してください。未確認項目は推定していません。</p>`
  }
  function updateCandidateList(filteredRows = verifiedRows) {
    writeJourneyCandidates(candidateKeys, verifiedRows, session())
    const selected = candidateKeys.map(key => verifiedByKey.get(key)).filter(Boolean)
    const filters = selectedFilters()
    // In purchase mode a search word finds the next candidate (VOXY → NOAH
    // is normal). It does not invalidate a deliberately shortlisted vehicle.
    // The detailed filters still apply to both the search and the shortlist.
    const selectionFilters = { ...filters, vehicleQuery: '' }
    const selectionRows = purchaseMode && filters.vehicleQuery
      ? Object.values(selectionFilters).some(Boolean) ? filterVerifiedVehicles(verifiedRows, selectionFilters) : verifiedRows
      : filteredRows
    const filterStatus = shortlistFilterStatus(candidateKeys, verifiedRows, selectionRows)
    activeFilterWarning = filterInputConflict(filters, yearLimits) || (filterStatus.outside.length
      ? '検索条件から外れた候補があります。条件を見直すか候補を入れ替えてから保有費を比較してください。' : null)
    const eligibility=planningEligibility(selected, activeFilterWarning)
    catalogProgress.toggleAttribute('data-ready', selected.length>=2&&!eligibility)
    catalogProgress.replaceChildren()
    const count=document.createElement('span')
    count.textContent='選択中 '+selected.length+'/3 台'
    count.setAttribute('role','status')
    catalogProgress.append(count)
    if(selected.length>=2&&!eligibility){
      const next=document.createElement('a')
      next.href='#buyer-planning';next.textContent='保有費の入力へ進む'
      next.addEventListener('click',()=>{finder.open=false;planning.section.open=true;setMode(true)})
      catalogProgress.append(next)
    }else if(selected.length>=2&&eligibility){
      const warning=document.createElement('p');warning.textContent=eligibility;catalogProgress.append(warning)
    }
    const filterNote = filterStatus.outside.length
      ? `<p role="status">現在の絞り込みと一致する候補は${filterStatus.matching}/${filterStatus.total}台です。一致しない候補は保存されていますが、条件を見直してから比較してください。</p>` : ''
    candidateList.innerHTML = selected.length ? `<ol>${selected.map(item => {
      const links = specJourneyLinks(item.key, verifiedRows)
      return `<li><strong>${safe(item.car.vehicleName)} ${safe(item.generation.title)}｜${safe(item.spec.grade)}</strong>
        <span>${safe(item.spec.code)}・${safe(item.spec.drive || '駆動未確認')}</span>
        <button class="cv-candidate-remove" type="button" data-list-remove="${safe(item.key)}">外す</button>
        <details class="cv-candidate-extra"><summary>個別の確認・外観比較</summary>
        <div><button type="button" data-list-key="${safe(item.key)}" data-list-side="0">左に選ぶ</button><button type="button" data-list-key="${safe(item.key)}" data-list-side="1">右に選ぶ</button></div>
        <p><a href="${safe(links.parking)}">この仕様で駐車枠を確認</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(item.key)}">見積・ローン</a> ／ <a href="${safe(links.checklist)}">現車チェック</a> ／ <a href="${safe(links.detail)}">歴代・関連記事</a></p></details></li>`
    }).join('')}</ol>${filterNote}${selected.length >= 2 && !eligibility ? '<a class="cv-direct-planning" href="#buyer-planning">保有費の条件を入力する</a>' : ''}${selected.length >= 2 ? `<details class="cv-ux-detail"><summary>${selected.length}台の諸元表</summary>${threeGradeSummary(selected)}</details>` : ''}<button class="cv-native-compare" type="button" data-compare-shortlist ${selected.length < 2 || filterStatus.outside.length ? 'disabled' : ''}>${selected.length === 3 ? '先頭2台を詳しく比較' : '選んだ車の違いを見る'}</button><p class="cv-share-candidate-note"><a data-share-candidates href="${safe(sharedQuery())}">候補をURLで共有</a>。検索語と入力金額は共有URLに含めません。${selected.length===3 ? '詳しい外観比較では先頭2台を表示します。費用試算は3台。' : ''}</p>`
      : '<p>候補はまだありません。絞り込み結果から追加してください。</p>'
    planning.renderInputs()
  }
  function selectVerifiedRow(item, side) {
    const pair = selectors[side]
    if (!item || !pair) return
    pair.car.value = item.car.slug
    populateGenerations(pair)
    pair.generation.value = String(item.index)
    populateSpecs(pair)
    pair.spec.value = item.spec.id
    revealEditor()
    setMode(false)
    clearResult()
  }
  function renderCandidates() {
    const filters = selectedFilters()
    const conflict = filterInputConflict(filters, yearLimits)
    const hasFilters = Object.values(filters).some(value => Boolean(value))
    if (!hasFilters && !browseAllRequested && !conflict) {
      candidateResults.innerHTML = `<p>${purchaseMode ? '車名や型式から保有費を試算できる候補を探せます。' : '車名や型式を入力すると、対象の仕様を表示します。'}</p><button type="button" data-browse-all-verified>すべての確認済み仕様から探す</button>`
      updateCandidateList(verifiedRows)
      return
    }
    const candidates = conflict ? [] : hasFilters ? filterVerifiedVehicles(verifiedRows, filters) : verifiedRows
    if (conflict || !candidates.length) {
      candidateResults.innerHTML = conflict ? `<p>${safe(conflict)}</p>` : '<p>確認済みの対象仕様はありません。未確認の値を満たす車とみなさず除外しています。条件を一つ外すか、車種ページの公式諸元を確認してください。</p>'
      updateCandidateList(candidates)
      return
    }
    const selected = candidateKeys.map(key => verifiedByKey.get(key)).filter(Boolean)
    let view = purchaseCandidateView(candidates, selected, { purchase: purchaseMode, includeUnavailable })
    if (purchaseMode && includeUnavailable && !view.unavailableCount) {
      includeUnavailable = false
      view = purchaseCandidateView(candidates, selected, { purchase: true })
    }
    const { items, availableCount, unavailableCount, selectedReason } = view
    const { visible, remaining } = verifiedResultPage(items, visibleCandidateCount)
    const summary = purchaseMode
      ? `<p class="cv-catalog-count"><strong>${availableCount}件</strong>の費用試算に対応する仕様。${selected.length && !selectedReason ? '選んだ候補と燃料・測定方式が一致する仕様を表示します。' : '新しい確認済み年式から表示します。'}</p>
        ${selectedReason ? '<p role="status">既選択の候補は現在の費用試算に対応していません。候補を外すか入れ替えてください。下には単体で試算可能な交換候補を表示しています。</p>' : ''}
        ${unavailableCount ? `<button type="button" data-toggle-unavailable aria-expanded="${includeUnavailable}">${includeUnavailable ? '試算できる仕様に戻る' : `試算対象外・不一致${unavailableCount}件を見る`}</button>` : ''}`
      : `<p>${candidates.length}件の確認済み仕様。</p>`
    candidateResults.innerHTML = summary + (visible.length ? `<ul>${visible.map(({ row: item, ownReason, reason }) => {
      const selectedAlready = candidateKeys.includes(item.key)
      const unavailable = purchaseMode && reason
      const status = purchaseMode ? reason ? `試算対象外・不一致：${reason}` : '保有費試算に対応'
        : ownReason ? `保有費試算は対象外：${ownReason}` : '保有費試算に対応（同じ測定方式の候補と比較）'
      return `<li${(purchaseMode ? reason : ownReason) ? ' data-cost-unavailable' : ' data-cost-available'}><div class="cv-catalog-spec"><strong>${safe(item.car.vehicleName)} ${safe(item.generation.title)}</strong><span>${safe(item.spec.grade)}（${safe(item.spec.code)}）</span><small class="cv-catalog-eligibility">${safe(status)}</small></div><div class="cv-catalog-actions"><button type="button" data-verified-add="${safe(item.key)}" ${selectedAlready || candidateKeys.length >= 3 || unavailable ? 'disabled' : ''}>${selectedAlready ? '追加済み' : candidateKeys.length >= 3 ? '3台選択中' : unavailable ? '費用比較は不可' : '候補に追加'}</button><a href="${safe(item.spec.source)}" rel="noopener noreferrer">公式諸元</a><details class="cv-catalog-extra"><summary>外観比較に使う</summary><button type="button" data-verified-key="${safe(item.key)}" data-verified-side="0">左に選ぶ</button><button type="button" data-verified-key="${safe(item.key)}" data-verified-side="1">右に選ぶ</button></details></div></li>`
    }).join('')}</ul>${remaining ? `<button type="button" data-show-more-verified>次の${Math.min(remaining, catalogPageSize)}件を表示（残り${remaining}件）</button>` : ''}` : '<p>選択した条件では費用試算に対応する仕様がありません。条件・候補を見直すか、対象外の仕様も表示して確認してください。</p>')
    updateCandidateList(candidates)
  }
  let lastFilterSnapshot = ''
  function onFilterInput(event) {
    if (event?.isComposing) return
    const nextFilters = selectedFilters()
    const snapshot = JSON.stringify(nextFilters)
    if (snapshot === lastFilterSnapshot) return
    lastFilterSnapshot = snapshot
    visibleCandidateCount = catalogPageSize
    browseAllRequested = false
    includeUnavailable = false
    writeJourneyFilters(nextFilters, session())
    // Results computed under old conditions cannot remain beside the new
    // matching count. Keep the shortlist itself so the user can revise it.
    clearResult()
    renderCandidates()
  }
  filterControls.addEventListener('input', onFilterInput)
  filterControls.addEventListener('compositionend', onFilterInput)
  candidateResults.addEventListener('click', event => {
    if (event.target.closest('button[data-toggle-unavailable]')) {
      includeUnavailable = !includeUnavailable
      visibleCandidateCount = catalogPageSize
      renderCandidates()
      // Keep the toggle focused after its DOM was refreshed.
      candidateResults.querySelector('[data-toggle-unavailable]')?.focus({ preventScroll: true })
      return
    }
    if (event.target.closest('button[data-browse-all-verified]')) { browseAllRequested = true; renderCandidates(); return }
    if (event.target.closest('button[data-show-more-verified]')) {
      visibleCandidateCount += catalogPageSize
      renderCandidates()
      return
    }
    const add = event.target.closest('button[data-verified-add]')
    if (add && !add.disabled) {
      const before = candidateKeys.length
      candidateKeys = addCandidate(candidateKeys, add.dataset.verifiedAdd, verifiedRows)
      if (candidateKeys.length > before) trackEvent('add_vehicle_candidate', { candidate_count: candidateKeys.length })
      renderCandidates()
      return
    }
    const button = event.target.closest('button[data-verified-key]')
    if (!button) return
    const item = verifiedByKey.get(button.dataset.verifiedKey)
    selectVerifiedRow(item, Number(button.dataset.verifiedSide))
    form.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
  candidateList.addEventListener('click', event => {
    if (event.target.closest('a[data-share-candidates]')) {
      trackEvent('share_vehicle_candidates', { candidate_count: candidateKeys.length })
      return
    }
    const route = event.target.closest('a[href]')
    if (route) {
      const step = { '/parking-clearance.html': 'parking', '/used-car-estimate-compare.html': 'offer-loan',
        '/used-car-condition-checklist.html': 'condition-check' }[route.pathname]
      if (step && route.origin === location.origin) trackEvent('open_vehicle_purchase_step', {
        source: 'candidate-list', step, candidate_count: candidateKeys.length,
      })
      return
    }
    const remove = event.target.closest('button[data-list-remove]')
    if (remove) { candidateKeys = candidateKeys.filter(key => key !== remove.dataset.listRemove); trackEvent('remove_vehicle_candidate', { candidate_count: candidateKeys.length }); renderCandidates(); return }
    const select = event.target.closest('button[data-list-key]')
    if (select) {
      selectVerifiedRow(verifiedByKey.get(select.dataset.listKey), Number(select.dataset.listSide))
      form.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      return
    }
    if (event.target.closest('button[data-compare-shortlist]') && candidateKeys.length >= 2) {
      candidateKeys.slice(0, 2).forEach((key, index) => selectVerifiedRow(verifiedByKey.get(key), index))
      trackEvent('compare_vehicle_candidates', { candidate_count: candidateKeys.length })
      form.requestSubmit()
      result.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
  })
  shortlist.querySelector('[data-save-candidates]').addEventListener('click', () => {
    const saved = saveCandidateList(candidateKeys, verifiedRows, local())
    if (saved) trackEvent('save_vehicle_candidates', { candidate_count: candidateKeys.length })
    shortlist.querySelector('[data-save-status]').textContent = saved
      ? '現在の候補をこの端末に保存しました。' : '候補がないか、この端末では保存機能を利用できません。'
  })
  shortlist.querySelector('[data-restore-candidates]').addEventListener('click', () => {
    const { keys: restored, removed } = restoreCandidateListStatus(verifiedRows, local())
    if (restored.length) {
      candidateKeys = restored
      renderCandidates()
    }
    shortlist.querySelector('[data-save-status]').textContent = restored.length
      ? `${restored.length}台の確認済み候補を復元しました。${removed ? `以前の候補${removed}台は現在の公開対象外のため復元していません。保存データは変更していません。` : ''}現在の検索条件との一致も確認してください。`
      : removed ? `以前の候補${removed}台は現在の公開対象外のため復元できません。現在の比較候補と保存データは変更していません。`
        : '復元できる保存候補はありません。現在の比較候補はそのままです。'
  })
  shortlist.querySelector('[data-clear-candidates]').addEventListener('click', () => {
    const cleared = clearSavedCandidates(local())
    shortlist.querySelector('[data-save-status]').textContent = cleared
      ? '端末の保存候補を消去しました。現在の比較候補はこのタブに残ります。' : '端末への保存を利用できません。'
  })
  const sharedFilters = ['maker', 'seats', 'drive', 'powertrain', 'yearMin', 'yearMax', 'lengthMax', 'widthMax', 'heightMax', 'turningRadiusMax', 'fuelCycle', 'slidingDoors']
  // A shared shortlist is a fresh set of choices. Never mix another tab's
  // private search words or old filters into a link opened from an article.
  const savedCandidates = readJourneyCandidates(verifiedRows, session())
  const returningFromTool = hasSharedCandidates && sameTabJourneyReturn(
    incoming.get('candidates'), verifiedRows, savedCandidates, incoming.get('journey'))
  // The URL intentionally omits search words. A reload of this tab's own
  // shortlist should still recover its private word, but a newly opened
  // shared URL must not inherit a previous visitor choice from this tab.
  const ownReload = hasSharedCandidates && candidateKeys.length > 0 && savedCandidates?.join(',') === candidateKeys.join(',') &&
    performance.getEntriesByType('navigation')[0]?.type === 'reload'
  const urlControlsSession = (hasSharedCandidates && !returningFromTool) || incoming.has('vehicleQuery') || sharedFilters.some(name => incoming.has(name))
  const restoredFilters = urlControlsSession
    ? ownReload ? { vehicleQuery: readJourneyFilters(session()).vehicleQuery } : {}
    : readJourneyFilters(session())
  for (const input of filterControls.querySelectorAll('select,input')) {
    const value = incoming.has(input.name) ? incoming.get(input.name) : restoredFilters[input.name]
    if (value == null) continue
    if (input.type === 'checkbox') input.checked = value === '1' || value === true
    else {
      input.value = value
      if (!input.checkValidity() || input.tagName === 'SELECT' && ![...input.options].some(option => option.value === value)) input.value = ''
    }
  }
  writeJourneyFilters(selectedFilters(), session())
  lastFilterSnapshot = JSON.stringify(selectedFilters())
  const hasIncomingFilters = [...filterControls.querySelectorAll('select,input')].some(input => input.type === 'checkbox' ? input.checked : Boolean(input.value))
  if (rejectedSharedCandidates || hasIncomingFilters && !initial) finder.open = true
  modeReady = true
  renderCandidates()
  // A direct purchase link from a vehicle generation must land on the
  // prefiltered catalogue rather than an unrelated image-compare form.
  if (location.hash === '#verified-vehicle-finder' && incoming.has('vehicleQuery')) {
    finder.open = true
    setMode(true)
    requestAnimationFrame(() => purchaseSection.scrollIntoView({ block: 'start' }))
  }

  function clearResult() {
    result.innerHTML = '<h2>比較結果</h2><p>2台を選んで比較してください。</p>'
    editor?.querySelector('summary')?.replaceChildren('比較する2台を選ぶ')
  }

  function selectedVehicles() {
    return selectors.map(({ car, generation, spec }) => {
      const selected = bySlug.get(car.value)
      const index = generation.value === '' ? -1 : Number(generation.value)
      return { car: selected, generation: selected?.generations[index], index, specId: spec.value || undefined }
    })
  }

  function render(selection, userAction = false) {
    const compared = compareSelection(...selection)
    if (!compared) { result.innerHTML = '<h2>比較結果</h2><p>異なる2台または別の世代を選んでください。</p>'; return }
    if (userAction) {
      const exact = exactComparisonKeys(selection, verifiedRows)
      if (exact.length) {
        candidateKeys = [...exact, ...candidateKeys.filter(key => !exact.includes(key))].slice(0, 3)
        renderCandidates()
      }
    }
    const row = (label, values) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`
    const dimension = (item, key) => item.spec?.[key] != null ? `${item.spec[key].toLocaleString('ja-JP')} mm` : '未確認'
    const numericDifference = (key, unit = 'mm') => {
      const values = compared.map(item => item.spec?.[key])
      if (values.some(value => value == null)) return '両車の同一条件の諸元がそろっていません'
      const difference = Math.abs(values[0] - values[1])
      const formatted = unit === 'm' ? difference.toFixed(1) : difference.toLocaleString('ja-JP')
      return difference === 0 ? '同じ数値' : `${values[0] > values[1] ? '左' : '右'}が${formatted} ${unit}大きい`
    }
    const visualRows = [
      ['全長', 'length', 'mm'], ['全幅', 'width', 'mm'], ['全高', 'height', 'mm'],
      ['ホイールベース', 'wheelbase', 'mm'], ['最小回転半径', 'turningRadius', 'm'], ['車両重量', 'weight', 'kg'],
    ].flatMap(([label, key, unit]) => {
      const values = compared.map(item => item.spec?.[key])
      if (values.some(value => !Number.isFinite(value))) return []
      const max = Math.max(...values)
      return [`<li><strong>${label}：${safe(numericDifference(key, unit))}</strong><div class="size-bars">${values.map((value, index) => `<div><span>${index === 0 ? '左' : '右'} ${value.toLocaleString('ja-JP')} ${unit}</span><meter min="0" max="${max}" value="${value}">${value} ${unit}</meter></div>`).join('')}</div></li>`]
    })
    const planningState = readPlanningState(session())
    // A shared comparison may omit grade parameters and still resolve the
    // source-backed representative. A manually selected pair also needs to
    // replace any unrelated shortlist before the purchase-cost steps.
    const selectedGradeKeys = resolvedComparisonKeys(selection, compared, verifiedRows)
    const aligned = alignSharedComparisonKeys(candidateKeys, selectedGradeKeys, verifiedRows)
    if (aligned.changed) {
      candidateKeys = aligned.keys
      renderCandidates()
      sharedStatus.textContent =
        '表示中の2仕様を比較候補の先頭に揃えました。端末に保存した候補は変更していません。'
    }
    const economy = comparableFuelEconomy(compared[0].spec, compared[1].spec)
    const fuelCostReason = fuelCostEligibility(compared.map(item => item.spec))
    const economyDifference = compared.some(item => item.spec?.phevWltcFuelEconomy)
      ? 'PHEVの公表値は電気代を含む費用条件が異なるため、HEVなどとの燃費差を計算しません'
      : economy
      ? economy.difference === 0 ? `${economy.cycle}モードでは同じ数値`
        : `${economy.cycle}モードでは${economy.difference > 0 ? '左' : '右'}が${Math.abs(economy.difference).toFixed(1)} km/L高い`
      : '両車とも同じ測定モードで確認できた数値がそろっていません'
    const parkingLinks = selectedGradeKeys.map((key, index) => {
      const selected = verifiedByKey.get(key)
      if (!selected || !hasVerifiedFootprint(selected.spec)) return ''
      return `<a href="/parking-clearance.html?spec=${encodeURIComponent(key)}">${index === 0 ? '左' : '右'}の対象仕様で駐車寸法差を確かめる</a>`
    }).filter(Boolean).join(' ／ ') || '<a href="/parking-clearance.html">年式・グレードの寸法を確認して駐車枠と比べる</a>'
    const estimateLinks = selectedGradeKeys.map((key, index) => verifiedByKey.has(key)
      ? `<a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(key)}">${index === 0 ? '左' : '右'}の対象仕様で見積・ローンを確認</a>` : '')
      .filter(Boolean).join(' ／ ') || '<a href="/used-car-estimate-compare.html">2件の見積書を同じ条件で比較する</a>'
    const checklistLinks = comparisonChecklistLinks(selectedGradeKeys, verifiedRows)
      .map(({ side, href }) => `<a href="${safe(href)}">${side}の対象仕様で現車チェック</a>`)
      .join(' ／ ') || '<a href="/used-car-condition-checklist.html">現車確認の項目を見る</a>'
    const costFallback = `<section data-cost-fallback><h3>燃料費差を試算できない場合の購入判断</h3><p>${safe(fuelCostReason || '両車の条件を確認してください。')} 燃料費差と購入差額の回収年数は計算しません。見積書の支払総額、別途整備費、下取り額を2件並べ、保証と車両状態は別に確かめてください。</p><p>${estimateLinks} ／ ${checklistLinks}</p></section>`
    const imagePair = `<div class="cv-ux-image-pair cv-result-vehicles">${compared.map((item, index) => `<figure class="guide-visual"><figcaption><span>${index === 0 ? '左の車' : '右の車'}</span><strong>${safe(item.name)} ${safe(item.era)}</strong><span>${safe(item.spec?.grade || '仕様は未確認')} ${safe(item.spec?.drive || '')}</span><span>${safe(item.period || '販売時期未確認')}</span></figcaption>${item.image ? `<img src="${safe(item.image)}" alt="${safe(item.name)} ${safe(item.era)}の制作比較画像" loading="eager" decoding="async">` : '<p>制作画像掲載停止。公式写真で対象年式を確認してください。</p>'}</figure>`).join('')}</div><p class="cv-ux-note">制作画像は実寸・実車の仕様を示しません。</p>`
    // Exact source-backed values always visible next to the difference. The
    // original detailed table and incompatible-fuel rules remain authoritative.
    const quickDiff = [['全長', 'length', numericDifference('length')], ['全幅','width',numericDifference('width')], ['全高','height',numericDifference('height')], ['燃費','fuel',economyDifference]].map(([label, key, value]) => {
      const values = compared.map(item => key==='fuel'
        ? item.spec?.fuelEconomy ? item.spec.fuelEconomy.kmPerL.toFixed(1)+' km/L（'+item.spec.fuelEconomy.cycle+'）' : '未確認・対象外'
        : dimension(item,key))
      return `<li><span class="cv-diff-label">${label}</span><div class="cv-diff-pair"><span><small>左</small> ${safe(values[0])}</span><span><small>右</small> ${safe(values[1])}</span></div><strong>${safe(value)}</strong></li>`
    }).join('')
    result.innerHTML = `<h2>比較結果</h2>${imagePair}<ul class="cv-ux-quick-diff">${quickDiff}</ul><nav class="cv-result-actions" aria-label="次の確認"><a href="#buyer-planning" data-jump-ownership>保有費を試算する</a>${!fuelCostReason ? '<a href="#cv-annual-fuel">年間燃料費を試算する</a>' : ''}</nav>${visualRows.length ? `<details class="size-visual cv-ux-detail"><summary>車体・諸元の詳しい比較</summary><p class="cv-ux-note">横棒は各項目の大きい値を基準にした比率（実寸・駐車余白ではありません）。</p><ul>${visualRows.join('')}</ul></details>` : ''}<details class="cv-ux-detail"><summary>全スペック・対象仕様・メーカー資料</summary><div class="table-scroll"><table><thead><tr><th scope="col">比較項目</th>${compared.map(item => `<th scope="col">${safe(item.name)} ${safe(item.era)}</th>`).join('')}</tr></thead><tbody>
      ${row('世代・発売時期', compared.map(item => `${safe(item.era)} ${safe(item.title)}<br>${safe(item.period || '未確認')}`))}
      ${row('世代の代表型式', compared.map(item => safe(item.code || '未確認')))}
      ${row('外観の手がかり', compared.map(item => safe(item.features.join('／') || '車種ページの公式資料を確認')))}
      ${row('数値の対象仕様', compared.map(item => safe(item.spec?.grade || '年式・グレードを特定した諸元は未確認')))}
      ${compared.some(item => item.spec?.sourceCondition) ? row('資料の測定条件', compared.map(item => safe(item.spec?.sourceCondition || '対象資料の個別条件を確認してください'))) : ''}
      ${row('数値の対象型式', compared.map(item => safe(item.spec?.code || '未確認')))}
      ${row('全長', compared.map(item => dimension(item, 'length')))}
      ${row('全幅', compared.map(item => dimension(item, 'width')))}
      ${row('全高', compared.map(item => dimension(item, 'height')))}
      <tr><th scope="row">車体サイズの差</th><td colspan="2">全長：${numericDifference('length')}／全幅：${numericDifference('width')}／全高：${numericDifference('height')}</td></tr>
      ${row('ホイールベース', compared.map(item => dimension(item, 'wheelbase')))}
      <tr><th scope="row">ホイールベースの差</th><td colspan="2">${numericDifference('wheelbase')}</td></tr>
      ${row('最小回転半径', compared.map(item => item.spec?.turningRadius != null ? `${item.spec.turningRadius.toFixed(1)} m` : '未確認'))}
      <tr><th scope="row">最小回転半径の差</th><td colspan="2">${numericDifference('turningRadius', 'm')}</td></tr>
      ${row('乗車定員', compared.map(item => Number.isInteger(item.spec?.seats) ? `${item.spec.seats}人` : '未確認'))}
      ${row('車両重量', compared.map(item => item.spec?.weight != null ? `${item.spec.weight.toLocaleString('ja-JP')} kg` : '未確認'))}
      <tr><th scope="row">車両重量の差</th><td colspan="2">${numericDifference('weight', 'kg')}</td></tr>
      ${row('駆動方式', compared.map(item => safe(item.spec?.drive || '未確認')))}
      ${row('パワートレーン', compared.map(item => safe(item.spec?.powertrain || '未確認')))}
      ${row('カタログ燃費', compared.map(item => item.spec?.fuelEconomy ? `${item.spec.fuelEconomy.kmPerL.toFixed(1)} km/L（${safe(item.spec.fuelEconomy.cycle)}モード）` : item.spec?.phevWltcFuelEconomy?.cycle === 'WLTC' ? 'PHEVの公式WLTC値は下段（費用計算対象外）' : '未確認'))}
      ${compared.some(item => item.spec?.phevWltcFuelEconomy?.cycle === 'WLTC') ? row('PHEV個別票のWLTC公表値', compared.map(item => item.spec?.phevWltcFuelEconomy?.cycle === 'WLTC' && Number.isFinite(item.spec.phevWltcFuelEconomy.kmPerL) ? `${item.spec.phevWltcFuelEconomy.kmPerL.toFixed(1)} km/L（HEVとの差・電気代を含む費用を自動計算しません）` : '対象外')) : ''}
      <tr><th scope="row">カタログ燃費の差</th><td colspan="2">${economyDifference}</td></tr>
      ${row('スライドドア', compared.map(item => item.spec?.slidingDoors === true ? 'あり' : '未確認'))}
      ${row('車種ページ', compared.map(item => `<a href="${safe(item.href)}">歴代モデルと公式資料を見る</a>${item.spec ? `<br><a href="${safe(item.spec.source)}" rel="noopener noreferrer">この仕様のメーカー資料</a>` : ''}${item.spec?.doorSource ? `<br><a href="${safe(item.spec.doorSource)}" rel="noopener noreferrer">ドア仕様のメーカー資料</a>` : ''}`))}
    </tbody></table></div></details>${!fuelCostReason ? `<section class="fuel-planning" id="cv-annual-fuel"><h3>年間燃料費を同じ条件で試算する</h3><p>${safe(economy.cycle)}モードの公式カタログ燃費を使います。実燃費の予測ではありません。</p><form data-fuel-planning><div class="vehicle-filter-controls"><label>年間走行距離（km）<input name="distanceKm" type="number" min="1" max="100000" step="1" value="${planningState.distanceKm ?? 10000}" required></label><label>燃料単価（円/L）<input name="yenPerLitre" type="number" min="1" max="1000" step="0.1" value="${planningState.yenPerLitre ?? 170}" required></label><label>左の購入総額（円・任意）<input name="leftPriceYen" type="number" min="0" max="100000000" step="1" placeholder="見積もりの総額" value="${planningState.purchaseByGrade?.[selectedGradeKeys[0]] ?? ''}"></label><label>右の購入総額（円・任意）<input name="rightPriceYen" type="number" min="0" max="100000000" step="1" placeholder="見積もりの総額" value="${planningState.purchaseByGrade?.[selectedGradeKeys[1]] ?? ''}"></label></div><button type="submit">燃料費を計算</button></form><div data-fuel-result aria-live="polite"></div><p>購入総額を両方入力すると、燃料費差だけによる価格差の回収年数を表示します。税・保険・整備費・電気代・金利は含みません。入力はこのタブ内だけで引き継ぎ、外部送信しません。</p></section>` : costFallback}<p>数値は記載した年式・グレード・駆動方式にだけ対応します。燃費は試験上の値で走行条件により変わり、測定モードの異なる値の差は表示しません。画像の倍率は寸法比ではありません。型式は代表例で、候補車の車検証と装備表を照合してください。</p><p>${parkingLinks}${fuelCostReason ? '' : ` ／ ${estimateLinks} ／ ${checklistLinks}`} ／ <a id="share-comparison" href="${safe(sharedQuery(selection))}">この比較条件のURLを開く</a></p>`
    const fuelForm = result.querySelector('[data-fuel-planning]')
    if (fuelForm) bindResultFreshness(fuelForm, result.querySelector('[data-fuel-result]'), '入力条件が変わりました。燃料費を計算し直してください。')
    const syncPlanningAssumption = field => {
      if (!['distanceKm', 'yenPerLitre'].includes(field.name)) return
      const planningForm = planning.section.querySelector('[data-planning-form]')
      syncCalculatedInput(planningForm.elements[field.name], field.value,
        planning.section.querySelector('[data-planning-result]'), 'table',
        '入力条件が変わりました。候補の保有費を比較し直してください。')
    }
    fuelForm?.addEventListener('input', event => {
      const field = event.target
      if (field.value === '') {
        if (['distanceKm', 'yenPerLitre'].includes(field.name)) removePlanningValue(field.name, session())
        if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') {
          const key = selectedGradeKeys[field.name === 'leftPriceYen' ? 0 : 1]
          if (verifiedByKey.has(key)) removePlanningValue('purchaseYen', session(), key)
        }
        syncPlanningAssumption(field)
        if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') planning.renderInputs()
        return
      }
      if (!field.checkValidity()) {
        if (['distanceKm', 'yenPerLitre'].includes(field.name)) removePlanningValue(field.name, session())
        if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') {
          const key = selectedGradeKeys[field.name === 'leftPriceYen' ? 0 : 1]
          if (verifiedByKey.has(key)) removePlanningValue('purchaseYen', session(), key)
        }
        syncPlanningAssumption(field)
        if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') planning.renderInputs()
        return
      }
      if (['distanceKm', 'yenPerLitre'].includes(field.name)) updatePlanningState({ [field.name]: Number(field.value) }, session())
      if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') {
        const key = selectedGradeKeys[field.name === 'leftPriceYen' ? 0 : 1]
        if (verifiedByKey.has(key)) updatePlanningState({ purchaseByGrade: { [key]: Number(field.value) } }, session())
      }
      syncPlanningAssumption(field)
      if (field.name === 'leftPriceYen' || field.name === 'rightPriceYen') planning.renderInputs()
    })
    result.querySelector('[data-fuel-planning]')?.addEventListener('submit', event => {
      event.preventDefault()
      const fields = event.currentTarget.elements
      const output = result.querySelector('[data-fuel-result]')
      try {
        const estimate = annualFuelComparison({ distanceKm: fields.distanceKm.value, yenPerLitre: fields.yenPerLitre.value,
          leftEconomy: compared[0].spec.fuelEconomy, rightEconomy: compared[1].spec.fuelEconomy,
          leftPriceYen: fields.leftPriceYen.value, rightPriceYen: fields.rightPriceYen.value })
        const yen = value => value.toLocaleString('ja-JP')
        output.innerHTML = `<div class="cv-fuel-answer"><p class="cv-fuel-winner">${estimate.lowerFuelSide ? `${estimate.lowerFuelSide === 'left' ? '左' : '右'}の年間燃料費が<strong>${yen(estimate.differenceYen)}円少ない</strong>` : '<strong>燃料費は同じ試算額</strong>'}</p><div class="cv-fuel-pair">${[estimate.leftAnnualYen, estimate.rightAnnualYen].map((value, i) => `<div><span>${i === 0 ? '左' : '右'}・${safe(compared[i].spec?.grade || compared[i].name)}</span><strong>${yen(value)}<small>円/年</small></strong><meter min="0" max="${Math.max(estimate.leftAnnualYen,estimate.rightAnnualYen,1)}" value="${value}">${yen(value)}円</meter></div>`).join('')}</div><p>${estimate.recoveryYears != null ? `購入額が高い${estimate.recoverySide === 'left' ? '左' : '右'}の差額を燃料費差だけで回収：${estimate.recoveryYears < 0.05 ? '0.1年未満' : `約${estimate.recoveryYears.toFixed(1)}年`}。` : '購入額の差を燃料費だけで回収する条件は表示できません。'}</p><p class="cv-ux-note">公式${safe(economy.cycle)}モード・年間${yen(Number(fields.distanceKm.value))}km・${yen(Number(fields.yenPerLitre.value))}円/Lでの燃料費試算。総保有費ではありません。</p></div>`
      } catch (error) { output.textContent = error.message }
    })
    result.querySelector('[data-jump-ownership]')?.addEventListener('click', () => { planning.section.open = true; setMode(true) })
    if (editor) { editor.querySelector('summary')?.replaceChildren('比較対象を変更'); editor.open = !userAction && location.hash === '#custom-compare' }
    if (userAction) trackEvent('compare_custom_generations', { left: compared[0].slug, right: compared[1].slug })
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    const selection = selectedVehicles()
    render(selection, true)
    if (compareSelection(...selection)) {
      history.replaceState(null, '', sharedQuery(selection))
      result.scrollIntoView({ block: 'start', behavior: 'auto' })
    }
  })
  swap?.addEventListener('click', () => {
    const previous = selectors.map(({ car, generation, spec }) => [car.value, generation.value, spec.value])
    selectors.forEach((pair, index) => {
      const opposite = previous[1 - index]
      pair.car.value = opposite[0]
      populateGenerations(pair)
      pair.generation.value = opposite[1]
      populateSpecs(pair)
      pair.spec.value = opposite[2]
    })
    if (compareSelection(...selectedVehicles())) {
      render(selectedVehicles(), true)
      history.replaceState(null, '', sharedQuery(selectedVehicles()))
    }
    else clearResult()
  })
  if (initial) {
    initial.forEach((item, index) => {
      selectors[index].car.value = item.car.slug
      populateGenerations(selectors[index])
      selectors[index].generation.value = String(item.index)
      populateSpecs(selectors[index])
      if (item.specId) selectors[index].spec.value = item.specId
    })
    render(initial)
  } else {
    const params = new URLSearchParams(location.search)
    selectors.forEach((pair, index) => {
      const slug = params.get(index === 0 ? 'leftCar' : 'rightCar')
      if (bySlug.has(slug)) {
        pair.car.value = slug
        populateGenerations(pair)
        const generation = params.get(index === 0 ? 'leftGeneration' : 'rightGeneration')
        if (validGenerationPrefill(generation, bySlug.get(slug))) {
          pair.generation.value = generation
          populateSpecs(pair)
          const grade = params.get(index === 0 ? 'leftGrade' : 'rightGrade')
          if (grade && availableComparisonSpecs(slug, Number(generation)).some(spec => spec.id === grade && spec.source && spec.grade && spec.code)) {
            pair.spec.value = grade
          }
        }
      }
    })
  }
  document.dispatchEvent(new Event('cv-purchase-ready'))
}
