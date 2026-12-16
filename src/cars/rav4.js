const generations = [
  {
    numeral: 'V', era: '5代目', title: '50系', code: 'MXAA52 / MXAA54 / AXAH52 / AXAH54 / AXAP54', startYear: '2019', yearRange: '2019–2025', period: '2019年4月〜2025年',
    image: '/images/cars/rav4/axah54-2019-hybrid-g.webp',
    annotations: [{ x: 30, y: 44, label: '台形グリルと<wbr>角形フォグ周辺', dir: 'top', labelX: 27 }, { x: 70, y: 49, label: '角張った<wbr>フェンダー', dir: 'top', labelX: 72 }],
    facelift: { fromYear: '2019', toYear: '2021・2022', note: 'Adventureの外観変更やPHV追加は、同じ50系内の仕様追加・改良です。', points: ['2020年：PHVを追加', '2021年：Adventureにハイブリッドを設定', 'グレードで全長・グリル・ホイールが異なる'] },
  },
  {
    numeral: 'VI', era: '6代目', title: '60系', code: 'AXAN64 / AXAP64', startYear: '2025', yearRange: '2025–現在', period: '2025年12月〜現在',
    image: '/images/cars/rav4/axan64-2025-hev-z.webp',
    annotations: [{ x: 29, y: 43, label: 'ハンマーヘッド調の<wbr>薄い灯火', dir: 'top', labelX: 27 }, { x: 67, y: 51, label: '直線的な<wbr>ボディ面', dir: 'top', labelX: 70 }],
    facelift: { fromYear: '2025', toYear: '2026', note: '国内はHEVを先行発売し、PHEVは2026年に追加。動力方式を年式だけで決めません。', points: ['2025年12月：HEVを発売', '2026年：PHEVを追加', 'Z・Adventure・GR SPORTで外観と寸法条件が異なる'] },
  },
  // Published generation indexes 0/1 above remain fixed for shared URLs and saved candidates.
  { numeral: 'I', era: '初代', generationLabel: '初代', title: '10系', code: 'SXA10G / SXA11G / SXA15G / SXA11W / SXA10W / SXA10C', startYear: '1994', yearRange: '1994–2000', period: '1994年5月〜2000年5月',
    facelift: { fromYear: '1994', toYear: '1995', note: '発売時は3ドア・4人。後の5ドアを同じ1994年発売仕様として扱いません。掲載画像はありません。', points: ['1994年：3ドアのRAV4 L／Jを発売', '1995年：5ドアを追加', 'MTとATで10・15モード燃費が異なる'] } },
  { numeral: 'II', era: '2代目', generationLabel: '2代目', title: '20系', code: 'ZCA25W / ZCA26W / ACA20W / ACA21W', startYear: '2000', yearRange: '2000–2005', period: '2000年5月〜2005年11月',
    facelift: { fromYear: '2000', toYear: '2004', note: '3／5ドア、FF／4WD、ワイドスポーツで外寸が変わります。掲載画像はありません。', points: ['2000年：2代目へフルモデルチェンジ', '3ドアは4人、5ドアは5人', '1.8L FFと2.0L 4WDを区別'] } },
  { numeral: 'III', era: '3代目', generationLabel: '3代目', title: '30系', code: 'ACA31W / ACA36W', startYear: '2005', yearRange: '2005–2016', period: '2005年11月〜2016年8月',
    facelift: { fromYear: '2005', toYear: '2008', note: '発売時XとGの寸法条件を確認。後年の改良仕様を発売時の数字として混ぜません。掲載画像はありません。', points: ['2005年：国内3代目へフルモデルチェンジ', '5ドア・5人乗りに統一', 'FFと4WDを型式で区別'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'RAV4', brand: 'トヨタ', maker: 'Toyota', order: 19,
  aliases: ['ラブフォー', 'ラヴフォー', 'SXA10G', 'SXA11G', 'ZCA25W', 'ACA21W', 'ACA36W', 'ACA31W'], designRole: 'Toyota’s practical all-road SUV.', designIdentity: ['Utility', 'Hybrid', '4WD'], designAvoid: ['GR-only', 'Overseas-only trim', 'Modified parts'],
  representativeGrade: '2025年 HEV Z・E-Four', representativeColor: 'Urban Rock', heroScrim: '10, 13, 16', referenceLengthMm: 4600,
  references: { checkedAt: '2026年12月2日', items: [
    { generations: '初代', label: 'Toyota RAV4 1994年発売資料', url: 'https://global.toyota/en/detail/7862794' },
    { generations: '初代10系・発売時3ドア', label: 'Toyota RAV4 J 1994年5月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199405/1006280/' },
    { generations: '初代10系・5ドア追加', label: 'Toyota RAV4 J V 1995年4月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/199504/1006279/' },
    { generations: '2代目', label: 'Toyota RAV4 2000年発売資料', url: 'https://global.toyota/en/detail/7932597' },
    { generations: '2代目20系・発売時X Gパッケージ', label: 'Toyota RAV4 J 2000年5月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4J/200005/1000131/' },
    { generations: '2代目20系・発売時X 5ドア', label: 'Toyota RAV4 L 2000年5月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4L/200005/1000105/' },
    { generations: '3代目', label: 'Toyota RAV4 2005年発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21779736.html' },
    { generations: '3代目30系・発売時X', label: 'Toyota RAV4 2005年11月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200511/10030653/' },
    { generations: '3代目30系・発売時G 4WD', label: 'Toyota RAV4 2005年11月個別諸元', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/200511/10030648/' },
    { generations: '5代目50系', label: 'Toyota RAV4 2019年発売資料', url: 'https://global.toyota/jp/newsroom/toyota/27546080.html' },
    { generations: '6代目60系', label: 'Toyota 新型RAV4発表資料', url: 'https://global.toyota/jp/newsroom/toyota/43738655.html' },
  ] },
  tagline: '国内の空白期間と、グレードで変わる顔を分けて確認。', heroImage: '/images/cars/rav4/axan64-2025-hev-z.webp', homeCardImage: '/images/cars/rav4/top-card-front-right-v1.png',
  generationGuide: { title: '国内RAV4は初代から6代目へ。4代目は国内未販売', intro: 'RAV4は1994年に国内で始まり、2000年、2005年と世代交代しました。グローバル4代目は日本で通常販売されず、2019年の50系で国内復帰。掲載画像は国内5代目HYBRID Gと6代目HEV ZのE-Four代表です。', layout: 'chronology', items: [
    { title: '1994〜2005年：初代・2代目・3代目', description: '初代は3ドアから始まり、2代目、3代目でボディと用途を拡大。古い中古車は型式だけでなく、3／5ドア、駆動方式、登録時期を合わせて確認します。', meta: '国内初期3世代' },
    { title: '国内販売の空白：グローバル4代目を混ぜない', description: '海外の4代目画像を国内中古車の「国内4代目」として扱いません。国内では3代目の後、2019年の50系で復帰しています。', meta: '国内仕様と海外仕様を分離' },
    { title: '2019年：5代目50系', description: 'ガソリン、ハイブリッド、後のPHVを設定。Adventureなどは標準系とグリルや全長条件が違うため、写真比較ではグレードと動力方式を固定します。', meta: 'MXAA／AXAH／AXAP' },
    { title: '2025年：6代目60系', description: '国内はHEVを先行し、PHEVを後から追加。薄い灯火と直線的な面が視覚上の目印ですが、Z・Adventure・GR SPORTの外装差を世代差に含めません。', meta: 'AXAN64／AXAP64' },
    { title: '中古車の確認順', description: 'グリルと灯火で世代候補を絞り、車検証の型式、駆動方式、動力方式、グレード、製造時期を販売店に確認します。用品や外装交換車は写真だけで断定しません。', meta: '顔 → 型式 → 動力 → グレード' },
  ] },
  guides: [{ href: '/rav4-60-forester-sl-awd-2025-choice.html', label: 'RAV4 60系とフォレスターSL', description: '同じ2025年の新型SUVで動力とAWDを分ける。', image: '/images/cars/rav4/axan64-2025-hev-z.webp' }, { href: '/rav4-50-hybrid-vs-phv-choice.html', label: '50系ハイブリッドとPHV', description: '2019年発売車と2020年追加PHVの充電・購入条件を分ける。', image: '/images/cars/rav4/axah54-2019-hybrid-g.webp' }, { href: '/rav4-50-vs-60.html', label: 'RAV4 50系・60系の違い', title: 'RAV4 50系と60系の違い', description: '2.5Lハイブリッド・E-Fourで比較条件を固定。', image: '/images/cars/rav4/axan64-2025-hev-z.webp' }, { href: '/harrier80-rav4-50-use-compare.html', label: 'RAV4とハリアー80系', title: 'RAV4とハリアーの外観・荷室比較', description: '同年代のSUVで後席と荷室の使い方を比べる。', image: '/images/cars/rav4/axah54-2019-hybrid-g.webp' }],
  seo: { title: 'RAV4 歴代・型式｜10系から60系、国内販売の空白 | CarVista', description: 'トヨタRAV4の国内初代10系、2代目20系、3代目30系と50系・60系を公式諸元で整理。4代目の国内販売空白、3／5ドア、駆動方式と中古車の確認順を解説します。' }, defaultIndex: 1, generations,
}
