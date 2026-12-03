import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase19ParkingSeatGuides } from '../src/data/phase19-parking-seat-guides.js'
import { phase21ParkingPurchaseFollowups } from '../src/data/phase21-parking-purchase-followups.js'
import { phase121ParkingSeatSupplements } from '../src/data/phase121-parking-seat-supplements.js'
import { phase126SuzukiParkingSupplements } from '../src/data/phase126-suzuki-guide-supplements.js'
import { phase132HondaParkingSupplements } from '../src/data/phase132-honda-nongrade-supplements.js'
import { phaseN2ExistingDecisionEvidence } from '../src/data/phase-n2-existing-decision-evidence.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const sourceDomain = /^https:\/\/(?:www\.honda\.co\.jp|toyota\.jp|www\.subaru\.co\.jp|ucar\.subaru\.jp|www\.suzuki\.co\.jp|www\.daihatsu\.com|u-catch\.daihatsu\.co\.jp|global\.nissannews\.com)\//
const quantity = (value, unit) => Number.isFinite(value) ? `${value} ${unit}` : '未確認'
const fuel = spec => Number.isFinite(spec.fuelEconomy?.kmPerL) && spec.fuelEconomy?.cycle
  ? `${esc(spec.fuelEconomy.cycle)} ${spec.fuelEconomy.kmPerL.toFixed(1)} km/L` : '未確認'
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const checkOnly = args.includes('--check')
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir=')) ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || (outputDir && !selectedSlug) ||
    (selectedSlug && !phase19ParkingSeatGuides.some(item => item.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-guide-slug> [--check] [--output-dir=<directory>] for targeted rendering or checking')
}

if (new Set(phase19ParkingSeatGuides.map(item => item.slug)).size !== phase19ParkingSeatGuides.length) throw Error('Duplicate parking and seating URL')
for (const item of phase19ParkingSeatGuides) {
  if (selectedSlug && item.slug !== selectedSlug) continue
  const candidates = availableComparisonSpecs(item.car, item.generation)
  const left = candidates.find(spec => spec.id === item.left)
  const right = candidates.find(spec => spec.id === item.right)
  if (!left || !right || left.id === right.id || !left.code || !right.code || !sourceDomain.test(left.source) || !sourceDomain.test(right.source)) throw Error(`Unverified pair: ${item.slug}`)
  if (item.matrix.length < 3 || item.checks.length !== 3 || !item.related.startsWith('/') || !existsSync(`${root}${item.related.slice(1)}`)) throw Error(`Incomplete decision: ${item.slug}`)
  const facts = [
    ['発売時の対象', left.grade, right.grade], ['型式', left.code, right.code],
    ['定員', quantity(left.seats, '人'), quantity(right.seats, '人')],
    ['駆動方式', left.drive || '未確認', right.drive || '未確認'],
    ['全長', quantity(left.length, 'mm'), quantity(right.length, 'mm')],
    ['全幅', quantity(left.width, 'mm'), quantity(right.width, 'mm')],
    ['全高', quantity(left.height, 'mm'), quantity(right.height, 'mm')],
    ['最小回転半径', quantity(left.turningRadius, 'm'), quantity(right.turningRadius, 'm')],
    ['車両重量', quantity(left.weight, 'kg'), quantity(right.weight, 'kg')],
    ['燃費', fuel(left), fuel(right)],
  ]
  const rows = facts.map(([label, a, b]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')
  const choiceRows = item.matrix.map(([question, a, b]) => `<tr><th scope="row">${esc(question)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')
  const params = new URLSearchParams({ left: `${item.car}:${item.generation}`, leftGrade: left.id, right: `${item.car}:${item.generation}`, rightGrade: right.id })
  const compare = `/choose-two-vehicles.html?${params.toString().replace(/&/g, '&amp;')}`
  const steps = item.checks.map(check => `<li>${esc(check)}</li>`).join('')
  const sameCycle = left.fuelEconomy?.cycle && left.fuelEconomy.cycle === right.fuelEconomy?.cycle
  const additional = phase21ParkingPurchaseFollowups[item.slug]
  const additionalHtml = additional ? `<section data-phase21-parking-purchase="${esc(item.slug)}"><h2>${esc(additional.heading)}</h2><p>${esc(additional.use)}</p><p>${esc(additional.quote)}</p><p>上記の型式・グレードと個別メーカー諸元を確認してから、<a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${item.car}:${item.generation}:${left.id}`)}">左候補の見積りを入力</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${item.car}:${item.generation}:${right.id}`)}">右候補の見積りを入力</a>。実際の中古価格、保証、車庫契約費用はメーカー諸元から推測せず販売書面に置き換えます。</p></section>` : ''
  const evidence = phaseN2ExistingDecisionEvidence[item.slug]
  const evidenceHtml = evidence ? `<section data-phase-n2-purchase-evidence="${esc(item.slug)}"><h2>契約前に残す3つの証拠</h2><ol class="steps"><li>${esc(evidence.record)}</li><li>${esc(evidence.inspection)}</li><li>下記のメーカー個別諸元を見積書と一緒に保存し、価格、装備、保証、現車状態を公表諸元から推測しません。</li></ol><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">候補A：${esc(left.grade)}（${esc(left.code)}）</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">候補B：${esc(right.grade)}（${esc(right.code)}）</a></li></ul><p><a href="${esc(evidence.href)}">${esc(evidence.label)}</a></p></section>` : ''
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"><title>${esc(item.title)} | CarVista</title><meta name="description" content="${esc(item.lead)}"></head><body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(item.slug)}">
<nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/${esc(item.car)}.html">歴代モデル</a></nav>
<header class="guide-hero"><h1>${esc(item.title)}</h1><p>${esc(item.lead)}</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${esc(item.answer)}</p></section>
<section><h2>比較条件と公表諸元</h2><p>照合済み制作画像はありません。外観の近さで定員や駆動方式を推測せず、年式とグレードを固定した公表値を下表で比べます。</p><div class="table-scroll"><table><thead><tr><th scope="col">項目</th><th scope="col">左の候補</th><th scope="col">右の候補</th></tr></thead><tbody>${rows}</tbody></table></div><p>同じ測定方式の数値だけを比べます。${sameCycle ? `燃費は両方${esc(left.fuelEconomy.cycle)}の試験値です。` : '燃費の測定方式か公表値が揃わない場合、数値を直接比較しません。'}積載時の実車高、用品、室内と荷室の寸法を外形から推定しません。</p></section>
<section><h2>使う条件で候補を選ぶ</h2><div class="table-scroll"><table><thead><tr><th scope="col">判断する場面</th><th scope="col">左なら</th><th scope="col">右なら</th></tr></thead><tbody>${choiceRows}</tbody></table></div><p>${esc(item.situation)}</p></section>
<section><h2>購入総額と現車確認</h2><p>${esc(item.budget)}</p><ol class="steps">${steps}</ol><p>支援機能やドアの作動を危険な走行で試さず、販売店の案内と取扱説明書に従います。諸元値だけで車庫適合を保証しません。</p></section>
${additionalHtml}<section><h2>この条件を比較画面へ渡す</h2><div class="guide-actions"><a href="${compare}">この2仕様を比較</a><a href="/parking-clearance.html">駐車枠を確認</a><a href="/used-car-estimate-compare.html">諸費用込みで比較</a><a href="${esc(item.related)}">${esc(item.relatedLabel)}</a></div></section>
<section><h2>メーカー公式の対象諸元</h2><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">左：${esc(left.grade)}</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">右：${esc(right.grade)}</a></li></ul><p>資料の発売時点、型式、グレード、駆動方式と定員を固定しました。現車確認の順番と費用の仮定は編集部の判断です。</p></section>
${(phase121ParkingSeatSupplements[item.slug] || '') + (phase126SuzukiParkingSupplements[item.slug] || '') + (phase132HondaParkingSupplements[item.slug] || '')}${evidenceHtml}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
  const target = resolve(outputDir || root, `${item.slug}.html`)
  if (checkOnly) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== html) throw Error(`Outdated: ${item.slug}`)
  } else writeFileSync(target, html)
}
console.log(`${selectedSlug ? 1 : phase19ParkingSeatGuides.length} source-fixed parking/seat guides ${checkOnly ? 'checked' : 'rendered'}`)
