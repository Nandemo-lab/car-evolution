import { readFile, writeFile } from 'node:fs/promises'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { phaseGUsedGradeGuides } from '../src/data/phaseg-used-grade-guides.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const exact = ([model, generation, id]) => {
  const spec = availableComparisonSpecs(model, generation).find(row => row.id === id)
  if (!spec?.source || !spec.code || !spec.fuelEconomy || !spec.seats || !spec.weight || !spec.turningRadius) throw Error(`Missing exact official row: ${id}`)
  return spec
}

export function renderPhaseGUsedGuide(guide) {
  const left = exact(guide.left), right = exact(guide.right)
  if (left.fuelEconomy.cycle !== right.fuelEconomy.cycle || left.fuelEconomy.cycle !== 'WLTC') throw Error(`Incomparable fuel cycle: ${guide.slug}`)
  if (guide.steps.length !== 3 || guide.related.length < 2) throw Error(`Incomplete decision: ${guide.slug}`)
  const rows = [
    ['対象の型式', left.code, right.code],
    ['動力と駆動', `${left.powertrain}・${left.drive}`, `${right.powertrain}・${right.drive}`],
    ['乗車定員', `${left.seats}人`, `${right.seats}人`],
    ['全長×全幅×全高', `${left.length}×${left.width}×${left.height}mm`, `${right.length}×${right.width}×${right.height}mm`],
    ['最小回転半径', `${left.turningRadius.toFixed(1)}m`, `${right.turningRadius.toFixed(1)}m`],
    ['車両重量', `${left.weight}kg`, `${right.weight}kg`],
    ['WLTC公表燃費', `${left.fuelEconomy.kmPerL.toFixed(1)}km/L`, `${right.fuelEconomy.kmPerL.toFixed(1)}km/L`],
  ]
  const table = rows.map(([label, a, b]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')
  const sourceRows = [
    [`${guide.labels[0]}のメーカー個別諸元`, left.source],
    [`${guide.labels[1]}のメーカー個別諸元`, right.source],
    ...(left.releaseSource ? [['該当年次のメーカー発表', left.releaseSource]] : []),
  ]
  const sources = sourceRows.map(([name, url]) => `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(name)}</a></li>`).join('')
  const related = guide.related.map(([url, label]) => `<a href="${esc(url)}">${esc(label)}</a>`).join('')
  return `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/cars/${esc(guide.left[0])}.html">対象車種</a></nav><header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(guide.answer)}</p></section><section><h2>同年次の公式個別諸元</h2><p>照合済み制作画像はありません。年式とグレードを固定した公表値を下表とメーカー資料で確認し、車体外観と装備は現車で照合します。</p><div class="table-scroll"><table><thead><tr><th scope="col">確認条件</th><th scope="col">${esc(guide.labels[0])}</th><th scope="col">${esc(guide.labels[1])}</th></tr></thead><tbody>${table}</tbody></table></div><p>同じWLTC測定方式の公表値ですが、実燃費・購入価格・車庫での可否は保証しません。別年式、別駆動、別定員へ転用しないでください。</p></section><section><h2>車庫と日常の使い方</h2><p>${esc(guide.contrast)}</p></section><section><h2>購入する個体で判断</h2><p>${esc(guide.decision)}</p><ol class="steps">${guide.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section><section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>掲載した年式・グレードの諸元と、販売個体の初度登録年や装備は一致するとは限りません。車検証、整備記録と正式見積書で確定してください。</p></section><section><h2>次の比較</h2><div class="guide-actions">${related}<a href="/choose-two-vehicles.html">確認済み仕様から比較</a><a href="/used-car-estimate-compare.html">支払総額を比べる</a></div></section><footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>\n`
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const check = process.argv.includes('--check')
  if (process.argv.length > (check ? 3 : 2)) throw Error('Use --check or no arguments')
  for (const guide of phaseGUsedGradeGuides) {
    const path = new URL(`../${guide.slug}.html`, import.meta.url)
    const rendered = renderPhaseGUsedGuide(guide)
    if (check) {
      if (await readFile(path, 'utf8') !== rendered) throw Error(`Guide out of sync: ${guide.slug}`)
    } else await writeFile(path, rendered)
  }
  console.log(`${check ? 'Checked' : 'Rendered'} ${phaseGUsedGradeGuides.length} used-grade guides`)
}
