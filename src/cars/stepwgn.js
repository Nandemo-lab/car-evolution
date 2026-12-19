// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/stepwgn.js.
//
// All facts below (periods, model codes, design/facelift content) are
// cross-checked against Honda's official vehicle archive plus
// independent catalog sources -- no invented specs. Six generations
// run from 1996 to today, same as serena.js -- comparePairs has five
// pairs, not three.
//
// Annotation x/y dot positions were re-checked directly against this
// vehicle's actual photos (2026-07-29, all 27 generations site-wide --
// see git history, includes a gen1-2 re-crop for framing consistency).
// gen1/gen2 photos were replaced again (2026-07-31, user-supplied) --
// their car was recorded noticeably smaller/higher in frame than every
// other generation on the site (measured: ~71% of frame height vs.
// ~87-93% for gen3-6), which is what actually caused the "見切れ"
// (cut off at the bottom) complaint -- a source-photo scale mismatch,
// not a CSS crop problem, so it couldn't be fixed by adjusting
// object-position/scale alone (verified: neither image had enough
// spare width margin to crop in on the height without cutting into
// the car's own front/rear). Annotation coordinates below were
// re-derived against these new photos, not carried over from the old
// ones.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'RF1/2型',
    code: 'RF1 / RF2',
    startYear: '1996',
    yearRange: '1996–2001',
    period: '1996年〜2001年',
    image: '/images/cars/stepwgn/gen1-1996.webp',
    annotations: [
      { x: 20, y: 63, label: '無骨で実用的な<wbr>フロントグリル', dir: 'bottom', labelX: 20 },
      { x: 55, y: 15, label: '背の高い<wbr>ウォークスルー・ボディ', dir: 'top', labelX: 58 },
    ],
    facelift: {
      fromYear: '1996', toYear: '1999',
      points: ['マルチリフレクター式ヘッドランプへ変更', 'フロントバンパーのデザインを刷新'],
    },
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'RF3-8型',
    code: 'RF3〜RF8',
    comparisonCodes: ['RF4', 'RF5', 'RF6', 'RF7', 'RF8'],
    startYear: '2001',
    yearRange: '2001–2005',
    period: '2001年〜2005年',
    image: '/images/cars/stepwgn/gen2-2001.webp',
    annotations: [
      { x: 19, y: 61, label: 'キープコンセプトの<wbr>台形グリル', dir: 'bottom', labelX: 19 },
      { x: 37, y: 75, label: '張り出した<wbr>フェンダーアーチ（SPADA）', dir: 'bottom', labelX: 55 },
    ],
    facelift: {
      fromYear: '2001', toYear: '2003',
      note: '2003年、フロント・リアの意匠を全面刷新し、スポーティな派生モデル「SPADA」を追加。',
      points: ['フロント・リアのデザインを一新', 'スポーツグレード「SPADA」を追加'],
    },
  },
  {
    numeral: 'III',
    era: '3代目',
    title: 'RG1-4型',
    code: 'RG1〜RG4',
    comparisonCodes: ['RG2', 'RG3', 'RG4'],
    startYear: '2005',
    yearRange: '2005–2009',
    period: '2005年〜2009年',
    image: '/images/cars/stepwgn/gen3-2005-anon-normalized.webp',
    annotations: [
      { x: 30, y: 58, label: '低められた車高と<wbr>大型グリル', dir: 'bottom', labelX: 30 },
      { x: 70, y: 55, label: '両側スライドドアの<wbr>採用', dir: 'bottom', labelX: 78 },
    ],
    facelift: {
      fromYear: '2005', toYear: '2007',
      note: '2007年、内外装を刷新するとともに「SPADA」を復活。',
      points: ['フロントまわりのデザインを刷新', 'スポーツグレード「SPADA」が復活'],
    },
  },
  {
    numeral: 'IV',
    era: '4代目',
    title: 'RK1-7型',
    code: 'RK1〜RK7',
    comparisonCodes: ['RK2', 'RK5', 'RK6'],
    startYear: '2009',
    yearRange: '2009–2015',
    period: '2009年〜2015年',
    image: '/images/cars/stepwgn/gen4-2009-anon-normalized.webp',
    annotations: [
      { x: 31, y: 46, label: '角度のついた<wbr>メッキグリル', dir: 'bottom', labelX: 31 },
      { x: 55, y: 48, label: '丸みを帯びた親しみやすい<wbr>フェイス', dir: 'bottom', labelX: 66 },
    ],
    facelift: {
      fromYear: '2012', toYear: '2012',
      points: ['フロントデザインをより立体的な造形に変更', 'ヘッドライト・テールランプのグラフィックを一新'],
    },
  },
  {
    numeral: 'V',
    era: '5代目',
    title: 'RP1-5型',
    code: 'RP1〜RP5',
    comparisonCodes: ['RP1', 'RP2', 'RP3', 'RP4'],
    startYear: '2015',
    yearRange: '2015–2022',
    period: '2015年〜2022年',
    image: '/images/cars/stepwgn/gen5-2015.webp',
    annotations: [
      { x: 32, y: 48, label: '水平基調に広がる<wbr>フロントフェイス', dir: 'bottom', labelX: 32 },
      { x: 58, y: 45, label: 'スリムな<wbr>ヘッドライト', dir: 'bottom', labelX: 68 },
    ],
    facelift: {
      fromYear: '2017', toYear: '2017',
      note: '2017年、フロントフェイスを大きく変更するとともにハイブリッド仕様を追加。',
      points: ['フロントフェイスのデザインを大幅に変更', 'SPORT HYBRID i-MMD搭載のハイブリッド仕様を追加'],
    },
  },
  {
    numeral: 'VI',
    era: '現行モデル',
    title: 'RP6-8型',
    code: 'RP6〜RP8',
    comparisonCodes: ['RP6', 'RP7', 'RP8'],
    startYear: '2022',
    yearRange: '2022–現在',
    period: '2022年〜現在',
    image: '/images/cars/stepwgn/gen6-2022.webp',
    // Timeline's shared 1.55x crop (see --timeline-object-position in
    // car-page.css) cut the front wheel right at the card's edge on
    // this generation's photo -- shifted left just for this thumbnail
    // (verified: wheel has real margin, headlight/grille still fully
    // shown).
    timelineObjectPosition: '26% 55%',
    annotations: [
      { x: 39, y: 30, label: '大型化した<wbr>一体感のあるフロント', dir: 'top', labelX: 62 },
      { x: 25, y: 45, label: '存在感のある<wbr>水平グリル', dir: 'top', labelX: 20 },
    ],
    facelift: null,
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'STEPWGN',
  brand: 'ホンダ', // used only for JSON-LD ("ホンダ STEPWGN RP6-8型" etc.)
  maker: 'Honda', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 7, // Home page display order within All Cars -- lower shows first
  // CarVista Design Identity -- see docs/brand/design-identity.md. The
  // standing reference for Hero copy, annotation vocabulary, and SEO
  // tone for this vehicle; check new copy against these words before
  // writing it, don't invent tone per-page.
  designRole: 'The functional essential.', // one-line "what is this vehicle" -- read first, before Identity/Avoid
  designIdentity: ['Simple', 'Clean', 'Functional'],
  // Words this vehicle's copy must not reach for -- Flashy/Aggressive/
  // Luxury would contradict Honda's own stated utility-first concept
  // for this nameplate.
  designAvoid: ['Flashy', 'Aggressive', 'Luxury'],
  // Fixed across every generation's image so Hero/Compare/Timeline
  // never accidentally mix grades or colors -- see
  // docs/brand/design-identity.md. "AIR" is the current generation's
  // own standard nameplate (distinct from the sportier SPADA trim,
  // which this vehicle's Avoid list rules out anyway). Platinum White
  // Pearl is sourced as this nameplate's #1 color, described as
  // conveying reassuring, standard-choice confidence -- matches Simple/
  // Clean directly, not just popularity.
  representativeGrade: 'AIR',
  representativeColor: 'Platinum White Pearl',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- a true
  // neutral gray vs. the base (11,12,14), matching Simple/Functional --
  // deliberately the smallest shift on the site. Whisper-subtle by
  // design, not a color filter.
  heroScrim: '12, 12, 12',
  // Current (RP6-8) generation's approx. overall length -- see
  // docs/brand/design-identity.md's "What Reference Length is". Anchors
  // this vehicle's apparent body scale relative to every other vehicle
  // on the site once images are (re)generated with scale in mind; not
  // retroactive to already-published photos. Internal production
  // metadata only -- never render this as a spec on the page.
  referenceLengthMm: 4800,
  references: {
    checkedAt: '2026年8月9日',
    items: [
      { generations: '初代〜5代目', label: 'Honda 今まで販売したクルマ STEP WGN', url: 'https://www.honda.co.jp/auto-archive/stepwgn/normal/' },
      { generations: '6代目', label: 'Honda 新型 STEP WGN 発売ニュースリリース', url: 'https://global.honda/jp/news/2022/4220526-stepwgn.html' },
      { generations: '5代目', label: 'Honda 2022年4月終了モデル わくわくゲート（2026年12月20日照合）', url: 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2022/webcatalog/interior/wakuwakugate/' },
      { generations: '6代目', label: 'Honda 2025年終了モデル 主要諸元（2026年12月20日照合）', url: 'https://www.honda.co.jp/auto-archive/stepwgn/normal/2025/common/pdf/stepwgn_spec_list.pdf' },
    ],
  },
  tagline: 'RFからRPまで6世代。型式、わくわくゲート、人数と駆動から選ぶ。',
  heroImage: '/images/cars/stepwgn/hero-gen6-3q.webp',
  generationGuide: {
    title: 'RF・RG・RK・RP系を見分ける転換点',
    intro: '6世代の変化を、背高ボディ、床の低さ、テールゲートの考え方で整理します。標準車とSPADAの外装差は世代差として扱いません。',
    items: [
      { title: '初代・RF1/RF2', description: '四角い1BOX風ボディとシンプルな横長ランプが原点。FFベースの低床パッケージで、乗用ミニバンの使いやすさを広げました。', meta: '1996年〜2001年 · RF1 / RF2' },
      { title: '2代目・RF3〜RF8', description: '初代の箱型を継承しつつ、前後デザインを立体化。SPADA追加後は標準車と専用外装を分けて見る必要があります。', meta: '2001年〜2005年 · RF3〜RF8' },
      { title: '3代目・RG1〜RG4', description: '全高を抑えたワンモーション形状と低床・低重心が目印。歴代の中でもシルエットの変化が最も大きい世代です。', meta: '2005年〜2009年 · RG1〜RG4' },
      { title: '4代目・RK1〜RK7', description: '背の高いスクエアな室内へ回帰し、標準車は穏やかなフロントに。型式範囲にはSPADAも含むため、外観はグレード名も照合します。', meta: '2009年〜2015年 · RK1〜RK7' },
      { title: '5代目・RP1〜RP5', description: '横開きもできる「わくわくゲート」が世代固有の識別点。2017年改良ではSPADAの顔とハイブリッド設定が大きく変わりました。', meta: '2015年〜2022年 · RP1〜RP5' },
      { title: '6代目・RP6〜RP8', description: '水平基調の箱型デザインへ転換し、通常の上開きテールゲートに戻りました。AIRとSPADAでフロント表現が異なります。', meta: '2022年〜現在 · RP6〜RP8' },
    ],
  },
  quickGuide: {
    expanded: true,
    title: 'ステップワゴンの歴代型式から家族と車庫に合う1台を選ぶ',
    intro: '5代目RP1〜RP5と6代目RP6〜RP8を中心に、後ろの開け方、グレード、7人／8人乗り、駆動方式を絞ります。数値は該当年式のメーカー資料で、現在の価格・中古車個体の条件ではありません。',
    items: [
      { title: 'RP1〜RP5：後方スペースが短い車庫', text: '2022年4月終了モデルのHonda公式資料では、わくわくゲートを横に開く場合の開口幅／後方突出量は350／400mm、610／640mm、830／760mmの3段階。荷物の寸法と車庫の後方余白を照合します。装備の有無・周囲との干渉は現車確認が必要です。' },
      { title: 'RP6・RP7・RP8：動力と駆動を区別', text: '6代目はRP6がガソリンFF、RP7がガソリン4WD、RP8が2.0L e:HEVのFF。2022年発売時のAIR 7人乗りFFはガソリン299万8,600円、e:HEV338万2,500円で本体価格差38万3,900円（いずれも税込）。同じ定員・駆動・装備で支払総額、燃料費、売却額を比較します。' },
      { title: '7人と8人：チャイルドシート・3列目の通路', text: '2022年発売時のAIR／SPADAでは7人・8人乗りが設定され、PREMIUM LINEは7人。2列目キャプテンシートの前後・左右スライドはキャプテンシートのみの機能です。チャイルドシート3台を使う家庭は、各製品と車両の取扱説明書、取付指定席、固定後の通路・バックル・3列目への乗降を実車で確認します。定員数だけで3台の取付可否を保証しません。' },
      { title: 'AIRとSPADA：車庫寸法', text: '2025年終了モデルのe:HEV FFの公式寸法図ではAIRが4800×1750×1840mm、SPADAが4830×1750×1840mm（長さ×幅×高さ）。例えば長さ4900mmの仮の車庫では前後合計の差が100mmまたは70mmしかありません。ミラー・扉・進入時の旋回・後方の荷物積み降ろし余地を含めて判定し、実際の車庫適合を保証しません。' },
    ],
    links: [
      { href: '/stepwgn-rp-vs-rp6.html', label: '5代目と6代目の違い' },
      { href: '/stepwgn-2022-air-seven-vs-eight-seats.html', label: '7人と8人乗りの選び方' },
      { href: '/stepwgn-rp6-2022-air-gas-vs-ehev-seven.html', label: 'AIR 7人ガソリン・e:HEV比較' },
      { href: '/stepwgn-2015-wakuwaku-vs-2025-air-ex-power-gate-parking.html', label: '後方スペースとゲート開閉' },
      { href: '/stepwgn-rp-family-used-check.html', label: '5代目の中古車を家族の使い方で確認' },
      { href: '/compare-noah-serena-stepwgn.html', label: 'ノア・セレナとの購入比較' },
    ],
  },
  guides: [
    { href: '/stepwgn-rp6-delicad5-cv1w-outdoor-family.html', label: 'ステップワゴンとデリカD:5', description: '家族の遠出で3列目・荷物・駆動条件を比べる。', image: '/images/cars/stepwgn/gen6-2022.webp' },
    { href: '/stepwgn-rp6-air-vs-spada.html', label: '6代目AIRとSPADAを選ぶ', description: '2022年型のフロント・室内とキャプテンシートの条件を確認。', image: '/images/cars/stepwgn/gen6-2022.webp' },
    { href: '/stepwgn-2022-gas-vs-ehev-choice.html', label: '2022年型ガソリンとe:HEV', description: 'AIR/SPADAと座席を固定して動力と支払条件を比較。', image: '/images/cars/stepwgn/gen6-2022.webp' },
    { href:'/stepwgn-rk-vs-rp.html', label:'ステップワゴン RK・RPの違い', description:'4代目と5代目の標準車を画像、型式、装備で比較する。', image:'/images/cars/stepwgn/gen5-2015.webp' },
    {
      eyebrow: '5TH VS 6TH · GENERATION GUIDE', title: '5代目RP系と6代目の違い', description: 'RP1〜RP5とRP6〜RP8を、外観・サイズ・装備で比較。',
      href: '/stepwgn-rp-vs-rp6.html', cta: '世代の違いを見る', image: '/images/cars/stepwgn/gen6-2022.webp',
    },
    {
      eyebrow: 'RP SERIES · FACELIFT GUIDE',
      title: 'RP系 SPADA 前期・後期の違い',
      description: '2017年9月を境に変わったヘッドライト、グリル、バンパーを統一画像で比較。中古車写真から見分ける要点を確認できます。',
      href: '/stepwgn-rp-zenki-kouki.html',
      cta: '前期・後期を見分ける',
      image: '/images/cars/stepwgn/rp3-spada-post-facelift-v1.png',
    },
  ],
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written.
  seo: {
    title: 'ステップワゴン歴代・型式一覧｜RF・RG・RK・RPの違いと中古車選び | CarVista',
    description: 'ステップワゴン6世代の発売時期・型式を比較。RP1〜5とRP6〜8の違い、わくわくゲート、7人・8人乗り、ガソリンとe:HEV、車庫や中古車の確認点を公式資料で解説。',
  },
  defaultIndex: 5,
  generations,
}
