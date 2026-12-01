import { readFile, writeFile } from 'node:fs/promises'

// Specific decisions at an existing generational guide's exit point; all
// numbers are from the two official catalog columns linked below.
const additions = {
  'solio-model-code-years.html': ['MA15Sの型式に装備有無を押し込まない', '2012年BANDIT・FF・CVTでは、通常車FSSE-A2が1040kg・JC08 20.6km/L、アイドリングストップ車FSSE-CA2が1050kg・21.8km/L。どちらもDBA-MA15Sです。型式検索から中古車を選んだ後は、機種記号と装備票、メーター表示・補機バッテリー整備記録を照合し、外観で機能の装着や作動を決めないでください。', 'solio-ma15-2012-bandit-idling-stop-fuel'],
  'solio-ma34s-vs-ma15s-door.html': ['MA15S内でも後席の使い方と駆動を分ける', 'スライドドアを備える2011年MA15SのX・CVT同士でも、FFは1030kg・JC08 20.0km/L、4WDは1080kg・18.8km/Lです。全長3710mm・全幅1620mm・回転半径5.0mは同じ。MA34Sからの買い替えではドアの開口だけでなく、冬道の使用頻度、タイヤ、同じ年間距離での燃料費を揃えて候補を比較します。', 'solio-ma15-2011-x-ff-4wd-fuel-budget'],
  'noah-70-2007-vs-2010-face.html': ['改良後のYYとSiは定員と車幅も違う', '2010年4月のノア70系・FFでYYは5人・全幅1695mm・全長4595mm、Siは7人・1720mm・4635mm。公表JC08値はいずれも13.6km/Lでも、後席人数と駐車枠の実用条件は同じではありません。改良前後の顔を識別したら、車検証ZRR70G/W、定員、三列目と荷物、駐車場でのドア開閉を対象個体で確認します。', 'noah-70-2010-yy-five-vs-si-seven-parking'],
  'voxy-70-2007-vs-2010-face.html': ['2010年のVとZSは同じ7人でも車幅が違う', '2010年4月のヴォクシー70系・FF・7人でVは全長4595mm・全幅1695mm、ZSは4640mm・1720mmです。前期後期の顔だけで駐車可否を判断せず、グレードの標準外装と装着エアロを同時に確認します。自宅の機械式設備には用品込み寸法と重量の制限も照会し、同じ顔の個体でも現車に合わせてください。', 'voxy-70-2007-vs-2010-face'],
  'alphard-10-vs-20-exterior.html': ['初代MZは型式と外観だけで7人・8人を判別できない', '2002年5月の初代アルファードG MZ・FF・3.0LにはTA-MNH10Wの7人と8人があり、両車4800×1805×1935mm・最小回転半径5.6m。車重は1840/1850kgです。初代と20系の外観を見分けた後は座席とベルト、車検証定員を個体で照合。3列目使用時の荷物と自宅車庫の高さ1935mmを一緒に試します。', 'alphard-10-2002-mz-seven-eight-seat-layout'],
  'aqua-2021-ff-vs-efour-choice.html': ['2022年Bを選ぶ場合は旋回も変わる', '2代目アクアの2022年11月Bでは、FFは最小回転半径4.9m・全高1485mm・WLTC 35.8km/L、E-Fourは5.2m・1505mm・30.1km/Lです。2021年の別グレードの価格や安全装備と混ぜず、2022年Bの同一年次を選んだときの駐車と燃料費を独立に確かめます。1500mm制限の設備では公表値上E-Fourが5mm上回り、FFの15mm余裕も適合保証になりません。', 'aqua-mxpk-2022-b-ff-efour-small-turn'],

}

for (const [file, [title, body, slug]] of Object.entries(additions)) {
  const target = new URL(`../${file}`, import.meta.url)
  let html = await readFile(target, 'utf8')
  const marker = `data-phase13-fourth="${file}"`
  if (html.includes(marker)) continue
  if (!html.includes('<footer')) throw new Error(`${file}: expected static guide`)
  const link = slug === 'voxy-70-2007-vs-2010-face' ? '/choose-two-vehicles.html?left=voxy%3A1&leftGrade=toyota-201004-voxy-v-ff-seven&right=voxy%3A1&rightGrade=toyota-201004-voxy-10061841' : `/${slug}.html`
  html = html.replace(/<footer\b/, `<section ${marker}><h2>${title}</h2><p>${body}</p><p><a href="${link}">対象の年式とグレードを確認する</a></p></section>\n<footer`)
  await writeFile(target, html)
}
console.log(`${Object.keys(additions).length} existing generational buyer guides enriched`)
