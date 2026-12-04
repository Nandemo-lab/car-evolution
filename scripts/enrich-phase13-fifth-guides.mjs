import { readFile, writeFile } from 'node:fs/promises'

// Extends four existing search intents with a distinct, exact catalog condition.
// Manufacturer rows remain the evidence; no historical fuel value is inferred.
const additions = {
  'serena-c27-powertrain-used-check.html': {
    title: '2021年11月のXとe-POWER XVは人数も違う',
    body: '日産の同月諸元表でX・S-HYBRID・FFは5AA-GC27、8人、1650kg、WLTC 13.2km/L。e-POWER XV・FFは6AA-HC27、7人、1760kg、標準15インチでWLTC 18.0km/Lです。両車4685×1695×1865mmでも、最大乗員が8人ならXVを同定員の代替と数えません。e-POWER XVは16インチ装着時に回転半径5.7m、WLTC17.2km/Lへ変わるためタイヤを確認。2021年同士でも動力とグレード・定員の双方が異なり、燃費差を動力だけの効果と解釈しません。三列目使用時の荷物、電池保証、諸費用を現車で確かめます。',
    sources: [['日産2021年C27諸元・ガソリンXとe-POWER XV', 'https://history.nissan.co.jp/ARCHIVES/PDF/SERENA/C27/20211124/serena_specsheet.pdf#page=3']],
    link: '/choose-two-vehicles.html?left=serena%3A4&leftGrade=nissan-202111-serena-x-shybrid-ff-eight&right=serena%3A4&rightGrade=nissan-c27-202111-epower-xv',
  },
  'spacia-2013-vs-2023-standard.html': {
    title: '標準Gの10年差を車高と測定方式で確認',
    body: '標準系G・2WDを年次で固定すると、2013年3月MK32Sは全高1735mm・840kg・最小回転半径4.2m、2023年11月MK94Sは全高1785mm・850kgです。全長3395mm・全幅1475mm・4人定員は共通。高さが50mm増えた公表条件を自宅の1800mm制限に当てはめる場合、後者の数値上の余裕は15mmで適合保証にはなりません。旧車のJC08 29.0km/Lと新車のWLTC 25.1km/Lは測定方式が違い、燃費が逆転したという結論には使えません。タイヤ・用品・安全装備を対象車で照合します。',
    sources: [['スズキ2013年標準G諸元', 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/83.pdf'], ['スズキ2023年標準HYBRID G諸元', 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf']],
    link: '/choose-two-vehicles.html?left=spacia%3A0&leftGrade=suzuki-201303-spacia-g-ff&right=spacia%3A2&rightGrade=2023-hybrid-g-ff',
  },
  'cx5-km-2026-see-through-parking.html': {
    title: '旧KFからの車庫変更も実寸で判定',
    body: '同じCX-5でもマツダの2022年8月KF・20S Proactive・2WDは4575×1845×1690mm、2026年5月KM・G・2WD・6ATは4690×1860×1695mmです。公表車体の長さは115mm、幅は15mm、高さは5mm増え、最小回転半径は5.5mから5.6m。シースルービューの有無や画面サイズをこの寸法から推測しません。以前のKFが入った車庫でも、入口の曲がり角、後端のゲート開閉、左右の乗降余裕をKMの現車で再確認します。壁際はミラーをたたんだ表示と実際のドア開放幅を別々に測ります。',
    sources: [['マツダ2022年KF・20S Proactive主要諸元', 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/cx-5/common/pdf/cx-5_specification_202207.pdf'], ['マツダ2026年KM・G主要諸元', 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=63']],
    link: '/parking-clearance.html',
  },
  'aqua-mxpk-yaris-210-city-use.html': {
    title: 'アクアBの駆動差をヤリス比較の前に固定',
    body: '2022年11月のアクアBはFFの全高1485mm・最小回転半径4.9m・WLTC 35.8km/Lに対し、E-Fourは1505mm・5.2m・30.1km/L。全長4050mm・全幅1695mmは同じです。ヤリスとの街乗り比較でアクア側を「小回り4.9m」と一律に置かず、狭い交差点と1500mm制限の車庫では先に駆動方式を選びます。E-Fourは公表全高が制限を5mm上回り、FFの15mm余裕も実車適合の保証ではありません。ヤリスの別年次やWLTC以外の燃費と単純に引き算しません。',
    sources: [['トヨタ2022年アクアB・FF個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202211/10146634/'], ['トヨタ2022年アクアB・E-Four個別諸元', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-AQUA/202211/10146644/']],
    link: '/aqua-mxpk-2022-b-ff-efour-small-turn.html',
  },
}

for (const [file, item] of Object.entries(additions)) {
  const target = new URL(`../${file}`, import.meta.url)
  let html = await readFile(target, 'utf8')
  const marker = `data-phase13-fifth="${file}"`
  if (html.includes(marker)) continue
  if (!html.includes('<footer')) throw new Error(`${file}: expected static guide`)
  const links = item.sources.map(([name, url]) => `<li><a href="${url}" rel="noopener noreferrer">${name}</a></li>`).join('')
  html = html.replace(/<footer\b/, `<section ${marker}><h2>${item.title}</h2><p>${item.body}</p><ul class="sources">${links}</ul><p><a href="${item.link}">この条件を比較・確認する</a></p></section>\n<footer`)
  await writeFile(target, html)
}
console.log(`${Object.keys(additions).length} existing decision guides enriched`)
