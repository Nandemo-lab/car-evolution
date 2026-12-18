// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/vellfire.js.
//
// All facts below (periods, model codes, dimensions, design/facelift
// content) are drawn from official Toyota catalogs, press releases,
// and other reliable public sources -- no invented specs. Chassis
// codes/years verified via goo-net/GAZOO/Toyota FAQ and dealer/press
// coverage; the 2025-01 facelift (8-seat X grade, PHEV Executive
// Lounge) matches the "VELLFIRE PHEV" badge visible on the real hero
// photo used for this vehicle.
//
// Annotation x/y/labelX coordinates were tuned against this vehicle's
// actual generated photos (public/images/cars/vellfire/), following
// the same front-3/4 composition as Alphard/VOXY.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: '20系',
    code: 'ANH20W / GGH20W / ATH20W',
    comparisonCodes: ['ANH25W', 'GGH25W'],
    startYear: '2008',
    yearRange: '2008–2015',
    period: '2008年5月〜2015年1月',
    image: '/images/cars/vellfire/gen1-2008.png',
    annotations: [
      { x: 24, y: 46, label: 'メッキ主体の押し出し感のある<wbr>グリル', dir: 'bottom', labelX: 24 },
      { x: 58, y: 14, label: '直線的で張りのある<wbr>グリーンハウス', dir: 'top', labelX: 60 },
    ],
    facelift: {
      fromYear: '2008', toYear: '2011',
      points: ['フロントグリルとバンパーのデザインを一新', 'メッキガーニッシュとグリル下部にダクトを追加', 'より力強い印象のフロントフェイスに刷新'],
    },
  },
  {
    numeral: 'II',
    era: '2代目',
    title: '30系',
    code: 'AGH30W / GGH30W / AYH30W',
    comparisonCodes: ['AGH35W', 'GGH35W'],
    startYear: '2015',
    yearRange: '2015–2023',
    period: '2015年1月〜2023年6月',
    image: '/images/cars/vellfire/30-z-a-edition-pre-facelift-v1.png',
    annotations: [
      { x: 20, y: 48, label: '大型グリルと一体化した<wbr>ヘッドランプ', dir: 'bottom', labelX: 20 },
      { x: 48, y: 44, label: '鋭く抜ける<wbr>キャラクターライン', dir: 'bottom', labelX: 60 },
    ],
    facelift: {
      fromYear: '2015', toYear: '2018',
      points: ['フロントグリルを縦基調のメッキ加飾グリルに刷新', 'ヘッドライトを薄型のシャープなデザインに変更', 'より個性の際立つ表情に一新'],
    },
  },
  {
    numeral: 'III',
    era: '現行モデル',
    title: '40系',
    code: 'TAHA40W / TAHA45W / AAHH40W ほか',
    comparisonCodes: ['AAHH45W', 'AAHP45W'],
    startYear: '2023',
    yearRange: '2023–現在',
    period: '2023年6月〜現在',
    image: '/images/cars/vellfire/gen3-2023.png',
    // Timeline's shared 1.55x crop (see --timeline-object-position in
    // car-page.css) cut the front wheel right at the card's edge on
    // this generation's photo -- shifted left just for this thumbnail
    // (verified: wheel has real margin, headlight/grille still fully
    // shown). Not one of the generations actually reported, but its
    // measured crop was the tightest of any generation site-wide and
    // this is also this vehicle's default/highlighted Timeline card.
    timelineObjectPosition: '24% 55%',
    annotations: [
      { x: 22, y: 45, label: '立体的で鋭さのある<wbr>ダイヤモンドグリル', dir: 'bottom', labelX: 22 },
      { x: 40, y: 35, label: '逆スラント基調の<wbr>フロントフェイス', dir: 'top', labelX: 58 },
    ],
    facelift: {
      fromYear: '2023', toYear: '2025',
      note: '今回の改良では、乗車定員とパワートレインを中心にアップデート。',
      points: ['Xグレードに8人乗り仕様を追加', '最上級グレードにPHEV(プラグインハイブリッド)を新設定', 'V2H対応で非常用電源としても活用可能に'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'VELLFIRE',
  brand: 'トヨタ',
  maker: 'Toyota', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 2, // Home page display order within All Cars -- lower shows first
  // CarVista Design Identity -- see docs/brand/design-identity.md.
  // Sourced directly from Toyota's own contrast between the two
  // Alphard-platform siblings: "ヴェルファイアが掲げるコンセプトは、
  // 上質さとアグレッシブさの追求...アルファードは、真のラグジュアリー
  //追求をコンセプトに掲げています" -- Vellfire's own official grade
  // copy adds "より個性の際立ったエクステリアデザイン" for its
  // black-and-metallic-accent styling. This is the Luxury minivan
  // cluster's one sibling pair (see design-identity.md's cluster
  // table), and the strongest possible source for both vehicles'
  // Avoid lists at once -- same pattern as NOAH/VOXY.
  designRole: 'The bold alternative.',
  designIdentity: ['Bold', 'Aggressive', 'Individual'],
  // Direct mirror of Alphard's own Design Identity (Presence/Luxury/
  // Dignified) -- the strongest possible source per design-identity.md's
  // Avoid-list rule 3 (an official source contrasting the two vehicles
  // directly), not an invented opposite.
  designAvoid: ['Elegant', 'Dignified', 'Formal'],
  // Fixed across every generation's image -- see
  // docs/brand/design-identity.md. The current (40系) generation ships
  // in only two colors, Black (no-cost/standard) and Platinum White
  // Pearl Mica (paid) -- Black is chosen both for being the standard
  // color and because sourced coverage describes it as conveying
  // "力強さと高級感" (boldness), matching this vehicle's
  // Bold/Aggressive register better than the white option would.
  // "Z Premier" is the mainstream signature-face grade, distinct from
  // the cabin-focused Executive Lounge halo trim -- same reasoning
  // Alphard's own representativeGrade choice already applies.
  representativeGrade: '各世代の通常販売ガソリン・2WD代表仕様',
  representativeColor: '各年式で設定されたブラック系Toyota純正色',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- cool and
  // dark with a faint magenta undertone vs. the base (11,12,14),
  // matching Bold/Individual and distinct from both VOXY's steel-blue
  // and Alphard's warm bronze. Whisper-subtle by design, not a filter.
  heroScrim: '12, 9, 15',
  // Current (40系) generation's approx. overall length -- see
  // docs/brand/design-identity.md's "What Reference Length is".
  // Vellfire shares its platform with Alphard and is Toyota's own
  // official press/spec figure for the current generation (slightly
  // longer than Alphard's 4945mm due to a deeper front bumper/grille).
  // Internal production metadata only -- never render this as a spec
  // on the page.
  referenceLengthMm: 4995,
  tagline: 'ヴェルファイアは3世代。20系から40系へ。',
  heroImage: '/images/cars/vellfire/hero-gen3-3q.webp',
  generationGuide: {
    title: '20・30・40系を見分ける代表ポイント',
    intro: 'ヴェルファイアの歴代は2008年の20系、2015年の30系、2023年の40系の3世代。20系と30系の前後期は各世代内の改良です。まず顔と発売時期で候補を絞り、車検証の型式・グレード・動力で確定します。',
    items: [
      { title: '初代・20系', description: '二段積みのヘッドランプと横基調グリルで、力強く先進的な個性を確立。掲載車はブラック系のガソリン2WD代表仕様です。', meta: '2008年5月〜2015年1月 · ANH20W / GGH20W / ATH20W' },
      { title: '2代目・30系', description: '上下に分かれた鋭い灯火と大型グリルへ進化。掲載車は2015年発売時のAGH30W Z“Aエディション”・2.5Lガソリン・2WDです。', meta: '2015年1月〜2023年6月 · AGH30W / GGH30W / AYH30W' },
      { title: '3代目・40系', description: '逆スラント基調の立体的な顔とワイドなグリルが目印。掲載車はZ Premier・2.4Lターボガソリン・2WD・ブラックです。', meta: '2023年6月〜現在 · TAHA40W / AAHH40W ほか' },
    ],
  },
  references: { checkedAt: '2026年12月18日', items: [
    { generations: '20系ガソリン', label: 'トヨタ75年史 車両系統図（初代ガソリン型式）', url: 'https://www.toyota.co.jp/jpn/company/history/75years/vehicle_lineage/car/id60000914/index.html' },
    { generations: '20系HEV', label: 'トヨタ75年史 車両系統図（ATH20W）', url: 'https://www.toyota.co.jp/jpn/company/history/75years/vehicle_lineage/car/id60017496/' },
    { generations: '30系', label: 'トヨタ 2015年12月ヴェルファイア主要諸元（型式）', url: 'https://toyota.jp/pages/contents/vellfire/002_p_001/pdf/spec/vellfire_spec_201512.pdf' },
    { generations: '40系', label: 'トヨタ 2025年9月ヴェルファイア主要諸元（型式・定員）', url: 'https://toyota.jp/pages/contents/request/webcatalog/vellfire/vellfire_main_202509.pdf' },
    { generations: '40系', label: 'トヨタ 2025年1月PHEV発売資料', url: 'https://global.toyota/jp/newsroom/toyota/41970409.html' },
  ] },
  quickGuide: {
    title: '20・30・40系の年式と40系の動力・定員で買い分ける',
    intro: '2023年発売の40系にはZ Premierの2.4LターボガソリンとHEVがあり、外観だけで動力を決められません。2025年追加のPHEVも発売年と定員を別に確認します。',
    items: [
      { title: '20系の型式一覧｜初代・2008年発売', text: '初代ガソリンは2.4LのANH20W・ANH25Wと3.5LのGGH20W・GGH25W。2011年に追加されたハイブリッドはATH20Wです。年式や顔だけで動力・装備を決めず、車検証と現車を照合します。' },
      { title: '30系の型式一覧｜2代目・2015年発売', text: '30系は2.5LガソリンのAGH30W・AGH35W、3.5LガソリンのGGH30W・GGH35W、ハイブリッドのAYH30W。同じ30系でも改良前後のランプ・装備が異なります。中古候補は型式、グレード、2列目・3列目の動作、修復歴・保証を確かめる順で選びます。' },
      { title: '40系｜ターボ・HEV・PHEVを見分ける', text: '40系の型式は2.4LターボがTAHA40W・TAHA45W、HEVがAAHH40W・AAHH45W、2025年1月発売の6人乗りPHEVがAAHP45W。7人乗りが必要なら定員を先に確認し、Z Premierの中古候補では購入額、燃料費、必要整備と売却見込みを同じ5年で比較します。PHEVの電気代は充電環境・走行距離次第で、HEVと同じと仮定しません。' },
      { title: '送迎と駐車', text: '後席で過ごす時間と運転する時間を分けて試乗。車庫では全幅だけでなくミラー、左右の開扉、3列目を使ったときの荷物を測り、保証と支払総額を同じ見積書で比較します。' },
    ],
    links: [
      { href: '/vellfire-20-vs-30.html', label: '20系と30系の顔・サイズ・型式を比較' },
      { href: '/vellfire-30-vs-40.html', label: '30系と40系の顔・型式を比較' },
      { href: '/vellfire-30-zenki-kouki.html', label: '30系の改良前後を確認' },
      { href: '/vellfire-40-z-premier-turbo-hybrid-five-year-cost.html', label: '40系ターボ・HEVの5年費用を比較' },
    ],
  },
  guides: [
    { href: '/vellfire-20-zenki-kouki.html', label: '20系 前期・後期の違い', description: '2011年11月改良前後を2.4Z系の画像と型式で見分ける。', image: '/images/cars/vellfire/20-2.4z-post-facelift-v1.png' },
    { href: '/vellfire-20-vs-30.html', title: 'ヴェルファイア30系前期 Z Aエディションの比較画像', label: 'ヴェルファイア20系・30系の違い', description: '初代と2代目を外観・サイズ・乗り心地で比較する。', image: '/images/cars/vellfire/30-z-a-edition-pre-facelift-v1.png' },
    { href: '/vellfire-30-vs-40.html', title: 'ヴェルファイア40系 Z Premierの比較画像', label: 'ヴェルファイア30系・40系の違い', description: '2代目と3代目を外観・サイズ・装備で比較する。', image: '/images/cars/vellfire/gen3-2023.webp' },
    {
      href: '/vellfire-30-zenki-kouki.html',
      eyebrow: '30 SERIES GUIDE',
      title: '30系 前期・後期の違い',
      label: '30系 前期・後期の違い',
      description: '2018年1月のマイナーチェンジ前後を、同一条件の画像と年式・型式で見分ける。',
      image: '/images/cars/vellfire/30-z-a-edition-post-facelift-v1.png',
    },
    { href: '/compare-alphard-vellfire.html', label: 'ALPHARD・VELLFIREの違い', description: '兄弟車の表情とデザインの狙いを、同じ視点で比べる。' },
  ],
  // Home's mini-card (see the doc comment in src/home.js) -- a
  // dedicated close-up photo (user-supplied, 2026-08-03) matching the
  // same tight framing VOXY/Alphard's own Hero sources already use, so
  // this card doesn't read smaller/farther away next to its neighbors.
  homeCardImage: '/images/cars/vellfire/home-card.webp',
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written.
  seo: {
    title: 'ヴェルファイア歴代20・30・40系｜型式・ターボ・HEV・PHEVの違い | CarVista',
    description: 'ヴェルファイア20・30・40系の型式・年式と改良前後、40系のTAHA・AAHH・AAHPを整理。ターボ・HEVの5年費用と6人乗りPHEV、後席・駐車場条件から購入候補を比較します。',
  },
  defaultIndex: 2,
  generations,
}

