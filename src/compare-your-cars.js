import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { compareSelection } from './compare-selection.js'

const modules = import.meta.glob('./cars/*.js', { eager: true })
const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
const bySlug = new Map(cars.map(car => [car.slug, car]))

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
  form.addEventListener('submit', event => {
    event.preventDefault()
    const selection = selectors.map(({ car, generation }) => ({ car: bySlug.get(car.value), generation: bySlug.get(car.value)?.generations[Number(generation.value)] }))
    const compared = compareSelection(...selection)
    if (!compared) { result.innerHTML = '<h2>比較結果</h2><p>異なる2台または別の世代を選んでください。</p>'; return }
    result.innerHTML = `<h2>比較結果</h2><div class="table-scroll"><table><thead><tr><th scope="col">左の車</th><th scope="col">右の車</th></tr></thead><tbody><tr>${compared.map(item => `<td><figure class="guide-visual"><img src="${escapeText(item.image)}" alt="${escapeText(item.name)} ${escapeText(item.era)}の制作比較画像" loading="lazy"><figcaption>${escapeText(item.name)} ${escapeText(item.era)} ${escapeText(item.title)}。比較用の制作画像です。</figcaption></figure></td>`).join('')}</tr><tr>${compared.map(item => `<td>販売時期：${escapeText(item.period || '資料を確認')}</td>`).join('')}</tr><tr>${compared.map(item => `<td>代表型式：${escapeText(item.code || '車検証で確認')}</td>`).join('')}</tr><tr>${compared.map(item => `<td><a href="${escapeText(item.href)}">歴代モデルと公式資料を見る</a></td>`).join('')}</tr></tbody></table></div><p>画像の表示倍率は寸法比を示しません。型式は代表例で、駆動方式やグレードによる枝番があります。</p>`
    trackEvent('compare_custom_generations', { left: compared[0].slug, right: compared[1].slug })
  })
}
