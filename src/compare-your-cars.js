import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './verified-vehicle-filter.css'
import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { availableComparisonSpecs, comparableFuelEconomy, compareSelection, comparisonQuery, parseComparisonQuery } from './compare-selection.js'
import { verifiedVehicleRows, filterVerifiedVehicles, validGenerationPrefill } from './verified-vehicle-filter.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
const bySlug = new Map(cars.map(car => [car.slug, car]))
const safe = value => escapeText(String(value ?? ''))

const form = document.querySelector('#custom-compare')
if (form) {
  const result = document.querySelector('#custom-compare-result')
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
    return { car: form.elements[`${side}Car`], generation, spec, label }
  })
  function populateSpecs({ car, generation, spec, label }) {
    const variants = generation.value === '' ? [] : availableComparisonSpecs(car.value, Number(generation.value))
    spec.replaceChildren(...variants.map(item => new Option(item.grade, item.id)))
    label.hidden = variants.length < 2
  }
  function populateGenerations(pair) {
    const { car, generation } = pair
    const selected = bySlug.get(car.value)
    generation.replaceChildren(new Option('世代を選ぶ', ''))
    for (const [index, item] of (selected?.generations || []).entries()) {
      generation.add(new Option(`${item.era} ${item.title}（${item.period}）`, String(index)))
    }
    populateSpecs(pair)
  }
  for (const pair of selectors) {
    pair.car.add(new Option('車種を選ぶ', ''))
    for (const car of cars) pair.car.add(new Option(`${car.brand || car.maker} ${car.vehicleName}`, car.slug))
    pair.car.addEventListener('change', () => { populateGenerations(pair); clearResult() })
    pair.generation.addEventListener('change', () => { populateSpecs(pair); clearResult() })
    pair.spec.addEventListener('change', clearResult)
  }

  const verifiedRows = verifiedVehicleRows(cars)
  const finder = document.createElement('details')
  finder.className = 'comparison-notebook'
  finder.innerHTML = `<summary>確認済み仕様から購入候補を絞る</summary>
    <p>メーカー公表の対象年式・グレード・駆動方式だけを検索します。掲載車種の全仕様を網羅していません。未確認の値は条件に合うものとして扱いません。</p>
    <div class="vehicle-filter-controls">
      <label>メーカー <select name="maker"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.car.brand || row.car.maker))].sort().map(value => `<option>${safe(value)}</option>`).join('')}</select></label>
      <label>乗車定員 <select name="seats"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.spec.seats).filter(Number.isInteger))].sort((a, b) => a - b).map(value => `<option value="${value}">${value}人</option>`).join('')}</select></label>
      <label>駆動方式 <select name="drive"><option value="">指定なし</option>${[...new Set(verifiedRows.map(row => row.spec.drive).filter(Boolean))].sort().map(value => `<option>${safe(value)}</option>`).join('')}</select></label>
      <label>動力方式 <select name="powertrain"><option value="">指定なし</option><option>ガソリン</option><option>ハイブリッド</option><option>プラグインハイブリッド</option></select></label>
      <label>発売年以降 <input name="yearMin" type="number" min="1990" max="2035" inputmode="numeric" placeholder="例：2020"></label>
      <label>全長の上限（mm） <input name="lengthMax" type="number" min="2000" max="7000" inputmode="numeric" placeholder="例：4700"></label>
      <label>全幅の上限（mm） <input name="widthMax" type="number" min="1200" max="2600" inputmode="numeric" placeholder="例：1800"></label>
      <label>全高の上限（mm） <input name="heightMax" type="number" min="1100" max="3500" inputmode="numeric" placeholder="例：1900"></label>
      <label><input name="slidingDoors" type="checkbox"> スライドドアを公式資料で確認済み</label>
    </div><div data-verified-candidates aria-live="polite"><p>条件を入力すると候補が表示されます。</p></div>`
  form.after(finder)
  const filterControls = finder.querySelector('.vehicle-filter-controls')
  const candidateResults = finder.querySelector('[data-verified-candidates]')
  filterControls.addEventListener('input', () => {
    const filters = Object.fromEntries([...filterControls.querySelectorAll('select,input')].map(input => [input.name, input.type === 'checkbox' ? input.checked : input.value]))
    const candidates = filterVerifiedVehicles(verifiedRows, filters)
    const visible = candidates.slice(0, 40)
    candidateResults.innerHTML = candidates.length ? `<p>${candidates.length}件の確認済み仕様。${candidates.length > visible.length ? '先頭40件を表示。条件を追加してください。' : ''}</p><ul>${visible.map(item => `<li><strong>${safe(item.car.vehicleName)} ${safe(item.generation.title)}</strong>：${safe(item.spec.grade)}（${safe(item.spec.code)}） <button type="button" data-verified-key="${safe(item.key)}" data-verified-side="0">左に選ぶ</button> <button type="button" data-verified-key="${safe(item.key)}" data-verified-side="1">右に選ぶ</button> <a href="${safe(item.spec.source)}" rel="noopener noreferrer">公式諸元</a></li>`).join('')}</ul>` : '<p>確認済みの対象仕様はありません。別の条件をお試しください。</p>'
  })
  candidateResults.addEventListener('click', event => {
    const button = event.target.closest('button[data-verified-key]')
    if (!button) return
    const item = verifiedRows.find(row => row.key === button.dataset.verifiedKey)
    if (!item) return
    const pair = selectors[Number(button.dataset.verifiedSide)]
    pair.car.value = item.car.slug
    populateGenerations(pair)
    pair.generation.value = String(item.index)
    populateSpecs(pair)
    pair.spec.value = item.spec.id
    clearResult()
    form.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })

  function clearResult() {
    result.innerHTML = '<h2>比較結果</h2><p>2台を選んで比較してください。</p>'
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
    const economy = comparableFuelEconomy(compared[0].spec, compared[1].spec)
    const economyDifference = economy
      ? economy.difference === 0 ? `${economy.cycle}モードでは同じ数値`
        : `${economy.cycle}モードでは${economy.difference > 0 ? '左' : '右'}が${Math.abs(economy.difference).toFixed(1)} km/L高い`
      : '両車とも同じ測定モードで確認できた数値がそろっていません'
    result.innerHTML = `<h2>比較結果</h2><div class="table-scroll"><table><thead><tr><th scope="col">比較項目</th>${compared.map(item => `<th scope="col">${safe(item.name)} ${safe(item.era)}</th>`).join('')}</tr></thead><tbody>
      ${row('代表画像', compared.map(item => `<figure class="guide-visual"><img src="${safe(item.image)}" alt="${safe(item.name)} ${safe(item.era)}の制作比較画像" loading="lazy"><figcaption>比較用の制作画像。実車の仕様は証明できません。</figcaption></figure>`))}
      ${row('世代・発売時期', compared.map(item => `${safe(item.era)} ${safe(item.title)}<br>${safe(item.period || '未確認')}`))}
      ${row('世代の代表型式', compared.map(item => safe(item.code || '未確認')))}
      ${row('外観の手がかり', compared.map(item => safe(item.features.join('／') || '車種ページの公式資料を確認')))}
      ${row('数値の対象仕様', compared.map(item => safe(item.spec?.grade || '年式・グレードを特定した諸元は未確認')))}
      ${row('数値の対象型式', compared.map(item => safe(item.spec?.code || '未確認')))}
      ${row('全長', compared.map(item => dimension(item, 'length')))}
      ${row('全幅', compared.map(item => dimension(item, 'width')))}
      ${row('全高', compared.map(item => dimension(item, 'height')))}
      <tr><th scope="row">車体サイズの差</th><td colspan="2">全長：${numericDifference('length')}／全幅：${numericDifference('width')}／全高：${numericDifference('height')}</td></tr>
      ${row('ホイールベース', compared.map(item => dimension(item, 'wheelbase')))}
      <tr><th scope="row">ホイールベースの差</th><td colspan="2">${numericDifference('wheelbase')}</td></tr>
      ${row('最小回転半径', compared.map(item => item.spec?.turningRadius != null ? `${item.spec.turningRadius.toFixed(1)} m` : '未確認'))}
      <tr><th scope="row">最小回転半径の差</th><td colspan="2">${numericDifference('turningRadius', 'm')}</td></tr>
      ${row('乗車定員', compared.map(item => item.spec ? `${item.spec.seats}人` : '未確認'))}
      ${row('車両重量', compared.map(item => item.spec?.weight != null ? `${item.spec.weight.toLocaleString('ja-JP')} kg` : '未確認'))}
      <tr><th scope="row">車両重量の差</th><td colspan="2">${numericDifference('weight', 'kg')}</td></tr>
      ${row('駆動方式', compared.map(item => safe(item.spec?.drive || '未確認')))}
      ${row('パワートレーン', compared.map(item => safe(item.spec?.powertrain || '未確認')))}
      ${row('カタログ燃費', compared.map(item => item.spec?.fuelEconomy ? `${item.spec.fuelEconomy.kmPerL.toFixed(1)} km/L（${safe(item.spec.fuelEconomy.cycle)}モード）` : '未確認'))}
      <tr><th scope="row">カタログ燃費の差</th><td colspan="2">${economyDifference}</td></tr>
      ${row('スライドドア', compared.map(item => item.spec?.slidingDoors === true ? 'あり' : '未確認'))}
      ${row('車種ページ', compared.map(item => `<a href="${safe(item.href)}">歴代モデルと公式資料を見る</a>${item.spec ? `<br><a href="${safe(item.spec.source)}" rel="noopener noreferrer">この仕様のメーカー資料</a>` : ''}${item.spec?.doorSource ? `<br><a href="${safe(item.spec.doorSource)}" rel="noopener noreferrer">ドア仕様のメーカー資料</a>` : ''}`))}
    </tbody></table></div>${visualRows.length ? `<div class="size-visual"><h3>諸元の差を軸ごとに見る</h3><p>各行の横棒は、その行で大きい値を基準にした比率です。車両写真の縮尺や駐車に必要な空間を示しません。</p><ul>${visualRows.join('')}</ul></div>` : ''}<p>数値は記載した年式・グレード・駆動方式にだけ対応します。燃費は試験上の値で走行条件により変わり、測定モードの異なる値の差は表示しません。画像の倍率は寸法比ではありません。型式は代表例で、候補車の車検証と装備表を照合してください。</p><p><a href="/parking-clearance.html">駐車スペースとの寸法差を確かめる</a> ／ <a id="share-comparison" href="${safe(comparisonQuery(...selection))}">この比較条件のURLを開く</a></p>`
    if (userAction) trackEvent('compare_custom_generations', { left: compared[0].slug, right: compared[1].slug })
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    const selection = selectedVehicles()
    render(selection, true)
    if (compareSelection(...selection)) history.replaceState(null, '', comparisonQuery(...selection))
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
      history.replaceState(null, '', comparisonQuery(...selectedVehicles()))
    }
    else clearResult()
  })
  const initial = parseComparisonQuery(location.search, cars)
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
        }
      }
    })
  }
}
