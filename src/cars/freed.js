// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/freed.js.
//
// All facts below (periods, model codes, design/facelift content) are
// cross-checked against Honda's own press releases and catalog/spec
// sheets plus independent catalog sources -- no invented specs, and
// not sourced from Wikipedia alone. FREED is a genuinely smaller class
// than every other vehicle on the site so far (see referenceLengthMm
// below) -- this document's own "What Reference Length is" section
// predicted exactly this before FREED existed ("A future smaller-class
// addition... around 4250-4300mm").
//
// Annotation x/y dot positions were measured directly against this
// vehicle's actual (user-supplied) photos.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'GB3/4・GP3型',
    code: 'GB3 / GB4 / GP3',
    startYear: '2008',
    yearRange: '2008–2016',
    period: '2008年〜2016年',
    image: '/images/cars/freed/gen1-2008.webp',
    annotations: [
      { x: 22, y: 50, label: 'クロームバーが際立つ<wbr>シンプルなグリル', dir: 'bottom', labelX: 22 },
      { x: 60, y: 15, label: '直立感のあるボクシーな<wbr>シルエット', dir: 'top', labelX: 62 },
    ],
    // 2011年10月、大幅改良。外装デザインを変更し、ハイブリッドモデル
    // （GP3型）を追加。乗車定員は6人・7人乗りに整理（発売当初にあった
    // 5人乗り「FLEX」・8人乗りは廃止）。
    // https://global.honda/jp/news/2011/4111027-freed.html
    facelift: {
      fromYear: '2008', toYear: '2011',
      points: ['エクステリアデザインを変更', 'ハイブリッドモデルを追加', '乗車定員を6人・7人乗りに整理'],
    },
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'GB5-8型',
    code: 'GB5 / GB6 / GB7 / GB8',
    startYear: '2016',
    yearRange: '2016–2024',
    period: '2016年〜2024年',
    image: '/images/cars/freed/gen2-2016.webp',
    annotations: [
      { x: 20, y: 48, label: '水平基調の<wbr>クロームグリル', dir: 'bottom', labelX: 20 },
      { x: 55, y: 15, label: '丸みを帯びた親しみやすい<wbr>フロントフェイス', dir: 'top', labelX: 58 },
    ],
    // 2019年10月改良。グリルレス的な新しいフロントマスクを採用し、
    // クロスオーバー仕様の新グレード「CROSSTAR」を追加。Honda SENSING
    // を全グレードに標準装備。
    facelift: {
      fromYear: '2016', toYear: '2019',
      note: '今回の改良では、外観に加えて安全装備を中心にアップデート。',
      points: ['グリルレスの新しいフロントマスクに変更', 'クロスオーバー仕様の新グレード「CROSSTAR」を追加', 'Honda SENSINGを全グレードに標準装備'],
    },
  },
  {
    numeral: 'III',
    era: '現行モデル',
    title: 'GT1-8型',
    code: 'GT1〜GT8',
    comparisonCodes: ['GT1', 'GT2', 'GT3', 'GT4', 'GT5', 'GT6', 'GT7', 'GT8'],
    startYear: '2024',
    yearRange: '2024–現在',
    period: '2024年〜現在',
    image: '/images/cars/freed/gen3-2024.webp',
    annotations: [
      { x: 20, y: 45, label: '水平に伸びるスリムな<wbr>LEDヘッドライト', dir: 'top', labelX: 22 },
      { x: 42, y: 47, label: 'グリルと一体化した<wbr>水平基調のフロントフェイス', dir: 'top', labelX: 58 },
    ],
    facelift: null,
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'FREED',
  references: { items: [
    { generations: '初代', label: 'Honda 2008年FREED発売資料', url: 'https://global.honda/jp/news/2008/4080529-freed.html' },
    { generations: '初代・ハイブリッド追加', label: 'Honda 2011年FREED改良資料', url: 'https://global.honda/jp/news/2011/4111027-freed.html' },
    { generations: '2代目', label: 'Honda 2016年FREED発売資料', url: 'https://global.honda/jp/news/2016/4160916-freed.html' },
    { generations: '2代目・2019年改良', label: 'Honda 2019年FREED改良資料', url: 'https://global.honda/jp/news/2019/4191018-freed.html' },
    { generations: '3代目', label: 'Honda 2024年FREED発売資料', url: 'https://global.honda/jp/news/2024/4240627-freed.html' },
    { generations: '3代目・GT型式と駆動', label: 'Honda 現行FREED主要諸元（PDF）', url: 'https://www.honda.co.jp/FREED/common/pdf/freed_spec_list.pdf' },
    { generations: '3代目・2026年改良', label: 'Honda 2026年11月20日改良と価格', url: 'https://global.honda/jp/news/2026/4261119-freed.html' },
  ] },
  brand: 'ホンダ', // used only for JSON-LD ("ホンダ FREED GT5型" etc.)
  maker: 'Honda', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 8, // Home page display order within All Cars -- lower shows first. Appended after STEPWGN, joining the existing Honda group rather than starting a new one.
  // CarVista Design Identity -- see docs/brand/design-identity.md. The
  // standing reference for Hero copy, annotation vocabulary, and SEO
  // tone for this vehicle; check new copy against these words before
  // writing it, don't invent tone per-page.
  //
  // Honda's own development concept for the current (3rd) generation:
  // "'Smile' Just Right Mover" -- building on the previous generation's
  // own "ちょうどいい" (just right) positioning toward "こころの余裕"
  // (peace of mind/spaciousness of heart). Sourced coverage describes
  // the redesign as trading the old triangle+square cabin silhouette
  // for a cleaner, more upright form with headlight/grille/door-handle/
  // slide-door-rail aligned on one horizontal line.
  designRole: 'The just-right compact.',
  designIdentity: ['Approachable', 'Compact', 'Cheerful'],
  // Words this vehicle's copy must not reach for -- Luxurious/Formal
  // directly contradict the "just right, unpretentious" positioning at
  // the heart of FREED's own concept; Aggressive opposes the
  // "Smile"/cheerful register Honda's own copy leads with.
  designAvoid: ['Luxurious', 'Aggressive', 'Formal'],
  // Fixed across every generation's image so Hero/Compare/Timeline
  // never accidentally mix grades or colors -- see
  // docs/brand/design-identity.md. "AIR" is the current generation's
  // standard-trim lineup (vs. the SUV-styled CROSSTAR) -- same "AIR"
  // naming Honda also uses for STEPWGN's own standard trim. "フィヨルド
  // ミスト・パール" (Fjord Mist Pearl, name verified 2026-07-31, no "II"
  // suffix) is a real Honda color choice available on FREED -- not
  // AIR-exclusive as an earlier version of this comment claimed; it's
  // also used on STEPWGN. Sourced as evoking cool Nordic air, matching
  // the light, airy tone of Approachable/Cheerful directly, and it's
  // what the supplied reference photos actually show -- not chosen for
  // popularity alone.
  representativeGrade: 'AIR',
  representativeColor: 'Fjord Mist Pearl',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- a fresh,
  // cool cyan-neutral lift vs. the base (11,12,14), reading as "fresh
  // air" (echoing Fjord Mist) and distinct from every other vehicle's
  // register (VOXY's cooler steel-blue, Vellfire's magenta-cool,
  // ESQUIRE's silvery-neutral).
  heroScrim: '12, 14, 14',
  // Current (3rd generation) generation's official overall length --
  // see docs/brand/design-identity.md's "What Reference Length is".
  // FREED is meaningfully smaller than every other vehicle on the site
  // (~4310mm vs. ~4695mm+ for the Mainstream cluster) -- its own
  // Compact minivan cluster, not a Mainstream-cluster member despite
  // also being a Honda. Internal production metadata only -- never
  // render this as a spec on the page.
  referenceLengthMm: 4310,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/freed/hero-gen3-3q.webp',
  generationGuide: {
    title: 'フリード歴代の顔と年式｜GB3・GB5・GT系を判別',
    intro: 'GT系とは2024年6月発売の3代目（GT1〜GT8）です。初代は2008年発売のGB3・GB4・GP3、2代目は2016年発売のGB5〜GB8。2019年改良は2代目、2026年11月改良は3代目のままです。歴代の顔を見比べ、FREED+やCROSSTARの専用外装を世代差と混同しないようにしましょう。',
    items: [
      { title: '初代・GB3/GB4/GP3', description: '直立した箱型シルエットと太いクロームバーが特徴。ガソリンのGB3/GB4に加え、後からハイブリッドのGP3が加わりました。', meta: '2008年〜2016年 · GB3 / GB4 / GP3' },
      { title: '2代目・GB5〜GB8', description: '丸みのある顔と水平グリルへ進化。ガソリンとハイブリッド、FFと4WDで型式が分かれ、2019年改良後も同じ2代目です。', meta: '2016年〜2024年 · GB5 / GB6 / GB7 / GB8' },
      { title: '3代目・GT1〜GT8', description: '薄い水平ランプとすっきりした面構成に転換。AIRとCROSSTARは外装の方向性が異なるため、掲載する標準系AIRと分けて確認します。2026年11月20日の一部改良は同じ3代目で、AIR EXに2列5人仕様が加わりました。', meta: '2024年〜現在 · GT1〜GT8' },
    ],
  },
  quickGuide: {
    title: '中古フリードは型式・改良年・仕様を順に確認',
    intro: 'GB系からGT系への世代交代、GB系内の2019年改良、GT系のAIR／CROSSTARを別の条件で確認します。チャイルドシートと荷物を持って現車の後席へ進みます。',
    items: [
      { title: 'GT系とGB系の違い｜型式で中古車を絞る', text: 'GB5・GB6は2代目ガソリン（FF・4WD）、GB7・GB8は2代目ハイブリッド（FF・4WD）。3代目はGT1・GT3がガソリンAIR、GT2・GT4がガソリンCROSSTAR、GT5・GT7がe:HEV AIR、GT6・GT8がe:HEV CROSSTAR（各組の前者FF・後者4WD）。GT番号だけでは定員やスロープ仕様を確定できないので、車検証と年次装備表で確認します。' },
      { title: '2026年11月改良｜AIR EXの5人乗り', text: 'e:HEV AIR EX（FF）は5人・6人ともメーカー希望価格344万4,100円、BLACK STYLEは335万6,100円（2026年11月20日発売時、税込・諸費用別）。通常AIR EX／CROSSTARには9インチナビとETC2.0が標準、BLACK STYLEはその対象外。5人乗りの後席冷房や6・7人乗りの荷物固定ベルトを用途に合わせ、ナビ・ETC・定員を見積書で揃えます。' },
      { title: 'GB5〜GB8｜2019年改良', text: 'グリルの印象だけで判定せず、車検証の型式と初度登録、現車の外装を照合。2019年改良ではCROSSTARが追加され、Honda SENSINGは全タイプ標準となり後方誤発進抑制機能も加わりました。改良前の個体にも同じ装備があると決めつけないでください。' },
      { title: 'GT1〜GT8｜座席と動力', text: '2024年3代目のAIRとCROSSTARは専用外装だけでなく定員設定も異なります。ガソリン／e:HEV、FF／4WD、5・6・7人の組み合わせを車検証と装備表で固定し、車庫寸法と燃料費の前提を揃えます。' },
      { title: '現車と支払総額', text: 'チャイルドシートを置いた状態で2列目通路、3列目への乗降、ベビーカーの積み下ろし、電動スライドドアを試します。後席を使う日と荷物が多い日を分け、タイヤ、保証、車検残、納車整備と下取り手取りを同じ見積りで比較します。' },
    ],
    links: [
      { href: '/freed-model-code-years.html', label: 'GB3〜GT8の型式・年式一覧と駆動方式' },
      { href: '/freed-2026-air-ex-five-vs-crosstar.html', label: '2026年AIR EX 5人乗りとCROSSTAR' },
      { href: '/freed-2026-air-ex-black-style-vs-standard.html', label: '2026年BLACK STYLEと通常仕様の総額' },
      { href: '/freed-2024-seats-used-check.html', label: '2024年型の座席と現車確認' },
      { href: '/freed-gt-2024-air-ex-six-seven-seat-price.html', label: 'AIR EXの6人・7人と発売時価格' },
      { href: '/freed-gt-2024-air-ex-crosstar-4wd-width-seats.html', label: '4WDのAIR EXとCROSSTARの車庫寸法' },
      { href: '/freed-gb5-zenki-kouki.html', label: 'GB5前期・後期の画像比較' },
      { href: '/freed-gen2-vs-gen3.html', label: 'GB系とGT系の世代比較' },
    ],
  },
  guides: [
    { href: '/freed-2024-air-vs-crosstar.html', label: '2024年AIRとCROSSTARの外装', description: '専用パーツと3列目設定を分けて確かめる。', image: '/images/cars/freed/gen3-2024.webp' },
    { href: '/freed-2024-gas-vs-ehev-choice.html', label: '3代目ガソリンとe:HEVの選び方', description: 'AIR/CROSSTAR、席数、FF/4WDを先に揃えて選ぶ。', image: '/images/cars/freed/gen3-2024.webp' },
    { href: '/sienta-freed-family-compare.html', label: 'シエンタ10系と座席・荷室を比較', description: '2列5人と3列6・7人の使い方を、荷物を積んだ状態で比較。' },
    { href: '/freed-2024-seats-used-check.html', label: '2024年型の5・6・7人乗り確認', description: 'AIR・AIR EX・CROSSTARの定員、2列・3列と現車確認。駆動方式・公称外寸を入力して候補を絞る。', image: '/images/cars/freed/gen3-2024.webp' },
    { href:'/freed-model-code-years.html', label:'フリードの型式・年式一覧', description:'GB3からGT8まで、動力・駆動方式と改良の違いを確認。', image:'/images/cars/freed/gen3-2024.webp' },
    { href:'/freed-gen1-vs-gen2.html', label:'フリード 初代・2代目の違い', description:'初代GB3系と2代目GB5系を画像、型式、装備で比較する。', image:'/images/cars/freed/gen2-2016.webp' },
    {
      label: '2代目と3代目の違い', eyebrow: '2ND VS 3RD · GENERATION GUIDE', title: '2代目と3代目の違い', description: 'GB5〜GB8とGT1〜GT8を外観・サイズ・装備で比較。',
      href: '/freed-gen2-vs-gen3.html', cta: '世代の違いを見る', image: '/images/cars/freed/gen3-2024.webp',
    },
    {
      label: '2代目 前期・後期の違い',
      eyebrow: 'GB5 · FACELIFT GUIDE',
      title: '2代目FREED 前期・後期の違い',
      description: '2019年10月18日を境に変わったフード、グリル、バンパー、ロアグリルを統一画像で比較。中古車写真から見分ける要点を確認できます。',
      href: '/freed-gb5-zenki-kouki.html',
      cta: '前期・後期を見分ける',
      image: '/images/cars/freed/gen2-gb5-post-facelift-v1.png',
    },
  ],
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written.
  seo: {
    title: 'フリード歴代の顔・年式一覧｜GT系とは？GB3・GB5との違い | CarVista',
    description: 'フリードGT系は2024年発売の3代目。GB3・GB5との年式と歴代の顔、GT1〜GT8の動力・駆動を画像と型式で比較。2019年・2026年の改良、定員、後席乗降と中古車の見積りも確認。',
  },
  defaultIndex: 2,
  generations,
}
