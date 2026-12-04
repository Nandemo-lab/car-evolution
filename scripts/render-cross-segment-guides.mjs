import { writeFile, readFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { crossSegmentGuides } from '../src/data/cross-segment-guides.js'
import { crossSegmentPurchaseExamples } from '../src/data/cross-segment-purchase-examples.js'
import { phase13AltRenderedFollowups } from '../src/data/phase13-alt-rendered-followups.js'
import { phase20CrossSegmentEvidence } from '../src/data/phase20-cross-segment-evidence.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { annualFuelComparison, fuelCostEligibility } from '../src/vehicle-running-cost.js'

const root = new URL('../', import.meta.url)
const safe = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export async function renderCrossGuide(guide) {
  const cars = await Promise.all(guide.cars.map(async item => {
    const car = (await import(new URL(`../src/cars/${item.slug}.js`, import.meta.url))).default
    const generation = car.generations[item.generation]
    if (!generation) throw new Error(`${guide.slug}: unknown generation for ${item.slug}`)
    if (generation.image) await access(new URL(`../public${generation.image}`, import.meta.url))
    return { ...item, index: item.generation, car, generation }
  }))
  const comparisonQuery = new URLSearchParams({
    left: `${cars[0].slug}:${cars[0].index}`,
    right: `${cars[1].slug}:${cars[1].index}`,
  })
  const figures = cars.map(item => item.generation.image
    ? `<figure class="guide-visual"><img loading="lazy" src="${safe(item.generation.image)}" alt="${safe(item.label)}の世代を表す制作ビジュアル" width="1600" height="900"><figcaption>${safe(item.label)}の制作ビジュアル。写真による個別の年式・グレード・仕様の証明ではありません。</figcaption></figure>`
    : `<p class="guide-visual">${safe(item.label)}の制作画像は外観不一致のため掲載を停止しています。<a href="${safe(item.source)}">メーカー公式写真</a>と対象年式の現車で灯火・グリルを照合してください。</p>`).join('')
  const modelRows = cars.map(item => `<tr><th scope="row">${safe(item.label)}</th><td>${safe(item.fact)}</td><td><a href="${safe(item.source)}" rel="noopener noreferrer">メーカー発表資料</a></td></tr>`).join('')
  const questions = guide.questions.map(([question, method]) => `<tr><th scope="row">${safe(question)}</th><td>${safe(method)}</td></tr>`).join('')
  const related = guide.next.map(item => `<li><a href="${safe(item.href)}">${safe(item.text)}</a></li>`).join('')
  const gradeCheck = guide.gradeCheck ? `<section><h2>${safe(guide.gradeCheck.title)}</h2><p>${safe(guide.gradeCheck.text)}</p><p>${guide.gradeCheck.sources.map(([label, url]) => `<a href="${safe(url)}" rel="noopener noreferrer">${safe(label)}</a>`).join('／')}</p></section>` : ''
  const fieldStudy = guide.fieldStudy?.map(section => `<section><h2>${safe(section.title)}</h2>${section.paragraphs.map(paragraph => `<p>${safe(paragraph)}</p>`).join('')}${section.steps?.length ? `<ol class="steps">${section.steps.map(step => `<li>${safe(step)}</li>`).join('')}</ol>` : ''}<p>資料：${section.sources.map(([label, url]) => `<a href="${safe(url)}" rel="noopener noreferrer">${safe(label)}</a>`).join('／')}</p></section>`).join('') || ''
  const exact = phase20CrossSegmentEvidence[guide.slug]
  const exactRows = exact?.ids.map((id, index) => {
    const item = cars[index]
    const spec = availableComparisonSpecs(item.slug, item.index).find(row => row.id === id)
    if (!spec?.source || !spec.grade || !spec.code) throw new Error(`${guide.slug}: missing exact official grade ${item.slug}:${item.index}:${id}`)
    return { item, spec }
  })
  const exactQuery = exactRows && new URLSearchParams({
    left: `${cars[0].slug}:${cars[0].index}`, leftGrade: exact.ids[0],
    right: `${cars[1].slug}:${cars[1].index}`, rightGrade: exact.ids[1],
  })
  const exactTable = exactRows ? `<section data-phase20-exact-grades><h2>型式とグレードを固定した2台の例</h2><p>車名全体の代表値ではなく、以下の発売年月・グレード・駆動方式に限るメーカー公表値です。後年の改良やオプション装着車に転用しません。</p><div class="table-scroll"><table><thead><tr><th scope="col">対象</th><th scope="col">年式・グレードと型式</th><th scope="col">外寸と定員</th><th scope="col">公表燃費</th><th scope="col">資料</th></tr></thead><tbody>${exactRows.map(({ item, spec }) => `<tr><th scope="row">${safe(item.label)}</th><td>${safe(spec.grade)}（${safe(spec.code)}）</td><td>${['length', 'width', 'height'].every(key => Number.isFinite(spec[key])) ? `${[spec.length, spec.width, spec.height].map(x => x.toLocaleString('ja-JP')).join(' × ')} mm` : '外寸はこの資料で未確認'}／${Number.isInteger(spec.seats) ? `${spec.seats}人` : '定員未確認'}</td><td>${spec.fuelEconomy ? `${spec.fuelEconomy.kmPerL.toFixed(1)} km/L（${safe(spec.fuelEconomy.cycle)}）` : 'この資料で未確認'}</td><td><a href="${safe(spec.source)}" rel="noopener noreferrer">個別諸元</a></td></tr>`).join('')}</tbody></table></div><p>${safe(exact.question)}</p><p><a href="/choose-two-vehicles.html?${safe(exactQuery)}">この2仕様を比較画面で開く</a>。燃費の測定モードが異なる場合は数値差を直接計算せず、見積額や現車状態も別に確認します。</p></section>` : ''
  let fuelScenario = ''
  if (exact?.fuelScenario) {
    const specs = exactRows?.map(row => row.spec)
    const eligibility = fuelCostEligibility(specs)
    if (eligibility) throw new Error(`${guide.slug}: fuel scenario needs two comparable official grades: ${eligibility}`)
    const { distanceKm, yenPerLitre } = exact.fuelScenario
    const result = annualFuelComparison({ distanceKm, yenPerLitre,
      leftEconomy: specs[0].fuelEconomy, rightEconomy: specs[1].fuelEconomy })
    const yen = number => number.toLocaleString('ja-JP')
    fuelScenario = `<section data-exact-fuel-scenario><h2>同じ距離・単価で燃料費を仮置きする</h2><p>この2仕様の${safe(result.cycle)}公表燃費だけを用い、年間${yen(distanceKm)}km、ガソリン${yen(yenPerLitre)}円/Lを仮定します。年間燃料費は左が約${yen(result.leftAnnualYen)}円、右が約${yen(result.rightAnnualYen)}円、差は約${yen(result.differenceYen)}円です。各車の「年間距離 ÷ 公表燃費 × 仮の単価」を円単位に丸め、差を計算しました。</p><p>公表燃費は実燃費ではありません。中古車の購入価格、税・保険、整備、保証、将来の売却額を含まないため、この差だけでは総負担の優劣を決められません。<a href="/choose-two-vehicles.html?${safe(exactQuery)}">この2仕様の距離・単価と実際の購入総額を入力</a>し、両車を同じ保有期間で比べてください。</p></section>`
  }
  const price = guide.priceStudy
  const priceStudy = price ? `<section><h2>${safe(price.title)}</h2><p>${safe(price.intro)}</p><div class="table-scroll"><table><caption>${safe(price.caption)}</caption><thead><tr>${price.columns.map(column => `<th scope="col">${safe(column)}</th>`).join('')}</tr></thead><tbody>${price.rows.map(row => `<tr><th scope="row">${safe(row[0])}</th>${row.slice(1).map(value => `<td>${safe(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${safe(price.detail)} ${price.sources.map(([label, url]) => `<a href="${safe(url)}" rel="noopener noreferrer">${safe(label)}</a>`).join('・')}。</p></section>` : ''
  const alt = phase13AltRenderedFollowups[guide.slug]
  const altFollowup = alt ? `<section data-phase13-alt-link="${safe(alt.slug)}"><h2>${safe(alt.heading)}</h2><p>${safe(alt.text)} <a href="/${safe(alt.slug)}.html">公式資料で対象仕様を確認する</a></p></section>` : ''
  return `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body>
<main class="sibling-guide sienta-code-guide" data-guide-id="${safe(guide.slug)}">
<nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav>
<header class="guide-hero"><h1>${safe(guide.title)}</h1><p>${safe(guide.lead)}</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${safe(guide.answer)}</p></section>
<section aria-label="両車の世代を表す画像">${figures}<p>制作画像とメーカーの実車写真は異なります。外観の判断には型式、登録時期、対象グレードの公式写真を合わせてください。</p></section>
<section><h2>対象車と公式資料を固定する</h2><div class="table-scroll"><table><thead><tr><th scope="col">車種・世代</th><th scope="col">今回の資料で確認できること</th><th scope="col">公式資料</th></tr></thead><tbody>${modelRows}</tbody></table></div><p>発表時の一般説明を、後年の全グレードや中古車の個体装備へ広げません。数値は同じ年式・型式・グレード・駆動方式で確認できる場合だけ<a href="/choose-two-vehicles.html?${safe(comparisonQuery)}">2台比較</a>に表示します。</p></section>
${exactTable}${fuelScenario}${priceStudy}<section><h2>現車と見積もりで比べる3点</h2><div class="table-scroll"><table><thead><tr><th scope="col">判断すること</th><th scope="col">確認方法</th></tr></thead><tbody>${questions}</tbody></table></div></section>
<section><h2>どちらを候補に残すか</h2><p>${safe(guide.decision)}</p><ol class="steps"><li>車検証または注文書で型式、初度登録、定員、駆動方式を確認する。</li><li>選んだグレードのメーカー資料と現車装備を照合し、試乗・荷物・車庫の条件をそろえる。</li><li>支払総額、修復歴、整備記録、保証を1台ごとに書き出す。実際の状態や価格は個体ごとに異なる。</li></ol><p><a href="/used-car-condition-checklist.html">現車確認チェックリスト</a> ｜ <a href="/parking-clearance.html">駐車枠と寸法を確認</a> ｜ <a href="/choose-two-vehicles.html?${safe(comparisonQuery)}">世代を指定して比較</a></p></section>
${crossSegmentPurchaseExamples[guide.slug] ? `<section><h2>見積もり前に残る判断</h2><p>${safe(crossSegmentPurchaseExamples[guide.slug])}</p></section>\n` : ''}${gradeCheck}${fieldStudy}<section><h2>関連ガイド</h2><ul>${related}</ul><p><a href="/cars/${safe(cars[0].slug)}.html">${safe(cars[0].car.vehicleName)}の歴代</a> ／ <a href="/cars/${safe(cars[1].slug)}.html">${safe(cars[1].car.vehicleName)}の歴代</a></p></section>${guide.followUp ? `
<section class="cross-segment-next"><h2>${safe(guide.followUp.title)}</h2><p>${safe(guide.followUp.text)}</p><p><a href="${safe(guide.followUp.href)}">2018年の定員と動力を照合</a>｜<a href="${safe(guide.followUp.source)}" rel="noopener noreferrer">Honda2018年発売資料</a></p></section>` : ''}${guide.safetyFollowUp ? `\n<section><h2>${safe(guide.safetyFollowUp.title)}</h2><p>${safe(guide.safetyFollowUp.text)}</p><p><a href="${safe(guide.safetyFollowUp.href)}">公式資料に沿った装備の確認表</a></p></section>` : ''}
${altFollowup}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
}

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const requestedSlug = process.argv.includes('--slug') ? process.argv[process.argv.indexOf('--slug') + 1] : null
  if (requestedSlug && !crossSegmentGuides.some(guide => guide.slug === requestedSlug)) throw new Error(`Unknown cross-segment guide: ${requestedSlug}`)
  for (const guide of crossSegmentGuides.filter(item => !requestedSlug || item.slug === requestedSlug)) {
    const html = await renderCrossGuide(guide)
    const target = new URL(`../${guide.slug}.html`, import.meta.url)
    if (process.argv.includes('--check')) {
      if (await readFile(target, 'utf8') !== html) throw new Error(`Outdated cross-segment guide: ${guide.slug}`)
    } else await writeFile(target, html)
    console.log(guide.slug)
  }
}
