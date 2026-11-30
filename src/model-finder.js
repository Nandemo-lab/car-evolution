import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { findGenerationsByYear } from './vehicle-year-finder.js'

const japaneseNames = {
  alphard: 'アルファード',
  vellfire: 'ヴェルファイア ベルファイア ヴェルファイヤ ベルファイヤ',
  noah: 'ノア',
  voxy: 'ヴォクシー ボクシー ヴォクシ',
  esquire: 'エスクァイア エスクワイア',
  prius: 'プリウス',
  harrier: 'ハリアー',
  sienta: 'シエンタ',
  serena: 'セレナ',
  stepwgn: 'ステップワゴン ステップワゴン',
  'n-box': 'エヌボックス エヌボクス NBOX',
  freed: 'フリード',
  'delica-d5': 'デリカ デリカD5',
  solio: 'ソリオ',
  spacia: 'スペーシア',
  tanto: 'タント',
  vezel: 'ヴェゼル ベゼル VEZEL',
  'corolla-cross': 'カローラクロス かろーらくろす COROLLACROSS',
  rav4: 'RAV4 ラブフォー ラヴフォー',
  'cx-5': 'CX5 シーエックスファイブ',
  roox: 'ルークス ROOX',
  'delica-mini': 'デリカミニ DELICAMINI',
  jimny: 'ジムニー シエラ ノマド JIMNY SIERRA NOMADE',
  aqua: 'アクア AQUA',
  yaris: 'ヤリス ヴィッツ ビッツ YARIS VITZ',
  raize: 'ライズ RAIZE',
  'n-one': 'エヌワン えぬわん NONE N ONE',
  'wagon-r-smile': 'ワゴンRスマイル ワゴンアールスマイル わごんあーるすまいる WAGONRSMILE',
  kicks: 'キックス きっくす KICKS',
  'cr-v': 'CRV シーアールブイ しーあーるぶい',
  insight: 'インサイト いんさいと INSIGHT',
  'super-one': 'SuperONE スーパーONE スーパーワン すーぱーわん',
}

const hiragana = value => value.replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60))
const expandCompactCodes = value => String(value).replace(/\b([A-Z]{2,}\d+)([A-Z])\/([A-Z])\b/gi,
  (_, prefix, first, second) => `${prefix}${first} ${prefix}${second}`)

export const normalizeModelQuery = value => hiragana(String(value).normalize('NFKC').toLowerCase())
  .replace(/[\s・･－ー―—ｰ_./\\-]/g, '')

function withinOneEdit(a, b) {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  let j = 0
  let edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i += 1; j += 1; continue }
    if (++edits > 1) return false
    if (a.length > b.length) i += 1
    else if (b.length > a.length) j += 1
    else { i += 1; j += 1 }
  }
  return edits + Number(i < a.length || j < b.length) <= 1
}

function searchTokens(car, generation) {
  return [
    car.maker,
    car.vehicleName,
    ...(car.aliases || []),
    japaneseNames[car.slug],
    generation.title,
    generation.code,
    generation.era,
  ]
    .filter(Boolean)
    .flatMap(value => expandCompactCodes(value).split(/[\s/／・,、]+/))
    .map(normalizeModelQuery)
    .filter(Boolean)
}

function tokenMatches(term, tokens) {
  if (tokens.some(token => token.includes(term))) return true
  // A one-character mistake in a chassis code can identify another model.
  // Tolerate typos in names only; never turn an unverified code into a hit.
  return !/\d/.test(term) && term.length >= 4 && tokens.some(token => token.length >= 4 && !/\d/.test(token) && withinOneEdit(term, token))
}

function guideBelongsToCar(guide, car) {
  const haystack = normalizeModelQuery([
    guide.href,
    guide.label,
    guide.title,
    guide.description,
  ].filter(Boolean).join(' '))
  const needles = [car.slug, car.vehicleName, ...(car.aliases || [])]
    .map(normalizeModelQuery)
    .filter(Boolean)
  return needles.some(needle => haystack.includes(needle))
}

// Resolve only unambiguous published names. An isolated model code or a
// misspelling must never silently become the other car in a comparison.
export function findNamedVehiclePair(cars, query) {
  const terms = String(query).normalize('NFKC').trim().split(/\s+|[、,／/]+|\bvs\.?\b/i).map(normalizeModelQuery).filter(Boolean)
    .filter(term => !['比較', 'と', '対', 'versus'].map(normalizeModelQuery).includes(term))
  if (terms.length !== 2) return null
  const resolved = terms.map(term => {
    if (term.length < 2 || /\d/.test(term) && !/^[a-z]*\d+[a-z]*$/.test(term)) return null
    const matching = cars.filter(car => [car.vehicleName, car.slug, ...(car.aliases || []), ...(japaneseNames[car.slug] || '').split(/\s+/)]
      .some(name => name && normalizeModelQuery(name) === term))
    return matching.length === 1 ? matching[0] : null
  })
  return resolved.every(Boolean) && resolved[0].slug !== resolved[1].slug ? resolved : null
}

export function findModels(cars, query) {
  const terms = String(query).normalize('NFKC').trim().split(/[\s/／,、]+/).map(normalizeModelQuery).filter(Boolean)
  if (!terms.length || terms.every(term => /^(?:19|20)\d{2}年?$/.test(term))) return []
  return cars.flatMap(car => car.generations.filter(g => {
    const tokens = searchTokens(car, g)
    return terms.every(term => /^(?:19|20)\d{2}年?$/.test(term)
      ? findGenerationsByYear(car, Number(term.slice(0, 4))).includes(g)
      : tokenMatches(term, tokens))
  }).map(g => ({car, generation:g})))
}

export function findModelDestinations(cars, query, limit = 8) {
  const normalized = normalizeModelQuery(query)
  const bothSiblings = normalized.includes(normalizeModelQuery('ノア')) &&
    ['ヴォクシー', 'ボクシー', 'voxy'].some(name => normalized.includes(normalizeModelQuery(name)))
  if (bothSiblings) {
    const is80 = /80|zrr8|zwr8/.test(normalized)
    return [{
      href: is80 ? '/noah-voxy-80-used-compare.html' : '/compare-voxy-noah.html',
      label: is80 ? 'ノア80系・ヴォクシー80系の中古車比較' : 'ノア90系・ヴォクシー90系の外観比較',
      meta: is80 ? '購入候補2台の仕様・見積もりを確認' : '現行90系兄弟車の顔つきを比較',
      kind: '比較',
    }].slice(0, limit)
  }
  const pair = findNamedVehiclePair(cars, query)
  if (pair) {
    const [left, right] = pair
    const comparison = {
      href: `/choose-two-vehicles.html?${new URLSearchParams({ leftCar: left.slug, rightCar: right.slug })}`,
      label: `${left.vehicleName}と${right.vehicleName}の世代を選んで比較`,
      meta: '画像・型式と確認済み仕様を同じ画面で見る',
      kind: '任意比較',
    }
    const sharedGuide = (left.guides || []).find(guide => guide.href?.startsWith('/') &&
      (right.guides || []).some(other => other.href === guide.href))
    return [
      ...(sharedGuide ? [{ href: sharedGuide.href, label: sharedGuide.label || sharedGuide.title, meta: sharedGuide.description || '車種間の比較記事', kind: '比較' }] : []),
      comparison,
    ].slice(0, limit)
  }
  const matches = findModels(cars, query)
  // A model code or a numbered generation identifies a particular vehicle.
  // Do not fill the limited results with unrelated guides for that car.
  const specificTerms = String(query).normalize('NFKC').trim().split(/[\s/／,、]+/)
    .map(normalizeModelQuery)
    .filter(term => (/[a-z]/.test(term) && /\d/.test(term) && term.length >= 3) || /^\d{2,3}系$/.test(term))
  const codeTerms = String(query).normalize('NFKC').split(/\s+/).map(normalizeModelQuery)
    .filter(term => /\d/.test(term) && term.length >= 2)
  const results = []
  const seen = new Set()
  for (const { car, generation } of matches) {
    const historyHref = car.href || `/cars/${car.slug}.html`
    if (!seen.has(historyHref)) {
      seen.add(historyHref)
      results.push({
        href: historyHref,
        label: `${car.vehicleName}の歴代・型式`,
        meta: `${generation.era} ${generation.title} ／ ${generation.code}`,
        kind: '歴代',
      })
    }
    const guides = (car.guides || []).filter(guide => guideBelongsToCar(guide, car))
      .map((guide, order) => ({ guide, order, searchable: normalizeModelQuery([guide.href, guide.label, guide.title, guide.description].filter(Boolean).join(' ')) }))
      .sort((a, b) => {
        const score = item => codeTerms.filter(term => item.searchable.includes(term)).length
        return score(b) - score(a) || a.order - b.order
      })
    const matchingGuides = specificTerms.length
      ? guides.filter(item => specificTerms.every(term => item.searchable.includes(term)))
      : guides
    const relevantGuides = matchingGuides.length ? matchingGuides : specificTerms.length
      ? guides.filter(({ guide }) => /model-codes|model-code-years|型式/.test(`${guide.href} ${guide.label || ''}`))
      : guides
    for (const { guide } of relevantGuides) {
      if (!guide.href?.startsWith('/') || seen.has(guide.href)) continue
      seen.add(guide.href)
      results.push({
        href: guide.href,
        label: guide.label || guide.title,
        meta: guide.description || `${car.vehicleName}の比較ガイド`,
        kind: '比較',
      })
    }
    if (results.length >= limit) break
  }
  return results.slice(0, limit)
}

export function classifyModelQuery(query) {
  const value = String(query).normalize('NFKC').trim()
  if (/^[A-Za-z0-9-]+$/.test(value) && /\d/.test(value)) return 'model_code'
  if (/[ぁ-んァ-ヶ一-龠]/.test(value)) return 'vehicle_name'
  return 'other'
}

export function bindModelFinder(cars) {
  const form = document.querySelector('#model-finder')
  if (!form) return
  const input = form.querySelector('input')
  const output = form.querySelector('[data-model-results]')
  let activeIndex = -1
  const resultLinks = () => [...output.querySelectorAll('a')]
  const setActive = index => {
    const links = resultLinks()
    if (!links.length) return
    activeIndex = (index + links.length) % links.length
    links.forEach((link, itemIndex) => {
      link.classList.toggle('is-active', itemIndex === activeIndex)
      link.setAttribute('aria-selected', String(itemIndex === activeIndex))
    })
    input.setAttribute('aria-activedescendant', links[activeIndex].id)
    links[activeIndex].scrollIntoView({ block: 'nearest' })
  }
  const render = (query, submitted = false) => {
    const destinations = findModelDestinations(cars, query)
    activeIndex = -1
    input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-expanded', String(Boolean(query)))
    if (!query) { output.replaceChildren(); input.setAttribute('aria-expanded', 'false'); return [] }
    output.innerHTML = destinations.length
      ? `<p>${destinations.length}件の候補。車名だけでも、歴代と比較ガイドへ進めます。</p><ul role="listbox" aria-label="検索候補">${destinations.map((item, index) => `<li><a id="model-result-${index}" role="option" aria-selected="false" href="${escapeText(item.href)}"><span class="model-result-kind">${escapeText(item.kind)}</span><strong>${escapeText(item.label)}</strong><span>${escapeText(item.meta)}</span></a></li>`).join('')}</ul>`
      : '<p class="model-results-empty"><strong>該当する車種が見つかりません。</strong><span>車名を短くするか、型式の一部で試してください。例：エヌボックス、VOXY、JF1</span></p>'
    output.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      trackEvent('open_model_finder_result', { destination: new URL(link.href).pathname })
    }))
    if (submitted) trackEvent('search_model_finder', { query_type: classifyModelQuery(query), result_count: destinations.length })
    return destinations
  }
  input.addEventListener('input', () => render(input.value.trim()))
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!resultLinks().length) return
      event.preventDefault()
      setActive(activeIndex + (event.key === 'ArrowDown' ? 1 : -1))
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      resultLinks()[activeIndex]?.click()
    } else if (event.key === 'Escape') {
      input.value = ''
      render('')
    }
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const query = input.value.trim()
    if (!query) { output.textContent='車名または型式を入力してください。'; return }
    render(query, true)
  })
}
