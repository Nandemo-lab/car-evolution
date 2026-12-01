import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

// Each note answers a gap in the named existing article. Re-run after article
// generators; the marker replaces its earlier instance instead of duplicating.
export const evidence = {
  'aqua-2026-gr-sport-vs-z': {
    title: '2021年発売時B/Zの条件を2026年へ転用しない',
    text: '2021年発売時のアクアB・2WDはWLTC 35.8km/L、Z・2WDは33.6km/Lで、Bには高出力バイポーラ型電池とPOWER+モードの採用がありません。2026年のGR SPORTとZを選ぶ記事へ、この初期型Bの燃費や電池条件をそのまま当てはめないでください。中古の2021年型も価格候補に入れるときだけ、発売月と正式グレードを固定して別表で比較します。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'prius-60-aqua-mxpk-hybrid-use': {
    title: 'アクアの35.8km/LはBだけの発売時値',
    text: '2021年型アクアの燃費35.8km/Lを、この記事で紹介するMXPK系全車の燃料費に使うと過大評価になります。この数値はB・2WDのWLTC値で、Z・2WDは33.6km/L。車両価格と装備も違うため、プリウスとの比較前にアクアのグレードと駆動を決めてください。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://toyota.jp/pages/contents/carlineup/archive/aqua/2021-07/pdf/aqua_main_s_202107.pdf',
  },
  'aqua-2011-vs-2021-exterior': {
    title: '2代目のBとZは外観だけでは説明できない',
    text: '2代目の代表制作画像は2021年発売時Z・FFです。Bも同じ世代ですが、発売資料では高出力バイポーラ型電池とPOWER+モードの採用対象から除かれます。中古車の外観を比べた後はMXPK10／MXPK11の型式と正式グレードを確認し、電池と走りを世代共通の特徴として売買判断に使わないでください。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'aqua-2021-ff-vs-efour-choice': {
    title: '駆動方式の比較ではZを基準に固定する',
    text: 'このページの全高20mm差は2021年型ZのFFとE-Fourの組み合わせです。低燃費を優先してB・FFを候補に加える場合、BはMXPK10でWLTC 35.8km/L、Z・FFはMXPK11で33.6km/Lとなり、駆動の差だけを測った比較ではなくなります。駐車条件と燃料費を別の表に分けます。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://toyota.jp/pages/contents/carlineup/archive/aqua/2021-07/pdf/aqua_main_s_202107.pdf',
  },
  'aqua-mxpk-yaris-210-city-use': {
    title: '街乗りの燃費比較に使うアクアのグレード',
    text: 'アクア2021年型を候補にするとき、Bの35.8km/LをZの乗り心地・装備と一体の仕様として扱いません。Bはバイポーラ型電池とPOWER+モードの対象外で、Z・2WDのWLTCは33.6km/L。ヤリスとの見積もりでは同じ年式、駆動、タイヤ、装着装備を先に記録し、実際の通勤距離で燃料費を計算します。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'aqua-mxpk-corollacross-family-hybrid': {
    title: '停電時の給電と日常の荷室を別の条件で見る',
    text: '2021年発売のアクアはBを含めAC100V・1500Wのアクセサリーコンセントと非常時給電モードを全車に標準装備します。給電の有無だけでZを選ぶ必要はありません。ベビーカーや家族の荷物を優先する場合、カローラクロス側の荷室を現物で試し、アクアB/Zの差額は電池と装備の使い方で判断します。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'prius60-corolla-cross-family-choice': {
    title: '荷室の開け方まで含めてカローラクロスを選ぶ',
    text: '2021年発売時のカローラクロスではハンズフリーパワーバックドアがZに標準、Sにはオプションです。GとZのハイブリッド2WDは本体価格がそれぞれ259万円、299万円で、荷物の積み込みと価格の条件が異なります。プリウスとの家族利用を比べる際、車名だけでバックドア装備を決めず、候補車両のグレードと装着状態を現車で確かめてください。',
    guide: 'corolla-cross-2021-hybrid-g-vs-z',
    source: 'https://global.toyota/jp/newsroom/toyota/35872053.html',
  },
  'aqua-mxpk-roomy-m900-door': {
    title: 'アクアBの価格とZの装備を一つの車両として比べない',
    text: '2021年発売時アクアB・2WDはWLTC 35.8km/L、Z・2WDは33.6km/Lです。Bには高出力バイポーラ型電池とPOWER+モードの採用がなく、Zと使い勝手の条件が異なります。ルーミーのスライドドアと比較するなら、アクア側の正式グレード、ドア開閉時の駐車余白、荷物を積んだ状態を揃えて現車確認してください。',
    guide: 'aqua-mxpk-2021-b-vs-z-grade',
    source: 'https://global.toyota/jp/newsroom/toyota/35550666.html',
  },
  'corolla-cross-2021-hybrid-s-ff-efour-family': {
    title: 'Sのバックドアは装着個体を確認',
    text: '2021年発売資料ではハンズフリーパワーバックドアがZに標準、Sにオプションです。SのFF／E-Fourを家族の荷物で比べるなら、どちらにも電動バックドアが必ずあるという前提を置かず、左右のドアとともに開閉を実車で試します。E-Fourやスペアタイヤ、アクセサリーコンセントで荷室容量の条件も変わります。',
    guide: 'corolla-cross-2021-hybrid-g-vs-z',
    source: 'https://global.toyota/jp/newsroom/toyota/35872053.html',
  },
  'corolla-cross-2025-z-vs-gr-sport': {
    title: '2021年型Zの写真・装備を2025年へ転用しない',
    text: '中古の初代Zを価格候補に含める場合、2021年発売時はハイブリッドZ・2WDが299万円、18インチタイヤとハンズフリーのバックドアを設定しました。ただし2025年改良後と外装・型式の条件は違います。GR SPORTとの比較表へ発売時の価格を現在の値として入れず、同年次の正式仕様と現車タイヤを確認します。',
    guide: 'corolla-cross-2021-hybrid-g-vs-z',
    source: 'https://global.toyota/jp/newsroom/toyota/35872053.html',
  },
  'hustler-2014-vs-2026-exterior': {
    title: '2020年型2代目のGは安全装備の例外を確認',
    text: '初代と2026年改良後の顔を見分けても、中古で多い2020年発売時の2代目HYBRID Gにはスズキ セーフティ サポート非装着車が設定されていました。MR92Sという型式や丸い灯火だけでブレーキ支援を判断せず、車台番号と注文書で非装着の有無を確定します。2026年改良後の装備表を旧年式に転用しません。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr52-tough-wild-vs-hybrid-x': {
    title: '2020年型Xと後年のタフワイルドを区別',
    text: '発売時の自然吸気HYBRID X・2WDはWLTC 25.0km/Lで、全車速追従ACCはターボ車の設定でした。タフワイルドと標準Xを比較する際、2020年Xの顔や運転支援を2024年以降の装備に当てはめず、ターボ有無・発売月・注文書を揃えます。アクセント色だけでは動力も支援機能も確定しません。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr92-move-la850-family-door': {
    title: '後席ドアの前にハスラーGの安全条件を確認',
    text: 'ヒンジ式のハスラーとスライド式のムーヴを家族で比べるとき、2020年型ハスラーHYBRID Gのセーフティ サポート非装着車を同じ「G」として混ぜないようにします。非装着では前方・後方ブレーキ支援やリヤセンサー等が対象外です。チャイルドシートの乗降を試す前に、候補個体の正式グレードと装備票を揃えてください。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr92-raize-a202-kei-suv': {
    title: '長距離の運転支援をハスラーの外観で決めない',
    text: '2020年発売の2代目ハスラーでは全車速追従ACCと車線逸脱抑制をターボ車に設定しました。自然吸気HYBRID G/Xの価格を用いてライズとの高速利用を比べながらACCも標準とみなすと、購入条件が食い違います。候補ハスラーのMR52S/MR92Sと正式グレードを先に固定し、実車のスイッチと注文書を照合します。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'hustler-mr92s-n-one-jg3-use': {
    title: '2代目ハスラーGの安全装備なし仕様',
    text: 'N-ONEと軽の使い方を比べるとき、ハスラー2020年発売時のHYBRID Gにはセーフティ サポート非装着車があり、84,700円減のメーカー設定でした。中古の価格差を車種だけで説明せず、前方・後方のブレーキ支援とセンサーの装着を個体ごとに確認。後席と荷室の用途も同じ荷物で試します。',
    guide: 'hustler-mr92-2020-hybrid-g-vs-x',
    source: 'https://www.suzuki.co.jp/release/a/2019/1224/',
  },
  'forester-sl-premium-vs-sport-powertrain': {
    title: '2018年SK系のe-BOXERをSL系のS:HEVと分ける',
    text: '中古のSK系Advanceも候補に含める場合、2018年発売時のAdvanceは2.0L水平対向エンジン＋モーターのe-BOXER、X-BREAKは2.5Lガソリンでした。ここで扱う2025年SL系Premium S:HEVの2.5Lストロングハイブリッドとは別の動力です。燃費、電池保証、購入総額を世代・型式ごとに並べてください。',
    guide: 'forester-sk-2018-xbreak-vs-advance',
    source: 'https://www.subaru.co.jp/press/news/2018_06_20_5987/',
  },
  'forester-sl-cx5-kf-winter-family': {
    title: '中古SK系も見るなら冬装備の費用を分ける',
    text: '現行SL系以外のフォレスターSK系を家族の候補へ戻す場合、2018年発売時のX-BREAKは2.5Lガソリン、Advanceは2.0L＋モーターのe-BOXERで、双方AWDです。雪道用タイヤ・保証・駆動用電池の確認項目が変わります。CX-5と冬の荷物を比べる前に、世代と動力を販売票で固定してください。',
    guide: 'forester-sk-2018-xbreak-vs-advance',
    source: 'https://www.subaru.co.jp/press/news/2018_06_20_5987/',
  },
  'cx5-kf-gas-vs-diesel-2020': {
    title: 'Black Tone Editionを動力差の計算へ混ぜない',
    text: 'このページは2020年のガソリンとディーゼルを比較します。同年12月の20S PROACTIVEと20S Black Tone Editionはともに2.0Lガソリン・FF・6ATでWLTC 14.6km/Lですが、特別装備で本体価格が132,000円異なります。燃料費差の回収計算では同じグレード条件を使い、内外装の差額を燃料代として扱わないでください。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203d.html',
  },
  'cx5-kf-2017-vs-2021-face': {
    title: '2020年Black Tone Editionは改良前KF系',
    text: 'Black Tone Editionは2020年12月にPROACTIVEベースで登場し、黒いドアミラーと19インチホイール、赤ステッチを追加しました。2021年11月の大幅改良で変わった前後ランプの比較には、特別仕様の黒い加飾を年次差として混ぜません。中古写真で年次と装備の二軸を別々に確認します。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203b.html',
  },
  'cx5-kf-field-journey-vs-sports-appearance': {
    title: 'Black Tone Editionは別の発売期とベース仕様',
    text: '2021年のField JourneyとSports Appearanceを写真で比べる際、黒いホイールだけで2020年発売のBlack Tone Editionと同一視しないでください。Black Tone EditionはPROACTIVEベースで赤ステッチの室内等を設定。年次、正式仕様、ドアミラー、シート表皮をセットで確認してから、家族の荷室用途と予算を比べます。',
    guide: 'cx5-kf-2020-proactive-vs-black-tone',
    source: 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203b.html',
  },
}

const esc = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const root = fileURLToPath(new URL('../', import.meta.url))
for (const [slug, item] of Object.entries(evidence)) {
  const path = resolve(root, `${slug}.html`)
  const html = await readFile(path, 'utf8')
  const start = '<section class="phase9-evidence">'
  const section = `<section class="phase9-evidence"><h2>${esc(item.title)}</h2><p>${esc(item.text)}</p><p><a href="/${item.guide}.html">同じ年次・グレードの確認表を見る</a>｜<a href="${item.source}" rel="noopener noreferrer">メーカー公式資料</a></p></section>`
  const cleaned = html.replace(/<section class="phase9-evidence">[\s\S]*?<\/section>/g, '')
  if (!cleaned.includes('<footer class="guide-footer">')) throw Error(`Missing footer: ${slug}`)
  await writeFile(path, cleaned.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
}
console.log(`Updated ${Object.keys(evidence).length} distinct existing articles`)
