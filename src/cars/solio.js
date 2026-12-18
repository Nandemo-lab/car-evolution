// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives in
// src/entries/solio.js.
//
// All facts below (periods, model codes) are cross-checked against
// multiple independent catalog sources (nextage.jp, goo-net.com,
// weblio's model-year summaries) -- no invented specs. Facelift data is
// deliberately left null for every generation this round: no mid-cycle
// change for any of the four generations was sourced with enough
// confidence (date + concrete content) to publish -- a gap to close in a
// future pass, not filled with invented history.
//
// gen1-4 images (2026-08-01, tried and reverted same day): attempted a
// background-only brightness unification with VOXY/SERENA/STEPWGN's own
// studio formula (vertical gradient, border-flood-fill car/background
// separation -- see git history on this block for the technique, which
// did provably leave car pixels byte-identical). Passed every check run
// in-session (build, diff-against-original, DOM), but an actual phone
// screenshot showed a visibly smudgy/patchy gray cloud under the car in
// Timeline and Detail -- the flood-fill's conservative "leave it if
// unsure" fallback left disconnected background patches unprocessed,
// which read as a real artifact at true viewing size even though this
// session's own tooling never caught it. Reverted straight back to the
// pre-edit files (git commit a074b2b). **Do not re-attempt this same
// background-grading approach without a real device screenshot to
// verify against -- this exact defect was missed twice (Delica hit it
// first, same day, same technique, see src/cars/delica-d5.js).** These
// four files are, once again, untouched exactly as originally supplied.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'MA34S型',
    code: 'MA34S',
    startYear: '2005',
    yearRange: '2005–2010',
    period: '2005年〜2010年',
    image: '/images/cars/solio/gen1-2005.webp',
    annotations: [
      { x: 25, y: 61, label: 'クロームバーのシンプルな<wbr>グリル', dir: 'bottom', labelX: 23 },
      { x: 57, y: 18, label: '直立したコンパクトな<wbr>シルエット', dir: 'top', labelX: 59 },
    ],
    facelift: null,
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'MA15S型',
    code: 'MA15S',
    // Announced in December 2010, but sales started on 7 January 2011.
    // The timeline uses the actual Japanese sales start, consistently with
    // the other vehicles on CarVista.
    startYear: '2011',
    yearRange: '2011–2015',
    period: '2011年〜2015年',
    image: '/images/cars/solio/gen2-2010.webp',
    annotations: [
      { x: 25, y: 53, label: '水平基調の<wbr>クロームグリル', dir: 'bottom', labelX: 23 },
      { x: 78, y: 13, label: 'リアに備わる<wbr>ルーフスポイラー', dir: 'top', labelX: 76 },
    ],
    facelift: null,
  },
  {
    numeral: 'III',
    era: '3代目',
    title: 'MA36S型',
    code: 'MA36S',
    comparisonCodes: ['MA26S', 'MA46S'],
    startYear: '2015',
    yearRange: '2015–2020',
    period: '2015年〜2020年',
    image: '/images/cars/solio/gen3-2015.webp',
    annotations: [
      { x: 26, y: 58, label: 'メッシュ地の<wbr>フロントグリル', dir: 'bottom', labelX: 24 },
      { x: 40, y: 53, label: 'シャープな印象の<wbr>ヘッドランプ', dir: 'top', labelX: 42 },
    ],
    facelift: null,
  },
  {
    numeral: 'IV',
    era: '現行モデル',
    title: 'MA27S / MA37S型',
    code: 'MA27S / MA37S',
    comparisonCodes: ['MA47S', 'MAD7S'],
    startYear: '2020',
    yearRange: '2020–現在',
    period: '2020年〜現在',
    image: '/images/cars/solio/gen4-2020.webp',
    annotations: [
      { x: 26, y: 58, label: 'ブラック基調の<wbr>一体型グリル', dir: 'bottom', labelX: 24 },
      { x: 40, y: 51, label: '水平に伸びる<wbr>LEDデイライト', dir: 'top', labelX: 42 },
    ],
    facelift: null,
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'SOLIO',
  references: { items: [
    { generations: 'MA15S', label: 'スズキ 2010年ソリオ発売資料', url: 'https://www.suzuki.co.jp/release/a/2010/1224/' },
    { generations: 'MA15S', label: 'スズキ 2013年11月一部改良・DJE搭載機種の発表', url: 'https://www.suzuki.co.jp/release/a/2013/1118/' },
    { generations: 'MA36S/MA46S', label: 'スズキ 2015年ソリオ発売資料', url: 'https://www.suzuki.co.jp/release/a/2015/0826/index.html' },
    { generations: 'MA27S/MA37S', label: 'スズキ 2020年ソリオ発売資料', url: 'https://www.suzuki.co.jp/release/a/2020/1125/' },
    { generations: 'MA47S', label: 'スズキ 2022年HYBRID SZ発売資料', url: 'https://www.suzuki.co.jp/release/a/2022/1215/' },
    { generations: 'MA47S', label: 'スズキ 2022年ハイブリッド型式資料', url: 'https://www.suzuki.co.jp/car/afterservice/rescuemanual/pdf/solio_hybrid.pdf' },
    { generations: 'MAD7S', label: 'スズキ 2025年1月の外観・装備変更', url: 'https://www.suzuki.co.jp/release/a/2025/0116/' },
    { generations: 'MAD7S', label: 'スズキ 車種別環境情報（型式・エンジン・駆動方式）', url: 'https://www.suzuki.co.jp/about/csr/environmental_info/pdf/solio.pdf' },
    { generations: '初期モデル', label: 'スズキデジタルライブラリー ワゴンRソリオ／ソリオ', url: 'https://www.suzuki.co.jp/suzuki_digital_library/1_auto/wagonrsolio.html' },
  ] },
  brand: 'スズキ', // used only for JSON-LD ("スズキ ソリオ MA37S型" etc.)
  maker: 'Suzuki', // English, for grouping cards on the Home page (see src/home.js) -- CarVista's first Suzuki vehicle
  order: 11, // Home page display order within All Cars -- appended after every existing maker AND after Delica D:5's new Mitsubishi group, so existing brand order is untouched and Suzuki becomes the newest group.
  // CarVista Design Identity -- see docs/brand/design-identity.md. Sourced
  // from Suzuki's own stated development direction for the current
  // generation: extending overall length for more cargo room while
  // holding the compact turning radius (4.8m) and a body width
  // deliberately kept narrow for easy parking/handling -- "ちょうどいい"
  // practicality over any performance or luxury register.
  // Sole member of a new "Compact tall wagon" cluster -- genuinely
  // smaller-class than even FREED (3,810mm vs. 4,310mm), CarVista's new
  // smallest vehicle. Not a minivan in the way every other CarVista
  // vehicle is, so no segment-mate collision to check yet.
  designRole: 'The practical everyday choice.',
  designIdentity: ['Practical', 'Efficient', 'Right-sized'],
  // Direct opposite of the Practical/Efficient register -- a car whose
  // whole reason for being is "just the right size, nothing wasted"
  // shouldn't read as showy or oversized.
  designAvoid: ['Aggressive', 'Luxury', 'Bold'],
  // "HYBRID MX" is the mid/standard grade in the current 3-grade lineup
  // (MG/MX/MZ, ascending) -- not the base MG, not the loaded MZ. Pure
  // White Pearl is sourced as this vehicle's most popular color and
  // matches what 4 of the 5 supplied photos already show.
  representativeGrade: 'HYBRID MX',
  representativeColor: 'ピュアホワイトパール',
  // Hero vignette tint -- a bright, neutral lift vs. the base (11,12,14),
  // reading as clean/unfussy rather than moody, matching Practical/
  // Efficient.
  heroScrim: '13, 13, 12',
  // Current-generation approx. overall length -- see docs/brand/
  // design-identity.md's "What Reference Length is". Internal production
  // metadata only -- never render this as a spec on the page (the
  // `specs` field below is the real, separately-sourced display data).
  referenceLengthMm: 3810,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/solio/hero-ma37s-3q.webp',
  generationGuide: {
    title: 'MA34SからMA37Sまで、標準ソリオの進化',
    intro: 'BANDITの専用フェイスを混ぜず、標準ソリオ4世代を比較します。掲載する4代目の画像は2020年発売時の代表。2025年1月には同じ世代のフロントマスクも変わったため、現在販売中の顔と同一視しません。',
    items: [
      { title: '初代・MA34S', description: '細いクロームバーと直立した小柄なボディが目印。ワゴンRソリオから車名を改めた時代の、シンプルな5ドア車です。', meta: '2005年〜2010年 · MA34S' },
      { title: '2代目・MA15S', description: '水平グリルと両側スライドドアで、現在につながる小型ハイトワゴン像を確立。初代との違いはドア構成を見ると明快です。', meta: '2011年〜2015年 · MA15S' },
      { title: '3代目・MA36S', description: 'シャープなランプとメッシュ基調グリルへ刷新し、マイルドハイブリッドを採用。標準車とBANDITは顔を分けて扱います。', meta: '2015年〜2020年 · MA36S' },
      { title: '4代目・MA27S/MA37S', description: 'ランプとグリルを横方向につなげ、室内幅も拡大。MA27SとMA37Sはパワートレイン差を含むため、型式だけで装備を断定しません。', meta: '2020年〜現在 · MA27S / MA37S' },
    ],
  },
  quickGuide: {
    title: '2020年の世代交代と2025年の型式・装備変更を分けて選ぶ',
    intro: '2020年登録の中古車では先代のガソリンG（MA26S）・マイルドハイブリッド（MA36S）と、新世代のガソリンG（MA27S）・マイルドハイブリッド（MA37S）を年式だけで分けられません。車検証の型式とグレードを先に確認します。2020年発売時の新世代は先代より全長80mm、荷室床面長100mm拡大し、最小回転半径4.8mを維持。荷物と車庫でこの差を試してください。',
    items: [
      { title: 'MA15S前期・後期｜2013年11月改良', text: 'MA15Sは2011〜2015年の世代。2013年11月18日改良ではDJE機種（X-DJE・S-DJEなど）が加わり、デュアルジェットエンジンとエネチャージを採用しました。通常のX・Sなども設定されているため、後期という表記だけでDJEと判断できません。登録年だけでなくグレード、装備明細、現車を照合します。' },
      { title: 'MA36S・MA37Sの違い｜2015年型と2020年型', text: 'MA36Sは2015〜2020年のマイルドハイブリッド、MA37Sは2020年発売の新世代マイルドハイブリッド。同じ後席位置で荷室床面長100mmの世代差を試し、ベビーカーの積み降ろし、左右のスライドドア、車庫の幅を確認します。MA27Sは同じ2020年型のガソリンGで、MA37Sと動力の設定が異なります。' },
      { title: '2020年型｜MA27S・MA37Sと2022年型', text: '2020年発売のガソリンGはMA27S、マイルドハイブリッドはMA37S。先代のMA26S・MA36Sとの荷室床面長100mmの差は世代差です。2022年追加のHYBRID SZはMA47Sで、変速機とハイブリッド方式も確認します。' },
      { title: '2025年改良後｜MAD7Sとグレード選び', text: 'スズキの2025年1月発表ではZ12E型エンジンとCVTに変更。公式車種別環境情報で標準車HYBRID MG・MX・MZの型式は5AA-MAD7Sです。電動パーキングブレーキと停止保持付きACCは標準車MZ・バンディットMVに限られるため、必要なら対象グレードの見積もりを比較します。掲載の2020年画像と改良後の外観は異なります。' },
    ],
    links: [
      { href: '/solio-2020-mild-vs-2022-hybrid.html', label: '2020年型と2022年HYBRID SZの違い' },
      { href: '/solio-2025-mx-vs-mz-option-budget.html', label: '2025年MX・MZの装備と予算を比較' },
      { href: '/solio-family-used-check.html', label: 'MA36S・MA37Sの家族利用と中古車現車チェック' },
      { href: '/roomy-solio-family-compare.html', label: 'ルーミーと家族の後席・荷室を比較' },
    ],
  },
  guides: [
    { href: '/solio-2025-standard-vs-bandit.html', label: '2025年標準車とバンディット', description: '同じ改良期の顔と対象グレード・快適装備を分けて選ぶ。', image: '/images/cars/solio/gen4-2020.webp' },
    { href: '/solio-ma37-2020-vs-2025-face.html', label: 'MA37Sの2025年改良前後', description: '4代目のまま変わった標準車・バンディットの顔と対象グレードの装備を分離。', image: '/images/cars/solio/gen4-2020.webp' },
    { href: '/solio-ma34s-vs-ma15s-door.html', label: 'MA34SとMA15Sの違い', description: '旧型の車名変更と2011年の両側スライドドア採用を区別。', image: '/images/cars/solio/gen2-2010.webp' },
    { href: '/solio-2020-mild-vs-2022-hybrid.html', label: 'マイルドハイブリッドとHYBRID SZ', description: '2020年と2022年のシステム・AGSと燃費の条件を区別。', image: '/images/cars/solio/gen4-2020.webp' },
    { href: '/roomy-solio-family-compare.html', label: 'ルーミーと後席・荷室を比較', description: '2020年の世代交代と改良時期を分け、家族の荷物で試す。' },
    { href: '/solio-family-used-check.html', label: '家族で使う中古車の現車確認', description: 'MA36S・MA37Sの荷室、後席、スライドドアを同条件で試す。', image: '/images/cars/solio/gen4-2020.webp' },
    { href: '/solio-model-code-years.html', label: '歴代ソリオの型式・サイズ表', description: 'MA15S、MA26S／36S／46S、MA27S／37Sの代表仕様を公式資料で照合。', image: '/images/cars/solio/gen4-2020.webp' },
    { href: '/solio-ma15s-zenki-kouki.html', label: 'MA15S 前期・後期の違い', description: '2013年11月改良前後を標準ソリオ同士で比較する。', image: '/images/cars/solio/ma15s-2013-post-update-v1.png' },
    { href: '/solio-ma36s-zenki-kouki.html', label: 'MA36S 前期・後期の違い', description: '2018年7月仕様変更前後を標準ソリオ同士で比較する。', image: '/images/cars/solio/ma36s-2018-post-update-v1.png' },
    { href:'/solio-ma15s-vs-ma36s.html', label:'ソリオ MA15S・MA36Sの違い', description:'2代目と3代目の標準ソリオを画像、型式、装備で比較する。', image:'/images/cars/solio/gen3-2015.webp' },
    { href: '/solio-ma36s-vs-ma37s.html', label: 'MA36SとMA37Sの違い', description: '3代目と4代目を外観・サイズ・荷室で比較する。', image: '/images/cars/solio/gen4-2020.webp' },
  ],
  evolutionNotes: [
    { title: '2025年1月：同じ4代目の顔を一新', text: '標準ソリオもBANDITもフロントマスクが変更されました。掲載のMA37S写真は発売時の顔なので、2025年以降の在庫車と写真だけで同じ外観と判断しないでください。', meta: '電動パーキングブレーキ等はグレード条件があるため、車両の装備表で確認。' },
  ],
  // gen1's supplied photo originally depicted a beige/champagne example
  // -- recolored (hue/saturation remapped, original lightness/shading
  // preserved) to ピュアホワイトパール to match Hero/gen2-4, per
  // representativeColor above. See "What Representative Grade and Color
  // are" in design-identity.md.
  seo: {
    title: 'ソリオ歴代・型式｜MA15S・MA36S・MA37S・MAD7Sの違い | CarVista',
    description: 'ソリオの歴代型式MA15S・MA36S・MA37Sと2025年改良後のMAD7Sを整理。荷室の世代差、2022年HYBRID SZ、2025年MX・MZの装備条件から購入候補を比較します。',
  },
  defaultIndex: 3,
  generations,
}

