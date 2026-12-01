import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
if (new Set(seatDriveDecisions.map(item => item.slug)).size !== seatDriveDecisions.length) throw new Error('Duplicate decision URL')
for (const item of seatDriveDecisions) {
  const car = (await import(`../src/cars/${item.car}.js`)).default
  const specs = availableComparisonSpecs(item.car, item.generation)
  const [left, right] = [item.left, item.right].map(id => specs.find(spec => spec.id === id))
  if (!left || !right || left.id === right.id || !left.source || !right.source || !left.grade || !right.grade || !left.code || !right.code) throw new Error(`${item.slug}: grade-fixed manufacturer sources required`)
  const image = item.image
  const compare = `/choose-two-vehicles.html?${new URLSearchParams({ left: `${item.car}:${item.generation}`, leftGrade: left.id, right: `${item.car}:${item.generation}`, rightGrade: right.id })}`
  const row = (label, value) => `<tr><th scope="row">${esc(label)}</th><td>${esc(value(left))}</td><td>${esc(value(right))}</td></tr>`
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(item.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a> <a href="/choose-two-vehicles.html">仕様を比較</a></nav>
<header class="guide-hero"><h1>${esc(item.title)}</h1><p>${esc(item.lead)}</p></header>
<section class="guide-answer"><h2>判断の要点</h2><p>${esc(item.answer)}</p></section>
<section><h2>比較に使う画像とその限界</h2>${image ? `<figure class="guide-visual"><img src="${esc(image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${esc(car.vehicleName)}の世代を題材にした制作画像。年式・グレードの証明ではない"><figcaption>既存の制作画像です。対象の年式・グレード・駆動方式・座席配置や実測寸法を証明しません。購入車両の公式写真と現車で外観を確認してください。</figcaption></figure>` : '<p>制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。外観はメーカー公式資料と現車で確認してください。</p>'}<p>比較する条件は以下のメーカー個別諸元の二仕様に限定します。同じ車名の別年式、別駆動方式、用品装着車へ数値を転用しません。</p></section>
<section><h2>年式とグレードを固定した公表値</h2><div class="table-scroll"><table><thead><tr><th scope="col">項目</th><th scope="col">左：${esc(left.grade)}</th><th scope="col">右：${esc(right.grade)}</th></tr></thead><tbody>
${row('型式', s => s.code)}${row('定員', s => `${s.seats}人`)}${row('駆動方式', s => s.drive)}${row('動力', s => s.powertrain || '未確認')}${row('全長', s => `${s.length} mm`)}${row('全幅', s => `${s.width} mm`)}${row('全高', s => `${s.height} mm`)}${row('ホイールベース', s => `${s.wheelbase} mm`)}${row('最小回転半径', s => `${s.turningRadius} m`)}${row('車両重量', s => `${s.weight} kg`)}${row('燃費', s => s.fuelEconomy ? `${s.fuelEconomy.cycle} ${s.fuelEconomy.kmPerL.toFixed(1)} km/L` : '未確認')}
</tbody></table></div><p>燃費は同じ測定方式の二仕様に限って参照します。JC08とWLTCを直接比較しません。数値に室内長、荷室、ドア開口や用品の寸法は含まれません。</p></section>
<section><h2>家庭で使う条件に置き換える</h2><p>${esc(item.situation)}</p></section>
<section><h2>中古車と現車の確認</h2><p>${esc(item.check)}</p><p>外形寸法だけで駐車可否は保証できません。ミラー、ドア開閉、車高を変える用品、機械式駐車場の重量などを管理者と確認してください。購入総額は車両価格に諸費用、保証、整備を加えた同じ条件で比べます。</p></section>
<section><h2>次に確認するページ</h2><div class="guide-actions"><a href="${esc(compare)}">この2仕様を比較画面で開く</a><a href="/cars/${esc(item.car)}.html">${esc(car.vehicleName)}の歴代モデル</a><a href="/parking-clearance.html">駐車枠を確認</a><a href="/used-car-condition-checklist.html">現車のチェックリスト</a><a href="${esc(item.related)}">${esc(item.relatedLabel)}</a></div></section>
<section><h2>公式出典と対象範囲</h2><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">左のトヨタ個別諸元：${esc(left.grade)}</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">右のトヨタ個別諸元：${esc(right.grade)}</a></li></ul><p>現車での試し方は編集部の提案です。公表値は試験条件であり、実燃費、積載可能な荷物、雪道の安全、購入費用を保証しません。</p></section>
<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  const target = new URL(`${item.slug}.html`, `file://${root}`)
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== html) throw new Error(`Outdated: ${item.slug}`)
  } else writeFileSync(target, html)
}
console.log(`${seatDriveDecisions.length} seat/drive decisions ${process.argv.includes('--check') ? 'checked' : 'generated'}`)
