import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parkingScenarios } from '../src/data/parking-scenarios.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const incoming = {
  'prius-60-aqua-mxpk-hybrid-use': [0, 'ハイブリッド同士でも車高と全長は異なります。'],
  'raize-a202-corollacross-family-parking': [1, '小型SUVとカローラクロスを比べる前に、自宅車庫の車幅条件を確定します。'],
  'voxy90-alphard40-family-budget': [2, '家族の7人乗り候補を見積もる前に、車高の制限を確認します。'],
  'noah-voxy-90-used-check': [3, '中古車の表示にある車両重量と、機械式駐車場の規約の重量定義を混同しないようにします。'],
  'high-roof-kei-parking-height': [4, '軽だけでなく小型スライドドア車も、見た目の高さの印象と公式全高が異なることがあります。'],
  'compact-slide-vs-hinged-door': [5, 'スライドドアの開口を試す前に、設備が車両の全幅を登録できるかを確かめます。'],
  'third-row-everyday-or-occasional': [5, '7人乗りであっても毎日の車庫条件と最後列の使い方は別に確認します。'],
  'sienta10-serena-c28-baggage-third-row': [6, '最後列を起こした荷室を比べるなら、駐車場の前後余地も同時に測ります。'],
  'stroller-and-shopping-cargo-plan': [6, 'ベビーカーを車庫で出し入れできるかは車両全長の差だけから決められません。'],
  'minivan-back-gate-parking-space': [7, '車体が5000mmの枠内に入っても、背面ドアを開ける余地は別です。'],
  'used-car-estimate-compare': [7, '見積もりの車名だけで車庫登録を決めず、購入する年次と型式の全長を確認します。'],
  'suv-child-seat-loading-height': [8, '子どもを乗せる側の余地を試す前に、機械式駐車場の幅上限も照合します。'],
  'winter-family-suv-checklist': [8, '冬用用品を考える前に、購入候補の全幅と日常の車庫規約を分けて確かめます。'],
  'family-two-car-roles-kei-minivan': [4, '二台分の駐車枠が必要な家庭では、軽の枠だけでなく小型スライドドア車の全高も確認します。'],
  'sienta-freed-family-compare': [5, 'コンパクトな三列車を選ぶ際も、車庫の幅の上限と後席の乗降余地を別々に確認します。'],
  'roomy-solio-family-compare': [4, '小型スライドドア車の車高は名称や外観だけでは決まらないため、購入年次ごとの公式全高を確認します。'],
  'noah-80-used-check': [7, '中古車から大型ミニバンへ移る場合は、車庫の全長だけでなく車幅・車高・重量も調べ直します。'],
}
for (const [slug, [index, context]] of Object.entries(incoming)) {
  const scenario = parkingScenarios[index]
  const path = `${root}${slug}.html`
  const html = readFileSync(path, 'utf8')
  if (html.includes(`href="/${scenario.slug}.html"`)) continue
  const anchor = `<section><h2>駐車場の制限からも確認</h2><p>${context} 購入する車の年式とグレードを固定した後、駐車場の管理規約に照らしてください。<a href="/${scenario.slug}.html">${scenario.title}</a>では、公式諸元を使って制限値との差と現地での確認事項を示します。</p></section>\n`
  const marker = '<footer class="guide-footer">'
  if (!html.includes(marker)) throw new Error(`No footer: ${slug}`)
  writeFileSync(path, html.replace(marker, anchor + marker))
}
