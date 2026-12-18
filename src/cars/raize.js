const generations = [{ numeral: 'I', era: '初代・現行', title: 'A200系', code: 'A200A / A201A / A202A / A210A', startYear: '2019', yearRange: '2019–現在', period: '2019年11月〜現在', image: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png', annotations: [{ x: 31, y: 43, label: '薄いランプと<wbr>大きなグリル', dir: 'top', labelX: 29 }, { x: 69, y: 57, label: '5ナンバーの<wbr>角型SUV', dir: 'top', labelX: 70 }], facelift: { fromYear: '2019', toYear: '2021', note: '掲載画像は2021年追加のZ・ハイブリッド・2WD代表。ガソリン4WDとは型式・動力が異なります。', points: ['2019年11月：1.0Lターボで発売', '2021年11月：1.2Lとハイブリッド追加', 'Rockyは兄弟車だが同一車名ではない'] } }]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'RAIZE', brand: 'トヨタ', maker: 'Toyota', order: 21,
  aliases: ['ライズ', 'らいず', 'RAIZE', 'A200A', 'A201A', 'A202A', 'A210A'],
  designRole: '全長4m以下の5ナンバー・コンパクトSUV。', designIdentity: ['Compact SUV', '5-number size', 'DNGA'], designAvoid: ['RAV4 parts', 'Rocky badge', 'Modellista'],
  representativeGrade: '2021年改良 Z・ハイブリッド・2WD', representativeColor: 'Turquoise Blue Mica Metallic', heroScrim: '8, 12, 14', referenceLengthMm: 3995,
  references: { checkedAt: '2026年10月30日', items: [
    { generations: '初代', label: 'Toyota 2019年ライズ発売資料', url: 'https://global.toyota/jp/newsroom/toyota/30286397.html' },
    { generations: '2021年改良', label: 'Toyota 2021年ハイブリッド追加・一部改良資料', url: 'https://global.toyota/jp/newsroom/toyota/36254806.html' },
    { generations: '2026年改良', label: 'Toyota 2026年ライズ一部改良・特別仕様車資料', url: 'https://global.toyota/jp/newsroom/toyota/44986493.html' },
    { generations: '初代', label: 'Toyota ライズ車種ギャラリー', url: 'https://global.toyota/jp/mobility/toyota-brand/gallery/raize.html' },
  ] },
  tagline: '1世代の中で、1.0Lターボ・1.2L・ハイブリッドを分ける。', heroImage: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png', homeCardImage: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png',
  generationGuide: { title: 'ライズ200系とは？A200A・A210A・A201A・A202Aの型式一覧', intro: '2019年発売から1世代。2021年の一部改良で動力構成が変わったため、型式番号が違っても世代交代とは限りません。同じA200系でパワートレーンと駆動方式が分かれます。掲載画像は2021年追加のZ・ハイブリッド・2WD代表です。兄弟車ロッキーやエアロ装着車の外観を混ぜません。', layout: 'chronology', items: [
    { title: '2019年11月：1.0Lターボで発売', description: '全長4m以下、全幅1,695mmの5ナンバーSUVとして登場。2WDはA200A、4WDはA210Aが基本です。', meta: '1.0Lターボ · A200A／A210A' },
    { title: '2021年11月：1.2Lとハイブリッドを追加', description: '2WDガソリンを1.2Lへ変更し、シリーズ式e-SMARTハイブリッドを追加。外観だけで動力方式を断定せず、型式を確認します。', meta: '1.2L A201A · HEV A202A' },
    { title: '2026年11月：一部改良と特別仕様車', description: 'Z“POWERFUL”の黒いドアミラーやホイール等は特別仕様の外観。掲載の2021年Zハイブリッド画像と現在の全グレード標準外装を混同しません。', meta: '同一A200系・特別仕様は別条件' },
    { title: 'Rockyとの関係', description: 'ダイハツ ロッキーと基本骨格を共有しますが、車名、エンブレム、グレード、販売時期を同一扱いしません。中古車情報ではライズの型式とグレードを確認します。', meta: '兄弟車 ≠ 同一車種' },
    { title: '購入前に確認すること', description: '車検証の型式、2WD／4WD、ガソリン／ハイブリッド、グレード、純正外装を順に確認します。Zの17インチや専用加飾を全グレード標準と考えないでください。', meta: '型式 → 駆動 → 動力 → グレード' },
  ] },
  quickGuide: {
    title: 'ライズの型式を決める3つの比較と購入前の確認',
    intro: 'A200Aは2019年発売時の1.0Lターボ2WD、A210Aは同時期の1.0Lターボ4WD、A201Aは2021年改良で加わった1.2Lガソリン2WD、A202Aはハイブリッド2WDです。同じライズでも新旧、動力、駆動のどれを比べるかで判断が変わります。',
    items: [
      { title: 'A200AとA210A：2WDか4WDか', text: '2019年発売時の1.0Lターボで、駆動方式を比べる組み合わせです。積雪路や坂道を通る頻度、冬タイヤ、車庫の進入条件を整理し、4WDが必要か先に判断します。4WDの有無だけで冬道の安全性を保証せず、タイヤと走行条件も確認します。' },
      { title: 'A201AとA202A：1.2Lガソリンかハイブリッドか', text: '2021年の改良後は2WD同士でガソリンとハイブリッドを比べられます。購入価格差、年間走行距離、燃費、保険、整備、売却額を同じ保有年数で入力し、燃料費だけで割高・割安を決めないようにします。' },
      { title: 'A200AとA201A：1.0Lターボと1.2Lガソリン', text: 'どちらも2WDのガソリン候補ですが動力と改良時期が異なります。初度登録年だけで型式を決めず、車検証、見積書の車両型式、正式グレード、必要な運転支援装備を揃えて比較します。' },
    ],
    links: [
      { href: '/raize-2019-g-ff-4wd-city-suv.html', label: 'A200AとA210Aの2WD・4WD比較' },
      { href: '/raize-2021-g-hybrid-gas-purchase-cost.html', label: 'A201AとA202Aのガソリン・HEV購入費比較' },
      { href: '/raize-2019-vs-2021-gas-ff-turbo-na.html', label: 'A200AとA201Aの2019年・2021年比較' },
      { href: '/choose-two-vehicles.html', label: '候補仕様を選んで保有総費用を比較' },
      { href: '/car-tax-insurance-maintenance-budget.html', label: '任意保険・維持費の見積り方（車種共通）' },
    ],
  },
  guides: [
    { href: '/rex-raize-2026-hybrid-grade-price.html', label: 'レックスとライズ 2026年ハイブリッド価格比較', description: 'GとZで本体価格の関係が逆転するため、同じ2WDと欲しい装備を揃えて比較。' },
    { href: '/rex-2026-g-z-hybrid-4wd-choice.html', label: 'スバルREX 2026年改良の価格と駆動', description: 'ライズの兄弟車でも別車名・別グレードとして、REXの公式価格と装備を確認。' },
    { href: '/raize-a202-vezel-rv-city-suv-choice.html', label: 'ライズとヴェゼルの街乗りSUV比較', description: '2021年ライズHEVと改良ヴェゼルの駆動・後席を分ける。', image: '/images/cars/raize/a202a-2021-hybrid-z-ff-v1.png' },
    { href: '/cars/rav4.html', label: 'RAV4の歴代を見る', title: 'RAV4 歴代・型式', description: 'より大きいToyota SUVを比較。', image: '/images/cars/rav4/top-card-front-right-v1.png' },
    { href: '/cars/corolla-cross.html', label: 'COROLLA CROSSを見る', title: 'COROLLA CROSS 改良履歴', description: 'ひと回り大きいハイブリッドSUV候補。', image: '/images/cars/corolla-cross/top-card-front-right-v2.png' },
  ],
  seo: { title: 'ライズの型式違い A200A・A210A・A201A・A202A｜2WD/4WD/HEV | CarVista', description: 'ライズA200AとA210Aは2019年の1.0Lターボ2WD・4WD。A201Aは2021年の1.2Lガソリン2WD、A202AはHEV2WD。型式差、改良時期、購入費・維持費の確認手順を公式資料から整理。' },
  defaultIndex: 0, generations,
}
