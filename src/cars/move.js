const generations = [
  { numeral: 'VI', era: '6代目', title: 'LA150S / LA160S', code: 'LA150S / LA160S', startYear: '2014', yearRange: '2014–2023', period: '2014年12月〜2023年', image: '/images/cars/move/la150s-2014-x-sa-ff-v1.webp', annotations: [{ x: 31, y: 43, label: '横長ランプと<wbr>細いグリル', dir: 'top', labelX: 29 }, { x: 69, y: 56, label: 'ヒンジ式の<wbr>後席ドア', dir: 'top', labelX: 70 }], facelift: { fromYear: '2014', toYear: '2023', note: '掲載画像はX“SA”・2WD代表。カスタム専用外装とは分けます。', points: ['2014年12月：6代目発売', 'LA150Sは2WD、LA160Sは4WD', '標準車とカスタムで顔が異なる'] } },
  { numeral: 'VII', era: '7代目・現行', title: 'LA850S / LA860S', code: 'LA850S / LA860S', startYear: '2025', yearRange: '2025–現在', period: '2025年6月〜現在', image: '/images/cars/move/la850s-2025-x-ff-v1.webp', annotations: [{ x: 31, y: 42, label: '細長いランプと<wbr>黒いグリル', dir: 'top', labelX: 29 }, { x: 70, y: 54, label: '初採用の<wbr>後席スライドドア', dir: 'top', labelX: 71 }], facelift: { fromYear: '2025', toYear: '現在', note: '掲載画像はX・2WD代表。RSはターボや専用装備が異なります。', points: ['2025年6月：7代目発売', '後席スライドドアを初採用', 'LA850Sは2WD、LA860Sは4WD'] } },
  // Append legacy generations to retain existing saved/linked generation indices.
  { numeral: 'IV', era: '4代目', title: 'L175S / L185S', code: 'L175S / L185S', startYear: '2006', yearRange: '2006–2010', period: '2006年10月〜2010年12月', facelift: { fromYear: '2006', toYear: '2010', note: '2006年10月の標準車Lの個別諸元を比較に掲載。画像資料はないため外観画像での判定は行いません。', points: ['2006年10月：4代目発売', 'L175Sは2WD、L185Sは4WD', 'Lの5MTと4ATでも燃費・小回りが異なる'] } },
  { numeral: 'V', era: '5代目', title: 'LA100S / LA110S', code: 'LA100S / LA110S', startYear: '2010', yearRange: '2010–2014', period: '2010年12月〜2014年12月', facelift: { fromYear: '2010', toYear: '2014', note: '2010年12月のL、Xリミテッド、カスタムRS等をグレード・駆動別の個別諸元で比較。後年の改良車へ発売時の10・15モード値を転用しません。', points: ['2010年12月：5代目発売', 'LA100Sは2WD、LA110Sは4WD', '同じ型式でも標準車・カスタムと過給の有無を確認'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'MOVE', brand: 'ダイハツ', maker: 'Daihatsu', order: 26,
  aliases: ['ムーヴ', 'ムーブ', 'むーぶ', 'MOVE', 'L175S', 'L185S', 'LA100S', 'LA110S', 'LA150S', 'LA160S', 'LA850S', 'LA860S'],
  designRole: '日常の扱いやすさを重視した軽乗用車。', designIdentity: ['Kei wagon', 'Compact', 'Everyday use'], designAvoid: ['Move Canbus', 'Custom-only face', 'Aftermarket parts'],
  representativeGrade: '2025年6月発売 X・2WD', representativeColor: 'Sky Blue Metallic', heroScrim: '9, 12, 14', referenceLengthMm: 3395,
  references: { checkedAt: '2026年10月30日', items: [
    { generations: '歴代', label: 'ダイハツ 車種の歩み（ムーヴ）', url: 'https://www.daihatsu.com/jp/company/car_model/car_jp.html' },
    { generations: '4代目', label: 'ダイハツ 2006年4代目ムーヴ発売資料', url: 'https://www.daihatsu.com/jp/news/2006/20061005-01.html' },
    { generations: '4代目・L', label: 'ダイハツ認定中古車 2006年10月ムーヴL・5MT個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10036481/' },
    { generations: '5代目', label: 'ダイハツ 2010年5代目ムーヴ発売資料', url: 'https://www.daihatsu.com/jp/news/2010/20101213-03.html' },
    { generations: '5代目・L/X', label: 'ダイハツ認定中古車 2010年12月ムーヴL・X個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066862/' },
    { generations: '5代目・Xリミテッド', label: 'ダイハツ認定中古車 2010年12月Xリミテッド・FF個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066860/' },
    { generations: '5代目・カスタムXリミテッド', label: 'ダイハツ認定中古車 2010年12月カスタムXリミテッド・4WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066874/' },
    { generations: '5代目・カスタムRS', label: 'ダイハツ認定中古車 2010年12月カスタムRS・4WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10066872/' },
    { generations: '6代目', label: 'ダイハツ 2014年6代目ムーヴ発売資料', url: 'https://www.daihatsu.com/jp/news/2014/20141212-1.html' },
    { generations: '6代目諸元', label: 'ダイハツ認定中古車 2014年ムーヴX“SA”・2WD', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10094780/' },
    { generations: '7代目', label: 'ダイハツ 2025年7代目ムーヴ発売資料', url: 'https://www.daihatsu.com/jp/news/2025/20250605-1.html' },
    { generations: '7代目諸元', label: 'ダイハツ認定中古車 2025年ムーヴ車両情報', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/MODEL__202506/' },
    { generations: '6代目・X SA', label: '2014年12月X SA・2WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10094779/' },
    { generations: '7代目・L', label: '2025年6月L・2WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158399/' },
    { generations: '7代目・X', label: '2025年6月X・2WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158398/' },
    { generations: '7代目・RS', label: '2025年6月RS・2WD個別諸元', url: 'https://u-catch.daihatsu.co.jp/catalog/MOVE/GRADE__10158396/' },
  ] },
  tagline: '2025年、ヒンジドアの軽ワゴンからスライドドア車へ。', heroImage: '/images/cars/move/la850s-2025-x-ff-v1.webp', homeCardImage: '/images/cars/move/top-card-front-right-v2.png',
  generationGuide: { title: 'ムーヴは7世代。中古車では型式と後席ドアを確認', intro: 'ムーヴは1995年に登場し、2025年6月に7代目へ移行しました。4代目L175S／L185S、5代目LA100S／LA110Sの2006年・2010年発売グレードは公式個別諸元で比較できます。外観画像のある6代目と7代目は後席ドアの変化も整理します。', layout: 'chronology', items: [
    { title: '2006年4代目と2010年5代目：型式を確認', description: '4代目L175S／L185Sと5代目LA100S／LA110Sを区別します。2006年L・2WDの5MTと2010年L・2WDのCVTは燃費測定方式こそ同じ10・15モードですが、変速機が異なります。5代目内でも2010年12月カスタムRS・4WDはターボ、車高1620mm、最小回転半径4.7m。同時期Xリミテッド・FFの車高1635mm、4.4mと異なり、LA100S／LA110S系の一般値で車庫条件を決められません。車検証、グレード、タイヤと年次を確認します。', meta: '2006年4代目 → 2010年5代目' },
    { title: '2014年12月：6代目LA150S／LA160S', description: '標準車X“SA”は横長ランプと細いグリルを採用し、後席はヒンジ式ドアです。カスタムは専用フロントを持つため、標準車の顔を世代共通とは扱いません。', meta: 'LA150S＝2WD／LA160S＝4WD' },
    { title: '2025年6月：7代目LA850S／LA860S', description: 'ムーヴで初めて後席スライドドアを採用。Xは自然吸気、RSはターボで装備も異なるため、掲載画像のX・2WDとRSの仕様を混ぜません。', meta: 'LA850S＝2WD／LA860S＝4WD' },
    { title: '購入前はドア、型式、動力を順に確認', description: '2014年X SA・2WDは全高1,630mm、2025年L・2WDは1,655mm。最小回転半径は両者4.4mですが、2025年RS・2WDの15インチ車は4.7m。車庫では購入するグレードを固定し、後席ドアの開き方は実車で試します。', meta: '車庫高さ → 後席ドア → グレード' },
    { title: '燃料代の比較は測定方式を揃える', description: '2014年X SA・2WDのJC08 31.0km/Lと、2025年L・2WDのWLTC 22.6km/Lは測定方式が異なります。単純な差し引きで燃料費の節約額を計算せず、実使用の走行条件や見積額を確認してください。', meta: 'JC08とWLTCは直接比較不可' },
  ] },
  guides: [
    { href: '/move-2014-vs-2025-sliding-door.html', label: '6代目と7代目の後席ドア', description: '2014年のヒンジ式と2025年のスライド式を標準車の画像と乗降で比べます。' },
    { href: '/cars/tanto.html', label: 'TANTOの歴代を見る', title: 'TANTO 歴代・型式', description: 'より背の高いスライドドア軽を比較する。', image: '/images/cars/tanto/top-card-front-right-v2.png' },
    { href: '/cars/n-box.html', label: 'N-BOXの歴代を見る', title: 'N-BOX 歴代・型式', description: 'スーパーハイト軽の世代と型式を比較する。', image: '/images/cars/n-box/top-card-front-right-v2.png' },
  ],
  seo: { title: 'ムーヴ 歴代・型式 L175S/LA100S/LA150S/LA850Sの違い | CarVista', description: 'ダイハツ ムーヴ4〜7代目の型式、2006年・2010年の公式個別諸元、ヒンジドア／スライドドア、中古車確認順を整理します。' },
  defaultIndex: 1, generations,
}
