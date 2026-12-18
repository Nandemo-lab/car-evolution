// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/voxy.js. To add a new vehicle: copy this file's
// shape, not its behavior.
//
// annotation x/y are % positions of the feature dot on the 1408x668
// comparison photo (all four generations share this exact canvas --
// see car-page.css). labelX/dir place the caption in the open sky
// (dir:'top') or floor (dir:'bottom') margin instead of on the car
// body; a thin leader line connects dot to label.
// An older fourth-generation source illustration was horizontally flipped;
// it is not approved for exterior identification.
// to match the front-left camera angle of the other 3 generations, so
// its coordinates are mirrored from the raw feature position.
//
// 2026-08-04 -- cross-generation scale correction. QA (same wheel-rim
// measurement method used for Alphard, see that file's own history)
// found VOXY's photos split into two different scales: gen1/gen2's
// front wheel rim measured ~146-151px diameter, gen3/gen4's ~112-114px
// -- a real ~21-25% scale mismatch, not just a position offset like
// Alphard had. Per direct user decision, gen4 (90系, current model) is
// the baseline: (1) future generations will keep extending forward
// from it, not require renumbering everything, (2) it's what most
// visitors compare older models against, (3) it matches the "same
// camera/distance" comparability principle this site is built on.
// gen3 measured close enough (~114 vs 112px, gen4's rim) that its
// scale was left alone per explicit instruction -- only gen1 and gen2
// were uniformly resized (both axes, same factor -- aspect ratio never
// distorted) down to gen4's rim diameter: gen1 by 0.7417x, gen2 by
// 0.7593x. All 3 (gen1/gen2 resized, gen3 position-only) then had their
// wheel CENTER re-aligned to gen4's own (734,474)px position, via crop/
// pad (gen3) or resize+pad (gen1/gen2) -- car pixels are pasted back
// unresampled at their new offset, never touched a second time.
//
// Padding technique differs from Alphard's: VOXY's source photos crop
// much tighter (car sits close to every edge already, confirmed by
// direct pixel sampling), so mirroring a wide edge strip -- the
// technique that worked for Alphard's more generously-margined photos
// -- pulled in actual car pixels and produced a visible duplicate-car
// artifact in the padding. Fixed with a different fill derived from
// direct measurement: this photo's own background reads as essentially
// a pure VERTICAL gradient (dark top -> lighter floor, confirmed by
// sampling both true side columns and top/bottom rows, all at every
// row/column, all car-free) with only minor horizontal variation. A
// single vertical gradient column -- averaged from the image's own
// confirmed-clean left and right edge columns, then heavily blurred --
// is tiled to fill every pad region (left/right/top/bottom alike) from
// that one function, which is why there's no visible seam where two
// different edge-fills would otherwise meet at a corner.
//
// Final verification (per explicit user checklist) measured on the
// shipped files: rim diameter and center within the requested ~1px
// tolerance across gen1/2/3 vs gen4; roofline and bumper position
// checked as the qualitative final pass. All x/y% below were re-
// derived for gen1 (resize 0.7417, pad L246/T87), gen2 (resize 0.7593,
// pad L94/T66), and gen3 (translate dx=-8/dy=-12, no resize).
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: '60系',
    code: 'AZR60G / AZR65G',
    startYear: '2001',
    yearRange: '2001–2007',
    period: '2001年〜2007年',
    image: '/images/cars/voxy/gen1-2001.webp',
    annotations: [
      { x: 33, y: 53.1, label: '横基調の<wbr>細いグリル', dir: 'bottom', labelX: 33 },
      { x: 62, y: 23.4, label: '箱型シルエット', dir: 'top', labelX: 63.5 },
    ],
    facelift: {
      fromYear: '2001', toYear: '2004',
      points: ['フロントフェイスを刷新', 'ヘッドランプ・テールランプのデザインを変更', 'Super CVT-iを全車に標準搭載'],
    },
  },
  {
    numeral: 'II',
    era: '2代目',
    title: '70系',
    code: 'ZRR70G / ZRR70W / ZRR75G / ZRR75W',
    startYear: '2007',
    yearRange: '2007–2014',
    period: '2007年〜2014年',
    image: '/images/cars/voxy/gen2-2007.webp',
    annotations: [
      { x: 29.5, y: 50.1, label: '中央の丸い<wbr>エンブレム', dir: 'bottom', labelX: 21.9 },
      { x: 34, y: 53.9, label: '横方向の<wbr>グリル開口', dir: 'bottom', labelX: 46.2 },
      { x: 40.8, y: 41.8, label: '丸みを帯びた<wbr>フェイス', dir: 'top', labelX: 55.3 },
    ],
    facelift: {
      fromYear: '2007', toYear: '2010',
      points: ['グリルを大型化しフロントフェイスを刷新', '全グレードにバルブマチックを採用', 'スポーツグレード「G SPORTS」を追加'],
    },
  },
  {
    numeral: 'III',
    era: '3代目',
    title: '80系',
    code: 'ZRR80G / ZRR80W / ZRR85G / ZRR85W / ZWR80G / ZWR80W',
    startYear: '2014',
    yearRange: '2014–2021',
    period: '2014年〜2021年',
    image: '/images/cars/voxy/gen3-2014.webp',
    annotations: [
      { x: 30.4, y: 45.2, label: '上下に広い<wbr>前面開口', dir: 'bottom', labelX: 30.4 },
      { x: 46.4, y: 53.2, label: 'スイープ<wbr>ヘッドライト', dir: 'bottom', labelX: 54.4 },
    ],
    facelift: {
      fromYear: '2014', toYear: '2017',
      points: ['Bi-Beam LEDと面発光LEDクリアランスランプを採用', 'ZS専用［ハ］字テーマのフロントバンパーへ刷新', 'グリル・開口部・フォグ周辺を一体で変更'],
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
    image: '/images/cars/voxy/gen4-2022.webp',
    annotations: [
      // Toyota's 2022 equipment chart specifies reflector LED headlamps,
      // not the three-eye arrangement suggested by this unverified artwork.
      // https://toyota.jp/pages/contents/carlineup/archive/voxy/2022-01/pdf/voxy_main_s_202201_202504.pdf
      { x: 35, y: 36, label: '上段の細い<wbr>ランプ', dir: 'top', labelX: 38 },
      { x: 18, y: 43, label: '下側の<wbr>ヘッドランプ', dir: 'bottom', labelX: 60 },
      { x: 28, y: 68, label: '大きな<wbr>フロントグリル', dir: 'bottom', labelX: 20 },
    ],
    // 2025年9月2日、ノアと同時に一部改良(単発発表・発売)。ボディカラーの
    // 入れ替え(ホワイトパールクリスタルシャイン→プラチナホワイトパール
    // マイカ)、上位グレードへのディスプレイオーディオPlus標準化、
    // ブラインドスポットモニター等の安全装備標準化が柱 -- 旧版の
    // 「Apple CarPlay・Android Autoに対応」は今回の改良で新たに加わった
    // ものではなく(対応自体は本機種で既存)、実際の改良点ではなかったため
    // 削除。
    // https://kinto-jp.com/magazine/k20250905-1/
    facelift: {
      fromYear: '2022', toYear: '2025',
      note: '今回の改良では、装備・機能面を中心にアップデート。',
      points: ['ボディカラーを一新(新色プラチナホワイトパールマイカ等)', '上位グレードにディスプレイオーディオPlusを標準装備', 'ブラインドスポットモニターなど安全装備を標準化'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'VOXY',
  brand: 'トヨタ', // used only for JSON-LD ("トヨタ VOXY 90系" etc.) -- not every future vehicle is a Toyota
  maker: 'Toyota', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 4, // Home page display order within All Cars -- lower shows first
  // CarVista Design Identity -- see docs/brand/design-identity.md. The
  // standing reference for Hero copy, annotation vocabulary, and SEO
  // tone for this vehicle; check new copy against these words before
  // writing it, don't invent tone per-page.
  designRole: 'The expressive choice.', // one-line "what is this vehicle" -- read first, before Identity/Avoid
  designIdentity: ['Sharp', 'Dynamic', 'Aggressive'],
  // Words this vehicle's copy must not reach for -- confirmed against
  // official comparison copy contrasting VOXY's "先鋭・独創" theme with
  // NOAH's "王道・落ち着いた" one (see noah.js) -- Elegant/Luxury/Formal
  // are NOAH/Alphard's register, not VOXY's.
  designAvoid: ['Elegant', 'Luxury', 'Formal'],
  // The four illustrative images do not share one proven grade or a
  // catalog paint code. Toyota's dated albums identify different grades.
  representativeGrade: '世代別の制作画像（グレード未固定）',
  representativeColor: '黒系の比較表現色（正式塗色名は未照合）',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- a few RGB
  // units cooler/steelier than the neutral base (11,12,14), matching
  // Sharp/Aggressive. Whisper-subtle by design, not a color filter.
  heroScrim: '9, 12, 19',
  // Current (90系) generation's approx. overall length -- see
  // docs/brand/design-identity.md's "What Reference Length is". Anchors
  // this vehicle's apparent body scale relative to every other vehicle
  // on the site once images are (re)generated with scale in mind; not
  // retroactive to already-published photos. Internal production
  // metadata only -- never render this as a spec on the page.
  referenceLengthMm: 4695,
  references: {
    checkedAt: '2026年11月30日',
    items: [
      { generations: '60系・2001年発売時', label: 'Toyota公式 ヴォクシー／ノア 2001年画像アルバム', url: 'https://global.toyota/jp/album/images/21792373/' },
      { generations: '70系・2007年発売時', label: 'Toyota公式 ヴォクシー／ノア 2007年画像アルバム', url: 'https://global.toyota/jp/album/images/21781368/' },
      { generations: '80系・2014年発売時', label: 'Toyota公式 ヴォクシー／ノア 2014年画像アルバム', url: 'https://global.toyota/jp/album/images/21775271/' },
      { generations: '80系・2017年改良', label: 'Toyota公式 ヴォクシー／ノア 2017年改良発表', url: 'https://global.toyota/jp/newsroom/toyota/21823080.html' },
      { generations: '90系・2022年発売時', label: 'Toyota公式 ヴォクシー／ノア 2022年画像アルバム', url: 'https://global.toyota/jp/album/images/36614622/' },
      { generations: '90系・2022年発売時の定員', label: 'Toyota公式 ヴォクシー 2022年仕様表', url: 'https://toyota.jp/pages/contents/carlineup/archive/voxy/2022-01/pdf/voxy_main_s_202201_202504.pdf' },
    ],
  },
  tagline: 'かたちは、時代を語る。',
  heroImage: null,
  generationGuide: {
    title: 'ヴォクシー歴代4世代の顔と型式を見分ける',
    intro: '60系・70系・80系・90系の順に、ライトとグリルの形を見比べます。制作画像の灯体・ホイール・色は、特定の年式やグレードを証明しません。外観で候補を絞ったら、実車写真・装備表・車検証の型式で確定してください。前期・後期やグレード差は個別ページで分けて確認します。',
    items: [
      { title: '60系', description: '3本の横基調グリルと、大きな一体型ヘッドランプを持つ初代。', meta: '2001年〜2007年 · AZR60G / AZR65G' },
      { title: '70系', description: 'ライトとグリルが分かれて見える、丸みを残したフロント。', meta: '2007年〜2014年 · ZRR70G / ZRR75G' },
      { title: '80系', description: 'ライトからグリルへ続く、縦方向に存在感のあるフロント。', meta: '2014年〜2021年 · ZRR80G / ZRR85G / ZWR80G' },
      { title: '90系', description: '横一文字に見える発光ラインと、ワイドなフロントが目印。', meta: '2022年〜現在 · MZRA90W / ZWR90W ほか' },
    ],
  },
  quickGuide: {
    title: '60系・70系・80系・90系を3点で確認',
    intro: '60系と70系はAZR／ZRRの型式で先に分け、2004年・2010年の同世代内改良を別に確認します。80系以降の候補は席数と駆動を固定し、チャイルドシートを付けて3列目への通路を実車で試してください。',
    items: [
      { title: '60／70系', text: '初代AZR60G／65Gと2代目ZRR70G／75Gは車検証で区別。2004年8月の改良は60系、2010年4月の改良は70系の中です。標準車とZSの専用前面を同条件の写真に混ぜず、後席ドアと整備履歴も現車で確認します。' },
      { title: '80系', text: '縦方向に存在感のある顔。2017年7月前後はZS同士で比較。中古車では型式・定員を資料で確認し、2列目、左右ドア、電源、修復歴と保証を実車で比べます。' },
      { title: '90系', text: '上下に分かれたランプとワイドな開口が手掛かり。2022年発売時はS-Zが7人、S-Gはガソリン2WD／4WDとハイブリッド2WDで7人・8人、ハイブリッドE-Fourで7人を設定。同じS-Gでも動力と駆動で席数の選択肢が違います。制作画像の灯体内部は実車の装備を示さないため、候補車の車検証の定員、2列目の形、販売店の装備表を照合します。' },
    ],
    links: [
      { href: '/voxy-80-zenki-kouki.html', label: '80系の前期・後期を見る' },
      { href: '/voxy-80-used-check.html', label: '80系中古車の確認順へ' },
      { href: '/voxy-90-grade-seats-check.html', label: '90系を選ぶ場合：7人・8人乗りと装備の確認' },
      { href: '/noah-voxy-80-used-compare.html', label: '80系を検討中：ノアとヴォクシーの中古支払総額' },
    ],
  },
  guides: [
    { href: '/noah-voxy-2026-efour-sx-sg-seven-used.html', label: '2026年ヴォクシーS-GとノアS-X E-Four', description: '同年次の7人仕様を車庫、装備と見積条件で比較。' },
    { href: '/voxy-90-grade-seats-check.html', label: '90系の7人・8人乗りを選ぶ', description: '2022年S-Z／S-Gの定員と動力・駆動の条件を照合し、後席と荷室を現車で確認。' },
    { href: '/voxy-90-sg-vs-sz-grade.html', label: '90系S-GとS-Zの装備条件', description: 'オットマン、ステップ、バックドアを発売時オプション条件で確認。', image: '/images/cars/voxy/gen4-2022.webp' },
    { href: '/voxy-90-gas-vs-hybrid-choice.html', label: '90系 S-Zのガソリンとハイブリッド', description: '2022年S-Z・2WD・7人で型式、車重、見積条件を揃える。', image: '/images/cars/voxy/gen4-2022.webp' },
    { href: '/voxy80-serena-c27-family-compare.html', label: 'ヴォクシー80系とセレナC27を家族で比較', description: '後席の動線、ガソリンとハイブリッド／e-POWER、支払総額を同条件で比べる。' },
    { href: '/noah-voxy-80-used-compare.html', label: 'ノア80系と中古車の見積もり比較', description: '兄弟車2台の仕様と諸費用込みの支払差額を同じ条件で確認。', image: '/images/cars/voxy/gen3-2014.webp' },
    { href: '/voxy-80-used-check.html', label: '80系中古車の確認順', description: '2017年改良前後と座席・ドア・電源を候補車ごとに照合。', image: '/images/cars/voxy/gen3-2014.webp' },
    { href: '/noah-voxy-90-used-check.html', label: '90系の座席・装備を現車確認', description: '外観の好みとは別に、定員、2列目、ステップとドアを販売車両ごとに確認。' },
    { href: '/voxy-80-90-model-codes.html', label: '80系・90系の型式一覧', description: 'ガソリン・ハイブリッドと駆動方式を車検証の型式から確認する。', image: '/images/cars/voxy/gen4-2022.webp' },
    { href: '/voxy-60-vs-70.html', label: '60系・70系の違い', description: '初代AZR系と2代目ZRR系を画像と型式で見分ける。', image: '/images/cars/voxy/gen2-2007.webp' },
    { href: '/voxy-80-zenki-kouki.html', label: '80系 ZS 前期・後期の違い', description: '2017年7月を境に、同じ条件の画像で詳しく見分ける。' },
    { href: '/compare-voxy-noah-esquire.html', label: 'VOXY・NOAH・ESQUIREを見比べる', description: '兄弟車の個性を、同じ視点で比較する。' },
    { href: '/compare-voxy-noah.html', label: 'VOXY・NOAHの違い', description: '現行兄弟車2台の顔つきを詳しく比べる。' },
  ],
  comparisonFollowups: [
    { href: '/voxy-60-vs-70.html', label: '60系と70系を画像・型式で比較' },
    { href: '/voxy-80-zenki-kouki.html', label: '80系の前期・後期を詳しく比較' },
  ],
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written.
  seo: {
    title: 'ヴォクシー歴代の顔を比較｜60系・70系・80系・90系の見分け方 — CarVista',
    description: 'ヴォクシー60・70・80・90系の外観と型式を比較。80系の2017年改良前後と、中古車の座席・装備・保証を確認する手順へ進めます。',
  },
  defaultIndex: 3,
  generations,
}
