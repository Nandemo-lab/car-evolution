const generations = [
  { numeral: 'I', era: '初代', title: 'NHP10', code: 'DAA-NHP10', comparisonCodes: ['NHP10H'], startYear: '2011', yearRange: '2011–2021', period: '2011年12月〜2021年7月', image: '/images/cars/aqua/nhp10-2011-s-ff-v1.png', annotations: [{ x: 31, y: 43, label: '背の低い<wbr>三角形ランプ', dir: 'top', labelX: 29 }, { x: 69, y: 58, label: '低く長い<wbr>ハッチバック', dir: 'top', labelX: 70 }], facelift: { fromYear: '2011', toYear: '2014・2017', note: '掲載画像は発売時S・2WD代表。2014年と2017年の外観改良、G\u2019s／Crossoverは別に確認します。', points: ['2011年12月：初代発売', '2014年12月：フロント意匠を変更', '2017年6月：再改良、Crossover追加'] } },
  { numeral: 'II', era: '2代目・現行', title: 'MXPK10系', code: 'MXPK10 / MXPK11 / MXPK15 / MXPK16', comparisonCodes: ['MXPK13', 'MXPK18'], startYear: '2021', yearRange: '2021–現在', period: '2021年7月〜現在', image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png', annotations: [{ x: 31, y: 43, label: '横長の<wbr>薄いランプ', dir: 'top', labelX: 29 }, { x: 69, y: 56, label: '丸みのある<wbr>2代目ボディ', dir: 'top', labelX: 70 }], facelift: { fromYear: '2021', toYear: '2025・2026', note: '掲載画像は発売時Z・2WD代表。GR SPORTは専用外装のため標準Zと混ぜません。', points: ['2021年7月：2代目発売', '2WDとE-Fourで型式が異なる', '2026年7月：GR SPORTを追加'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'AQUA', brand: 'トヨタ', maker: 'Toyota', order: 19,
  aliases: ['アクア', 'あくあ', 'AQUA', 'NHP10', 'MXPK10', 'MXPK11', 'MXPK15', 'MXPK16'],
  designRole: 'ハイブリッド専用の5ドアコンパクト。', designIdentity: ['Hybrid hatch', 'Compact', 'Two generations'], designAvoid: ['Prius parts', 'GR SPORT-only exterior', 'Crossover-only trim'],
  representativeGrade: '2021年発売 Z・2WD', representativeColor: 'Platinum White Pearl', heroScrim: '9, 12, 14', referenceLengthMm: 4050,
  references: { checkedAt: '2026年10月30日', items: [
    { generations: '初代', label: 'Toyota 2011年アクア発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21780024.html' },
    { generations: '2代目', label: 'Toyota 2021年新型アクア発売資料', url: 'https://global.toyota/jp/newsroom/toyota/35550666.html' },
    { generations: '2代目', label: 'Toyota アクア車種ギャラリー・改良履歴', url: 'https://global.toyota/jp/mobility/toyota-brand/gallery/aqua.html' },
    { generations: '2代目・発売時', label: 'Toyota 2021年7月アクア主要諸元（型式・駆動・電池）', url: 'https://toyota.jp/pages/contents/carlineup/archive/aqua/2021-07/pdf/aqua_main_s_202107.pdf#page=16' },
    { generations: '現行諸元', label: 'Toyota アクア主要諸元表', url: 'https://toyota.jp/pages/contents/aqua/002_p_010/pdf/aqua_spec_202509.pdf' },
  ] },
  tagline: 'NHP10からMXPK10系へ。顔だけでなく駆動方式と型式で確認。', heroImage: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png', homeCardImage: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png',
  generationGuide: { title: 'アクアは2011年初代、2021年2代目', intro: 'ハイブリッド専用車として続く2世代を整理します。掲載画像は発売時の初代S・2WDと2代目Z・2WD代表です。Crossover、G\u2019s、GR SPORTなどの専用外装は世代差に混ぜません。', layout: 'chronology', items: [
    { title: '2011年12月：初代NHP10を発売', description: '1.5L THS IIと2WDを組み合わせた単一型式が基本です。2014年、2017年に外観改良があるため、NHP10という型式だけでは顔つきの時期まで決まりません。', meta: '初代 · DAA-NHP10' },
    { title: '2021年7月：2代目MXPK10系へ', description: 'TNGAのGA-Bプラットフォームへ移行し、E-Fourを初設定。2021年発売時はB以外がバイポーラ型ニッケル水素電池を採用しました。電池の種類や駆動方式を混同せず、正式グレードと車検証のMXPK以降まで確認します。', meta: '2代目 · MXPK10／11／15／16' },
    { title: '写真だけで迷う条件', description: '初代の2014・2017年改良、Crossover、G\u2019sと、2代目GR SPORTはバンパーやホイールが標準車と異なります。専用外装を世代全体の特徴として扱わないことが重要です。', meta: '標準車と専用外装を分離' },
    { title: '中古車の選び方：電池診断・駐車場・支払総額', description: '型式、2WD／E-Four、グレード、製造時期を確認し、初度登録月だけで改良前後を断定しません。初代と2代目は電池診断・整備履歴・保証の有無を照会。2021年Zの2WDとE-Fourは全高も異なるため車庫の制限を確認し、諸費用込みの見積もりと同じ年距離で費用を比べます。', meta: '型式 → 電池・駆動 → 車庫 → 見積もり' },
  ] },
  quickGuide: {
    title: 'MXPK10とMXPK11の違い｜発売時のグレード・駆動・電池',
    intro: '2021年7月発売時のアクアは、2WDのBがMXPK10、X・G・ZがMXPK11。E-FourではBがMXPK15、X・G・ZがMXPK16です。どれも2代目で、MXPK10とMXPK11の数字差は世代交代ではありません。',
    items: [
      { title: 'MXPK10とMXPK11はともに2WD', text: '発売時のBはリチウムイオン電池、X・G・Zはバイポーラ型ニッケル水素電池。駆動用電池の種類は当時のグレードによる違いで、初度登録年や見た目だけでは判断できません。現在販売中のグレード構成・改良後の仕様は当時と同じとは限らないため、車検証と対象年次の主要諸元を照合します。' },
      { title: '2WDとE-Fourは別の型式', text: '2021年発売時のMXPK10／11は2WD、MXPK15／16はE-Four。駐車場の高さ制限と雪道の頻度を先に確認し、4WDの有無だけで冬道の安全性を保証しないようにします。中古車の電池状態、タイヤ、整備履歴、保証も確認してください。' },
      { title: '中古車を比べるときの総額', text: '年式・駆動・グレードをそろえた見積書で、車両代と諸費用、駆動用電池の診断結果や保証、保有期間中の燃料・保険・必要整備と売却見込みを比較します。電池交換が必要と決めつけず、診断結果に基づく未確認費用は見積もりに分けてください。' },
    ],
    links: [
      { href: '/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html', label: 'NHP10とMXPKの電池・中古車の確認' },
      { href: '/aqua-2021-ff-vs-efour-choice.html', label: '2WDとE-Fourの購入・駐車判断' },
      { href: '/choose-two-vehicles.html', label: '候補2台の総費用を比較' },
      { href: '/used-car-estimate-compare.html', label: '中古車の支払総額と保証を確認' },
    ],
  },
  guides: [
    { href: '/aqua-nhp10-2011-l-vs-s-ff-used-value.html', label: '初代アクアNHP10のLとSの中古選び', description: '2011年発売時のFF仕様を例に装備と中古車個体の総額を照合する。' },
    { href: '/aqua-2021-ff-vs-efour-choice.html', label: '2021年ZのFFとE-Four購入判断', description: '同じ年次・グレードで全高と駐車条件、見積もりによる保有費を比べる。', image: '/images/cars/aqua/mxpk11-2021-z-ff-v1.png' },
    { href: '/aqua-2011-vs-2021-exterior.html', label: '初代NHP10と2代目MXPK', description: '初代の二度の前面改良と2021年の世代交代を区別します。' },
    { href: '/aqua-nhp10-2011-vs-mxpk-2021-battery-power.html', label: '初代と2代目の駆動用電池・中古車確認', description: '発売時の電池方式とBの例外、現車の電池診断・加速感を確認する。' },
    { href: '/cars/prius.html', label: 'PRIUSの歴代を見る', title: 'PRIUS 歴代・型式', description: '同じToyotaハイブリッド専用車を比較。' },
    { href: '/cars/yaris.html', label: 'YARIS／VITZを見る', title: 'YARIS／VITZ 歴代・型式', description: 'ガソリンとハイブリッドを選べる同クラス候補。', image: '/images/cars/yaris/mxph10-2020-hybrid-g-ff-v1.png' },
  ],
  seo: { title: 'アクア 歴代・型式と中古の選び方｜NHP10・MXPK10系 | CarVista', description: 'トヨタ アクア初代NHP10と2代目MXPK10系の型式、改良前後、FF/E-Fourの違いを公式資料で整理。中古購入前の駆動用電池診断、駐車場、支払総額の比較手順も解説します。' },
  defaultIndex: 1, generations,
}

