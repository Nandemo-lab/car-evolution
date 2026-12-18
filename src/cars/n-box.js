// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives in
// src/entries/n-box.js.
//
// All facts below (periods, model codes, the 2026 minor change) are
// cross-checked against multiple independent sources (Honda's own
// newsroom, Car Watch, nextage.jp/goo-net catalog pages) -- no invented
// specs. N-BOX has had exactly two full model changes (2011->2017,
// 2017->2023) plus a minor change on 2026-07-17 -- see
// https://global.honda/jp/news/2026/4260716-n-box.html . That update did
// NOT change the model code (JF5/JF6 both before and after) and Honda's
// own material limits the front-face redesign to N-BOX CUSTOM. The
// standard N-BOX depicted here therefore remains one continuous third
// generation; the 2026 changes are described in its facelift panel.
//
// Images (2026-08-03): source photos supplied by the user, with the three
// actual generations used for the comparison -- no color/lighting/shape edits
// applied. Each generation photo was uniformly scaled (car-body-width
// normalized across all 4, not a flat per-image ratio -- source photos
// had two different native resolutions/framings) and cropped/padded
// (background-only) onto the shared 1408x668 canvas; see
// docs/architecture/image-integration-checklist.md. The now-unused
// スペーシア4代目.png sibling file for this same supplied batch does NOT
// apply here (that note lives in spacia.js).
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: 'JF1/JF2型',
    code: 'JF1/JF2',
    startYear: '2011',
    yearRange: '2011–2017',
    period: '2011年〜2017年',
    image: '/images/cars/n-box/gen1-2011.webp',
    annotations: [
      { x: 36, y: 57, label: 'クロームバー基調の<wbr>フロントグリル', dir: 'bottom', labelX: 34 },
      { x: 60, y: 23, label: '角型シルエットの<wbr>背の高いボディ', dir: 'top', labelX: 60 },
    ],
    facelift: null,
  },
  {
    numeral: 'II',
    era: '2代目',
    title: 'JF3/JF4型',
    code: 'JF3/JF4',
    startYear: '2017',
    yearRange: '2017–2023',
    period: '2017年〜2023年',
    image: '/images/cars/n-box/gen2-2017.webp',
    annotations: [
      { x: 33, y: 58, label: '厚みを増した<wbr>クロームグリル', dir: 'bottom', labelX: 31 },
      { x: 63, y: 22, label: 'より水平基調になった<wbr>ルーフライン', dir: 'top', labelX: 63 },
    ],
    facelift: null,
  },
  {
    numeral: 'III',
    era: '現行モデル',
    title: 'JF5/JF6型',
    code: 'JF5/JF6',
    startYear: '2023',
    yearRange: '2023–現在',
    period: '2023年〜現在',
    image: '/images/cars/n-box/gen3-2023.webp',
    annotations: [
      { x: 48, y: 61, label: '人の瞳を想起させる<wbr>丸型LEDヘッドライト', dir: 'bottom', labelX: 48 },
      { x: 32, y: 66, label: '丸穴デザインの<wbr>フロントグリル', dir: 'bottom', labelX: 30 },
    ],
    // 2026年7月17日の変更はフルモデルチェンジではなく一部改良。
    // JF5/JF6型の3代目として継続する。
    facelift: {
      fromYear: '2023', toYear: '2026',
      note: '2026年の一部改良では、各タイプの個性を高める外装・仕様変更を実施。',
      points: ['N-BOX CUSTOMのフロントフェイスを刷新', 'N-BOX JOYに特別仕様車「BLACK STYLE」を設定', '外装クリア材を変更しボディーの艶感を向上'],
    },
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'N-BOX',
  references: { items: [
    { generations: '初代 JF1/JF2', label: 'Honda 2011年N-BOX発売資料', url: 'https://global.honda/jp/news/2011/4111130-nbox.html' },
    { generations: '初代 JF1/JF2', label: 'Honda初代N-BOX公式諸元（JF1がFF・JF2が4WD）', url: 'https://www.honda.co.jp/auto-archive/nbox/2012/webcatalog/ecology/' },
    { generations: '初代 JF1/JF2・2015年改良', label: 'Honda 2015年モデル装備表（後席スライドはタイプ別オプション）', url: 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/equipment/' },
    { generations: '2代目 JF3/JF4', label: 'Honda 2017年N-BOX発売資料', url: 'https://global.honda/jp/news/2017/4170831-n-box.html' },
    { generations: '2代目 JF3/JF4・2020年改良', label: 'Honda 2020年N-BOX改良資料（パーキングセンサー追加）', url: 'https://global.honda/jp/news/2020/4201224-n-box.html' },
    { generations: '2代目 JF3/JF4', label: 'Honda 2代目N-BOX公式諸元（JF3がFF・JF4が4WD）', url: 'https://www.honda.co.jp/auto-archive/nbox/2019/common/pdf/nbox_spec_list.pdf#page=1' },
    { generations: '3代目 JF5/JF6', label: 'Honda 2023年N-BOX発売資料', url: 'https://global.honda/jp/news/2023/4231005-n-box.html' },
    { generations: '3代目 JF5/JF6', label: 'Honda 2023年N-BOX公式諸元（JF5がFF・JF6が4WD）', url: 'https://www.honda.co.jp/factbook/auto/nbox/202310/4231005-n-box.pdf#page=37' },
    { generations: '3代目 JF5/JF6・2026年改良', label: 'Honda 2026年N-BOXマイナーモデルチェンジ資料', url: 'https://global.honda/jp/news/2026/4260716-n-box.html' },
    { generations: '全世代', label: 'Honda N-BOX累計販売台数・世代整理', url: 'https://global.honda/jp/news/2024/4240111.html' },
  ] },
  brand: 'ホンダ', // used only for JSON-LD ("ホンダ N-BOX JF5/JF6型 後期" etc.)
  maker: 'Honda', // English, for grouping cards on the Home page (see src/home.js) -- joins the existing Honda group (STEPWGN/FREED)
  order: 12, // Home page display order within All Cars -- appended after FREED (8) within the existing Honda group.
  // CarVista Design Identity -- see docs/brand/design-identity.md. Sourced
  // from Honda's own N-BOX design interview and 3rd-gen grand concept
  // ("ハッピー・リズム・ボックス", theme "みんなのN"): "男性的でも女性的
  // でもない...愛嬌がありながら、でも凛々しい...水平基調のデザインが乗る
  // 人すべてをやさしく包む一体感" -- a warm, universally-approachable
  // register, not a sharp or sporty one.
  // First member of a new "Kei super-height wagon" cluster alongside
  // Spacia (see docs/brand/design-identity.md) -- N-BOX and Spacia are
  // real-world direct rivals (Japan's two best-selling kei tall wagons),
  // so their keyword families must genuinely differ, same discipline as
  // NOAH/VOXY.
  designRole: 'The everyone\'s kei car.',
  designIdentity: ['Friendly', 'Approachable', 'Universal'],
  // Direct opposite of Friendly/Approachable/Universal, plus Spacia's own
  // claimed register (Playful/Sturdy/Adventurous, container-motif/
  // industrial) so the two cluster-mates don't blur together.
  designAvoid: ['Aggressive', 'Industrial', 'Exclusive'],
  // The third-generation 2023 standard N-BOX no longer uses the former
  // G/L/EX grade names. The supplied representative image predates the
  // 2026 exterior refresh; do not present it as the current facelift.
  representativeGrade: '3代目は2023年発売時の標準N-BOX・FF代表',
  // Real, current-generation (JF5/JF6) Honda color name -- sourced as a
  // "beautiful white shining like sunlight" register, reinforcing the
  // Friendly/warm identity above and matching every supplied photo.
  representativeColor: 'プレミアムサンライトホワイト・パール',
  // Hero vignette tint -- a warm, soft lift vs. the base (11,12,14),
  // matching Friendly/Approachable rather than any harder/industrial
  // register.
  heroScrim: '14, 13, 11',
  // Current-generation (kei-jidousha regulatory max) overall length --
  // see docs/brand/design-identity.md's "What Reference Length is".
  // Internal production metadata only -- never render this as a spec on
  // the page. CarVista's smallest vehicle yet, tied with Spacia (both at
  // the kei-car legal length ceiling), visibly smaller in frame than
  // even ソリオ (3,810mm).
  referenceLengthMm: 3395,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/n-box/hero-jf5-3q.webp',
  generationGuide: {
    title: 'N-BOX歴代3世代｜JF1・JF3・JF5と各4WD型式の見分け方',
    intro: 'JFはN-BOXの世代や駆動方式を確認する型式記号です。初代は2011年発売のJF1（FF）・JF2（4WD）、2代目は2017年発売のJF3（FF）・JF4（4WD）、3代目は2023年発売のJF5（FF）・JF6（4WD）です。各世代の2型式は別の世代ではなく駆動方式の違いです。2015年、2020年、2026年の改良は型式の数字だけでは判別できません。掲載する3代目画像は2023年発売時の標準車代表で、2026年7月改良後のフロントロアグリルのメッキ加飾は描いていません。中古車では車検証と製造時期・グレード・実際の装備を照合してください。',
    items: [
      { title: '初代', description: '細いグリルと、背の高い箱型シルエットが入口。', meta: '2011年〜2017年 · JF1 / JF2' },
      { title: '2代目', description: 'ライトとグリルの横方向のつながりがより明確。', meta: '2017年〜2023年 · JF3 / JF4' },
      { title: '3代目', description: '丸型LEDヘッドライトと丸穴グリルが標準車の目印。', meta: '2023年〜現在 · JF5 / JF6' },
    ],
  },
  quickGuide: {
    title: '中古N-BOXの選び方｜型式確認から現車・支払総額の比較へ',
    intro: 'JF1とJF3の違いは2011年発売の初代と2017年発売の2代目の世代差です。JF1とJF2の違いは同じ初代のFF／4WD。JF5は2023年発売の3代目。JF1とJF2、JF3とJF4、JF5とJF6は各世代のFF／4WDの違いです。型式が分かっても、改良時期・グレード・安全装備までは確定しません。中古候補は販売書面と現車を照合してください。購入判断は①車検証で世代・FF／4WDを確定、②後席・電動ドア・安全装備を実車で確認、③支払総額にまだ含まれていない整備・保証費だけを加算、の順です。価格表の安さだけで世代を決めず、同じ使用期間・必要装備で比較します。',
    items: [
      { title: '初代JF1/JF2｜2015年2月', text: '標準車のフロント意匠が変更。スライドリアシートはタイプ別メーカーオプションで、後期型なら必ず装着とは言えません。型式・グレードと装備表を読み、後席を実際に動かしてから荷室と乗降を判断。CustomやModulo X（モデューロX）の専用外装を標準車の前後期の証拠にせず、正式グレードと製造時期を確認します。' },
      { title: '2代目JF3/JF4｜安全装備と2020年改良', text: '2017年発売時のHonda SENSINGは一部タイプで非装着仕様も選べました。JF3/JF4やグレード名だけで装着を決めず、個体の装備票と作動状態を販売店に確認します。2020年12月改良で追加されたパーキングセンサーも2017年車に遡って付いているとは扱いません。標準車／Custom、NA／ターボ、駆動方式を固定し、電動ドア、タイヤ、車検残と保証を個体別に比べてください。' },
      { title: '3代目JF5/JF6｜2026年改良', text: '2023年発売時と2026年7月改良後の標準車では下部加飾が異なり、掲載画像は発売時代表。後席を動かしてベビーカーと乗降を試し、NA／ターボ、装備、納車整備と下取り手取りを同条件で比較します。' },
    ],
    links: [
      { href: '/n-box-jf1-vs-jf3.html', label: 'JF1とJF3の違い｜初代・2代目を比較' },
      { href: '/n-box-jf1-zenki-kouki.html', label: 'JF1/JF2の前期・後期｜標準車の2015年改良' },
      { href: '/n-box-model-code-years.html', label: 'JF1〜JF6の型式と年式を一覧で確認' },
      { href: '/used-car-estimate-repair-warranty-total.html', label: '候補が決まったら整備・保証込みの支払額を比較' },
      { href: '/compare-n-box-spacia.html', label: '現行N-BOXとスペーシアを比較' },
    ],
  },
  comparisonFollowups: [
    { href: '/n-box-model-code-years.html', label: 'JF1〜JF6の型式と年式を一覧で確認' },
    { href: '/used-car-estimate-repair-warranty-total.html', label: '候補が決まったら整備・保証込みの支払額を比較' },
  ],
  guides: [
    { href: '/nbox-jf5-standard-vs-custom.html', label: 'JF5標準車とCustomの外観', description: '2023年発売時の丸穴グリルと横一文字ライトを、装備・年次と分けて比較。', image: '/images/cars/n-box/gen3-2023.webp' },
    { href: '/n-box-jf1-used-check.html', label: '初代JF1/JF2の中古車確認', description: '2015年改良前後、後席スライドの装着と電動ドアの動作を現車・装備表で確かめる。', image: '/images/cars/n-box/gen1-2011.webp' },
    { href: '/nbox-jf5-na-vs-turbo-choice.html', label: 'JF5自然吸気とターボの選び方', description: '標準車とCustom、駆動方式、ドア装備を分けて確認。', image: '/images/cars/n-box/gen3-2023.webp' },
    { href: '/n-box-jf3-used-check.html', label: '2代目JF3/JF4の中古車確認', description: '2020年改良、標準車とCustom、後席・保証を対象車ごとに確認。' },
    { href: '/n-box-model-code-years.html', label: 'N-BOXの型式・年式一覧', description: 'JF1〜JF6で世代とFF／4WDを確認し、改良やグレードとの違いを整理する。', image: '/images/cars/n-box/gen3-2023.webp' },
    { href: '/n-box-jf1-zenki-kouki.html', label: 'JF1/JF2 前期・後期の違い', description: '2015年2月改良前後を標準N-BOX同士で比較する。', image: '/images/cars/n-box/jf1-2015-post-facelift-v1.png' },
    { href:'/n-box-jf1-vs-jf3.html', label:'N-BOX JF1・JF3の違い', description:'初代と2代目の標準N-BOXを画像、型式、装備で比較する。', image:'/images/cars/n-box/gen2-2017.webp' },
    { href: '/n-box-jf3-vs-jf5.html', label: 'N-BOX JF3とJF5の違い', description: '標準車の2代目と3代目を画像・型式・装備で比較する。', image: '/images/cars/n-box/gen3-2023.webp' },
    { href: '/n-box-jf5-used-check.html', label: '3代目JF5/JF6の中古車確認', description: '標準車のFF・4WD、後席と電動ドア、整備・保証から支払総額まで個体別に照合する。', image: '/images/cars/n-box/gen3-2023.webp' },
    { href: '/n-box-jf3-zenki-kouki.html', label: 'N-BOX 2代目（JF3/JF4）前期・後期の違い', description: '2020年12月の変更をCustomの統一画像で見分ける。' },
    { href: '/compare-n-box-spacia.html', label: 'N-BOX・SPACIAの違い', description: '現行の軽スーパーハイトワゴンを同じ視点で比べる。' },
  ],
  // User-supplied TOP composition (2026-08-07): low, front-emphasised
  // three-quarter view used only on discovery cards. The vehicle page Hero
  // and same-condition generation images remain unchanged.
  homeCardImage: '/images/cars/n-box/home-card.webp',
  seo: {
    title: 'N-BOX歴代比較｜JF1とJF3の違い・JF5、前期後期と中古車選び | CarVista',
    description: 'JF1は2011年発売の初代、JF3は2017年発売の2代目。JF1/JF2の2015年改良、JF3/JF4の2020年改良、JF5/JF6の2026年改良を画像と型式で比較。FF/4WD・装備確認から整備と保証込みの中古車支払額へ。',
  },
  defaultIndex: 2,
  generations,
}

