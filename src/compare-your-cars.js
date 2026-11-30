import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { availableComparisonSpecs, compareSelection, comparisonQuery, parseComparisonQuery, verifiedSeatCandidates } from './compare-selection.js'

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

  const seats = document.createElement('details')
  seats.className = 'comparison-notebook'
  seats.innerHTML = '<summary>乗車定員から候補を探す</summary><p>年式・グレードまで確認できた仕様だけを表示します。掲載車種の全グレードを網羅した一覧ではありません。</p><label>乗車定員 <select aria-label="乗車定員"><option value="">人数を選ぶ</option><option value="5">5人</option><option value="7">7人</option><option value="8">8人</option></select></label><div data-seat-candidates></div>'
  form.after(seats)
  const seatResults = seats.querySelector('[data-seat-candidates]')
  seats.querySelector('select').addEventListener('change', event => {
    const candidates = verifiedSeatCandidates(cars, event.target.value)
    seatResults.innerHTML = candidates.length ? `<ul>${candidates.map(item => `<li><strong>${safe(item.car.vehicleName)} ${safe(item.generation.title)}</strong>：${safe(item.spec.grade)} <button type="button" data-seat-slug="${safe(item.car.slug)}" data-seat-index="${item.index}" data-seat-spec="${safe(item.specId)}" data-seat-side="0">左に選ぶ</button> <button type="button" data-seat-slug="${safe(item.car.slug)}" data-seat-index="${item.index}" data-seat-spec="${safe(item.specId)}" data-seat-side="1">右に選ぶ</button></li>`).join('')}</ul>` : '確認済みの対象仕様はありません。'
  })
  seatResults.addEventListener('click', event => {
    const button = event.target.closest('button[data-seat-slug]')
    if (!button) return
    const pair = selectors[Number(button.dataset.seatSide)]
    pair.car.value = button.dataset.seatSlug
    populateGenerations(pair)
    pair.generation.value = button.dataset.seatIndex
    populateSpecs(pair)
    pair.spec.value = button.dataset.seatSpec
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
      return difference === 0 ? '同じ数値' : `${values[0] > values[1] ? '左' : '右'}が${difference.toLocaleString('ja-JP')} ${unit}大きい`
    }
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
      ${row('最小回転半径', compared.map(item => item.spec?.turningRadius != null ? `${item.spec.turningRadius.toFixed(1)} m` : '未確認'))}
      ${row('乗車定員', compared.map(item => item.spec ? `${item.spec.seats}人` : '未確認'))}
      ${row('車両重量', compared.map(item => item.spec?.weight != null ? `${item.spec.weight.toLocaleString('ja-JP')} kg` : '未確認'))}
      <tr><th scope="row">車両重量の差</th><td colspan="2">${numericDifference('weight', 'kg')}</td></tr>
      ${row('駆動方式', compared.map(item => safe(item.spec?.drive || '未確認')))}
      ${row('パワートレーン', compared.map(item => safe(item.spec?.powertrain || '未確認')))}
      ${row('スライドドア', compared.map(item => item.spec?.slidingDoors === true ? 'あり' : '未確認'))}
      ${row('車種ページ', compared.map(item => `<a href="${safe(item.href)}">歴代モデルと公式資料を見る</a>${item.spec ? `<br><a href="${safe(item.spec.source)}" rel="noopener noreferrer">この仕様のメーカー資料</a>` : ''}${item.spec?.doorSource ? `<br><a href="${safe(item.spec.doorSource)}" rel="noopener noreferrer">ドア仕様のメーカー資料</a>` : ''}`))}
    </tbody></table></div><p>数値は記載した年式・グレード・駆動方式にだけ対応します。画像の倍率は寸法比ではありません。型式は代表例で、候補車の車検証と装備表を照合してください。</p><p><a href="/parking-clearance.html">駐車スペースとの寸法差を確かめる</a> ／ <a id="share-comparison" href="${safe(comparisonQuery(...selection))}">この比較条件のURLを開く</a></p>`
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
      if (bySlug.has(slug)) { pair.car.value = slug; populateGenerations(pair) }
    })
  }
}
