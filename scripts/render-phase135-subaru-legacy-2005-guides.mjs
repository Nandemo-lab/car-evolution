import { readFile, writeFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phase135SubaruLegacy2005Guides } from '../src/data/phase135-subaru-legacy-2005-guides.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

const exact = id => {
  const spec = availableComparisonSpecs('legacy', 3).find(row => row.id === id)
  if (!spec?.source || !spec.code || !spec.seats || !spec.weight || !spec.turningRadius || !spec.powertrain || !spec.tireSize) {
    throw Error(`Missing exact official row: ${id}`)
  }
  return spec
}

export function renderPhase135SubaruLegacyGuide(guide) {
  const left = exact(guide.left)
  const right = exact(guide.right)
  if (guide.steps.length !== 3 || guide.related.length !== 2 || guide.relatedLabels?.length !== 2) throw Error(`Incomplete decision: ${guide.slug}`)

  const rows = [
    ['対象の型式', left.code, right.code],
    ['動力・変速機・駆動', `${left.powertrain}・${left.drive}`, `${right.powertrain}・${right.drive}`],
    ['乗車定員', `${left.seats}人`, `${right.seats}人`],
    ['全長×全幅×全高', `${left.length}×${left.width}×${left.height}mm`, `${right.length}×${right.width}×${right.height}mm`],
    ['最小回転半径', `${left.turningRadius.toFixed(1)}m`, `${right.turningRadius.toFixed(1)}m`],
    ['車両重量', `${left.weight}kg`, `${right.weight}kg`],
    ['タイヤ', left.tireSize, right.tireSize],
  ]
  const table = rows.map(([label, a, b]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')
  const sources = [
    [`${guide.labels[0]}のメーカー個別諸元`, left.source],
    [`${guide.labels[1]}のメーカー個別諸元`, right.source],
    ['比較元のメーカー発売資料', left.releaseSource],
    ...(right.releaseSource === left.releaseSource ? [] : [['比較先のメーカー発売資料', right.releaseSource]]),
  ].map(([label, url]) => `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(label)}</a></li>`).join('')
  const compareUrl = `/choose-two-vehicles.html?leftCar=legacy&leftGeneration=3&leftGrade=${encodeURIComponent(left.id)}&rightCar=legacy&rightGeneration=3&rightGrade=${encodeURIComponent(right.id)}`

  return `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"><title>${esc(guide.title)} | CarVista</title><meta name="description" content="${esc(guide.intro)}メーカー公式個別諸元で中古車の変速機、燃料、タイヤと初回整備を判断します。"></head><body><main class="sibling-guide sienta-code-guide" data-guide-id="${esc(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/legacy.html">レガシィ歴代</a></nav><header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(guide.answer)}</p></section><section><h2>対象のメーカー公式個別諸元</h2><p>照合済み制作画像はありません。外観だけでグレードを断定せず、<a href="${esc(right.releaseSource)}" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>し、車検証と正式グレードを下表の個別資料へ対応づけます。</p><div class="table-scroll"><table><thead><tr><th scope="col">確認条件</th><th scope="col">${esc(guide.labels[0])}</th><th scope="col">${esc(guide.labels[1])}</th></tr></thead><tbody>${table}</tbody></table></div><p>旧10モード／10・15モードの燃費表示は現在のWLTC値と直接比較できないため転記していません。実燃費や将来の修理費を公表値だけで保証せず、同じ年間走行距離と燃料単価で見積もります。</p></section><section><h2>費用と使い方を分ける</h2><p>${esc(guide.contrast)}</p></section><section><h2>購入する個体で確認</h2><p>${esc(guide.inspection)}</p><ol class="steps">${guide.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section><section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>掲載値は比較する発売年月の個別グレードです。別年式、別の特別仕様、用品装着車へ転用せず、販売個体の車台番号、車検証、整備記録と正式見積書で確定してください。</p></section><section><h2>比較と支払総額へ進む</h2><div class="guide-actions">${guide.related.map((href, index) => `<a href="${esc(href)}">${esc(guide.relatedLabels[index])}</a>`).join('')}<a href="${esc(compareUrl)}">この2グレードを比較する</a><a href="/used-car-estimate-compare.html">購入諸費用と初回整備を比べる</a></div></section><footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const check = process.argv.includes('--check')
  if (process.argv.length > (check ? 3 : 2)) throw Error('Use --check or no arguments')
  for (const guide of phase135SubaruLegacy2005Guides) {
    const path = new URL(`../${guide.slug}.html`, import.meta.url)
    const rendered = renderPhase135SubaruLegacyGuide(guide)
    if (check) {
      if (await readFile(path, 'utf8') !== rendered) throw Error(`Guide out of sync: ${guide.slug}`)
    } else {
      await writeFile(path, rendered)
    }
  }
  console.log(`${check ? 'Checked' : 'Rendered'} ${phase135SubaruLegacy2005Guides.length} SUBARU Legacy 2005 guides`)
}
