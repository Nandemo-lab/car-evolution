import { readFile, writeFile } from 'node:fs/promises'

// Exact catalog conditions address a different purchase uncertainty on each
// pre-existing page. Do not replace an unverified value with a sibling grade.
const sections = {
  'serena-c28-luxion-vs-highwaystar-v.html': {
    title: '標準e-POWER Xまで候補に入れる場合',
    body: '2023年4月のe-POWER・FFで標準Xは8人・4690×1695×1870mm・WLTC 20.6km/L、LUXIONは7人・4765×1715×1885mm・18.4km/L。ハイウェイスターVとLUXIONの上級グレード比較だけでは、狭い車庫に入る標準Xの幅や8人定員は分かりません。家族の最大乗員を決め、幅1715mmの車庫のドア開放余裕を実車で測り、LUXIONの運転支援サービス契約と本体・用品を同じ見積書で別々に確認してください。',
    source: 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3', link: '/serena-c28-2023-epower-x-vs-luxion-eight-seven.html',
  },
  'noah-voxy-80-used-compare.html': {
    title: '2014年Siの駆動違いを同じ見積条件にしない',
    body: '2014年4月ノアSi・ガソリン・7人ではFFが全高1825mm・1600kg・JC08 16.0km/L、4WDは1870mm・1680kg・14.8km/Lです。中古のノアSiとヴォクシーZSを見積比較するとき、ノア側だけ4WDを選ぶと車高・燃料・タイヤ費が兄弟車の外観差に紛れます。まず双方の駆動と座席数を揃え、1850mm制限の車庫ならノアSiの4WDは公表値で20mm超えることを管理者へ伝えてください。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201404/10090271/', link: '/noah-80-2014-si-ff-4wd-height.html',
  },
  'aqua-nhp10-2011-vs-2014-face.html': {
    title: '2014年の専用外装も二つの使い方',
    body: '2014年12月のX-URBANとG G’sは同じNHP10系・FF・5人でも、全高1490/1430mm、最小回転半径5.4/5.8mです。2011年発売時と2014年の顔を見分けた後、SUV風の車高かスポーティーな低さかを車庫の段差とスロープで実車確認します。両車の公表JC08値33.8/37.0km/Lは当時の試験値であり、外装部品一つによる燃料差や現車の実費とは判断できません。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201412/10094669/', link: '/aqua-2014-xurban-vs-2014-g-gs-body-turn.html',
  },
  'aqua-2017-crossover-vs-g-exterior.html': {
    title: '前身X-URBANと後年Crossoverの幅を確認',
    body: '2014年X-URBAN・FFは全幅1695mm・全高1490mm・JC08 33.8km/L、2019年Crossover・FFは1715mm・1500mm・34.4km/Lです。2017年Crossoverと通常Gの顔を見分けても、2014年のX-URBANを同じ車幅で扱わないでください。1700mm制限の車庫では2019年の公表幅が15mm上回り、2014年の5mm余裕も適合保証ではありません。両者の純正外装とタイヤ交換歴を現車で確認します。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201910/10124224/', link: '/aqua-2014-xurban-vs-2019-crossover-width.html',
  },
  'serena-c28-x-vs-highwaystar.html': {
    title: 'XとLUXIONは座席・車幅も別',
    body: '2023年4月のe-POWER・FFでXは8人・1695mm幅、LUXIONは7人・1715mm幅です。2022年発売時のXとハイウェイスターVを外観で分けるとき、上級LUXIONのグリルや運転支援をハイウェイスターVの標準条件へ持ち込みません。e-POWERのXでも年次を2023年4月に揃えた場合、車庫幅・座席・保証を先に確認し、見積額の差を車両と用品で分けてください。',
    source: 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C28/20221128/serena_specsheet.pdf#page=3', link: '/serena-c28-2023-epower-x-vs-luxion-eight-seven.html',
  },
  'aqua-2018-crossover-glam-vs-crossover.html': {
    title: 'Glamと前身X-URBANの車体条件は別',
    body: '特別仕様車Glamの加飾を2018年Crossoverと比べる前に、2014年X-URBANを同じ外形の前身として混同しません。公式諸元のX-URBAN・FFは4030×1695×1490mm、2019年Crossover・FFは4060×1715×1500mm。どちらも回転半径5.4mですが、幅20mmと高さ10mmが違います。中古車の名称・型式NHP10/NHP10H、年次、純正タイヤを確認し、特別仕様の用品差と車庫の制限を別に見積もってください。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201910/10124224/', link: '/aqua-2014-xurban-vs-2019-crossover-width.html',
  },
  'cars/alphard.html': {
    title: '初代2002年MZは座席と駆動を固定する',
    body: '初代アルファードG MZ・3.0L・7人は、2002年5月のFFが1840kg、4WDが1940kg。両方4800×1805×1935mmで、外観の世代画像だけでは駆動が分かりません。同じMZのFFでも7人と8人の車両があり、定員・駆動・型式MNH10W/MNH15Wを車検証で分けます。立体駐車場の全高と車両重量、冬タイヤと下回り整備、三列目を使った荷物を実車で確認してから候補を保存してください。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ALPHARD_G/200205/1011159/', link: '/alphard-10-2002-mz-ff-4wd-weight-height.html',
  },
  'cars/prius.html': {
    title: '60系Zの駆動方式は同じ高さでも燃費が違う',
    body: '2023年1月のZ通常ハイブリッド・5人はFFが1420kg・WLTC 28.6km/L、E-Fourが1480kg・26.7km/L。どちらも全長4600mm・全幅1780mm・全高1430mm、旋回半径5.4mです。歴代画像で2023年Zの駆動を判定せず、車検証のMXWH60/MXWH65と年式・グレードを照合。冬道の頻度とタイヤ、保険と保証を見積もり、E-Fourを外部充電式PHEVとも混同しないでください。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202301/10147105/', link: '/prius-60-2023-z-ff-efour-fuel-winter.html',
  },
  'cars/aqua.html': {
    title: '初代のSUV風仕様は車幅と年式が違う',
    body: '2014年X-URBANは1695mm幅・1490mm高、2019年Crossoverは1715mm幅・1500mm高です。通常アクアや2代目MXPK系の代表画像・諸元を、この二つの外観仕様の証明に使いません。自宅の幅1700mm・高さ1500mmの設備で探すなら、公表値との余裕が5mm以下または超過する組合せがあるため、対象個体の用品・タイヤ・設備管理者の条件を確認してください。X-URBANとG G’sも2014年には別の外観・車高です。',
    source: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/201910/10124224/', link: '/aqua-2014-xurban-vs-2019-crossover-width.html',
  },
}
for (const [file, item] of Object.entries(sections)) {
  const target = new URL(`../${file}`, import.meta.url)
  let html = await readFile(target, 'utf8')
  const marker = `data-phase13-sixth="${file}"`
  if (html.includes(marker)) continue
  if (!html.includes('<footer')) throw new Error(`${file}: expected static HTML`)
  const block = `<section ${marker}><h2>${item.title}</h2><p>${item.body}</p><p><a href="${item.link}">年式・グレードを固定した比較へ</a>｜<a href="${item.source}" rel="noopener noreferrer">メーカー個別諸元</a></p></section>\n`
  html = html.replace(/<footer\b/, `${block}<footer`)
  await writeFile(target, html)
}
console.log(`${Object.keys(sections).length} existing guides enriched`)
