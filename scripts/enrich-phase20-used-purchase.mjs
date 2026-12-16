import { readFile, writeFile } from 'node:fs/promises'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'
import { phase20UsedPurchaseFollowups } from '../src/data/phase20-used-purchase-followups.js'
import { renderCostDocumentDecision } from '../src/data/phase-p-cost-document-decisions.js'

const safe = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const marker = /<section data-phase20-used-followup="[^"]+">[\s\S]*?<\/section>(?:<section data-phase-p-cost-document="[^"]+">[\s\S]*?<\/section>\n?)?/

for (const [slug, item] of Object.entries(phase20UsedPurchaseFollowups)) {
  if (!item.ownership || item.ownership.length < 80) throw Error(`${slug}: ownership and replacement decision required`)
  const specs = [item.left, item.right].map(([car, generation, id]) => availableComparisonSpecs(car, generation).find(spec => spec.id === id))
  if (specs.some(spec => !spec?.code || !spec.grade || !spec.source?.startsWith('https://') || !Number.isInteger(spec.seats))) throw Error(`${slug}: exact official row missing`)
  const cars = await Promise.all([...new Set([item.left[0], item.right[0]])].map(async slug => ({ ...(await import(`../src/cars/${slug}.js`)).default, slug })))
  const query = new URLSearchParams({
    left: `${item.left[0]}:${item.left[1]}`, leftGrade: item.left[2],
    right: `${item.right[0]}:${item.right[1]}`, rightGrade: item.right[2],
  })
  if (parseComparisonQuery(query, cars)?.map(selected => selected.specId).join('|') !== [item.left[2], item.right[2]].join('|')) throw Error(`${slug}: grade selection cannot be restored`)
  const tableRows = specs.map((spec, index) => `<tr><th scope="row">候補${index === 0 ? 'A' : 'B'}</th><td>${safe(spec.grade)}（${safe(spec.code)}）</td><td>${spec.seats}人</td><td>${spec.fuelEconomy?.cycle && Number.isFinite(spec.fuelEconomy.kmPerL) ? `${safe(spec.fuelEconomy.cycle)} ${spec.fuelEconomy.kmPerL.toFixed(1)} km/L` : 'この資料では未確認'}</td><td><a href="${safe(spec.source)}" rel="noopener noreferrer">対象諸元</a></td></tr>`).join('')
  const section = `<section data-phase20-used-followup="${safe(slug)}"><h2>${safe(item.heading)}</h2><p>次の2台はメーカー公表の具体例です。中古在庫の装備、整備状態、価格を保証する資料ではありません。</p><div class="table-scroll"><table><thead><tr><th scope="col">候補</th><th scope="col">年式・グレードと型式</th><th scope="col">定員</th><th scope="col">公表燃費</th><th scope="col">公式資料</th></tr></thead><tbody>${tableRows}</tbody></table></div><p>${safe(item.inspection)}</p><p>${safe(item.budget)}</p><p><a href="/choose-two-vehicles.html?${safe(query)}">この2仕様を比較に引き継ぐ</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(item.left.join(':'))}">候補Aの見積・ローン条件を入力</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(item.right.join(':'))}">候補Bの見積・ローン条件を入力</a>。公表燃費の測定方式が異なるときは数値差を直接計算しません。</p><h3>保有期間と売却時の精算まで揃える</h3><p>${safe(item.ownership)}</p><p><a href="/trade-in-vs-separate-sale.html">下取りと別売却の手取りを比較</a>し、上の見積画面には同じ保有年数の売却想定額とローン残債を入力します。査定額や将来価格はサイト側で推定しません。</p></section>${renderCostDocumentDecision(slug)}`
  const file = new URL(`../${slug}.html`, import.meta.url)
  const before = await readFile(file, 'utf8')
  if (!before.includes('<footer')) throw Error(`${slug}: article footer missing`)
  const cleaned = before.replace(/<section data-phase-p-cost-document="[^"]+">[\s\S]*?<\/section>\n?/g, '')
  const after = marker.test(cleaned) ? cleaned.replace(marker, section) : cleaned.replace(/<footer\b/, `${section}<footer`)
  if (after !== before) await writeFile(file, after)
}
console.log(`${Object.keys(phase20UsedPurchaseFollowups).length} existing used-car decisions updated`)
