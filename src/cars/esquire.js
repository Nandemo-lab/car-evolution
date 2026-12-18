// Pure data. No imports, no logic, no DOM -- this file describes one
// vehicle and nothing else. All rendering/interaction lives in
// src/car-page.js; the bootstrap that wires this data into it lives
// in src/entries/esquire.js.
//
// All published facts below are checked against the Toyota sources in
// `references`. ESQUIRE is CarVista's first single-generation vehicle:
// launched 2014-10-29 and listed by Toyota through 2021-12 without a
// full model change. It shares its
// platform and model-code family with VOXY/NOAH's own 80系
// (ZRR80G/ZRR85G) -- a third sibling on the same body-in-white, same
// pattern as the NOAH/VOXY twin pair already established elsewhere on
// this site.
//
// era is '初代' (first generation), not '現行モデル' -- unlike every
// other vehicle here, ESQUIRE is discontinued, so it is NOT an
// ongoing/current model; do not relabel this "current" later.
//
// The old 2014 artwork depicts the 2017 front fascia. Keep its binary
// in the approved inventory, but do not show it as the launch model.
const generations = [
  {
    numeral: 'I',
    era: '初代',
    title: '80系',
    code: 'ZRR80G / ZRR85G / ZWR80G',
    startYear: '2014',
    yearRange: '2014–2021',
    period: '2014年〜2021年',
    image: null,
    annotations: [],
    // 2017年7月3日改良: グリル幅を拡大しコンセプトモチーフ（中世
    // ヨーロッパの従騎士の盾）をより具現化。ヘッドライトユニットを
    // 縮小し、メッキ装飾をヘッドライト下からグリル横まで拡大。
    // https://gazoo.com/car/point/salespoint/17/07/03_4/
    facelift: {
      fromYear: '2014', toYear: '2017',
      points: ['フロントグリルの幅を拡大し盾のモチーフを強調', 'メッキ装飾をヘッドライト下からグリル横まで拡大', '縦基調のラインで立体感のあるデザインに変更'],
    },
  },
]

export default {
  references: { items: [
    { generations: '80系・発売時', label: 'トヨタ 2014年エスクァイア発売資料', url: 'https://global.toyota/jp/newsroom/toyota/21796684.html' },
    { generations: '80系・2017年改良', label: 'トヨタ 2017年マイナーチェンジ資料', url: 'https://global.toyota/jp/newsroom/toyota/21823080.html' },
    { generations: '販売期間', label: 'トヨタ認定中古車 エスクァイア歴代モデル', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-ESQUIRE/' },
  ] },
  eyebrow: 'CARVISTA',
  vehicleName: 'ESQUIRE',
  brand: 'トヨタ', // used only for JSON-LD ("トヨタ ESQUIRE 80系" etc.)
  maker: 'Toyota', // English, for grouping cards on the Home page (see src/home.js) -- CSS uppercases it for display
  order: 5, // Home page display order within All Cars -- lower shows first. Placed right after NOAH/VOXY (3/4): ESQUIRE is their premium derivative, not an unrelated Toyota, so it reads as that family's third member, not a random addition to the list.
  // CarVista Design Identity -- see docs/brand/design-identity.md. The
  // standing reference for Hero copy, annotation vocabulary, and SEO
  // tone for this vehicle; check new copy against these words before
  // writing it, don't invent tone per-page.
  //
  // ESQUIRE's own official concept is "新上級コンパクトキャブワゴン"
  // (a new upscale compact cab-wagon), pursuing 高級感/上質感
  // (luxury/refined feel) -- explicitly contrasted against VOXY's
  // "スポーティ・先進的" (sporty/advanced) and positioned as the third,
  // upscale-focused sibling alongside VOXY/NOAH on the same platform.
  // https://gazoo.com/car/point/guide/15/02/09_6/ ,
  // https://www.suv-land.jp/related_topic/240/
  designRole: 'The refined compact.',
  designIdentity: ['Refined', 'Elegant', 'Polished'],
  // Words this vehicle's copy must not reach for -- Aggressive/Sporty
  // are VOXY's own claimed register within the same Mainstream cluster
  // (see below), and directly contradict a "refined/elegant" vehicle;
  // Utilitarian would undercut the entire upscale concept the real
  // vehicle was built around.
  designAvoid: ['Aggressive', 'Sporty', 'Utilitarian'],
  // Fixed across the (single) generation's image -- see
  // docs/brand/design-identity.md. "Gi" is ESQUIRE's premium-tier
  // grade (vs. the base "Xi"); a documented special package on this
  // grade is literally named "Gi プレミアムパッケージ ブラックテーラード"
  // (Gi Premium Package Black Tailored) -- both the grade and the
  // "Tailored" naming reinforce Refined/Elegant/Polished directly, and
  // match the black paint of the supplied photos.
  representativeGrade: 'Gi',
  representativeColor: 'Black',
  // Hero vignette tint (see .hero-vignette in car-page.css) -- a
  // whisper cool/silvery lift vs. the neutral base (11,12,14), reading
  // as "polished chrome" rather than any other vehicle's register
  // (distinct from Alphard's warm bronze, Vellfire's magenta-cool).
  heroScrim: '13, 13, 15',
  // Same platform/length as VOXY/NOAH (see the platform note above) --
  // see docs/brand/design-identity.md's "What Reference Length is".
  // Internal production metadata only -- never render this as a spec
  // on the page.
  referenceLengthMm: 4695,
  tagline: 'かたちは、時代を語る。',
  heroImage: '/images/cars/esquire/hero-gen1-3q.webp',
  generationGuide: {
    title: 'ESQUIREは「何代目」より、2017年7月改良の前後を確認する',
    intro: 'ESQUIREは2014年から2021年まで1世代のみです。中古車を見分けるときは、世代番号ではなく2017年7月3日のマイナーチェンジ、Xi／Gi、ガソリン／ハイブリッドを分けて確認します。',
    items: [
      {
        title: '80系・2014年発売時',
        description: '2014年発売時はアンダーグリルまで続くT字構えの縦桟と、大きな灯体が特徴。2017年はグリル幅を拡大し、中央を太くしためっきバーと薄型LEDランプに変更しました。型式だけで前後期を確定できません。',
        meta: 'ZRR80G / ZRR85G / ZWR80G・2014年10月発売',
      },
    ],
  },
  quickGuide: {
    title: 'エスクァイアは前後期・定員・動力を別々に確認',
    intro: 'エスクァイアは2014年10月29日発売の80系1世代（2014〜2021年）。後期の発売日は2017年7月3日で、別世代への変更ではありません。ガソリンのZRR80G・ZRR85G、ハイブリッドのZWR80Gはいずれも同じ世代なので、初度登録が2017年の中古車は顔・車検証・装備表を合わせて判別します。',
    items: [
      { title: '7人と8人', text: 'ガソリンXiの8人乗りは2列目中央席を使い、7人乗りはキャプテンシートと最大810mmスライドの発売時仕様です。家族のチャイルドシートと3列目乗降を実車で試し、車検証の定員と一致させます。' },
      { title: '後期は2017年7月3日から｜前期との確認順', text: '前後期で灯火・グリルの造形が変わります。改良時に設定されたGi Premium Packageは装備を区別し、後期というだけで同じ機能が備わると判断しません。2014年・2017年の公式発表（下の出典）で顔の変化を確かめ、販売車の年式・グレード・部品交換記録を照合します。' },
      { title: '売却を含む支払総額', text: '同時期のノア・ヴォクシーと比べる際は、定員・動力・駆動を揃え、車検残・保証・納車整備・下取り手取りを別欄にします。JC08発売時燃費と後年のWLTC値をそのまま費用差に換算しません。' },
    ],
    links: [
      { href: '/esquire-2014-xi-seven-eight-seats.html', label: 'Xiの7人・8人を比較' },
      { href: '/esquire-2014-vs-2017-face-premium.html', label: '2017年改良の前後を確認' },
    ],
  },
  evolutionNotes: [
    {
      title: '2017年7月：薄型LEDランプとグリル意匠を変更',
      text: 'トヨタ公式発表ではBi-Beam LEDヘッドランプ、面発光LEDクリアランスランプ、横幅を広げ中央を太くしためっきグリル、縦基調を加えたバックドアガーニッシュを明示。中古写真では前面だけでなく後面と内装を揃え、交換部品も確認します。',
      meta: '新設定のGi “Premium Package”は専用表皮・LEDコーナーリングランプ・自動防眩ミラー。全車共通の改良装備にはしません。',
    },
    {
      title: '中古車確認：兄弟車・グレード・パワートレーンを分ける',
      text: '2014年発売時の2.0LガソリンXi・2WDは7人と8人を設定し、7人車の2列目キャプテンシートは最大810mmスライド。ハイブリッドXiは7人設定です。写真で絞った後、車検証の定員・型式と2列目中央席、3列目格納操作を現車で確かめます。',
      meta: '2014年のハイブリッド23.8km/Lとガソリン16.0km/LはJC08モードの発売資料値。後年のWLTC値や実燃費と混ぜません。',
    },
  ],
  guides: [
    { href: '/compare-voxy-noah-esquire.html', label: 'VOXY・NOAH・ESQUIREの違い', description: '兄弟車の位置づけとフロントマスクを、世代条件を明示して比較する。', image: '/images/cars/esquire/compare-standard-v1.png' },
    { href: '/esquire-2014-vs-2017-face-premium.html', label: '2014年と2017年改良の顔', description: '発売時の前面と改良後のランプ・グリル、Gi Premium Packageの装備を分ける。' },
    { href: '/esquire-2014-xi-seven-eight-seats.html', label: 'Xiの7人と8人を選ぶ', description: '2014年ガソリンXi・2WDの2列目と荷室、当時の価格差を同条件で確認。' },
    { href: '/noah-80-zenki-kouki.html', label: '同時期のノア80系前期・後期', description: '2017年7月の改良で兄弟車のランプとグリルがどう変わったかを見る。' },
  ],
  // Drives <title>/description/canonical/OGP/Twitter -- see the
  // seo-inject plugin in vite.config.js. Nothing else in this page's
  // <head> is hand-written. Keep this Japanese, matching every other
  // CarVista vehicle page and the Japanese search intent for this model.
  seo: {
    title: 'エスクァイアは1世代｜80系の2017年改良と見分け方 | CarVista',
    description: 'エスクァイアは2014〜2021年の1世代。2017年改良とXiのガソリン7・8人／HEV7人を分け、後席・保証・支払総額を中古個体で確認します。',
  },
  defaultIndex: 0,
  generations,
}
