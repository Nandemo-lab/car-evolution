import { readFile, writeFile } from 'node:fs/promises'

// Each note is specific to a different purchase question. Re-run after a
// source renderer refresh: the marker prevents duplicate append operations.
const additions = {
  'noah-60-vs-70.html': [
    ['2004年YYの5人仕様と高さ制限', '2004年8月のYYは5人定員。トヨタ個別諸元ではFFが全高1850mm・1490kg、4WDが1875mm・1570kgです。機械式駐車場の高さ1850mmとFFの公表値が等しければ余裕はゼロなので、後付け用品も含め管理者の登録条件を確認します。', 'noah-60-2004-yy-ff-4wd-five-seat-garage'],
    ['サイドリフトアップ仕様の定員', '同じ2004年8月のノアでもX Gセレクション・サイドリフトアップシート装着車は7人、Sは8人定員です。型式AZR60Gだけで座席配置を判断せず、利用者の乗降と点検記録を対象車で確認します。', 'noah-60-2004-side-lift-seven-vs-s-eight'],
  ],
  'voxy-60-2001-vs-2004-face.html': [
    ['2004年の2列車TRANS-X', '顔つきが2004年型でもヴォクシーTRANS-Xは2列5人、同月のZは8人仕様です。FF同士の公式諸元で全長は4580mmと4625mm、定員は5人と8人。中古車では外装だけでなく車検証、シートベルト、床の構成を照合します。', 'voxy-60-2004-transx-five-vs-z-eight-cargo'],
  ],
  'aqua-gr-sport-2022-vs-2026.html': [
    ['旧NHP10の17インチ車は小回りが別条件', '現行GRスポーツとの比較前に、2019年の旧型G GRスポーツも通常車と17インチパッケージを分けます。トヨタ諸元の最小回転半径は4.8mと5.8mで、狭い車庫や路地では1.0mの公表差が判断材料になります。17インチ車の燃費値は未確認として扱います。', 'aqua-nhp10-2019-gr-sport-17inch-turning-radius'],
  ],
  'spacia-mk32s-vs-mk53s-exterior.html': [
    ['初代カスタムXSの安全装備列', '初代MK32SのカスタムXSは、2013年諸元表で機種記号ZSXEとレーダーブレーキサポート装着車ZSXE-Rが別列です。2代目との外観差に加え、初代の中古広告で「XSだから安全装備付き」と推測せず装備表と車台番号を確認します。', 'spacia-mk32s-2013-custom-xs-radar-brake-option'],
  ],
  'hustler-2014-vs-2026-exterior.html': [
    ['初代Aは同じ外観でも5MTとCVT', '初代MR31Sの2014年A・FFには5MTとCVTがあり、スズキ諸元は機種記号HBAF/HBAE、JC08値23.4/26.0km/Lと分けます。外観写真で変速方式は判別せず、シフトと車台番号、整備票を照合します。', 'hustler-mr31-2014-a-mt-vs-cvt-used-check'],
  ],
  'hustler-mr31-2015-jstyleii-vs-x.html': [
    ['発売時のGとGターボの費用比較', '2015年の特別仕様車を見る前に、2014年1月のG・FF・CVTとGターボを同条件で比較します。公表JC08値は29.2/26.8km/Lですが、走行条件と個体整備で実費は変わります。高速走行の頻度とターボの整備記録を同じ見積表で確認してください。', 'hustler-mr31-2014-g-cvt-vs-g-turbo'],
  ],
  'sienta-2003-vs-2006-face.html': [
    ['2011年DICEの駆動差は外観だけで決まらない', '初代の後年DICEを探す場合、2011年6月のFFと4WDは共に7人乗りですが、全高1670/1680mm、最小回転半径5.2/5.5m、JC08 17.2/13.2km/Lです。前期後期の外観だけで同じ駐車・燃料条件と判断しないでください。', 'sienta-ncp81-2011-dice-ff-4wd-fuel-turn'],
  ],
  'prius-10-vs-20-exterior.html': [
    ['初代Sの2000年と2002年の燃費欄', '初代NHW11の同じSでもトヨタ個別資料の旧10・15モード値は2000年29.0、2002年31.0km/Lです。二代目NHW20との外観識別後は年式と測定方式をそろえ、古い試験値をWLTCや実燃費へ換算しないでください。', 'prius-nhw11-2000-vs-2002-s-old-cycle'],
  ],
  'solio-family-used-check.html': [
    ['MA15SのXは駆動方式を先に固定', '2011年1月X・CVTの公式JC08値はFF 20.0、4WD 18.8km/L。車重も1030/1080kgで、スライドドアの外観だけでは駆動は分かりません。中古広告の機種記号と下回り・タイヤを確認してください。', 'solio-ma15-2011-x-ff-4wd-fuel-budget'],
    ['2012年BANDITのアイドリングストップ有無', '同じ2012年BANDIT・FFでも機種記号FSSE-A2とFSSE-CA2は別列で、公式JC08値は20.6/21.8km/Lです。機能の作動と始動系整備記録を現車で確認し、外観だけで装着済みと判断しません。', 'solio-ma15-2012-bandit-idling-stop-fuel'],
  ],
  'solio-2020-mild-vs-2022-hybrid.html': [
    ['2015年の同じ4WDで方式と費用を分ける', '後年の方式差を読む前に、2015年MA36系の4WDを固定します。Gガソリンは970kg・JC08 22.0km/L、マイルド方式HYBRID MZは990kg・23.8km/L。パラレル方式SZの燃費や装備をこの二車へ転用しません。', 'solio-ma36-2015-g-awd-vs-hybrid-mz-awd'],
  ],
  'noah-70-used-check.html': [
    ['2010年YYとSiは全幅と定員が違う', '2010年4月のFFをそろえるとYYは5人・1695mm幅、Siは7人・1720mm幅です。両車のJC08は13.6km/Lでも、3列目が必要な日と駐車枠の幅を別に試してください。型式ZRR70G/Wも確認します。', 'noah-70-2010-yy-five-vs-si-seven-parking'],
  ],
  'alphard-30-25s-seven-eight-seats.html': [
    ['初代MZにも同じ型式の定員差', '現行に近い30系だけでなく、2002年初代アルファードG MZのFFも7人・8人があり、双方型式TA-MNH10Wです。個別諸元では車重1840/1850kg。初代中古車の定員は外装や型式だけで判別せず、車検証とシートベルトを合わせてください。', 'alphard-10-2002-mz-seven-eight-seat-layout'],
  ],
  'cars/vellfire.html': [
    ['2008年2.4Vと2.4Zの座席・車庫', '初代の2.4L・FFでもVは7人、Zは8人。2008年の個別諸元では2.4Vが1830×1890mm、2.4Zが1840×1900mm（幅×高さ）で、回転半径も5.7/5.9mです。立体駐車場の制限と現車の座席・用品を確認してください。', 'vellfire-20-2008-24v-seven-vs-24z-eight'],
  ],
  'roox-bb-standard-vs-highwaystar.html': [
    ['同じGターボでも4WDの高さが20mm増える', '2025年9月のハイウェイスターGターボは2WD全高1785mm・WLTC 19.3km/L、4WDは1805mm・17.4km/Lです。1800mm制限の車庫で2WDも15mmしか公表余裕がなく、装着用品と設備登録条件を確認してください。', 'roox-bb-2025-highwaystar-turbo-ff-4wd-height'],
  ],
  'aqua-mxpk-2021-b-vs-z-grade.html': [
    ['B同士の駆動差も小回りに影響', '2022年11月BではFFの最小回転半径4.9m・全高1485mm・WLTC 35.8km/Lに対し、E-Fourは5.2m・1505mm・30.1km/Lです。Zとのグレード差とB内の駆動差を一緒にせず、自宅の車庫条件で判定します。', 'aqua-mxpk-2022-b-ff-efour-small-turn'],
  ],
  'sienta-170-funbase-used-check.html': [
    ['ガソリンGとハイブリッドXはグレードも異なる', '2018年FUNBASE・FF・5人乗りの公式JC08はガソリンG 20.2、ハイブリッドX 28.8km/L。ただし動力だけでなくグレードも変わる二車で、装備と支払総額を同じ条件で確認しなければ燃料方式の効果だけを取り出せません。', 'sienta-170-2018-funbase-gas-vs-hybrid-five'],
  ],
}

for (const [file, sections] of Object.entries(additions)) {
  let html = await readFile(new URL(`../${file}`, import.meta.url), 'utf8')
  for (const [title, body, slug] of sections) {
    const marker = `data-phase13-seat="${slug}"`
    if (html.includes(marker)) continue
    const note = `<section ${marker}><h2>${title}</h2><p>${body}</p><p><a href="/${slug}.html">年式とグレードを固定した2仕様の比較へ</a></p></section>\n`
    html = html.replace(/<footer\b/, `${note}<footer`)
  }
  await writeFile(new URL(`../${file}`, import.meta.url), html)
}
console.log('Sixteen existing guides enriched with eighteen official grade decisions')
