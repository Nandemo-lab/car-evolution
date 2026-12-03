import { escapeText } from './comparison-tools.js'
import { trackEvent } from './analytics.js'
import { findGenerationsByYear } from './vehicle-year-finder.js'
import { availableComparisonSpecs } from './compare-selection.js'
import { scopedVehicleAliases } from './scoped-vehicle-aliases.js'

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
  'delica-d5': 'デリカ デリカD5 DELICA D5',
  solio: 'ソリオ',
  spacia: 'スペーシア',
  tanto: 'タント',
  vezel: 'ヴェゼル ベゼル VEZEL',
  'corolla-cross': 'カローラクロス かろーらくろす COROLLACROSS',
  rav4: 'RAV4 ラブフォー ラヴフォー',
  'cx-5': 'CX5 シーエックスファイブ',
  roox: 'ルークス ROOX',
  'delica-mini': 'デリカミニ DELICAMINI',
  jimny: 'ジムニー JIMNY',
  aqua: 'アクア AQUA',
  yaris: 'ヤリス YARIS',
  raize: 'ライズ RAIZE',
  'n-one': 'エヌワン えぬわん NONE N ONE',
  'wagon-r-smile': 'ワゴンRスマイル ワゴンアールスマイル わごんあーるすまいる WAGONRSMILE',
  kicks: 'キックス きっくす KICKS',
  'cr-v': 'CRV シーアールブイ しーあーるぶい',
  insight: 'インサイト いんさいと INSIGHT',
  'super-one': 'SuperONE スーパーONE スーパーワン すーぱーわん',
}

export const japaneseModelAliases = slug => (japaneseNames[slug] || '').split(/\s+/).filter(Boolean)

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

function searchTokens(car, generation, specs = [], index = car.generations.indexOf(generation)) {
  const knownCodes = [generation.code, ...(generation.comparisonCodes || []), ...specs.map(spec => spec.code)]
    .filter(Boolean).map(normalizeModelQuery)
  return [
    car.maker,
    car.searchName || car.vehicleName,
    car.slug,
    ...scopedVehicleAliases(car, [generation.title, ...specs.map(spec => spec.grade)]).filter(alias => !/\d/.test(alias) || normalizeModelQuery(alias).length <= 2 ||
      car.codeAliasGenerations?.[alias] === index ||
      knownCodes.some(code => code.includes(normalizeModelQuery(alias)))),
    japaneseNames[car.slug],
    generation.title,
    generation.code,
    ...(generation.comparisonCodes || []),
    ...specs.map(spec => spec.code),
    generation.era,
  ]
    .filter(Boolean)
    .flatMap(value => expandCompactCodes(value).split(/[\s/／・,、]+/))
    .map(normalizeModelQuery)
    .filter(Boolean)
}

function tokenMatches(term, tokens) {
  if (tokens.some(token => token === term || (term.length >= 3 && token.includes(term)))) return true
  // A one-character mistake in a chassis code can identify another model.
  // Tolerate typos in names only; never turn an unverified code into a hit.
  return !/\d/.test(term) && term.length >= 4 && tokens.some(token => token.length >= 4 && !/\d/.test(token) && withinOneEdit(term, token))
}

const intentWords = new Map([
  ['前期', /前期|zenki|facelift/i], ['後期', /後期|kouki|facelift/i],
  ['前期後期', /前期|後期|zenki|kouki|facelift/i],
  ['中古', /中古|used/i], ['グレード', /グレード|grade/i],
  ['燃費', /燃費|fuel/i], ['荷室', /荷室|ラゲッジ|cargo/i],
  ['駐車', /駐車|parking|サイズ|size/i], ['安全装備', /安全|装備|safety/i],
].map(([word, pattern]) => [normalizeModelQuery(word), pattern]))

export function modelQueryTerms(query) {
  return String(query).normalize('NFKC').trim().split(/[\s/／,、]+/).map(normalizeModelQuery)
    .flatMap(term => {
      // 車名と「年式」を続けた入力だけ分ける。型式の数字や
      // 「2026年モデル」のような世代名は分割しない。
      if (modelYearFromTerm(term) !== null) return [term]
      const joined = /^(.+?)((?:西暦)?(?:19|20)\d{2}(?:年式|年)|(?:昭和|平成|令和)(?:元|\d{1,2})(?:年式|年))(.*)$/.exec(term)
      const code = joined?.[3] || ''
      return joined && modelYearFromTerm(joined[2]) !== null &&
        // A model identity and a valid year already remain separate terms.
        // Preserve short catalog trims such as Z and S-Z as exact grade words;
        // downstream matching still refuses an unknown trim or a trim alone.
        (!code || /^[a-z][a-z0-9]*$/.test(code))
        ? [joined[1], joined[2], code].filter(Boolean) : [term]
    }).filter(Boolean)
}

export function modelYearFromTerm(term) {
  const western = /^(?:西暦)?((?:19|20)\d{2})(?:年式|年)?$/.exec(term)
  if (western) return Number(western[1])
  const japanese = /^(昭和|平成|令和)(元|\d{1,2})(?:年式|年)?$/.exec(term)
  if (!japanese) return null
  const number = japanese[2] === '元' ? 1 : Number(japanese[2])
  const era = { 昭和: { offset: 1925, end: 64 }, 平成: { offset: 1988, end: 31 }, 令和: { offset: 2018, end: 99 } }[japanese[1]]
  return number >= 1 && number <= era.end ? era.offset + number : null
}

const isModelYear = term => modelYearFromTerm(term) !== null

// Catalog labels sometimes join a Japanese powertrain and a short trim code,
// e.g. ハイブリッドS-G. Accept the normal spaced query as the same exact tokens.
function gradeWords(grade) {
  const original = String(grade)
  const separated = original.replace(/([ぁ-んァ-ヶ])(?=[A-Za-z][A-Za-z-]{0,5}(?:[\s/／・,、]|$))/g, '$1 ')
  return [...new Set([original, separated].flatMap(text => text.split(/[\s/／・,、]+/).map(normalizeModelQuery).filter(Boolean)))]
}

// Explicit comparison separators should not become an unknown chassis code or
// a search term. Keep this parser scoped to pair resolution; ordinary model
// names and guide intents still use the existing token rules.
function comparisonTerms(query) {
  return String(query).normalize('NFKC').trim().split(/\s*vs\.?\s*|と|[\s/／,、]+/i)
    .map(normalizeModelQuery).filter(term => term && term !== '比較')
}

function guideText(guide) {
  return [guide.href, guide.label, guide.title, guide.description].filter(Boolean).join(' ')
}

function sameCarGenerationComparison(cars, terms) {
  if (terms.length !== 3) return null
  const candidates = cars.filter(car => [car.vehicleName, car.slug, ...(car.aliases || []), ...(japaneseNames[car.slug] || '').split(/\s+/)]
    .some(name => name && normalizeModelQuery(name) === terms[0]))
  if (candidates.length !== 1) return null
  const car = candidates[0]
  const indices = terms.slice(1).map(term => car.generations
    .map((generation, index) => ({ generation, index }))
    .filter(({ generation }) => [generation.title, generation.era].some(value => normalizeModelQuery(value) === term)))
  if (indices.some(matches => matches.length !== 1) || indices[0][0].index === indices[1][0].index) return null
  const [left, right] = indices.map(matches => matches[0].index)
  return {
    href: `/choose-two-vehicles.html?${new URLSearchParams({ left: `${car.slug}:${left}`, right: `${car.slug}:${right}` })}`,
    label: `${car.vehicleName} ${car.generations[left].title}と${car.generations[right].title}を比較`,
    meta: '指定された2世代の画像と確認済み仕様を比較', kind: '任意比較',
  }
}

function namedGenerationPair(cars, terms) {
  if (terms.length !== 4) return null
  const resolve = (name, generationName) => {
    const candidates = cars.filter(car => [car.vehicleName, car.slug, ...(car.aliases || []),
      ...(japaneseNames[car.slug] || '').split(/\s+/)]
      .some(alias => alias && normalizeModelQuery(alias) === name))
    if (candidates.length !== 1) return null
    const car = candidates[0]
    const matches = car.generations.map((generation, index) => ({ generation, index }))
      .filter(({ generation }) => [generation.title, generation.era].some(value => normalizeModelQuery(value) === generationName))
    return matches.length === 1 ? { car, ...matches[0] } : null
  }
  const left = resolve(terms[0], terms[1])
  const right = resolve(terms[2], terms[3])
  if (!left || !right || left.car.slug === right.car.slug) return null
  return {
    href: `/choose-two-vehicles.html?${new URLSearchParams({ left: `${left.car.slug}:${left.index}`, right: `${right.car.slug}:${right.index}` })}`,
    label: `${left.car.vehicleName} ${left.generation.title}と${right.car.vehicleName} ${right.generation.title}を比較`,
    meta: '両車の指定世代を画像・確認済み仕様で比較', kind: '任意比較',
  }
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
  const terms = String(query).normalize('NFKC').trim().split(/\s+|[、,／/]+|と|\bvs\.?\b/i).map(normalizeModelQuery).filter(Boolean)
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
  const terms = modelQueryTerms(query).filter(term => !intentWords.has(term))
  if (!terms.length || terms.every(isModelYear)) return []
  return cars.flatMap(car => {
    // 掲載表示名の旧・新名称併記はこの車種の名前1つとして扱う。
    // 旧名単独は従来どおり世代を限定する。
    const displayed = String(car.vehicleName || '')
    const carTerms = displayed.includes(' / ') && String(query).includes(displayed)
      ? modelQueryTerms(String(query).replace(displayed, car.searchName || displayed.split(' / ')[0]))
        .filter(term => !intentWords.has(term))
      : terms
    return car.generations.filter((g, index) => {
      const specs = availableComparisonSpecs(car.slug, index)
      const tokens = searchTokens(car, g, specs, index)
      // Grade names are searchable only when an exact manufacturer catalog row
      // belongs to this published generation. A trim name alone cannot identify
      // a vehicle and never creates a guessed grade for another model year.
      // A one-letter trim is meaningful only after a model identity term has
      // matched; it must never establish the model by itself.
      const gradeTokens = specs.flatMap(spec => gradeWords(spec.grade)).filter(token => token.length >= 2 || /^[a-z]$/.test(token))
      const identity = carTerms.some(term => !isModelYear(term) && tokenMatches(term, tokens))
      if (!identity) return false
      const year = carTerms.map(modelYearFromTerm).find(Boolean)
      if (year) {
        // A grade or individual catalog code added later in this same generation
        // cannot identify a vehicle registered before its documented release.
        const gradeTerms = carTerms.filter(term => gradeTokens.includes(term) && !tokenMatches(term, tokens))
        if (gradeTerms.length && !specs.some(spec => Number(spec.grade.slice(0, 4)) === year &&
          gradeTerms.every(term => gradeWords(spec.grade).includes(term)))) return false
        const exactCodeTerms = carTerms.filter(term => /[a-z]/.test(term) &&
          specs.some(spec => [normalizeModelQuery(spec.code), normalizeModelQuery(spec.code.split('-').at(-1))].includes(term)))
        if (exactCodeTerms.some(term => !specs.some(spec =>
          [normalizeModelQuery(spec.code), normalizeModelQuery(spec.code.split('-').at(-1))].includes(term) &&
          Number(spec.grade.slice(0, 4)) <= year))) return false
      }
      return carTerms.every(term => isModelYear(term)
        ? findGenerationsByYear(car, modelYearFromTerm(term)).includes(g)
        : tokenMatches(term, tokens) || gradeTokens.includes(term))
    }).map(g => ({car, generation:g}))
  })
}

// Fill a grade only when the user's year, code and trim words identify exactly
// one published catalog row. A generation or a shared model code alone does
// not identify a purchase candidate.
export function exactGradeFromModelQuery(car, index, query) {
  const specs = availableComparisonSpecs(car.slug, index).filter(spec => spec.source && spec.grade && spec.code)
  const terms = modelQueryTerms(query)
  const years = terms.map(modelYearFromTerm).filter(year => year !== null)
  const codeTerms = terms.filter(term => /[a-z]/.test(term) && specs.some(spec =>
    [spec.code, spec.code.split('-').at(-1)].map(normalizeModelQuery).includes(term)))
  // Catalogs commonly use one-letter trims (G, X, Z). Treat one as an exact
  // grade word only after both the model year and chassis code have already
  // scoped the candidate set; the letter alone must never guess a row.
  const gradeTerms = terms.filter(term => (term.length >= 2 || /^[a-z]$/.test(term) && years.length && codeTerms.length) &&
    specs.some(spec => gradeWords(spec.grade).includes(term)) &&
    !years.some(year => term.startsWith(String(year))) && !codeTerms.includes(term))
  if (!codeTerms.length && !gradeTerms.length) return null
  const matched = specs.filter(spec => years.every(year => Number(spec.grade.slice(0, 4)) === year) &&
    codeTerms.every(term => [spec.code, spec.code.split('-').at(-1)].map(normalizeModelQuery).includes(term)) &&
    gradeTerms.every(term => gradeWords(spec.grade).includes(term)))
  return matched.length === 1 ? matched[0].id : null
}

export function findModelDestinations(cars, query, limit = 8) {
  const exactPair = namedGenerationPair(cars, comparisonTerms(query))
  if (exactPair) return [exactPair].slice(0, limit)
  const normalized = normalizeModelQuery(query)
  const bothSiblings = normalized.includes(normalizeModelQuery('ノア')) &&
    ['ヴォクシー', 'ボクシー', 'voxy'].some(name => normalized.includes(normalizeModelQuery(name)))
  if (bothSiblings) {
    const generic = {
      href: `/choose-two-vehicles.html?${new URLSearchParams({ leftCar: 'noah', rightCar: 'voxy' })}`,
      label: 'ノアとヴォクシーの世代を選んで比較',
      meta: '年式・型式を確認して世代を指定', kind: '任意比較',
    }
    const is80 = /80系|zrr8|zwr8/.test(normalized)
    const is90 = /90系|mzra9|zwr9/.test(normalized)
    if (is80 && !is90) return [{
      href: '/noah-voxy-80-used-compare.html', label: 'ノア80系・ヴォクシー80系の中古車比較',
      meta: '購入候補2台の仕様・見積もりを確認', kind: '比較',
    }, generic].slice(0, limit)
    if (is90 && !is80) return [{
      href: '/compare-voxy-noah.html', label: 'ノア90系・ヴォクシー90系の外観比較',
      meta: '現行90系兄弟車の顔つきを比較', kind: '比較',
    }, generic].slice(0, limit)
    // A pair of names alone does not identify a generation. Offer explicit
    // choices rather than treating an older or mixed query as a 90-series car.
    return [generic].slice(0, limit)
  }
  const terms = modelQueryTerms(query)
  const sameCarComparison = sameCarGenerationComparison(cars, comparisonTerms(query))
  if (sameCarComparison) return [sameCarComparison]
  if (terms.length === 3 && terms[1] === terms[2] && /^\d{2,3}系$/.test(terms[1])) return []
  const pairYear = terms.some(isModelYear)
  const pair = findNamedVehiclePair(cars, pairYear
    ? terms.filter(term => !isModelYear(term)).join(' ')
    : query)
  if (pair) {
    const [left, right] = pair
    const comparison = {
      href: `/choose-two-vehicles.html?${new URLSearchParams({ leftCar: left.slug, rightCar: right.slug })}`,
      label: `${left.vehicleName}と${right.vehicleName}の世代を選んで比較`,
      meta: '画像・型式と確認済み仕様を同じ画面で見る',
      kind: '任意比較',
    }
    const sharedGuide = !pairYear && (left.guides || []).find(guide => guide.href?.startsWith('/') &&
      (right.guides || []).some(other => other.href === guide.href))
    return [
      ...(sharedGuide ? [{ href: sharedGuide.href, label: sharedGuide.label || sharedGuide.title, meta: sharedGuide.description || '車種間の比較記事', kind: '比較' }] : []),
      comparison,
    ].slice(0, limit)
  }
  const matches = findModels(cars, query)
  const intentFilters = terms.map(term => intentWords.get(term)).filter(Boolean)
  // A model code or a numbered generation identifies a particular vehicle.
  // Do not fill the limited results with unrelated guides for that car.
  const specificTerms = terms
    .filter(term => (/[a-z]/.test(term) && /\d/.test(term) && term.length >= 2) || /^\d{2,3}系$/.test(term))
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
    const guides = (car.guides || []).filter(guide => guideBelongsToCar(guide, car) &&
      intentFilters.every(pattern => pattern.test(guideText(guide))))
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
    const carMatches = matches.filter(item => item.car.slug === car.slug)
    const yearSpecified = terms.some(isModelYear)
    if ((specificTerms.length || yearSpecified) && carMatches.length === 1) {
      const index = car.generations.indexOf(generation)
      const gradeId = exactGradeFromModelQuery(car, index, query)
      const href = `/choose-two-vehicles.html?${new URLSearchParams({ leftCar: car.slug, leftGeneration: String(index),
        ...(gradeId ? { leftGrade: gradeId } : {}) })}`
      // A published model may have a known release year and chassis code but
      // no grade-specific comparison row yet. Keep its history searchable
      // without implying that an exact specification can be selected.
      const hasVerifiedSpec = availableComparisonSpecs(car.slug, index)
        .some(spec => spec.source && spec.grade && spec.code)
      if (index >= 0 && hasVerifiedSpec && !seen.has(href)) {
        seen.add(href)
        const comparison = { href, label: `${car.vehicleName} ${generation.title}から比較を始める`,
          meta: gradeId ? '検索条件に一致する年式・グレードを選択済み。相手の車種を選ぶ' : '相手の車種と世代を選んで画像・仕様を比較', kind: '任意比較' }
        // Small result panels favor exact guides; larger panels keep one place
        // for the requested generation's comparison entry.
        if (limit >= 5 && results.length >= limit) results.splice(limit - 1, 0, comparison)
        else results.push(comparison)
      }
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
