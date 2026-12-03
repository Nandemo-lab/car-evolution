import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'
import { phase126SuzukiSeatDriveSupplements } from '../src/data/phase126-suzuki-guide-supplements.js'
import { phase129MitsubishiSeatSupplements } from '../src/data/phase129-mitsubishi-seat-supplements.js'
import { phase132HondaSeatSupplements, phase132HondaSeatSectionOverrides } from '../src/data/phase132-honda-nongrade-supplements.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = args.includes('--check')
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir=')) ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || ((checkOnly || outputDir) && !selectedSlug) ||
    (selectedSlug && !seatDriveDecisions.some(item => item.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-decision-slug> [--check] [--output-dir=<directory>] for targeted rendering or checking')
}
if (new Set(seatDriveDecisions.map(item => item.slug)).size !== seatDriveDecisions.length) throw new Error('Duplicate decision URL')
for (const item of seatDriveDecisions) {
  if (selectedSlug && item.slug !== selectedSlug) continue

  const car = (await import(`../src/cars/${item.car}.js`)).default
  const specs = availableComparisonSpecs(item.car, item.generation)
  const [left, right] = [item.left, item.right].map(id => specs.find(spec => spec.id === id))
  if (!left || !right || left.id === right.id || !left.source || !right.source || !left.grade || !right.grade || !left.code || !right.code) throw new Error(`${item.slug}: grade-fixed manufacturer sources required`)
  const image = item.image
  const compare = `/choose-two-vehicles.html?${new URLSearchParams({ left: `${item.car}:${item.generation}`, leftGrade: left.id, right: `${item.car}:${item.generation}`, rightGrade: right.id })}`
  const row = (label, value) => `<tr><th scope="row">${esc(label)}</th><td>${esc(value(left))}</td><td>${esc(value(right))}</td></tr>`
  const measured = (value, unit) => Number.isFinite(value) ? `${value} ${unit}` : '未確認'
  const sameCycle = left.fuelEconomy?.cycle && left.fuelEconomy.cycle === right.fuelEconomy?.cycle
  const economy = spec => Number.isFinite(spec.fuelEconomy?.kmPerL) && spec.fuelEconomy?.cycle
    ? `${spec.fuelEconomy.cycle} ${spec.fuelEconomy.kmPerL.toFixed(1)} km/L` : '未確認'
  const target = outputDir ? resolve(outputDir, `${item.slug}.html`) : new URL(`${item.slug}.html`, `file://${root}`)
  const previous = existsSync(target) ? readFileSync(target, 'utf8') : ''
  // Several existing buyer pages contain individually edited fuel, safety and
  // inspection sections after the generated source section. Regeneration must
  // carry those decisions forward rather than silently replacing them.
  const sourceEnd = '購入費用を保証しません。</p></section>'
  const afterSource = previous.indexOf(sourceEnd)
  const beforeFooter = previous.indexOf('<footer class="guide-footer">')
  const addenda = afterSource >= 0 && beforeFooter > afterSource
    ? previous.slice(afterSource + sourceEnd.length, beforeFooter).trim() : ''
  const supplement = item.supplement ? `<section><h2>${esc(item.supplement.title)}</h2>${item.supplement.intro ? `<p>${esc(item.supplement.intro)}</p>` : ''}${item.supplement.columns ? `<div class="table-scroll"><table><thead><tr>${item.supplement.columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${item.supplement.rows.map(([label, left, right]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(left)}</td><td>${esc(right)}</td></tr>`).join('')}</tbody></table></div>` : ''}<p>${esc(item.supplement.body)}</p>${item.supplement.sources ? `<p>${item.supplement.sources.map(([label, url]) => `<a href="${esc(url)}" rel="noopener noreferrer">${esc(label)}</a>`).join('／')}</p>` : ''}</section>` : ''
  const durableEvidence = (phase126SuzukiSeatDriveSupplements[item.slug] || '') + (phase129MitsubishiSeatSupplements[item.slug] || '') + (phase132HondaSeatSupplements[item.slug] || '')

  const remainingAddenda = durableEvidence
    ? addenda.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g, section => durableEvidence.includes(section) ? '' : section).trim()
    : addenda

  const html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(item.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a> <a href="/choose-two-vehicles.html">仕様を比較</a></nav>
<header class="guide-hero"><h1>${esc(item.title)}</h1><p>${esc(item.lead)}</p></header>
<section class="guide-answer"><h2>判断の要点</h2><p>${esc(item.answer)}</p></section>
<section><h2>比較に使う画像とその限界</h2>${image ? `<figure class="guide-visual"><img src="${esc(image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${esc(car.vehicleName)}の世代を題材にした制作画像。年式・グレードの証明ではない"><figcaption>既存の制作画像です。対象の年式・グレード・駆動方式・座席配置や実測寸法を証明しません。購入車両の公式写真と現車で外観を確認してください。</figcaption></figure>` : '<p>対象年式・グレードの照合済み制作画像はありません。このページでは画像の掲載を停止しました。画像は車両仕様を証明しません。メーカー公式発表の写真を確認し、現車と照合してください。</p>'}<p>比較する条件は以下のメーカー個別諸元の二仕様に限定します。同じ車名の別年式、別駆動方式、用品装着車へ数値を転用しません。</p></section>
<section><h2>年式とグレードを固定した公表値</h2><div class="table-scroll"><table><thead><tr><th scope="col">項目</th><th scope="col">左：${esc(left.grade)}</th><th scope="col">右：${esc(right.grade)}</th></tr></thead><tbody>
${row('型式', s => s.code)}${row('定員', s => Number.isInteger(s.seats) ? `${s.seats}人` : '未確認')}${row('駆動方式', s => s.drive || '未確認')}${row('動力', s => s.powertrain || '未確認')}${row('全長', s => measured(s.length, 'mm'))}${row('全幅', s => measured(s.width, 'mm'))}${row('全高', s => measured(s.height, 'mm'))}${row('ホイールベース', s => measured(s.wheelbase, 'mm'))}${row('最小回転半径', s => measured(s.turningRadius, 'm'))}${row('車両重量', s => measured(s.weight, 'kg'))}${row('燃費', economy)}
</tbody></table></div><p>${sameCycle ? `両仕様の燃費は${esc(left.fuelEconomy.cycle)}公表値です。` : '燃費の測定方式または公表値が揃わないため数値を直接比較しません。'} JC08・WLTC・旧10・15を混ぜません。数値に室内長、荷室、ドア開口や用品の寸法は含まれません。</p></section>
<section><h2>家庭で使う条件に置き換える</h2><p>${esc(item.situation)}</p>${item.situationSupplementHtml || ''}</section>
<section><h2>中古車と現車の確認</h2><p>${esc(item.check)}</p><p>外形寸法だけで駐車可否は保証できません。ミラー、ドア開閉、車高を変える用品、機械式駐車場の重量などを管理者と確認してください。購入総額は車両価格に諸費用、保証、整備を加えた同じ条件で比べます。</p></section>
<section><h2>次に確認するページ</h2><div class="guide-actions"><a href="${esc(compare)}">この2仕様を比較画面で開く</a><a href="/cars/${esc(item.car)}.html">${esc(car.vehicleName)}の歴代モデル</a><a href="/parking-clearance.html">駐車枠を確認</a><a href="/used-car-condition-checklist.html">現車のチェックリスト</a><a href="${esc(item.related)}">${esc(item.relatedLabel)}</a></div></section>
${item.nextGuide ? `<section><h2>同じX系の装備条件</h2><p>${esc(item.nextGuide.reason)} <a href="${esc(item.nextGuide.href)}">${esc(item.nextGuide.label)}</a></p></section>` : ''}
${supplement}
<section><h2>公式出典と対象範囲</h2><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">左のメーカー個別諸元：${esc(left.grade)}</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">右のメーカー個別諸元：${esc(right.grade)}</a></li></ul><p>現車での試し方は編集部の提案です。公表値は試験条件であり、実燃費、積載可能な荷物、雪道の安全、購入費用を保証しません。</p></section>
${durableEvidence}${remainingAddenda ? `${remainingAddenda}\n` : ''}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  const rendered = phase132HondaSeatSectionOverrides[item.slug]
    ? html.replace(/<section><h2>次に確認するページ<\/h2>[\s\S]*?<\/section>/, phase132HondaSeatSectionOverrides[item.slug])
    : html
  if (checkOnly) {
    if (readFileSync(target, 'utf8') !== rendered) throw new Error(`Outdated: ${item.slug}`)
  } else writeFileSync(target, rendered)
}
console.log(`${selectedSlug ? 1 : seatDriveDecisions.length} seat/drive decisions ${checkOnly ? 'checked' : 'generated'}`)
