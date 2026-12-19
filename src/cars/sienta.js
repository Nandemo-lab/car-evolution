// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives in
// src/entries/sienta.js.
//
// All facts below (periods, model codes) are cross-checked against
// multiple independent sources (Toyota's own coverage, goo-net.com,
// Car Watch's launch report) -- no invented specs. Facelift data is
// deliberately left null for every generation this round: no mid-cycle
// change was sourced with enough confidence (date + concrete content) to
// publish this session (gen3 is additionally still too new to have one at
// all) -- a gap to close in a future pass, not filled with invented
// history.
//
// gen1-3 images (2026-08-01, tried and reverted same day): same
// background-unification attempt and same revert as solio.js -- see
// that file's comment for the full account. A real phone screenshot
// showed the same smudgy gray-patch artifact under the car; reverted
// straight back to the pre-edit files (git commit a074b2b). These three
// files are, once again, untouched exactly as originally supplied.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'NCP81/85系',
    code: 'NCP81G / NCP85G',
    startYear: '2003',
    yearRange: '2003–2015',
    period: '2003年〜2015年',
    image: '/images/cars/sienta/gen1-2003.webp',
    annotations: [
      { x: 39, y: 57, label: '丸型2灯の<wbr>ヘッドランプ', dir: 'top', labelX: 41 },
      { x: 26, y: 61, label: 'シンプルな<wbr>横基調グリル', dir: 'bottom', labelX: 24 },
    ],
    facelift: null,
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'NSP/NHP170系',
    code: 'NSP170G / NHP170G ほか',
    comparisonCodes: ['NCP175G', 'NSP172G'],
    startYear: '2015',
    yearRange: '2015–2022',
    period: '2015年〜2022年',
    image: '/images/cars/sienta/gen2-2015.webp',
    annotations: [
      { x: 26, y: 60, label: 'ダイヤモンドメッシュの<wbr>グリル', dir: 'bottom', labelX: 24 },
      { x: 39, y: 55, label: '切れ長の<wbr>ヘッドランプ', dir: 'top', labelX: 41 },
    ],
    facelift: null,
  },
  {
    numeral: 'III',
    era: '現行モデル',
    title: 'MXPL/MXPC10系',
    code: 'MXPL10G / MXPL15G / MXPC10G ほか',
    startYear: '2022',
    yearRange: '2022–現在',
    period: '2022年〜現在',
    image: '/images/cars/sienta/gen3-2022.webp',
    annotations: [
      { x: 28, y: 62, label: '丸みを帯びた<wbr>「シカクマル」グリル', dir: 'bottom', labelX: 26 },
      { x: 40, y: 56, label: '丸みのある<wbr>ヘッドランプ造形', dir: 'top', labelX: 47 },
    ],
    facelift: null,
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'SIENTA',
  references: { items: [
    { generations: '全3世代', label: 'Toyota公式 シエンタ歴代ギャラリー', url: 'https://global.toyota/jp/mobility/toyota-brand/gallery/sienta.html' },
    { generations: '初代 NCP81G/NCP85G', label: 'Toyota認定中古車 2003年発売G・FFの型式', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/200309/10012625/' },
    { generations: '初代 NCP81G/NCP85G', label: 'Toyota認定中古車 2003年発売X・4WDの型式', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-SIENTA/200309/10012629/' },
    { generations: '2代目 170系', label: 'Toyota 2015年シエンタ発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21805713.html' },
    { generations: '2代目 FUNBASE', label: 'Toyota 2018年マイナーチェンジ資料', url: 'https://global.toyota/jp/newsroom/toyota/24507657.html' },
    { generations: '3代目 10系', label: 'Toyota 2022年シエンタ発売資料', url: 'https://global.toyota/jp/newsroom/toyota/37542166.html' },
  ] },
  brand: 'トヨタ', // used only for JSON-LD ("トヨタ シエンタ MXPL10型" etc.)
  maker: 'Toyota', // English, for grouping cards on the Home page (see src/home.js)
  order: 9, // Home page display order within All Cars -- joins the existing Toyota group (appended after ESQUIRE/5) without disturbing Toyota-Nissan-Honda's own relative order.
  // CarVista Design Identity -- see docs/brand/design-identity.md. Sourced
  // from Toyota's own current-generation concept: a rounded "シカクマル"
  // (square+circle) motif and "日常に溶け込む道具的な機能美" (an
  // everyday, tool-like functional beauty) -- a FORM/utility register,
  // not an attitude one.
  //
  // Joins FREED in the existing Compact minivan cluster (see
  // docs/brand/design-identity.md's cluster table) -- both genuinely
  // smaller-class (4,260mm here vs. FREED's 4,310mm) and real-world
  // cross-shopped rivals. Checked against FREED's own
  // [Approachable, Compact, Cheerful] / avoid [Luxurious, Aggressive,
  // Formal]: no shared keyword, and the vocabulary families differ on
  // purpose -- FREED's is an ATTITUDE/warmth register (welcoming, upbeat
  // mood), Sienta's below is a FORM/UTILITY register (literal roundness,
  // tool-like modesty), grounded in each vehicle's own official framing
  // rather than picked to merely use different words for the same idea.
  designRole: 'The everyday people-mover.',
  designIdentity: ['Rounded', 'Practical', 'Unassuming'],
  designAvoid: ['Aggressive', 'Luxury', 'Angular'],
  // "G" is the current lineup's best-selling standard grade (vs. entry
  // X / top Z). アーバンカーキ is a real, sourced Toyota color name and
  // matches what the Hero and gen3 photos already show.
  representativeGrade: 'G',
  representativeColor: 'アーバンカーキ',
  // Hero vignette tint -- a soft warm-neutral lift vs. the base
  // (11,12,14), matching Rounded/Unassuming without reaching into
  // FREED's own warmth register (kept cooler/quieter than FREED's tint).
  heroScrim: '13, 12, 11',
  // Current-generation approx. overall length -- see docs/brand/
  // design-identity.md's "What Reference Length is". Internal production
  // metadata only -- never render this as a spec on the page (the
  // `specs` field below is the real, separately-sourced display data).
  referenceLengthMm: 4260,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/sienta/hero-mxpl10-3q.webp',
  generationGuide: {
    title: '丸目の初代は何年式？ NCP81G・170系・10系を見分ける',
    intro: '丸型2灯の初代標準車は2003年9月発売でNCP81G（FF）／NCP85G（4WD）、2015年からは切れ長ランプの170系、2022年からは丸みのある「シカクマル」10系です。3代目の丸みを初代の丸目2灯と混同せず、写真で世代を絞って車検証の型式を確認します。各世代に3列仕様がありますが、2代目FUNBASEなどの2列仕様は用途が異なるため定員も照合してください。',
    items: [
      { title: '初代・NCP80系', description: '丸型2灯と短いボンネットが決め手。長期販売された初代は、親しみやすい顔とコンパクトな3列パッケージが特徴です。', meta: '2003年〜2015年 · NCP81G / NCP85G' },
      { title: '2代目・170系', description: '切れ長ランプと、バンパーへ流れ落ちる黒いガーニッシュで一目瞭然。後期の2列FUNBASEは、通常の3列車と用途を分けて確認します。', meta: '2015年〜2022年 · NSP170G / NHP170G ほか' },
      { title: '3代目・10系', description: '「シカクマル」の面構成と低いベルトラインで、道具感のある姿へ転換。TNGA化と低床化により、外観だけでなく乗降性も進化しました。', meta: '2022年〜現在 · MXPL10G / MXPC10G ほか' },
    ],
  },
  quickGuide: {
    expanded: true, expandedItemLimit: 6, expandedLinkLimit: 7,
    title: '中古シエンタは型式・改良時期・座席数を分けて選ぶ',
    intro: '10系のMXPC10Gはガソリン2WD、MXPL10Gはハイブリッド2WD、MXPL15GはハイブリッドE-Fourです（2022年発売時の通常車）。型式だけでは5人・7人乗りやグレードは確定しません。普段の荷物と家族人数を先に決め、5人乗りと7人乗りを同条件で試します。顔で世代を絞ったあと、車検証の型式と車両情報の定員を照合します。2018年9月改良後の170系には2列5人乗りFUNBASEもあり、3列6〜7人乗りと荷室・乗車用途が違います。',
    items: [
      { title: '2015年・2022年の登録車', text: 'トヨタの新型発売日は2代目が2015年7月9日、3代目が2022年8月23日です。初度登録年が2015年なら初代と2代目、2022年なら2代目と3代目を候補に残します。発売日だけで個体の製造時期を決めず、車検証の型式と販売店の車両情報を照合してください。' },
      { title: '170系の前後期', text: '2代目は2018年9月の改良を境に標準車の顔と選択肢が変わります。FUNBASEは2列仕様なので、3列車の代替として誤認しないよう定員欄を見ます。' },
      { title: '5人・7人と動力方式を選ぶ順番', text: '6人以上の同乗が必要なら定員を先に絞り、3列目を使用した状態で普段の荷物が入るか確認します。2025年8月Z・ハイブリッドE-Fourの5人仕様と7人仕様は公表外寸とWLTC燃費が同じでも、車検証の定員と実際のシート構成は異なります。定員・駆動・グレードをそろえた後で、年間距離と見積総額を使って保有費を比較します。2022年発売時Z・FF・7人同士のガソリン／ハイブリッド比較を、2025年E-Fourの価格や燃費として流用しないでください。' },
      { title: '子ども3人家庭での乗降と荷物', text: '大人2人と子ども3人なら人数上は5人仕様でも足りますが、チャイルドシート3台の適合や隣席の使い勝手まで定員だけでは判断できません。普段使う各シートの型番とメーカーの適合条件を確認し、販売店で装着位置、ベルトや固定具へのアクセス、3列目が必要な場合の乗降経路を照合してください。保育園の送迎と休日の買い物を別々に想定し、ベビーカー・荷物を積んだ状態でも必要な座席が使えるか確認します。5人仕様で荷物を優先する案、7人仕様で座席を分ける案、ノアなど大きい3列車へ広げる案を比較してから見積もりに進みます。' },
      { title: '10系との比較', text: '2022年の3代目は丸みのある「シカクマル」の顔。画像の違いに加え、乗降性やシート配置を実車で確かめます。' },
      { title: '購入前の照合', text: '車検証の型式、登録時期、グレードと定員を照合。2018年改良車の安全装備はグレード・オプション差があるため装備表で確認します。スライドドアの作動、3列目の収納方法、荷室の実寸も実車で確認します。' },
    ],
    links: [
      { href: '/sienta-2025-z-efour-five-vs-seven-cargo.html', label: '2025年Z E-Fourの5人・7人と荷物の使い方' },
      { href: '/sienta-10-gas-vs-hybrid-choice.html', label: '2022年Z・FF・7人のガソリン／HV保有費を試算' },
      { href: '/sienta-gen2-zenki-kouki.html', label: '170系の前期・後期を比較' },
      { href: '/sienta-gen2-vs-gen3.html', label: '170系と10系を比較' },
      { href: '/sienta-10-model-codes.html', label: 'MXPC10GとMXPL10Gの型式・動力を確認' },
      { href: '/compare-freed-sienta.html', label: 'フリードとシエンタを比較' },
      { href: '/noah90-sienta10-efour-seven-garage-family.html', label: '7人仕様で荷物が足りない場合はノアと比較' },
    ],
  },
  comparisonFollowups: [
    { href: '/sienta-10-model-codes.html', label: '10系MXPC10G・MXPL10G・MXPL15Gの違い' },
    { href: '/sienta-gen1-vs-gen2.html', label: '丸目の初代と170系の違いを画像・型式で確認' },
  ],
  guides: [
    { href: '/sienta-2025-z-efour-five-vs-seven-cargo.html', label: '2025年Z E-Fourの5人・7人を選ぶ', description: '同じ外寸・WLTCの2仕様を、3列目と荷物の使い方で比較。' },
    { href: '/noah90-sienta10-efour-seven-garage-family.html', label: 'ノアと7人E-Fourで比較', description: '2022年型シエンタGとノアS-Gの寸法と3列目使用時の荷物を照合。' },
    { href: '/sienta10-nbox-jf5-four-or-seven-seats.html', label: 'シエンタとN-BOXの同乗人数', description: '軽4人、シエンタ5人／7人の座席と荷物を同時に確認。', image: '/images/cars/sienta/gen3-2022.webp' },
    { href: '/sienta-10-gas-vs-hybrid-choice.html', label: '10系Z・7人乗りの動力方式', description: '同じ2022年Z・2WDのガソリンとハイブリッドを比較。', image: '/images/cars/sienta/gen3-2022.webp' },
    { href: '/sienta-freed-family-compare.html', label: 'フリードと家族の使い方で比較', description: '5人乗りの荷室と7人乗りの3列目を、2024年型フリードの座席と比べる。' },
    { href: '/sienta-10-model-codes.html', label: '10系の型式と駆動方式', description: 'MXPC10G・MXPL10G・MXPL15Gを公式諸元表で確認する。', image: '/images/cars/sienta/gen3-2022.webp' },
    { href: '/sienta-gen2-zenki-kouki.html', label: '2代目 前期・後期の違い', description: '2018年9月改良前後を標準3列仕様で比較する。', image: '/images/cars/sienta/gen2-2015.png' },
    { href:'/sienta-gen1-vs-gen2.html', label:'シエンタ 初代・2代目の違い', description:'丸目の初代と2代目を画像、型式、装備で比較する。', image:'/images/cars/sienta/gen2-2015.webp' },
    { href: '/sienta-gen2-vs-gen3.html', label: '2代目と3代目の違い', description: '170系と10系を外観・サイズ・装備で比較する。', image: '/images/cars/sienta/gen3-2022.webp' },
    { href: '/compare-freed-sienta.html', label: 'FREEDとSIENTAの違い', description: '現行コンパクトミニバン同士を同じ視点で比較する。' },
  ],
  // Home's mini-card (see the doc comment in src/home.js) -- SIENTA's
  // own Hero photo is a wider full-car product shot (whole vehicle
  // visible, camera further back) unlike VOXY/Alphard's tight close-up
  // sources, so it read noticeably smaller/more distant than every
  // other card on Home even though heroImage itself is unchanged and
  // still correct for this vehicle's own page. Originally a digital
  // recrop of that same hero photo (2026-08-01); replaced (2026-08-03)
  // with a dedicated user-supplied close-up photo framed the same way
  // VOXY/Alphard's own sources are -- pure resize/reformat only, no
  // pixel editing.
  homeCardImage: '/images/cars/sienta/home-card.webp',
  // gen1 (originally yellow) and gen2 (originally gold) were recolored
  // (hue/saturation remapped, original lightness/shading preserved) to
  // アーバンカーキ to match Hero/gen3, per representativeColor above. See
  // "What Representative Grade and Color are" in design-identity.md.
  // gen2's roof remains black (a real two-tone paint option, left
  // untouched -- distinguishing "wrong-color panel" from "correctly
  // black glass/tires/roof-trim" isn't reliable by color alone at
  // near-zero saturation, so this recolor pass only touched pixels with
  // real original saturation). Minor remaining difference from gen3's
  // solid single-tone body; not a full match.
  seo: {
    title: 'シエンタ歴代の型式・年式｜丸目の初代NCP81G・170系と10系の違い | CarVista',
    description: 'シエンタ歴代3世代を画像と型式で比較。丸目の初代NCP81G/85Gは2003年発売、2015年170系、2022年10系。MXPC10Gはガソリン、MXPL10Gはハイブリッド。年式・座席数・FUNBASEの見分け方も案内します。',
  },
  defaultIndex: 2,
  generations,
}

