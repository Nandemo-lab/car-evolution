import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { availableComparisonSpecs } from '../src/compare-selection.js'

// Each note addresses the decision on its particular page. Catalog figures are
// deliberately tied to the exact grade, month, drivetrain and type code below.
const pages = [
  ['roomy-m900-sienta-10-family-size', 'roomy:0', 'sienta:2', '普段5人以下ならルーミーの後席を、6～7人の同乗が必要ならシエンタの7人仕様を現車で試す。全長差があるため車庫の奥行きと後方の荷物取り出し位置を別々に測る。'],
  ['sienta10-voxy90-size-seats', 'sienta:2', 'voxy:3', '7人乗り同士でも最後列を使った荷物の残り方は違う。車体寸法を確認してから、最後列に人を座らせ、ベビーカーを同時に載せる。'],
  ['aqua-mxpk-roomy-m900-door', 'aqua:1', 'roomy:0', '同じ5人乗りでも後席の乗せ降ろしはドア形式で変わる。アクアは開いたドアの外側まで、ルーミーはスライドドアの開口とステップまで、同じ駐車枠で試す。'],
  ['aqua-mxpk-yaris-210-city-use', 'aqua:1', 'yaris:3', 'どちらも5人乗りで車幅は同じ。長さと最小回転半径の差があるため、普段使う駐車枠と切り返し地点を別々に確認する。'],
  ['prius60-yaris210-hybrid-parking', 'prius:4', 'yaris:3', 'ハイブリッドの同条件を指定して比較する。全長・全幅だけでなく、駐車場の高さ制限と前面道路での切り返しも確かめる。'],
  ['prius60-sienta10-commute-family', 'prius:4', 'sienta:2', '通勤時の車体と、週末の7人乗車を分けて考える。シエンタの7人仕様とプリウスの5人仕様を固定し、最後列使用時の荷物を現物で試す。'],
  ['prius60-corolla-cross-family-choice', 'prius:4', 'corolla-cross:0', '車高差だけで荷物の出し入れや後席の余裕は分からない。家族全員の座席位置を固定し、荷物と乗降動線を二台で再現する。'],
  ['prius60-harrier80-commute-space', 'prius:4', 'harrier:3', '5人乗り同士の比較でも、全幅差は隣の車との間隔に影響する。車庫の有効幅とドアを開く側を実測し、出勤時の使い方を試す。'],
  ['harrier80-rav4-50-use-compare', 'harrier:3', 'rav4:0', 'どちらも5人乗りで外寸だけでは荷室の形状を示せない。家族の荷物を積んだまま後席が使えるか、購入候補の実車で比較する。'],
  ['rav4-50-corollacross-family-garage', 'rav4:0', 'corolla-cross:0', '車幅と全長の差は車庫内での取り回しを考える入口。ミラーを含む幅とドア開閉余地はこの諸元に含めず、現地で確認する。'],
  ['raize-a202-corollacross-family-parking', 'raize:0#2022-hybrid-z-ff', 'corolla-cross:0#2023-hybrid-z-efour', 'ライズは2022年のハイブリッドZ、カローラクロスは2023年のE-Fourを固定した比較。駆動方式が違うため燃費の優劣をこの寸法表から導かず、車庫と後席を優先して試す。'],
  ['noah-voxy-80-used-compare', 'noah:2', 'voxy:2', '同世代の8人乗りノアXと7人乗りヴォクシーVでは、購入車の座席構成を先に確認する。年式と整備状態も別に比較する。'],
  ['noah-voxy-90-used-check', 'noah:3', 'voxy:3', '同じ2022年S-Gガソリン7人乗りで公式寸法が同じなら、支払総額、整備記録、実車装備を分けて比較する。'],
  ['voxy90-alphard40-family-budget', 'voxy:3', 'alphard:3', '両車とも7人乗りの指定仕様で比べる。車高・全長・重量の違いを車庫管理規約と照合し、後席装備を使う頻度と見積総額は別に判断する。'],
  ['prius-60-aqua-mxpk-hybrid-use', 'prius:4', 'aqua:1', 'ともにハイブリッドの指定グレード。低い車高を重視する場合も、頭上や乗降姿勢は家族が現車で試し、寸法だけから快適性を決めない。'],
  ['aqua-mxpk-corollacross-family-hybrid', 'aqua:1', 'corolla-cross:0', 'ともに5人乗りのハイブリッドだが車幅と車高が違う。立体駐車場の制限を先に確かめ、その後に子どもの乗降と荷物を実車で比較する。'],
  ['voxy-90-grade-seats-check', 'voxy:3', 'voxy:3#2022-gas-sg-8-ff', '同じS-Gガソリン2WDでも7人仕様と8人仕様がある。販売車の車検証と座席構成を確認し、2列目を通る動線と中央席の使用を試す。'],
  ['noah-80-used-check', 'noah:2', 'noah:2#2014-hybrid-g-ff', '2014年Xガソリン8人と同年ハイブリッドG7人は駆動系だけでなく席数も異なる。中古車では年次と型式、整備履歴を個体ごとに照合する。'],
  ['sienta-10-seats-used-check', 'sienta:2#2022-hybrid-z-5-ff', 'sienta:2#2022-hybrid-z-7-ff', '同じ2022年ハイブリッドZでも5人仕様には最後列がない。中古車の表示・車検証で定員を確認し、最後列を起こした荷室も試す。'],
]

const root = fileURLToPath(new URL('../', import.meta.url))
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const get = selector => {
  const [car, rest] = selector.split(':')
  const [index, id = 'representative'] = rest.split('#')
  const spec = availableComparisonSpecs(car, Number(index)).find(item => item.id === id)
  if (!spec || !spec.source?.startsWith('https://toyota.jp/')) throw new Error(`No catalog grade ${selector}`)
  return { ...spec, car, index }
}
const val = (spec, key, unit = '') => Number.isFinite(spec[key]) ? `${spec[key]}${unit}` : '未確認'
const delta = (a, b, key, unit = '') => Number.isFinite(a[key]) && Number.isFinite(b[key]) ? `${Math.abs(a[key] - b[key])}${unit}` : '未確認'
for (const [slug, leftKey, rightKey, note] of pages) {
  const left = get(leftKey), right = get(rightKey)
  const path = `${root}${slug}.html`
  const original = readFileSync(path, 'utf8')
  if (original.includes('data-exact-practical-specs')) continue
  const marker = original.match(/<section><h2>(?:メーカー公式資料|公式資料)<\/h2>/)?.[0] ?? '<footer class="guide-footer">'
  if (!original.includes(marker)) throw new Error(`Cannot find insert point: ${slug}`)
  const rows = [
    ['全長', 'length', 'mm'], ['全幅', 'width', 'mm'], ['全高', 'height', 'mm'],
    ['ホイールベース', 'wheelbase', 'mm'], ['最小回転半径', 'turningRadius', 'm'],
    ['車両重量', 'weight', 'kg'], ['乗車定員', 'seats', '人'],
  ].map(([label, key, unit]) => `<tr><th scope="row">${label}</th><td>${val(left, key, unit)}</td><td>${val(right, key, unit)}</td><td>${delta(left, right, key, unit)}</td></tr>`).join('')
  const section = `<section data-exact-practical-specs><h2>年式・グレードを固定した公式諸元</h2><p>購入個体と同じ条件の数値とは限りません。比較対象の条件と出典を固定し、異なるグレードや駆動方式の値を混ぜていません。表の差は絶対値で、優劣や実際の駐車可否を表すものではありません。</p><div class="table-scroll"><table><caption>トヨタ公式中古車カタログの指定グレード（車両本体の値）</caption><thead><tr><th scope="col">項目</th><th scope="col">左：${esc(left.grade)}<br>${esc(left.code)}</th><th scope="col">右：${esc(right.grade)}<br>${esc(right.code)}</th><th scope="col">差</th></tr></thead><tbody>${rows}</tbody></table></div><p>${esc(note)}</p><p>確認資料：<a href="${esc(left.source)}" rel="noopener noreferrer">左の公式仕様</a> ／ <a href="${esc(right.source)}" rel="noopener noreferrer">右の公式仕様</a>。寸法にミラーやドア開閉余地は含まれません。装備・座席・駐車場の制限は購入車の年式と現車で照合してください。</p></section>\n`
  writeFileSync(path, original.replace(marker, `${section}${marker}`))
}
console.log(`Enriched ${pages.length} practical comparison articles`)
