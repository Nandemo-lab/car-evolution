// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/noah.js.
//
// All facts below (periods, model codes, design/facelift content) are
// cross-checked against Toyota's official vehicle history pages plus
// independent catalog sources -- no invented specs. NOAH and VOXY are
// badge-engineered twins from the same platform launched the same
// month each generation, which is why their model codes and yearRanges
// below are identical to voxy.js's -- that's a verified fact, not a
// copy-paste shortcut. Sharing a body-in-white means their silhouettes
// really are close, generation for generation -- that's not something
// to write around, it's the truth of how these two nameplates relate.
//
// The difference that's actually theirs to tell is the fascia. Across
// every generation, official positioning describes NOAH as the more
// dignified, gentler-featured sibling (a large single grille surface,
// rounder lamps, a "堂々とした存在感" read) against VOXY's sharper,
// more aggressive one (VOXY's own file uses mesh/V-shape/diamond
// pattern language -- 3本クローム, ハニカムメッシュ, 鋭角的なV字,
// ダイヤモンドメッシュ). NOAH's annotations below deliberately use a
// different vocabulary family throughout -- solid chrome slabs and
// bars, roundness, weight/gravitas (厚み, 風格, 貫禄) -- not the same
// words with the size turned up. That contrast is NOAH's actual
// identity here, not a workaround for having no unique geometry.
//
// Annotation x/y dot positions were re-checked directly against this
// vehicle's actual photos (2026-07-29, all 27 generations site-wide --
// see git history). labelX/dir placement was further tuned (2026-07-30)
// to keep every leader line's caption inside the visible margin at
// mobile widths.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: '60系',
    code: 'AZR60G / AZR65G',
    startYear: '2001',
    yearRange: '2001–2007',
    period: '2001年〜2007年',
    image: '/images/cars/noah/gen1-2001-tall.webp',
    annotations: [
      { x: 35, y: 48, label: '横一文字に伸びる<wbr>大型クロームバー', dir: 'bottom', labelX: 31 },
      { x: 46, y: 51, label: '丸く包み込むような<wbr>ヘッドランプ', dir: 'bottom', labelX: 68 },
    ],
    facelift: {
      fromYear: '2001', toYear: '2004',
      points: ['フロントバンパーに厚みを持たせて刷新', 'ヘッドランプ・テールランプのデザインを変更'],
    },
  },
  {
    numeral: 'II',
    era: '2代目',
    title: '70系',
    code: 'ZRR70G / ZRR70W / ZRR75G',
    comparisonCodes: ['ZRR75W'],
    startYear: '2007',
    yearRange: '2007–2014',
    period: '2007年〜2014年',
    // Recreated from the verified 70-series reference with the same
    // left-front three-quarter camera angle used by the other generations.
    image: null,
    annotations: [
      { x: 30, y: 53, label: '格子ではなく面で魅せる<wbr>グリル', dir: 'bottom', labelX: 25 },
      { x: 45, y: 48, label: '包み込むように丸い<wbr>フェイス', dir: 'bottom', labelX: 62 },
    ],
    facelift: {
      fromYear: '2007', toYear: '2010',
      points: ['グリルを大型化しフロントフェイスを刷新', '新デザインのグリルを採用'],
    },
  },
  {
    numeral: 'III',
    era: '3代目',
    title: '80系',
    code: 'ZRR80G / ZRR80W / ZRR85G / ZRR85W / ZWR80G',
    comparisonCodes: ['ZWR80W'],
    startYear: '2014',
    yearRange: '2014–2021',
    period: '2014年〜2021年',
    image: '/images/cars/noah/gen3-2014.webp',
    annotations: [
      { x: 30, y: 46, label: '台形にせり出す<wbr>大型グリル', dir: 'bottom', labelX: 20 },
      { x: 48, y: 68, label: '厚みを感じさせる<wbr>バンパー', dir: 'bottom', labelX: 62 },
    ],
    facelift: {
      fromYear: '2014', toYear: '2017',
      points: ['大型の角型グリルを採用', 'LEDヘッドランプを標準化'],
    },
  },
  {
    numeral: 'IV',
    era: '現行モデル',
    title: '90系',
    code: 'MZRA90W / MZRA95W / ZWR90W / ZWR95W ほか',
    startYear: '2022',
    yearRange: '2022–現在',
    period: '2022年〜現在',
    image: '/images/cars/noah/gen4-2022-front.webp',
    annotations: [
      { x: 38, y: 38, label: '水平に伸びる<wbr>一体グリル', dir: 'top', labelX: 60 },
      { x: 25, y: 42, label: '風格を漂わせる<wbr>大型メッキ', dir: 'top', labelX: 20 },
    ],
    facelift: {
      // 2025年9月2日の単発発表・発売 (グレード整理: 標準の "X" + エアロ
      // 仕様の "S-G"/"S-Z" の3グレード構成に統合、"S-Z" に10.5インチ
      // ディスプレイオーディオPlusを標準化)。2026年にまたがる複数年の
      // 改良ではないため、他の現行世代(VOXY/Alphard/Vellfire)と同じ
      // 単年表記に統一。
      fromYear: '2025', toYear: '2025',
      note: '2025年9月の一部改良では、グレード構成と装備を中心にアップデート。',
      points: ['標準の「X」とエアロ仕様「S-G」「S-Z」にグレードを整理', '上位グレード「S-Z」に10.5インチディスプレイオーディオPlusを標準装備'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'NOAH',
  brand: 'トヨタ', // used only for JSON-LD ("トヨタ NOAH 90系" etc.)
  maker: 'Toyota', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 3, // Home page display order within All Cars -- lower shows first
  // CarVista Design Identity -- see docs/brand/design-identity.md. The
  // standing reference for Hero copy, annotation vocabulary, and SEO
  // tone for this vehicle; check new copy against these words before
  // writing it, don't invent tone per-page. Deliberately distinct from
  // Alphard's Presence/Luxury/Dignified (same maker) -- NOAH's register
  // is composed/mainstream, not Alphard's formal luxury.
  designRole: 'The composed standard.', // one-line "what is this vehicle" -- read first, before Identity/Avoid
  //
  // Revised from an earlier ['Warm', 'Horizontal', 'Substantial'] after
  // a more precise official source turned up: Toyota dealer comparison
  // copy frames NOAH's theme as "王道・落ち着いた" (mainstream/composed)
  // directly against VOXY's own "先鋭・独創" (cutting-edge/original) --
  // "Aggressive" is explicitly VOXY's word in that same comparison, and
  // only describes NOAH's aero-package grade, not the standard grade
  // CarVista depicts per its own representative-spec policy (see the
  // policy footer). "Composed" replaces "Warm" as the more precisely
  // sourced term; "Horizontal"/"Substantial" were already well-founded
  // and are unchanged.
  designIdentity: ['Composed', 'Horizontal', 'Substantial'],
  // Words this vehicle's copy must not reach for -- Aggressive/Sporty/
  // Edgy are explicitly VOXY's register (see above), not NOAH's, even
  // though they share a platform.
  designAvoid: ['Aggressive', 'Sporty', 'Edgy'],
  // Fixed across every generation's image so Hero/Compare/Timeline
  // never accidentally mix grades or colors -- see
  // docs/brand/design-identity.md. NOAH's standard grade (not the aero
  // package -- see the designIdentity revision note above) is the one
  // CarVista depicts throughout. White Pearl Crystal Shine is sourced
  // as softening a body's outline and reading calmer than black --
  // the color equivalent of "Composed," not just a popular pick.
  representativeGrade: '各世代の通常販売ガソリン・2WD代表仕様',
  representativeColor: '各年式で設定されたブラック系Toyota純正色',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- a soft
  // warm neutral vs. the base (11,12,14), matching Composed/Substantial.
  // Whisper-subtle by design, not a color filter.
  heroScrim: '13, 12, 10',
  // Current (90系) generation's approx. overall length -- see
  // docs/brand/design-identity.md's "What Reference Length is". Same
  // platform/length as VOXY (see the twin-platform note at the top of
  // this file); anchors this vehicle's apparent body scale relative to
  // every other vehicle once images are (re)generated with scale in
  // mind, not retroactive to already-published photos. Internal
  // production metadata only -- never render this as a spec on the page.
  referenceLengthMm: 4695,
  references: {
    checkedAt: '2026年8月9日',
    items: [
      { generations: '60系', label: 'Toyota 2001年 NOAH・VOXY発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21792373.html' },
      { generations: '70系', label: 'Toyota 2007年 NOAH・VOXY発売資料', url: 'https://global.toyota/jp/detail/1509087' },
      { generations: '60系・70系', label: 'トヨタ認定中古車 ノア車両情報', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/' },
      { generations: '70系・2010年改良', label: 'Toyota 2010年 ノア・ヴォクシー改良資料', url: 'https://global.toyota/jp/detail/1352279' },
      { generations: '80系', label: 'Toyota 2014年 NOAH・VOXY発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21775271.html' },
      { generations: '90系', label: 'Toyota 2022年 NOAH・VOXY発売資料', url: 'https://global.toyota/jp/newsroom/toyota/36614622.html' },
    ],
  },
  tagline: 'NOAHは4世代。60系から90系へ。',
  heroImage: '/images/cars/noah/gen4-2022-front.webp',
  generationGuide: {
    title: 'ノア歴代4世代の顔と型式を見分ける',
    intro: 'ノアは60系・70系・80系の画像と90系の一部画像を掲載。70系の発売時制作画像は公式写真と前面が異なるため掲載停止し、公式資料と型式で確認します。顔つきは候補を絞る手掛かりにし、最後は車検証の型式で確定します。同じ世代でも標準ボディとエアロ仕様、前期・後期では顔が異なります。',
    items: [
      { title: '初代・60系', description: '横長の4本グリルと大きく丸いヘッドランプ、直立した背高ボディが目印です。掲載車は発売時世代のガソリン2WD代表仕様です。', meta: '2001年11月〜2007年6月 · AZR60G / AZR65G' },
      { title: '2代目・70系', description: '2007年発売時の横基調グリルから、2010年4月の改良でヘッドランプ・グリル・バンパー・リヤランプの意匠が変わりました。初度登録だけで前後期を断定せず、販売車両の仕様を確認してください。', meta: '2007年6月〜2014年1月 · ZRR70G / ZRR75G' },
      { title: '3代目・80系', description: '大型の台形グリルと上下に分かれた開口部が特徴です。掲載画像は2014年発売時の前期・標準ボディ・ガソリン車です。2017年改良後の顔やハイブリッドGの装備と混同しないでください。', meta: '2014年1月〜2022年1月の90系登場前 · ZRR80G / ZRR85G / ZWR80G ほか' },
      { title: '4代目・90系', description: '薄型ランプと横に広いメッキグリルで、堂々感とモダンさを強調。掲載車は2022年発売世代の通常販売モデル代表仕様です。', meta: '2022年1月〜現在 · MZRA90W / ZWR90W ほか' },
    ],
  },
  quickGuide: {
    title: '60系・70系・80系・90系を3点で確認',
    intro: '80系と90系を迷う場合は、車検証で型式・定員を先に確定。標準ボディ代表値の全幅35mm差を車庫に当てはめ、7人キャプテン／8人ベンチの動線と見積総額を別々に比べます。',
    items: [
      { title: '60／70系', text: 'AZR60系とZRR70系を型式で分けます。70系は2010年4月の改良でランプ・グリル・バンパーも変更されています。' },
      { title: '80系', text: '大型台形グリル。2017年7月の前後は専用比較で確認。中古車では車検証の型式、7・8人乗り、2列目と左右ドア、保証と支払総額を同じ順に比べます。' },
      { title: '90系', text: 'MZRAはガソリン、ZWRはハイブリッドの型式を確認する入口です。7人・8人の設定は動力・駆動・グレードと年次で分け、購入個体の車検証の乗車定員、2列目の形と販売店の装備表を照合します。外観や型式の前半だけで席数を決めません。' },
    ],
    links: [
      { href: '/noah-80-zenki-kouki.html', label: '80系の前期・後期を見る' },
      { href: '/noah-80-vs-90.html', label: '80系と90系のサイズ・座席を比較' },
      { href: '/noah-80-used-check.html', label: '80系を中古で選ぶ場合：現車・修復歴・支払総額' },
      { href: '/noah-voxy-90-used-check.html', label: '90系を選ぶ場合：ノアとヴォクシーの中古購入条件' },
    ],
  },
  evolutionNotes: [
    {
      title: '60系：背の高いFFミニバンとして登場',
      text: '2001年にFFの低床パッケージ、両側スライドドア、2.0Lガソリンを採用。中古車ではAZR60G／AZR65Gなら初代です。',
      meta: '2001年 · AZR60G / AZR65G',
    },
    {
      title: '70系：型式とシート機構が転換',
      text: '2007年のフルモデルチェンジでZRR70G／ZRR75Gへ移行。ワンタッチで格納できるサードシートと新しい2.0L系を採用しました。2010年4月にはランプ・グリル・バンパーの意匠も変更。70系の前後期は型式だけでは分からないため、販売車両の仕様と外観を照合します。',
      meta: '2007年 · ZRR70G / ZRR75G',
    },
    {
      title: '80系：低床化とハイブリッドを追加',
      text: '2014年にZRR80系へ移行し、低床フロアと1.8LハイブリッドのZWR80Gを設定。ガソリン車とハイブリッド車の違いを世代差と混同しないことが重要です。',
      meta: '2014年 · ZRR80G / ZRR85G / ZWR80G',
    },
    {
      title: '90系：TNGA世代へ刷新',
      text: '2022年にMZRA90W／ZWR90W系へ移行。ガソリンとハイブリッドを継続しつつ、プラットフォームと運転支援を刷新しました。掲載画像だけでグレードや駆動方式までは断定しません。',
      meta: '2022年 · MZRA90W / ZWR90W ほか',
    },
  ],
  guides: [
    { href: '/noah-voxy-2026-efour-sx-sg-seven-used.html', label: '2026年ノアS-XとヴォクシーS-Gの7人E-Four', description: '同じ型式・外寸の兄弟車をグレードと装備の現車確認で比較。' },
    { href: '/noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html', label: '90系S-Gの4WD・8人とE-Four・7人', description: '2022年S-Gのガソリン4WDとハイブリッドE-Fourを定員・車庫・家族の荷物で比較。' },
    { href: '/noah90-sienta10-efour-seven-garage-family.html', label: 'シエンタと7人E-Fourで比較', description: '2022年型ノア・シエンタの7人仕様を車庫と3列目の使い方で選ぶ。' },
    { href: '/noah-90-z-vs-sz-exterior.html', label: '90系ZとS-Zの外装・装備', description: '2022年発売時の標準ボディとエアロ、オプション装着条件を確認。', image: '/images/cars/noah/gen4-2022.webp' },
    { href: '/voxy80-serena-c27-family-compare.html', label: '同世代のヴォクシー・セレナも比べる', description: '兄弟車ノアだけでなく、C27の座席と動力を同じ家族条件で比較。' },
    { href: '/noah-voxy-80-used-compare.html', label: 'ヴォクシー80系と中古車の見積もり比較', description: '兄弟車2台の仕様と諸費用込みの支払差額を同じ条件で確認。', image: '/images/cars/noah/gen3-2014.webp' },
    { href: '/noah-80-used-check.html', label: '80系中古車の確認順', description: '2017年改良前後の外観・座席・USB・ドアを実車で照合。', image: '/images/cars/noah/gen3-2014.webp' },
    { href: '/noah-80-90-model-codes.html', label: '80系・90系の型式と駆動', description: 'ZRR・ZWR・MZRAの違いを公式諸元から確認。型式だけでは前後期を断定しない。', image: '/images/cars/noah/gen4-2022.webp' },
    { href: '/noah-voxy-90-used-check.html', label: '90系の座席・装備を現車確認', description: '7人・8人乗り、ステップ、スライドドアの選択条件を候補車ごとに確認。' },
    {
      href: '/noah-60-vs-70.html',
      eyebrow: '60 / 70 SERIES · MODEL CODE GUIDE',
      title: '60系と70系の型式・年式',
      label: '初代と2代目を見分ける',
      description: '2001年と2007年の世代交代、2004年と2010年の改良境界を公式資料で確認。',
      image: null,
    },
    {
      href: '/noah-80-zenki-kouki.html',
      eyebrow: '80 SERIES · FACELIFT GUIDE',
      title: '80系 前期・後期の違い',
      label: '80系 前期・後期の違い',
      description: '2017年7月3日の改良前後を画像で比較。前期ガソリンXと後期HYBRID Gの装備差は分けて確認する。',
      image: '/images/cars/noah/gen3-2017-zwr80g-post-facelift.png',
    },
    { href: '/compare-voxy-noah.html', label: 'VOXY・NOAHの違い', description: '兄弟車2台のフロントマスクとデザインの狙いを、同じ視点で比べる。' },
    { href: '/compare-voxy-noah-esquire.html', label: 'VOXY・NOAH・ESQUIREを見比べる', description: 'トヨタの兄弟ミニバン3台を画像で比較し、それぞれの個性を確認する。' },
    { href: '/compare-noah-serena-stepwgn.html', label: 'NOAH・SERENA・STEP WGNの違い', description: 'Mクラスミニバン3台の顔つきとキャラクターを同じ視点で比べる。' },
  ],
  comparisonFollowups: [
    { href: '/noah-70-vs-80.html', label: '70系と80系を画像・型式で比較' },
    { href: '/noah-80-vs-90.html', label: '80系と90系を画像・装備で比較' },
  ],
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written.
  seo: {
    title: 'ノア歴代の顔を比較｜60系・70系・80系・90系の見分け方 — CarVista',
    description: 'ノア60・70・80・90系の外観と型式を比較。中古80系の2017年改良前後、7・8人乗りと装備を現車で確かめるガイドへ進めます。',
  },
  defaultIndex: 3,
  generations,
}
