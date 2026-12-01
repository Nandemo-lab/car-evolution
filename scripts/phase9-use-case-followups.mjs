import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

// A different comparison action is required on each destination page.
const followups = {
  'jimny-sierra-jb74-hustler-mr92-use': {
    title: '道具の荷室と同乗者の席を同時に確保する',
    text: '軽ジムニー側の公表352Lは後席格納時の値で、4人乗車と両立しません。シエラもハスラーも家族を乗せる候補なら、後席を使ったまま同じキャンプ箱を積み、ハスラーの後席スライドとシエラの横開きドアをそれぞれ試します。背面スペアタイヤを含む車庫後方の余白も測ってください。',
    guide: 'jimny-jb64-rear-seat-cargo-choice',
    source: 'https://www.suzuki.co.jp/car/jimny/special/history/catalog/JB64.pdf',
  },
  'rav4-50-x-gas-ff-vs-4wd-used': {
    title: 'XのFFと4WDに上位グレードの4WD機構を混ぜない',
    text: '2019年発売時のX・4WDはダイナミックトルクコントロール4WD、G“Z package”はトルクベクタリングAWDです。XのFF／4WD差を試算する表へ上位グレードの駆動性能や19インチタイヤを含めません。雪道用タイヤと駐車支援を重視するなら、Xのオプション装着車とG“Z package”を別の見積もりとして追加してください。',
    guide: 'rav4-50-2019-x-vs-gz-parking-safety',
    source: 'https://global.toyota/jp/newsroom/toyota/27546080.html',
  },
  'rav4-50-corollacross-family-garage': {
    title: '車庫の幅だけでなく床板と荷物の高さを見る',
    text: '2019年型RAV4の公表容量はデッキボード下段580L、上段542Lで条件が違います。カローラクロスと旅行荷物を比べるなら、後席を使った状態で同じベビーカーと箱を積み、RAV4の床板を上下させて持ち上げ量を記録します。車庫でバックドアを開けた時の梁と壁の距離も測ってください。',
    guide: 'rav4-50-2019-deck-board-stroller',
    source: 'https://global.toyota/jp/newsroom/toyota/27546080.html',
  },
  'rav4-50-forester-sl-awd': {
    title: '冬のSUV比較はRAV4の4WDグレードを確定する',
    text: '2019年RAV4のX・4WDとG“Z package”は同じ「4WD」表記でも機構と純正タイヤが異なります。フォレスターSLとの雪道利用を比べる前にRAV4側の正式グレードを固定し、17インチと19インチで冬タイヤ代を別に見積もります。積雪路の停止距離を駆動名だけで推定せず、家族の荷物を積んだ現車で車庫の余白も確認してください。',
    guide: 'rav4-50-2019-x-vs-gz-parking-safety',
    source: 'https://global.toyota/jp/newsroom/toyota/27546080.html',
  },
  'rav4-50-cx5-kf-suv-use': {
    title: '汚れた荷物の置き方を同じ荷物で比べる',
    text: '2019年RAV4の2段デッキボードは裏面が樹脂製で、床の高さを変えられます。CX-5との週末の道具選びでは容量の数字だけを並べず、濡れた箱を載せる位置、後席を使ったままの奥行き、床板を上段にした時の持ち上げ量を両車で試します。RAV4の580Lは下段時の測定条件です。',
    guide: 'rav4-50-2019-deck-board-stroller',
    source: 'https://global.toyota/jp/newsroom/toyota/27546080.html',
  },
  'serena-c27-standard-vs-highwaystar': {
    title: '後ろのドアと側面のハンズフリー装備を分ける',
    text: '2016年C27のデュアルバックドアは上部だけを開ける用途の装備です。一方、ハンズフリーオートスライドドアはグレード別設定またはオプションで、後部ドアを見て装着を決められません。標準車とハイウェイスターの写真を比べた後、車庫後方でハーフバックドアを、側面で足先センサーとスライドドアを個体ごとに試してください。',
    guide: 'serena-c27-2016-dual-backdoor-parking',
    source: 'https://global.nissannews.com/ja-JP/releases/160824-01-j',
  },
  'voxy80-serena-c27-family-compare': {
    title: '後ろが狭い車庫での荷物の取り出しを比べる',
    text: '2016年C27セレナはバックドア上部だけを開けられますが、大きなベビーカーを積む日は全体の開口が必要かもしれません。ヴォクシー80系と同じ車庫に一台ずつ止め、壁からの余白、ドア上端と梁、小物と大物の出し入れを分けて試します。機能名だけで車庫に適合すると判断しないでください。',
    guide: 'serena-c27-2016-dual-backdoor-parking',
    source: 'https://history.nissan.co.jp/SERENA/C27/1608/function.html',
  },
  'serena-c28-stepwgn-rp6-third-row': {
    title: '3列目を使う日の2列目を7人・8人で分ける',
    text: 'ステップワゴンの2022年e:HEV AIRは7人キャプテンと8人ベンチで2列目の通路が異なります。セレナC28との3列目比較では、両車を「ミニバン」の一語で揃えず、販売個体の正式な定員と2列目にチャイルドシートを置いた状態を記録します。家族が3列目へ移動する動線と、全員乗車時の荷室を同じ人数で試してください。',
    guide: 'stepwgn-2022-air-seven-vs-eight-seats',
    source: 'https://global.honda/jp/news/2022/4220526-stepwgn.html',
  },
}

const esc = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const root = fileURLToPath(new URL('../', import.meta.url))
for (const [slug, item] of Object.entries(followups)) {
  const path = resolve(root, `${slug}.html`)
  const html = await readFile(path, 'utf8')
  const section = `<section class="phase9-use-case"><h2>${esc(item.title)}</h2><p>${esc(item.text)}</p><p><a href="/${item.guide}.html">条件を固定した確認表へ</a>｜<a href="${item.source}" rel="noopener noreferrer">メーカー公式資料</a></p></section>`
  const cleaned = html.replace(/<section class="phase9-use-case">[\s\S]*?<\/section>/g, '')
  if (!cleaned.includes('<footer class="guide-footer">')) throw Error(`Missing footer: ${slug}`)
  await writeFile(path, cleaned.replace('<footer class="guide-footer">', section + '<footer class="guide-footer">'))
}
console.log(`Updated ${Object.keys(followups).length} use-case articles`)
