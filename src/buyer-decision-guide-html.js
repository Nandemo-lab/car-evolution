import { comparableFuelEconomy } from './compare-selection.js'
import { phase21CostDecisionMatrices } from './data/phase21-cost-decision-matrices.js'
import { phase22BuyerDecisionMatrices } from './data/phase22-buyer-decision-matrices.js'
import { familyPurchaseFollowup } from './data/family-purchase-followup.js'
import { firstYearCashFollowups } from './data/first-year-cash-followups.js'
import { renderCostDocumentDecision } from './data/phase-p-cost-document-decisions.js'
import { repairSaleSection } from './repair-sale-guide-html.js'
import { existingCashGuideSection, hasExistingCashGuide } from './existing-cash-guide-html.js'
import {fundingGuideSection,fundingGuideScript} from './funding-decision-guide-html.js'

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const specKey = ([slug, generation, id]) => `${slug}:${generation}:${id}`
const carName = (car, spec) => `${car.vehicleName} ${spec.grade}`

export function renderBuyerDecisionGuide(guide, leftCar, rightCar, left, right) {
  if (!left || !right || !left.source || !right.source || !left.grade || !right.grade || !left.code || !right.code ||
    specKey(guide.left) === specKey(guide.right) ||
    !/^https:\/\/(?:toyota\.jp|global\.toyota|ucar\.subaru\.jp)\//.test(left.source) ||
    !/^https:\/\/(?:toyota\.jp|global\.toyota|ucar\.subaru\.jp)\//.test(right.source)) throw new Error(`${guide.slug}: exact manufacturer rows required`)
  const commonEconomy = comparableFuelEconomy(left, right)
  const bothEconomiesUnavailable = !left.fuelEconomy && !right.fuelEconomy
  if (!commonEconomy && !bothEconomiesUnavailable) throw new Error(`${guide.slug}: same-cycle official economy or two explicit unknowns required`)
  if (!guide.worked || !guide.worked.includes('仮定')) throw new Error(`${guide.slug}: worked buyer example and assumption required`)
  const params = new URLSearchParams({ left: `${guide.left[0]}:${guide.left[1]}`, leftGrade: left.id,
    right: `${guide.right[0]}:${guide.right[1]}`, rightGrade: right.id,
    candidates: `${specKey(guide.left)},${specKey(guide.right)}` })
  const comparison = `/choose-two-vehicles.html?${params}`
  const generationLinks = [...new Map([
    [guide.left[0], leftCar.vehicleName], [guide.right[0], rightCar.vehicleName],
  ]).entries()].map(([slug, name]) => `<a href="/cars/${esc(slug)}.html">${esc(name)}の世代</a>`).join(' ／ ')
  const rows = [
    ['型式', left.code, right.code], ['対象駆動方式', left.drive, right.drive],
    ['動力', left.powertrain, right.powertrain], ['定員', `${left.seats}人`, `${right.seats}人`],
    ['全長', `${left.length} mm`, `${right.length} mm`], ['全幅', `${left.width} mm`, `${right.width} mm`],
    ['全高', `${left.height} mm`, `${right.height} mm`],
    commonEconomy
      ? [`${commonEconomy.cycle}公表燃費`, `${left.fuelEconomy.kmPerL.toFixed(1)} km/L`, `${right.fuelEconomy.kmPerL.toFixed(1)} km/L`]
      : ['公表燃費', 'この個別資料では比較不可', 'この個別資料では比較不可'],
  ]
  if (rows.some(([, a, b]) => [a, b].some(value => /(?:undefined|null)/.test(String(value))))) throw new Error(`${guide.slug}: official fields missing`)
  const matrix = phase21CostDecisionMatrices[guide.slug] || phase22BuyerDecisionMatrices[guide.slug]
  const decisionMatrix = matrix ? `<section data-phase21-cost-matrix="${esc(guide.slug)}"><h2>${esc(matrix.heading)}</h2><div class="table-scroll"><table><thead><tr><th scope="col">案</th><th scope="col">この仮定での計算</th><th scope="col">実際に確認する書類</th></tr></thead><tbody>${matrix.rows.map(([option, calculation, evidence]) => `<tr><th scope="row">${esc(option)}</th><td>${esc(calculation)}</td><td>${esc(evidence)}</td></tr>`).join('')}</tbody></table></div><p>表の金額・期間は購入判断の仮定でありメーカー公表値ではありません。上の公式諸元は対象仕様の識別に使い、査定・保証・保険・借入の実額は契約書で置き換えてください。</p></section>\n` : ''
  const followup = familyPurchaseFollowup[guide.slug]
  const familySection = followup ? `<section data-family-followup="${esc(guide.slug)}"><h2>${esc(followup.heading)}</h2><p>${esc(followup.body)}</p><p><a href="${esc(followup.href)}">${esc(followup.label)}</a></p></section>\n` : ''
  const insurance = guide.insuranceReview
  const insuranceSection = insurance ? `<section><h2>${esc(insurance.heading)}</h2><p>${esc(insurance.paragraph)}</p><p>${esc(insurance.sourceLead)}<a href="${esc(insurance.href)}" rel="noopener noreferrer">${esc(insurance.label)}</a>${esc(insurance.sourceTail)}</p>${insurance.budgetHref ? `<p>税・整備・燃料を含めた年額予算は<a href="${esc(insurance.budgetHref)}">${esc(insurance.budgetLabel)}</a>で整理できます。</p>` : ''}</section>\n` : ''
  const cashFollowup = firstYearCashFollowups[guide.slug]
  const cashSection = cashFollowup ? `<section data-first-year-cash="${esc(guide.slug)}"><h2>${esc(cashFollowup[0])}</h2><p>${esc(cashFollowup[1])}</p><p>年額の総費用比較と別に、書面で確認した入金日・支払月を<a href="/first-year-car-cash-calendar.html">購入後12か月の資金繰り計算</a>へ入力してください。</p></section>\n` : ''
  const warrantyWindow = guide.slug === 'used-car-warranty-end-before-ownership-term' ? `<section class="offer-compare" data-warranty-window><h2>保証書の上限と自分の保有予定を重ねる</h2><p>保証の始期時点の走行距離、保証月数、走行距離上限を保証書で確かめ、始期からの保有予定と平均的な走行距離を入力します。暦または距離の早い方で終了する契約を想定した期間比較です。対象部品や修理代の補償可否は判定しません。転居や通勤変更で年間走行距離が変わる場合は、変更後の距離と保証始期からの変更月を両方入力します。旅行など一時的な長距離走行は別に距離と予定月を入力します。未確定な予定は空欄にします。入力値は保存・送信しません。</p><form id="warranty-window-form"><label>保証始期の走行距離（km）<input name="startKm" type="number" min="0" max="1000000" step="1" inputmode="numeric" required></label><label>予定年間走行距離（km）<input name="annualKm" type="number" min="1" max="100000" step="1" inputmode="numeric" required></label><label>保証期間（月）<input name="durationMonths" type="number" min="1" max="120" step="1" inputmode="numeric" required></label><label>保証の走行距離上限（km）<input name="limitKm" type="number" min="0" max="1000000" step="1" inputmode="numeric" required></label><label>保証始期からの予定保有期間（月）<input name="ownershipMonths" type="number" min="1" max="180" step="1" inputmode="numeric" required></label><label>変更後の予定年間走行距離（任意、km）<input name="annualKmAfter" type="number" min="1" max="100000" step="1" inputmode="numeric"></label><label>年間走行距離を変更する月（保証始期＝0、任意）<input name="annualKmChangeMonth" type="number" min="0" max="180" step="1" inputmode="numeric"></label><label>予定している一時的な長距離走行（任意、km）<input name="oneTimeKm" type="number" min="0" max="100000" step="1" inputmode="numeric"></label><label>長距離走行の予定月（保証始期＝0、任意）<input name="oneTimeMonth" type="number" min="0" max="180" step="1" inputmode="numeric"></label><button type="submit">保証が先に終わる条件を試算</button></form><p id="warranty-window-result" role="status" aria-live="polite"></p><p>この計算は暦と走行距離の両方に上限がある契約向けです。距離無制限や始期が納車日と異なる保証、走行条件の特例は保証書の条件に従ってください。<a href="https://www.aftc.or.jp/contents/am/kiyaku/chuuko/hitsuyou.html" rel="noopener noreferrer">自動車公正取引協議会の必要表示</a>では保証付き車の内容と期間または走行距離数の表示を説明しています。</p></section>\n` : ''
  const repairSaleWindow = guide.slug === 'repair-before-selling-car-as-is-replacement-cost' ? repairSaleSection : ''
  const periodsText = guide.includeSevenYear === true ? '3・5・7・10年' : '3・5・10年'
  const loanMonthsText = guide.includeSevenYear === true ? '36・60・84・120か月' : '36・60・120か月'
  return `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a> <a href="/choose-two-vehicles.html">車種・世代を比較</a></nav>
<header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.lead)}</p></header>
<section class="guide-answer"><h2>判断の要点</h2><p>${esc(guide.answer)}</p></section>
<section><h2>この例で固定する車両仕様</h2>${guide.image ? `<figure class="guide-visual"><img src="${esc(guide.image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${esc(leftCar.vehicleName)}を題材にした既存の比較用制作画像。対象グレードの実車仕様の証明ではない"><figcaption>既存の比較用制作画像です。対象年次・グレード、装備、外寸比や個体状態の証明ではありません。下の諸元は各行のメーカー資料で確認します。</figcaption></figure>` : guide.imageEvidence === 'not-produced' ? `<p>この対象仕様に掲載可能な照合済み制作画像はありません。下表は年式とグレードを固定した公表値です。<a href="${esc(left.source)}" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>し、対象年次・グレードと現車を照合してください。</p>` : '<p>制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。対象車の外観はメーカー資料と現車で確認してください。</p>'}<div class="table-scroll"><table><thead><tr><th scope="col">確認する項目</th><th scope="col">${esc(carName(leftCar, left))}</th><th scope="col">${esc(carName(rightCar, right))}</th></tr></thead><tbody>
${rows.map(([label, a, b]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')}
</tbody></table></div><p>同じ車名でも年次、グレード、駆動方式、定員が異なる仕様へ数値を転用しません。<a href="${esc(left.source)}" rel="noopener noreferrer">左のメーカー個別諸元</a> ／ <a href="${esc(right.source)}" rel="noopener noreferrer">右のメーカー個別諸元</a>。${commonEconomy ? `燃費は${esc(commonEconomy.cycle)}の試験値であり、実費ではありません。` : 'この二つの個別資料では、同一条件で直接比較できる公表燃費を確認できません。未確認値を0または推測値へ置き換えません。'}</p></section>
<section><h2>${esc(guide.methodTitle)}</h2><p>${esc(guide.method)}</p></section>
<section><h2>${esc(guide.scenarioTitle)}</h2><p>${esc(guide.scenario)}</p></section>
<section><h2>${esc(guide.checkTitle)}</h2><p>${esc(guide.check)}</p></section>
<section><h2>見積りを自分の条件へ置き換える例</h2><p>${esc(guide.worked)}</p><p>ここで示す購入額、税・保険、金利、売却額はメーカー公表値ではありません。実際の見積書と契約条件に置き換え、候補の装備と現車状態を確認してください。</p></section>
${repairSaleWindow}${decisionMatrix}${warrantyWindow}${existingCashGuideSection(guide.slug)}<section><h2>同じ仕様を選んで${periodsText}を試算</h2><p>${esc(guide.decision)}</p><div class="guide-actions"><a href="${esc(comparison)}">この2仕様の総費用を比較</a><a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(specKey(guide.left))}">見積差額とローン返済</a><a href="/parking-clearance.html?spec=${encodeURIComponent(specKey(guide.left))}">駐車枠との差</a><a href="/used-car-condition-checklist.html?spec=${encodeURIComponent(specKey(guide.left))}">現車チェック</a></div><p>価格、税金、保険、整備、頭金、固定年利、売却額はメーカー諸元ではありません。利用者の見積値を全候補・各期間に入力します。未入力額は0円と推定せず、計算結果を表示しません。購入総額は借入元金と重複計上しません。借入期間を空欄にすると保有期間と同じ${loanMonthsText}、入力すると1〜180か月の指定期間で試算します。固定金利・元利均等を仮定し、途中売却時は残債も総費用に含めます。駐車場代を含める場合は全候補に入力します。手数料・電気代・将来の実燃費は含みません。</p></section>
<section><h2>関連する判断と公式資料</h2><p><a href="${esc(guide.related)}">${esc(guide.relatedLabel)}</a> ／ ${generationLinks}</p><ul class="sources"><li><a href="${esc(left.source)}" rel="noopener noreferrer">${esc(left.grade)}のメーカー個別諸元</a></li><li><a href="${esc(right.source)}" rel="noopener noreferrer">${esc(right.grade)}のメーカー個別諸元</a></li></ul><p>掲載した方法は購入判断のための編集上の提案です。実際の見積額、契約条件、売却額や運用費を保証しません。</p></section>
${cashSection}${familySection}${renderCostDocumentDecision(guide.slug)}${insuranceSection}${fundingGuideSection(guide.slug)}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main>${fundingGuideScript(guide.slug)}<script type="module" src="/src/decision-guide.js"></script>${warrantyWindow ? '<script type="module" src="/src/warranty-window-page.js"></script>' : ''}${repairSaleWindow ? '<script type="module" src="/src/repair-sale-page.js"></script>' : ''}${hasExistingCashGuide(guide.slug) ? '<script type="module" src="/src/existing-cash-guide-page.js"></script>' : ''}</body></html>
`
}
