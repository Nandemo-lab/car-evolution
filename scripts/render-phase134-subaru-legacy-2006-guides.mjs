import { readFile, writeFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase134SubaruLegacy2006Guides } from '../src/data/phase134-subaru-legacy-2006-guides.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

const exact = id => {
  const spec = availableComparisonSpecs('legacy', 3).find(row => row.id === id)
  if (!spec?.source || !spec.code || !spec.seats || !spec.weight || !spec.turningRadius || !spec.powertrain) {
    throw Error(`Missing exact official row: ${id}`)
  }
  return spec
}

const tire = spec => spec.tireSize || '215/55R17（同年次の個別諸元で再確認）'

export function renderPhase134SubaruLegacyGuide(guide) {
  const left = exact(guide.left)
  const right = exact(guide.right)
  if (guide.steps.length !== 3 || guide.related.length < 2) throw Error(`Incomplete decision: ${guide.slug}`)

  const rows = [
    ['対象の型式', left.code, right.code],
    ['動力・変速機・駆動', `${left.powertrain}・${left.drive}`, `${right.powertrain}・${right.drive}`],
    ['乗車定員', `${left.seats}人`, `${right.seats}人`],
    ['全長×全幅×全高', `${left.length}×${left.width}×${left.height}mm`, `${right.length}×${right.width}×${right.height}mm`],
    ['最小回転半径', `${left.turningRadius.toFixed(1)}m`, `${right.turningRadius.toFixed(1)}m`],
    ['車両重量', `${left.weight}kg`, `${right.weight}kg`],
    ['タイヤ', tire(left), tire(right)],
  ]
  const table = rows.map(([label, a, b]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')
  const sourceRows = [
    [`${guide.labels[0]}のメーカー個別諸元`, left.source],
    [`${guide.labels[1]}のメーカー個別諸元`, right.source],
    ['2006年5月の商品改良発表', left.releaseSource || right.releaseSource || 'https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html'],
  ]
  const sources = sourceRows.map(([label, url]) => `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(label)}</a></li>`).join('')
  const relatedLabels = ['2006年改良後の代表グレードを整理', 'BP前期・後期の外観条件を分ける']
  const related = guide.related.map((url, index) => `<a href="${esc(url)}">${esc(relatedLabels[index] || '関連する購入判断')}</a>`).join('')
  const compareUrl = `/choose-two-vehicles.html?leftCar=legacy&leftGeneration=3&leftGrade=${encodeURIComponent(left.id)}&rightCar=legacy&rightGeneration=3&rightGrade=${encodeURIComponent(right.id)}`

  return `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"><title>${esc(guide.title)} | CarVista</title><meta name="description" content="${esc(guide.intro)}メーカー公式個別諸元を固定し、中古車の燃料、タイヤ、変速機と初回整備を判断します。"></head><body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/legacy.html">レガシィ歴代</a></nav><header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(guide.answer)}</p></section><section><h2>同年次のメーカー公式個別諸元</h2><p>照合済み制作画像はありません。外観写真だけでグレードを断定せず、<a href="https://www.subaru.co.jp/news/archives/06_04_06/06_05_24.html" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>し、車検証と正式グレードを下表の年次別メーカー資料へ対応づけます。</p><div class="table-scroll"><table><thead><tr><th scope="col">確認条件</th><th scope="col">${esc(guide.labels[0])}</th><th scope="col">${esc(guide.labels[1])}</th></tr></thead><tbody>${table}</tbody></table></div><p>旧試験方式を含む公式カタログの燃費表示は、現行WLTC値と直接比較できないため掲載していません。実燃費や将来の修理費を公表諸元だけで保証せず、同じ年間走行距離と燃料単価で見積もります。</p></section><section><h2>費用と使い方を分ける</h2><p>${esc(guide.contrast)}</p></section><section><h2>購入する個体で確認</h2><p>${esc(guide.inspection)}</p><ol class="steps">${guide.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section><section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>掲載値は2006年5月発売型の個別グレードです。別年式、特別仕様、用品装着車へ転用せず、販売個体の車台番号、車検証、整備記録と正式見積書で確定してください。</p></section><section><h2>比較と支払総額へ進む</h2><div class="guide-actions">${related}<a href="${esc(compareUrl)}">この2グレードを比較する</a><a href="/used-car-estimate-compare.html">購入諸費用と初回整備を比べる</a></div></section><footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const check = process.argv.includes('--check')
  if (process.argv.length > (check ? 3 : 2)) throw Error('Use --check or no arguments')
  for (const guide of phase134SubaruLegacy2006Guides) {
    const path = new URL(`../${guide.slug}.html`, import.meta.url)
    const rendered = renderPhase134SubaruLegacyGuide(guide)
    if (check) {
      if (await readFile(path, 'utf8') !== rendered) throw Error(`Guide out of sync: ${guide.slug}`)
    } else {
      await writeFile(path, rendered)
    }
  }
  console.log(`${check ? 'Checked' : 'Rendered'} ${phase134SubaruLegacy2006Guides.length} SUBARU Legacy 2006 guides`)
}
