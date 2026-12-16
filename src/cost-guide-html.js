import { annualFuelComparison, fuelCostEligibility } from './vehicle-running-cost.js'
import { costGuideCashWindows } from './data/cost-guide-cash-windows.js'

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const yen = value => value.toLocaleString('ja-JP')

export function renderVehicleCostGuide(guide, car, left, right) {
  if (!left || !right || left.id === right.id || !left.source || !right.source ||
      !left.grade || !right.grade || !left.code || !right.code) throw new Error(`${guide.slug}: published grades required`)
  const fuelIssue = fuelCostEligibility([left, right])
  if (fuelIssue) throw new Error(`${guide.slug}: ${fuelIssue}`)
  const estimate = annualFuelComparison({ distanceKm: guide.distanceKm, yenPerLitre: 170,
    leftEconomy: left.fuelEconomy, rightEconomy: right.fuelEconomy })
  const values = new URLSearchParams({ left: `${guide.car}:${guide.generation}`, leftGrade: left.id,
    right: `${guide.car}:${guide.generation}`, rightGrade: right.id })
  const comparison = `/choose-two-vehicles.html?${values}`
  const row = (label, key, unit = '') => `<tr><th scope="row">${label}</th><td>${esc(left[key])}${unit}</td><td>${esc(right[key])}${unit}</td></tr>`
  if (!guide.sensitivity) throw new Error(`${guide.slug}: scenario interpretation required`)
  if (!guide.purchaseTest || !guide.purchaseTest.includes('仮定')) throw new Error(`${guide.slug}: concrete purchase comparison and assumption required`)
  if (!guide.contractCheck || guide.contractCheck.length < 120) throw new Error(`${guide.slug}: vehicle-specific contract check required`)
  if (!guide.ownership || guide.ownership.length < 80) throw new Error(`${guide.slug}: ownership and sale decision required`)
  const mileageRows = [5000, 15000, 25000].map(distanceKm => {
    const value = annualFuelComparison({ distanceKm, yenPerLitre: 170,
      leftEconomy: left.fuelEconomy, rightEconomy: right.fuelEconomy })
    return `<tr><th scope="row">${yen(distanceKm)} km</th><td>約${yen(value.leftAnnualYen)}円</td><td>約${yen(value.rightAnnualYen)}円</td><td>約${yen(value.differenceYen)}円</td></tr>`
  }).join('')
  const cash = costGuideCashWindows[guide.slug]
  const cashWindow = cash ? `<section data-cost-cash-window="${esc(guide.slug)}"><h2>${esc(cash.title)}</h2><p>${esc(cash.question)}</p><p>${esc(cash.comparison)}</p><p>販売書面で月と金額を確認できた費用を、<a href="/first-year-car-cash-calendar.html">中古車購入後12か月の資金繰り計算</a>で分けてください。未確認額は0円として推測しません。</p></section>` : ''
  return `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a> <a href="/choose-two-vehicles.html">確認済み仕様を比較</a></nav>
<header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.lead)}</p></header>
<section class="guide-answer"><h2>判断の要点</h2><p>${esc(guide.answer)}</p></section>
<section><h2>対象仕様と画像の役割</h2>${guide.image ? `<figure class="guide-visual"><img src="${esc(guide.image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${esc(car.vehicleName)}を題材にした比較用制作画像。対象年次・グレードの証明ではない"><figcaption>既存の比較用制作画像です。対象年次・グレード・駆動方式の実車写真、寸法比、燃費の証明には使用できません。灯火や外装は購入車両の公式写真と現車で照合してください。</figcaption></figure>` : '<p>制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。車両の外観は購入車両の公式資料と現車で確認してください。</p>'}<p>数値は以下のメーカー個別諸元に固定します。車名だけが同じ別年次、別グレード、別駆動方式へ転用しません。</p></section>
<section><h2>メーカー公表の条件を並べる</h2><div class="table-scroll"><table><thead><tr><th scope="col">項目</th><th scope="col">左：${esc(left.grade)}</th><th scope="col">右：${esc(right.grade)}</th></tr></thead><tbody>
${row('型式', 'code')}${row('駆動方式', 'drive')}${row('動力', 'powertrain')}${row('定員', 'seats', '人')}${row('車両重量', 'weight', ' kg')}
<tr><th scope="row">${esc(estimate.cycle)}モード燃費</th><td>${left.fuelEconomy.kmPerL.toFixed(1)} km/L</td><td>${right.fuelEconomy.kmPerL.toFixed(1)} km/L</td></tr>
</tbody></table></div><p>重量と燃費は上記の年次・型式・グレード・駆動方式に限ります。JC08とWLTCの値は直接比較しません。 <a href="${esc(left.source)}" rel="noopener noreferrer">左のメーカー個別諸元</a> ／ <a href="${esc(right.source)}" rel="noopener noreferrer">右のメーカー個別諸元</a></p></section>
<section><h2>年間距離と燃料単価を仮定した例</h2><p>年間${yen(guide.distanceKm)} km、燃料単価170円/Lを仮定すると、左は約${yen(estimate.leftAnnualYen)}円/年、右は約${yen(estimate.rightAnnualYen)}円/年です。差は約${yen(estimate.differenceYen)}円/年。計算式は「年間距離 ÷ カタログ燃費 × 仮定の燃料単価」で各車を円単位に丸めています。実燃費、将来の燃料価格、電気代、税・保険・整備費は含みません。</p><p>距離や単価は家庭ごとに変わるので、<a href="${esc(comparison)}">この2仕様を比較画面で開く</a>と両方を変更できます。購入差額の回収年数はメーカー価格から推測せず、同じ条件の見積総額を左右両方に入力したときだけ示します。</p></section>
<section><h2>距離が変わると試算差はどう変わるか</h2><p>両車の燃費を上記の個別諸元に固定し、燃料単価を170円/Lに揃えた例です。年ごとの燃料使用量を別々に計算して円単位で丸めます。</p><div class="table-scroll"><table><thead><tr><th scope="col">年間走行距離</th><th scope="col">左の年間燃料費</th><th scope="col">右の年間燃料費</th><th scope="col">差の絶対値</th></tr></thead><tbody>${mileageRows}</tbody></table></div><p>${esc(guide.sensitivity)}</p><p>税、保険、車検、タイヤ、整備、価格差と実燃費は含まれません。走行距離と燃料単価は比較画面で自分の前提へ変更できます。</p></section>
<section><h2>${esc(guide.situationTitle)}</h2><p>${esc(guide.situation)}</p></section>
<section><h2>購入総額と燃料費をどう合わせるか</h2><p>${esc(guide.decision)}</p><p><a href="/used-car-estimate-compare.html">支払総額・整備費・下取りを別に比較</a>。燃料費差の試算だけで購入価格や年間維持費を保証しません。</p></section>
<section><h2>見積書で判断が変わる例</h2><p>${esc(guide.purchaseTest)}</p><p>例示した購入価格、売却額、整備費、駐車契約はメーカー公表値ではありません。対象個体の見積書と現車に置き換えてください。</p></section>
<section><h2>契約前にこの2仕様で確認する書類</h2><p>${esc(guide.contractCheck)}</p><div class="guide-actions"><a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${guide.car}:${guide.generation}:${left.id}`)}">左の仕様で見積もりを始める</a><a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${guide.car}:${guide.generation}:${right.id}`)}">右の仕様で見積もりを始める</a></div><p>最初の一台の仕様を引き継ぎます。見積画面で二台目と実際の支払総額を入力し、条件を保存して比較してください。</p></section>
${cashWindow}<section data-ownership-sale-decision><h2>保有期間と売却時の残債を同じ月で比べる</h2><p>${esc(guide.ownership)}</p><div class="guide-actions"><a href="/trade-in-vs-separate-sale.html">下取りと別売却の手取りを比較</a><a href="${esc(comparison)}">この2仕様の総保有費を比較</a></div><p>査定額、売却月、ローン残債は利用者が確認した値だけを使います。個人の入力値を広告計測へ送りません。</p></section>
${guide.additionalContext ? `<section><h2>${esc(guide.additionalContext.title)}</h2><p>${esc(guide.additionalContext.text)}</p><p><a href="${esc(guide.additionalContext.link)}">対象グレードを比較する</a> ／ <a href="${esc(guide.additionalContext.source)}" rel="noopener noreferrer">メーカー個別諸元</a></p></section>` : ''}<section><h2>中古車の個体で確かめること</h2><p>${esc(guide.used)}</p><div class="guide-actions"><a href="/used-car-condition-checklist.html">現車のチェックリスト</a><a href="/cars/${esc(guide.car)}.html">${esc(car.vehicleName)}の歴代モデル</a><a href="${esc(guide.related)}">${esc(guide.relatedLabel)}</a></div></section>
<section><h2>公式出典と計算条件</h2><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">${esc(left.grade)}のトヨタ個別諸元</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">${esc(right.grade)}のトヨタ個別諸元</a></li></ul><p>メーカーの試験値と当ページの仮定による試算を区別しています。計算結果は将来の購入負担や実燃費を保証しません。</p></section>${guide.relatedBuyer ? `<section data-phase39-buyer-link="${esc(guide.relatedBuyer.slug)}"><h2>関連する購入判断</h2><p>${esc(guide.relatedBuyer.intro)} <a href="/${esc(guide.relatedBuyer.slug)}">${esc(guide.relatedBuyer.label)}</a></p></section>` : ''}${guide.batteryContext ? `
<section data-phase36-aux-battery><h2>${esc(guide.batteryContext.title)}</h2><p>${esc(guide.batteryContext.prefix)}<a href="${esc(guide.batteryContext.href)}">${esc(guide.batteryContext.label)}</a>${esc(guide.batteryContext.suffix)}</p></section>` : ''}
<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
}
