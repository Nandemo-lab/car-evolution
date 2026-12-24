// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives in
// src/entries/spacia.js.
//
// All facts below (periods, model codes) are cross-checked against
// multiple independent sources (goo-net.com, spectank.jp, Japanese
// Wikipedia) -- no invented specs. Spacia has had exactly two full model
// changes (2013->2017, 2017->2023); the current (3rd) generation has NO
// press-confirmed, visually-real minor change as of this writing (2026-08
// coverage describes only speculative/unconfirmed future updates) --
// unlike N-BOX (see src/cars/n-box.js), so this vehicle is modeled as a
// plain 3-generation timeline (初代/2代目/現行モデル), not split into
// 前期/後期. Per explicit project decision: only split a generation into
// 前期/後期 once a real minor change is actually confirmed by an official
// source, never pre-emptively.
//
// Images (2026-08-03): the user supplied 5 source photos (初代/2代目/
// 3代目/4代目/TOP), all final/complete -- no color/lighting/shape edits
// applied. Only 4 are used here (初代/2代目/3代目/TOP as hero); the
// スペーシア4代目.png file is deliberately NOT wired into the site --
// there is no confirmed 4th generation or confirmed minor-change split
// for this vehicle to justify a 4th timeline entry (see the note above).
// It remains in the user's Downloads folder, untouched, in case a future
// confirmed update gives it a real purpose.
//
// gen1-3 car scale (2026-08-04, corrected): an earlier pass claimed
// gen1-3 were already "uniformly scaled," but a real screenshot showed
// gen1/gen2's car noticeably larger than gen3's within the shared
// 1408x668 canvas -- measured directly (brightness-threshold bounding
// box, car is white against a near-black background at every row/
// column) rather than trusting the old claim: gen1/gen2's car bbox
// width was 60-63% of frame vs. gen3's 47%. gen3 (current model) was
// treated as the reference and left untouched; gen1/gen2 were uniformly
// scaled down (0.7517x / 0.7782x respectively -- resize, not a pixel/
// color edit) so their bbox width matches gen3's exactly, then
// re-centered on gen3's own bbox center and padded with each image's
// own sampled background color. Re-verified after: all three now
// measure 662-663px / ~47% bbox width. Annotation x/y below were
// re-derived afterward against the corrected files (grid overlay +
// marker-dot verification against the actual output).
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'MK32S/MK42S型',
    code: 'MK32S/MK42S',
    startYear: '2013',
    yearRange: '2013–2017',
    period: '2013年〜2017年',
    image: '/images/cars/spacia/gen1-2013.webp',
    annotations: [
      { x: 45, y: 62, label: '縦基調のクロームバー<wbr>グリル', dir: 'bottom', labelX: 35 },
      { x: 51, y: 61, label: '丸みを帯びた<wbr>ヘッドライト', dir: 'bottom', labelX: 63 },
    ],
    facelift: null,
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'MK53S型',
    code: 'MK53S',
    startYear: '2017',
    yearRange: '2017–2023',
    period: '2017年〜2023年',
    image: '/images/cars/spacia/gen2-2017.webp',
    annotations: [
      { x: 46, y: 54, label: 'Sマークを囲む<wbr>クロームグリル', dir: 'bottom', labelX: 46 },
      { x: 62, y: 21, label: '水平基調に変わった<wbr>ルーフライン', dir: 'top', labelX: 62 },
    ],
    facelift: null,
  },
  {
    numeral: 'III',
    era: '現行モデル',
    title: 'MK54S / MK94S型',
    code: 'MK54S / MK94S',
    startYear: '2023',
    yearRange: '2023–現在',
    period: '2023年〜現在',
    image: '/images/cars/spacia/gen3-2023.webp',
    annotations: [
      { x: 46, y: 49, label: 'Sマークを大きく掲げる<wbr>クロームグリル', dir: 'bottom', labelX: 35 },
      { x: 56, y: 48, label: 'シャープな造形の<wbr>ヘッドライト', dir: 'bottom', labelX: 65 },
    ],
    facelift: null,
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'SPACIA',
  references: { items: [
    { generations: '3代目・2026年仕様変更', label: 'スズキ 2026年12月21日 乗用スペーシア仕様変更', url: 'https://www.suzuki.co.jp/release/a/2026/1221a/' },
    { generations: '別車種・軽商用', label: 'スズキ 2026年12月21日 スペーシア ベース発売', url: 'https://www.suzuki.co.jp/release/a/2026/1221/' },
    { generations: '初代 MK32S', label: 'スズキ 2013年スペーシア発売資料', url: 'https://www.suzuki.co.jp/release/a/2012/0226/' },
    { generations: '初代 MK42S', label: 'スズキ 2015年5月一部改良資料', url: 'https://www.suzuki.co.jp/release/a/2015/0519/' },
    { generations: '初代・2代目', label: 'スズキ スペーシア100万台達成・歴代整理', url: 'https://www.suzuki.co.jp/release/a/2021/0406/' },
    { generations: '2代目 MK53S', label: 'スズキ 2017年全面改良資料', url: 'https://www.suzuki.co.jp/release/a/2017/1214/' },
    { generations: '3代目 MK54S/MK94S', label: 'スズキ 2023年全面改良資料', url: 'https://www.suzuki.co.jp/release/a/2023/1109/' },
    { generations: '3代目 MK54S/MK94S', label: 'スズキ 車種別環境情報・グレード別車両型式', url: 'https://www.suzuki.co.jp/about/csr/environmental_info/pdf/spacia.pdf' },
  ] },
  brand: 'スズキ', // used only for JSON-LD ("スズキ スペーシア MK94S型" etc.)
  maker: 'Suzuki', // English, for grouping cards on the Home page (see src/home.js) -- joins the existing Suzuki group (ソリオ)
  order: 13, // Home page display order within All Cars -- appended after ソリオ (11) and N-BOX (12) within/after the existing Suzuki group.
  // CarVista Design Identity -- see docs/brand/design-identity.md. Sourced
  // from Suzuki's own stated concept ("わくわく満載！自由に使える安心・
  // 快適スペーシア") and exterior design language ("頑丈で大容量のコンテ
  // ナをモチーフ...工業製品のような角を面取りしたフォルム") -- a robust,
  // container-like, playfully-usable register, genuinely different from
  // N-BOX's own warm/universal family (see docs/brand/design-identity.md
  // for the new "Kei super-height wagon" cluster both vehicles share).
  designRole: 'The playful utility box.',
  designIdentity: ['Playful', 'Sturdy', 'Adventurous'],
  // Direct opposite of Playful/Sturdy/Adventurous, plus N-BOX's own
  // claimed cluster keywords (Friendly/Approachable/Universal) so the two
  // cluster-mates don't collide.
  designAvoid: ['Fragile', 'Formal', 'Universal'],
  // "HYBRID X" is the fuller-equipped mainstream grade (vs. entry-level
  // HYBRID G) -- Suzuki Safety Support and both power slide doors
  // standard, matching this vehicle's "usable, not stripped-down"
  // register.
  representativeGrade: 'HYBRID X',
  // Real, current most-popular Suzuki color (30.3% share per 2026 sales
  // data) -- matches every supplied photo.
  representativeColor: 'ピュアホワイトパール',
  // Hero vignette tint -- a clean, slightly cool lift vs. the base
  // (11,12,14), matching Sturdy/utility rather than N-BOX's warmer tone.
  heroScrim: '11, 13, 14',
  // Current-generation (kei-jidousha regulatory max) overall length --
  // see docs/brand/design-identity.md's "What Reference Length is".
  // Internal production metadata only -- never render this as a spec on
  // the page. Tied with N-BOX at the kei-car legal length ceiling,
  // CarVista's smallest vehicles yet.
  referenceLengthMm: 3395,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/spacia/hero-mk94s-3q.webp',
  generationGuide: {
    open: true,
    title: 'スペーシアの型式・年式一覧｜3世代・5型式を写真で照合',
    intro: '初代MK32S（2013年）から同じ初代のS-エネチャージ採用後MK42S（2015年）へ、2代目MK53S（2017年）、3代目MK94S／MK54S（2023年）へ移ります。2023年のスズキ公式表では標準HYBRID G／Xとカスタムの自然吸気車はMK94S、カスタムXSターボはMK54S。MK54SとMK94Sは別世代という意味ではありません。初度登録年だけでなく、車検証の型式・正式グレードとスズキの年次別資料を照合してください。',
    items: [
      { title: '初代・MK32S/MK42S', description: '丸みのあるランプと縦基調の細いグリルが目印。2015年5月の一部改良後は、S-エネチャージ搭載のMK42Sへ移行しました。', meta: '2013年3月～ MK32S ／2015年改良～ MK42S（どちらも初代）' },
      { title: '2代目・MK53S', description: 'Sマークを囲む太いクロームと、より四角く水平なボディへ変化。標準車の穏やかな顔とカスタムの迫力ある顔は分けて判別します。', meta: '2017年12月～2023年 · MK53S（2代目）' },
      { title: '3代目・MK54S/MK94S', description: 'シャープなランプと大きな中央エンブレムで表情を刷新。後席の使い方を広げるマルチユースフラップも、この世代の実用面の転換点です。', meta: '2023年11月～ · MK94S（自然吸気）／MK54S（ターボ仕様）' },
    ],
  },
  quickGuide: {
    expanded: true,
    expandedItemLimit: 6,
    title: '中古スペーシアは型式と標準車・カスタムを先に確認',
    intro: 'スペーシア同士はMK53SとMK94Sを分け、標準車とカスタムを混同しません。N-BOX JF3との比較は競合車選びの別の判断です。2023年型のマルチユースフラップは標準車HYBRID Xに採用され、HYBRID Gへ一律に広げられません。',
    items: [
      { title: '2026年12月のGリミテッドと後方検知', text: '2026年12月21日発売の一部仕様変更では、標準HYBRID Gリミテッド（2WD 161万2,600円、4WD 175万100円）が追加されました。通常Gとの差は同じ駆動で5万5,000円。左後席電動ドアを標準化し、運転席シートヒーターは2WDに装備。後側方・後退時検知はXアップグレードパッケージ、カスタム・ギア全車が対象で、標準G全車の装備とはしません。車いす移動車の改良発売は2027年1月18日。価格は発表時税込・諸費用別です。' },
      { title: 'スペーシア ベースは2人乗りの別用途', text: '同日発売の新型スペーシア ベースは2人乗り軽商用車で、乗用スペーシアの後席・型式・画像を転用しません。HYBRID ターボの税込希望価格は2WD 197万5,600円、4WD 210万6,500円（CVT、諸費用別）。4人送迎の候補にはせず、荷室ボード2枚と定員を確認します。' },
      { title: '2015年の境界', text: '初代のMK32SとS-エネチャージ採用後のMK42Sは同じ初代。2015年5月の改良はNA車が先行し、ターボ車は同年8月から搭載されました。型式だけでなくエンジンと初度登録時期を照合し、2017年のMK53Sへの世代交代と分けて確認します。' },
      { title: '写真の見分け方', text: '2代目MK53Sは太いクロームと四角い車体、3代目はランプと中央の大きなエンブレムを確認。カスタムの専用グリルを標準車の前後差と混同しません。' },
      { title: '2023年型のグレード差', text: 'スズキの発売資料では後席マルチユースフラップは標準HYBRID XとカスタムHYBRID XS／XSターボに採用。標準HYBRID Gを選ぶ場合は搭載を前提にせず、後席の足元と荷物ストッパーの必要性を家族で試します。電動パーキングと停止保持はHYBRID Xでもセーフティプラスパッケージ装着条件を確認します。' },
      { title: '中古車の照合', text: 'MK53SとMK94Sの候補を型式・グレード・駆動で揃え、左右ドアの電動化、全方位モニター、後席装備を車両ごとの注文書と現車で確認。ベビーカーの積み下ろしと車庫でのスライドドア開閉も試します。' },
    ],
    links: [
      { href: '/spacia-model-code-years.html', label: '5型式の年式・車検証照合一覧へ' },
      { href: '/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html', label: 'MK54SとMK94Sの購入条件を比べる' },
      { href: '/spacia-mk53s-used-check.html', label: 'MK53S中古車の装備確認へ' },
      { href: '/spacia-mk53s-vs-mk94s.html', label: '2代目と3代目を画像で比較' },
      { href: '/compare-n-box-spacia.html', label: '現行N-BOXとスペーシアの選び方を比較' },
    ],
  },
  guides: [
    { href: '/spacia-mk94-standard-vs-custom.html', label: '3代目標準車とカスタム', description: '2023年発売時の外装系列とHYBRID X／XSターボの写真条件を分ける。', image: '/images/cars/spacia/gen3-2023.webp' },
    { href: '/spacia-2013-vs-2023-standard.html', label: '初代と3代目の標準車', description: '間のMK53Sを飛ばして10年の違いを確認。カスタム専用顔は混ぜません。' },
    { href: '/n-box-jf3-used-check.html', label: 'N-BOX 2代目の中古車確認', description: '競合のJF3/JF4は2020年改良を別に確認。MK53Sと左右ドア・後席を同条件で試す。' },
    { href: '/spacia-mk53s-used-check.html', label: '2代目MK53Sの中古車確認', description: '標準・カスタムと電動ドア・安全装備・後席を現車で照合。', image: '/images/cars/spacia/gen2-2017.webp' },
    { href: '/spacia-model-code-years.html', label: 'スペーシアの型式・年式一覧', description: 'MK32S・MK42S・MK53S・MK94Sを世代と改良時期で整理する。', image: '/images/cars/spacia/gen2-2017.webp' },
    { href: '/spacia-mk53s-vs-mk94s.html', label: 'スペーシア MK53S・MK94Sの違い', description: '2代目と3代目の標準スペーシアを画像、型式、装備で比較する。', image: '/images/cars/spacia/gen3-2023.webp' },
  ],
  // 2026-08-04: a homeCardImage override (a very tight recrop) was tried
  // here to fix Home's mini-card reading smaller/different-scale than
  // SOLIO's -- but heroImage itself has since been directly rescaled to
  // match SOLIO's car width/position (see the data-file header comment),
  // making that override stale and doubly-wrong (an extreme close-up,
  // worse than the original mismatch). Removed so Home's mini-card falls
  // back to heroImage like SOLIO's own card does.
  seo: {
    title: 'スペーシアの型式・年式一覧｜3世代・5型式の見分け方 | CarVista',
    description: 'MK32S（2013年）、MK42S（2015年改良）、MK53S（2017年）は2代目、MK54SとMK94S（2023年）は同じ3代目。型式と年式、ターボの違いを写真風制作画像・車検証・公式資料で照合し、中古車選びへ。',
  },
  defaultIndex: 2,
  generations,
}

