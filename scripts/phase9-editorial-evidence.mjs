import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

// A note must change the concrete decision in its destination article.
// General grade facts belong on the grade guide, not repeated across pages.
export const evidence = {
  'aqua-2021-ff-vs-efour-choice': {
    title: '全高と燃料費を比較する時はZ同士にする',
    text: 'このページの全高20mm差は2021年型Zの2WDとE-Fourの組み合わせで成立します。燃費の良いB・2WDへ候補を入れ替えれば、グレードと駆動の二つが同時に変わります。先に駐車場の高さ制限と積雪時の走行条件を確かめ、Z同士の見積書を揃えた後でBを別候補として試算してください。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://toyota.jp/pages/contents/carlineup/archive/aqua/2021-07/pdf/aqua_main_s_202107.pdf',
  },
  'aqua-mxpk-corollacross-family-hybrid': {
    title: '非常時給電を車格選択の決め手にしない',
    text: '2021年アクアはBを含めAC100V・1500Wコンセントと非常時給電モードを標準装備します。給電の有無だけでアクアのZへ上げる必要はありません。家族のベビーカー、非常用品を後席使用状態の両車へ実際に積み、荷室開口と床の高さ、駐車枠でのドア操作を別に記録してください。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'aqua-mxpk-yaris-210-city-use': {
    title: '街乗り試乗では減速操作を同じ経路で試す',
    text: '2021年型アクアのPOWER+モードはBを除く設定です。ヤリスとの街乗りで減速時の操作感を選択理由にするなら、アクアはBなのかZなのかを先に決め、同じ交差点と停止回数の経路で試乗してください。燃費の公表値だけでブレーキ感覚や後席の乗り心地を推定せず、同乗する家族に確認します。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'corolla-cross-2021-hybrid-s-ff-efour-family': {
    title: '荷室の開閉を駆動方式と切り離して確かめる',
    text: '2021年発売時、ハンズフリーパワーバックドアはZ標準、Sではオプション設定です。このページのS・FFとS・E-Fourを家族用に比べる場合、駆動名からドアの装着を推定しません。ベビーカーを持った状態で候補車のドア開閉を試し、スペアタイヤやACコンセントの有無も荷室床とともに現車で確認してください。',
    guide: 'corolla-cross-2021-hybrid-g-vs-z',
    source: 'https://global.toyota/jp/newsroom/toyota/35872053.html',
  },
  'hustler-mr52-tough-wild-vs-hybrid-x': {
    title: '2020年型Xと2024年タフワイルドの年次を分ける',
    text: '中古写真で黒い加飾を見つけても、2020年発売のHYBRID Xに2024年タフワイルドの装備表を使わないでください。2020年の全車速追従ACCはターボ車の設定です。比較する二台の発売月、MR52S／MR92S、ターボの有無を販売票から控え、運転支援のスイッチと注文書をそれぞれの年次資料で照合します。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr92-move-la850-family-door': {
    title: '送迎に使うGは安全支援の装着個体を選ぶ',
    text: 'スライドドアのムーヴとヒンジドアのハスラーを送迎用に比べる前に、2020年型ハスラーHYBRID Gにはスズキ セーフティ サポート非装着車がある点を確認します。狭い駐車枠で子どもを乗せる候補車なら、後方ブレーキ支援やセンサーの有無を装備票で記録し、ドアを隣車の位置まで開けた状態の乗降も試してください。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr92-raize-a202-kei-suv': {
    title: '高速利用は自然吸気Xとターボを区別する',
    text: '2020年発売の2代目ハスラーでは全車速追従ACCと車線逸脱抑制をターボ車に設定しています。ライズと長距離で比較する際、自然吸気HYBRID Xの見積額にターボの運転支援を足した想定を置かないでください。高速を使う頻度を先に書き、ターボの型式・装備票とタイヤ代を確認した候補で総額を並べます。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'forester-sl-premium-vs-sport-powertrain': {
    title: '中古SK系を価格比較へ加える前に動力を分ける',
    text: 'このページの2025年SL系Premium S:HEVは2.5Lのストロングハイブリッドです。中古SK系Advanceは2018年発売時2.0L＋モーターのe-BOXERで、同じ「ハイブリッド」の価格帯へ機構を混ぜられません。販売票の世代・型式を記録してから、保証と駆動用電池の点検対象、見積額を別行で比べてください。',
    guide: 'forester-sk-2018-xbreak-vs-advance',
    source: 'https://www.subaru.co.jp/press/news/2018_06_20_5987/',
  },
  'forester-sl-cx5-kf-winter-family': {
    title: '中古SK系を加えるなら冬の費用項目を変える',
    text: 'SL系以外のSK系フォレスターもCX-5との冬用候補に入れるなら、2018年発売時のX-BREAKは2.5Lガソリン、Advanceは2.0L e-BOXERのAWDです。雪道用タイヤのサイズと交換費用、電池点検と保証を同じ費用欄にまとめず、グレードごとに書き分けます。積雪路の制動をAWDの名称だけで保証しません。',
    guide: 'forester-sk-2018-xbreak-vs-advance',
    source: 'https://www.subaru.co.jp/press/news/2018_06_20_5987/',
  },
  'cx5-kf-gas-vs-diesel-2020': {
    title: '燃料差を求めるなら同じ装備・発売月の車両価格を使う',
    text: '2020年12月の20S PROACTIVEと20S Black Tone Editionはともに2.0Lガソリン・FF・6ATでWLTC 14.6km/Lながら、特別装備で本体価格が132,000円違います。この差額をディーゼルへの燃料費回収として計上しません。ガソリンとディーゼルの見積額は同じ発売月、グレード相当の用品、走行距離で揃えてください。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203d.html',
  },
  'cx5-kf-2017-vs-2021-face': {
    title: '黒い外装を2021年改良の判定材料にしない',
    text: 'Black Tone Editionは2020年12月にPROACTIVEベースで登場した特別仕様です。黒いミラーやホイールを見て2021年改良後の顔と決めず、フロントと後端のランプ形状を公式の2017年型・2021年改良後の写真で比較します。年次を確定した後に、Black Toneの正式名称と赤ステッチを装備票で照合してください。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203b.html',
  },
  'cx5-kf-field-journey-vs-sports-appearance': {
    title: '2020年のBlack Toneを2021年の二仕様に混ぜない',
    text: '2021年のField JourneyとSports Appearanceを比較する際、黒いホイールだけで2020年発売のBlack Tone Editionへ分類しません。Black ToneはPROACTIVEベースの特別仕様。年次とグレードを販売票で先に固定し、シート表皮や後席使用時の荷室、防汚の用品を実車で確かめてから家族の用途で選びます。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203b.html',
  },
}

const esc = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const root = fileURLToPath(new URL('../', import.meta.url))
for (const [slug, item] of Object.entries(evidence)) {
  const path = resolve(root, `${slug}.html`)
  const html = await readFile(path, 'utf8')
  const section = `<section class="phase9-evidence"><h2>${esc(item.title)}</h2><p>${esc(item.text)}</p><p><a href="/${item.guide}.html">発売時のグレード条件を見る</a>｜<a href="${item.source}" rel="noopener noreferrer">メーカー公式資料</a></p></section>`
  const cleaned = html.replace(/<section class="phase9-evidence">[\s\S]*?<\/section>/g, '')
  if (!cleaned.includes('<footer class="guide-footer">')) throw Error(`Missing footer: ${slug}`)
  await writeFile(path, cleaned.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
}
console.log(`Updated ${Object.keys(evidence).length} distinct existing articles`)
