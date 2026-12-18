// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives in
// src/entries/delica-d5.js.
//
// IMPORTANT, read before editing generations below: Delica D:5 has never
// received a full model change. It launched in January 2007 (CV1W/CV2W/
// CV5W) and has been continuously updated since -- a large November 2009
// change, a genuinely major exterior redesign in 2019 (widely called a
// "ビッグマイナーチェンジ" in the press, not a new generation), and a
// further running update in January 2026 (S-AWC four-wheel control, new
// grille/bumper, 8-inch digital meter). CarVista's two supplied photos
// show the pre-2019 face and the post-2019 face, so the two entries below
// are deliberately labeled "前期"/"後期" (early-type/late-type -- real
// terminology this vehicle's own press and owner community already use,
// e.g. "デリカD:5(前期型)を買うなら") rather than "初代"/"2代目", which
// would misrepresent a single continuously-produced model as two full
// generations.
//
// Sourced facts cross-checked against Mitsubishi Motors' own newsroom/
// spec pages plus independent catalog sources (nextage.jp, spectank.jp) --
// no invented specs.
//
// gen1/gen2 images (2026-08-01, superseded): the ORIGINAL supplied
// source photos had white studio backgrounds and real floor-reflection
// texture near the tires. Eight rounds were spent trying to
// reconstruct a dark CarVista-style background/floor from those white-
// background photos (see git history on this block for the full
// account of what each round got wrong). All of that is now moot: the
// user supplied proper black-studio source photos directly
// (デリカ初代.png / デリカ2代目.png), so gen1-2007/gen2-2019 started as a
// pure format conversion of those -- resized to fit the shared
// 1408x668 canvas by height (no crop; the source's 1.50:1 aspect is
// narrower than the canvas's 2.11:1), letterboxed with the source's
// own edge color, WebP-encoded at a visually-lossless quality. Do not
// resurrect the reconstruction approach below for any future vehicle
// that already has a proper black-studio source photo; it only applies
// when the source has the wrong background and needs one built from
// nothing.
//
// (9, 2026-08-01, reverted same day) Tried brightening the background
// only (measured darker/flatter than VOXY's own; same border-flood-
// fill technique as solio.js/sienta.js, car pixels provably untouched
// -- see that file's comment for the technique writeup). Passed every
// check run at the time (build, DOM, diff-against-original), but real-
// device viewing (an actual phone screenshot, not this session's own
// tooling) showed a visibly smudgy/patchy gray cloud under the car in
// Timeline and Detail -- the flood-fill's conservative "leave it alone
// if unsure" fallback left uneven, disconnected background patches
// unprocessed, and at real viewing size/distance those read as an
// artifact, not a subtle imperfection. Reverted same day, straight
// back to the pure format-conversion file (git commit 307ee5c) -- not
// patched further. **Do not re-attempt background grading on this
// vehicle's images without a real device screenshot in hand to verify
// against; this project's own tooling (in-session browser automation)
// missed exactly this defect twice in a row on this file.** Current
// gen1/gen2 files are, once again, untouched exactly as supplied.
//
// annotations: re-derived (2026-08-01) against the new photos above --
// the car sits smaller and differently centered in frame than the old
// reconstructed images did (real letterboxed photo vs. a canvas the car
// used to fill edge-to-edge), so the old x/y percentages pointed at
// empty background. Verified per-point with a grid overlay + marker dot
// read back against the actual output file, not eyeballed against the
// thumbnail. Label line-break: each label's one natural break point is
// marked with a literal <wbr> (see .annotation-label's word-break:
// keep-all in car-page.css) so the caption wraps at a phrase boundary
// instead of wherever the browser's default CJK char-by-char breaking
// happens to land.
//
// Rounds 1-8 (historical, kept for the reusable lessons only -- the
// technique itself no longer applies to this vehicle's current images):
// (1-3) mask-based background removal (gradient-threshold flood fill +
// "floor crush" override + dilation, tuned three ways) all left visible
// block/patch artifacts -- the mask itself is unavoidably noisy in that
// zone, so filling a noisy mask with flat color always produced blocky
// results regardless of tuning.
// (4) Rebuilt as a fully synthetic ground plane (smooth gradient) below
// a fixed cutoff row instead of classifying real pixels at all -- still
// read as a visible seam because it was perfectly smooth/noise-free
// next to real photo grain above it.
// (5) Added procedurally-generated random noise + a tone curve
// calibrated against SERENA's own real floor profile (brightens toward
// the bottom edge, like a real reflection) -- reduced the defect but a
// full-frame read of the actual output file (not a zoomed crop) still
// showed a faint but real full-width band: the brightening curve had no
// x-dependence, so it lit up evenly all the way to empty space far from
// the car where no reflection should exist -- a "patch" is exactly what
// a geometrically uniform horizontal region reads as at normal size,
// even with locally smooth noise.
// (6, 2026-08-01) Dropped the separate "floor" tone curve and added a
// texture transplant -- but only to the ground-contact zone near the
// tires. Still visibly wrong: measuring row-by-row noise (stddev) in
// the background strips beside the car showed the ENTIRE rest of the
// frame -- not just some narrow seam -- was a perfectly flat, zero-
// noise computed gradient (stddev == 0.00 for ~70% of the image
// height), with grain only in that one small floor patch. A patch of
// texture inside an otherwise glass-smooth synthetic field reads as a
// band regardless of how well the patch itself is blended -- the v6
// writeup's own framing ("nothing for the eye to identify as a
// separate region") was right but applied to the wrong region: the
// floor was never the odd one out, the untouched 70% of flat
// background was. Confirmed by the same check against Serena's own
// reference image (real photo): its background stddev is never 0 at
// any row, rising gradually toward the bottom, matching real sensor
// grain everywhere, not just near the tires.
// (7, 2026-08-01) Added subtle luminance noise across the whole
// background instead of just the floor zone -- fixed the band, but
// direct user feedback against the rendered page caught a new problem:
// noise density that high (touching ~70-77% of the frame) read as a
// pale haze over the entire lower half, working against this brand's
// actual target look (flat black studio, car reads as grounded purely
// by contact shadow -- see VOXY/SERENA). Adding texture was solving
// the wrong problem: this background was never a real photo needing
// grain to blend into, it's a synthetic reconstruction that should
// just commit to being flat.
// (8, 2026-08-01, current) Reset, not iterated-on: every background
// pixel (same per-row-baseline classification as v7, so car body/
// tires/glass stay untouched) is now one flat near-black RGB value --
// the same tone as the frame's own top corners -- with 1-level dither
// only to prevent 8-bit banding, no gradient, no noise. No separate
// floor treatment at all; whatever natural darkening already existed
// right at the tire base (outside the background threshold, so never
// touched by any of these passes) is the only ground-contact cue,
// matching VOXY/SERENA's actual construction. Verified by reading the
// output files directly (solid black, no seam, no haze) after this
// exact failure mode -- v5's x-independent brightening curve -- was
// the diagnosed cause of the original band; re-adding any brightness
// gradient here should be treated as regressing a known-bad approach,
// not a variant worth re-trying.
const generations = [
  {
    numeral: 'I-A',
    era: '前期',
    title: 'CV5W型 前期',
    code: 'DBA-CV5W',
    comparisonCodes: ['CV2W', 'DBA-CV2W', 'CV1W', 'LDA-CV1W'], // 2016年 ROADEST 2WDと改良前ディーゼル：公式諸元の別型式
    startYear: '2007',
    yearRange: '2007–2019',
    period: '2007年〜2019年',
    image: '/images/cars/delica-d5/gen1-2007.webp',
    annotations: [
      { x: 30, y: 63, label: 'クロームスラット基調の<wbr>グリル', dir: 'bottom', labelX: 28 },
      { x: 57, y: 39, label: '直立したキャブオーバー風の<wbr>シルエット', dir: 'top', labelX: 58 },
    ],
    facelift: null,
  },
  {
    // The 2019 redesign is a major facelift of the same D:5 generation,
    // not a second generation.
    numeral: 'I-B',
    era: '後期',
    title: 'CV1W型 後期',
    code: '3DA-CV1W',
    startYear: '2019',
    yearRange: '2019–現在',
    period: '2019年〜現在',
    image: '/images/cars/delica-d5/gen2-2019.webp',
    annotations: [
      { x: 28, y: 70, label: '台形グリルと<wbr>スキッドガーニッシュ', dir: 'bottom', labelX: 26 },
      { x: 40, y: 58, label: 'シャープに切れ上がる<wbr>ヘッドライト', dir: 'top', labelX: 40 },
    ],
    // 2026年1月9日、走行性能を中心とした一部改良を実施(フルモデル
    // チェンジではない)。
    // https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20251218_2.html
    facelift: {
      fromYear: '2019', toYear: '2026',
      note: '2026年の改良では、外観に加えて走行性能・先進装備を中心にアップデート。',
      points: ['四輪制御システム「S-AWC」と4つのドライブモードを追加', '8インチカラー液晶メーターを採用', 'フロントグリル・バンパーを刷新'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'DELICA D:5',
  brand: '三菱', // used only for JSON-LD ("三菱 デリカD:5 CV5W型 前期" etc.)
  maker: 'Mitsubishi', // English, for grouping cards on the Home page (see src/home.js) -- CarVista's first Mitsubishi vehicle
  order: 10, // Home page display order within All Cars -- appended after every existing maker (Toyota/Nissan/Honda) so their relative order is untouched; Mitsubishi becomes a new group after Honda.
  // CarVista Design Identity -- see docs/brand/design-identity.md. Sourced
  // from Mitsubishi's own stated development theme for this vehicle:
  // "ミニバンの優しさ"と"SUVの力強さ"の融合 -- a minivan/SUV hybrid built
  // around real off-road capability (185mm ground clearance, 21.0°
  // approach / 23.0° departure angles) and a square, functional body.
  // Sole member of a new cluster (see docs/brand/design-identity.md) --
  // no other CarVista vehicle competes in the SUV-influenced minivan
  // space, so there's no same-segment collision to check against yet.
  designRole: 'The rugged all-rounder.',
  designIdentity: ['Rugged', 'Functional', 'Adventurous'],
  // Direct opposite of the Rugged/Functional register -- an SUV-minivan
  // built around off-road capability shouldn't read as refined or
  // street-sporty.
  designAvoid: ['Elegant', 'Luxury', 'Refined'],
  // "G" is the current lineup's base grade (vs. P / G-Power Package /
  // LUXFZ-LUDFZ) -- standard, not loaded, matching the Functional
  // register. Diamond White Pearl is a real, sourced Mitsubishi color
  // name (cited as the current model's most popular choice) and matches
  // what both supplied generation photos actually show.
  representativeGrade: 'G',
  representativeColor: 'ダイヤモンドホワイトパール',
  // Hero vignette tint -- a cool graphite/steel lift vs. the base
  // (11,12,14), reading as harder/more industrial than any existing
  // vehicle's own scrim, matching Rugged/Functional.
  heroScrim: '10, 11, 13',
  // Current-generation approx. overall length -- see docs/brand/
  // design-identity.md's "What Reference Length is". Internal production
  // metadata only -- never render this as a spec on the page (the
  // `specs` field below is the real, separately-sourced display data).
  referenceLengthMm: 4790,
  tagline: 'かたちは、時代を語る。',
  // Hero uses the original デリカTOP.png as-is (black), by explicit
  // decision -- its atmospheric studio lighting (fog, floor reflection)
  // reads closer to VOXY/SERENA's own Hero photos than any available
  // white alternative, and a black-to-white paint recolor was tried and
  // rejected (a genuinely black photo has no hidden white diffuse-
  // reflectance data to recover; lifting shadow/midtone luminance
  // posterized into a harsh edge-lit silhouette instead of a clean
  // repaint -- unlike the yellow/beige recolors on Sienta/Solio, which
  // had real color+saturation to remap). This means Hero (black) and
  // the generation photos (white, per representativeColor below) are
  // knowingly NOT the same color -- an accepted exception to this
  // project's color-consistency rule, prioritizing Hero's studio mood
  // over strict color matching for this vehicle specifically. Only
  // cropped/padded to the shared 1408x668 hero canvas; not recolored,
  // background-processed, or zoomed beyond that.
  heroImage: '/images/cars/delica-d5/hero-cv1w-3q.webp',
  generationGuide: {
    title: '1世代を、改良とパワートレインで読む',
    intro: 'DELICA D:5は2007年の登場から同じ5代目を継続しています。ここではフルモデルチェンジではなく、型式・燃料・2019年の大幅改良を分けて整理します。',
    items: [
      { title: '2007年登場｜CV5W', description: '発売時の代表は2.4LガソリンとINVECS-III 6速CVT。角形ボディとクロームスラットの顔が初期型の手がかりです。', meta: 'CV5Wは初期の2.4Lガソリン代表。駆動・年式は車検証で確認。' },
      { title: '2019年｜同一世代の大幅改良', description: 'ダイナミックシールド、縦型マルチLED、8速ATなどを採用した大幅改良。新型という表現は使われましたが、D:5としてのフルモデルチェンジではありません。', meta: '3DA-CV1W・クリーンディーゼル・4WDが代表。' },
    ],
  },
  quickGuide: {
    title: 'デリカD:5中古車は燃料と2019年改良を分けて選ぶ',
    intro: 'CV1Wは2.2Lディーゼル、CV5Wは2.4Lガソリンの型式。CV1Wは2019年改良後だけを意味せず、2013年以降の改良前CV1Wもあります。中古車は型式・燃料・変速機・改良時期を別々に絞ってから現車へ進みます。',
    items: [
      { title: '燃料と変速機', text: '2007年発売時のCV5W・2.4LガソリンはCVT。2018年4月の公式グレード表では2.4Lガソリン4WDはCVT、2.2Lディーゼル4WDは6速AT、2.0Lガソリン2WDも別に設定。2019年2月発売の改良型ディーゼルは8速ATと尿素SCRを採用しました。候補車の燃料に加え、変速機、AdBlue補充の要否、整備記録、購入後の修理見積を比較します。' },
      { title: '顔だけで改良年を決めない', text: '2013年に加わったディーゼルCV1Wと2019年のダイナミックシールド顔は別の境界。例えば2018年式の6速ATディーゼルと2019年改良型の8速ATディーゼルは同じCV1W系でも異なります。初度登録だけで決めず、車検証の型式・燃料欄、販売店の車台番号照会と変速機・装備表を照合します。' },
      { title: '家族の乗降と車庫', text: '3列目を使う人数、スライドドア側の開口、荷物を載せた状態の後方視界を現車で試します。駐車枠の幅と高さ、タイヤ・4WDの整備、保証範囲を支払総額と同じ表に残します。' },
    ],
    links: [
      { href: '/delica-d5-before-after-2019.html', label: '2019年大幅改良の前後を確認' },
      { href: '/used-car-condition-checklist.html', label: '整備・保証を現車で確認' },
    ],
  },
  evolutionNotes: [
    { title: '2013年にCV1Wディーゼルを追加', text: 'CV1Wはディーゼル系の型式であり、「後期の顔」だけを示す記号ではありません。燃料種別と型式を、前後期の呼び方から切り離して確認します。', meta: '外観だけでなく車検証の型式・燃料欄を確認。' },
    { title: 'ガソリンとディーゼルは別軸', text: 'CV5Wの2.4LガソリンとCV1Wのディーゼルは、燃料・変速機・駆動条件が異なります。外観写真だけでパワートレインを断定しません。', meta: '車検証の型式・燃料欄と販売店の車両情報を照合。' },
    { title: '中古車では改良時期を確認', text: '2019年型は顔つきだけでなくディーゼルと8速ATを軸に商品構成が変化。初度登録だけでなく製造時期、型式、装備、車台番号照会を併用します。', meta: '外装交換車や特別仕様車は写真判定を優先しない。' },
  ],
  references: [
    { generations: '2007年発売・5代目', label: '三菱自動車 DELICA D:5の歴史', href: 'https://www.mitsubishi-motors.com/jp/company/history/car/?MID=124' },
    { generations: '2018年改良前の燃料・変速機・駆動仕様', label: '三菱自動車 2018年4月25日 DELICA D:5 一部改良・価格表', href: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2018/20180425_2.html' },
    { generations: '2019年大幅改良', label: '三菱自動車 2019年DELICA D:5発売資料', href: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2019/20190215_1.html' },
    { generations: '現行CV1W主要諸元', label: '三菱自動車 DELICA D:5主要諸元', href: 'https://www.mitsubishi-motors.co.jp/lineup/delica_d5/spec/pdf/delica_d5_spec.pdf' },
  ],
  guides: [
    { href: '/delica-d5-before-after-2019.html', label: '2007年型と2019年大幅改良型の違い', description: '同一世代で大きく変わったフロント、型式、パワートレーンを比較する。', image: '/images/cars/delica-d5/gen2-2019.webp' },
{"href":"/delica-mini-b3-vs-ba.html","label":"デリカミニ初代と新型の違い","title":"デリカミニ初代と新型の違い","description":"代表仕様を固定し、型式・寸法・購入前の確認項目を整理。","image":"/images/cars/delica-mini/ba6a-2025-t-premium.webp"},
  ],
  seo: {
    title: 'デリカD:5の型式・年式｜CV5WとCV1W、2019年改良 | CarVista',
    description: 'デリカD:5は2007年から同一世代。CV5WガソリンとCV1Wディーゼル、2019年の8速AT改良を分け、整備・3列目・車庫を中古車ごとに確認します。',
  },
  defaultIndex: 1,
  generations,
}
