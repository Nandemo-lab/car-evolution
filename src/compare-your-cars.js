import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { compareSelection, comparisonQuery, parseComparisonQuery } from './compare-selection.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
const bySlug = new Map(cars.map(car => [car.slug, car]))
const safe = value => escapeText(String(value ?? ''))

const form = document.querySelector('#custom-compare')
if (form) {
  const result = document.querySelector('#custom-compare-result')
  const selectors = ['left', 'right'].map(side => ({
    car: form.elements[`${side}Car`], generation: form.elements[`${side}Generation`],
  }))
  function populateGenerations({ car, generation }) {
    const selected = bySlug.get(car.value)
    generation.replaceChildren(new Option('世代を選ぶ', ''))
    for (const [index, item] of (selected?.generations || []).entries()) {
      generation.add(new Option(`${item.era} ${item.title}（${item.period}）`, String(index)))
    }
  }
  for (const pair of selectors) {
    pair.car.add(new Option('車種を選ぶ', ''))
    for (const car of cars) pair.car.add(new Option(`${car.brand || car.maker} ${car.vehicleName}`, car.slug))
    pair.car.addEventListener('change', () => populateGenerations(pair))
  }

  function render(selection) {
    const compared = compareSelection(...selection)
    if (!compared) { result.innerHTML = '<h2>比較結果</h2><p>異なる2台または別の世代を選んでください。</p>'; return }
    const row = (label, values) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`
    const dimension = (item, key) => item.spec ? `${item.spec[key].toLocaleString('ja-JP')} mm` : '未確認'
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
      ${row('ホイールベース', compared.map(item => dimension(item, 'wheelbase')))}
      ${row('最小回転半径', compared.map(item => item.spec?.turningRadius != null ? `${item.spec.turningRadius.toFixed(1)} m` : '未確認'))}
      ${row('乗車定員', compared.map(item => item.spec ? `${item.spec.seats}人` : '未確認'))}
      ${row('パワートレーン', compared.map(item => safe(item.spec?.powertrain || '未確認')))}
      ${row('スライドドア', compared.map(item => item.spec?.slidingDoors === true ? 'あり' : '未確認'))}
      ${row('車種ページ', compared.map(item => `<a href="${safe(item.href)}">歴代モデルと公式資料を見る</a>${item.spec ? `<br><a href="${safe(item.spec.source)}" rel="noopener noreferrer">この仕様のメーカー資料</a>` : ''}${item.spec?.doorSource ? `<br><a href="${safe(item.spec.doorSource)}" rel="noopener noreferrer">ドア仕様のメーカー資料</a>` : ''}`))}
    </tbody></table></div><p>数値は記載した年式・グレード・駆動方式にだけ対応します。画像の倍率は寸法比ではありません。型式は代表例で、候補車の車検証と装備表を照合してください。</p><p><a id="share-comparison" href="${safe(comparisonQuery(...selection))}">この比較条件のURLを開く</a></p>`
    trackEvent('compare_custom_generations', { left: compared[0].slug, right: compared[1].slug })
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    const selection = selectors.map(({ car, generation }) => {
      const selected = bySlug.get(car.value)
      const index = generation.value === '' ? -1 : Number(generation.value)
      return { car: selected, generation: selected?.generations[index], index }
    })
    render(selection)
  })
  const initial = parseComparisonQuery(location.search, cars)
  if (initial) {
    initial.forEach((item, index) => {
      selectors[index].car.value = item.car.slug
      populateGenerations(selectors[index])
      selectors[index].generation.value = String(item.index)
    })
    render(initial)
  }
}
