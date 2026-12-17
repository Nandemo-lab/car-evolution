const generations = [
  {
    numeral: 'I', era: '初代', title: '10系', code: 'NHW10 / NHW11',
    startYear: '1997', yearRange: '1997–2003', period: '1997年12月〜2003年8月',
    image: '/images/cars/prius/gen1-1997-nhw10.png',
    annotations: [
      { x: 36, y: 50, label: '独立したトランクを持つ<wbr>4ドアセダン', dir: 'top', labelX: 55 },
      { x: 34, y: 65, label: '小さなグリルと<wbr>丸いヘッドランプ', dir: 'bottom', labelX: 27 },
    ],
    facelift: { fromYear: '1997', toYear: '2000', note: '2000年5月に内外装とハイブリッドシステムを改良。', points: ['フロント・リヤの意匠を変更', '型式をNHW11へ変更', '海外販売を開始'] },
  },
  {
    numeral: 'II', era: '2代目', title: '20系', code: 'NHW20',
    startYear: '2003', yearRange: '2003–2011', period: '2003年9月〜2011年12月',
    image: '/images/cars/prius/gen2-2003-nhw20.png',
    annotations: [
      { x: 57, y: 30, label: 'ルーフ頂点を後方へ置く<wbr>トライアングルシルエット', dir: 'top', labelX: 61 },
      { x: 38, y: 62, label: 'セダンから進化した<wbr>5ドアリフトバック', dir: 'bottom', labelX: 32 },
    ],
    facelift: { fromYear: '2003', toYear: '2005', points: ['ヘッドランプとテールランプの意匠を変更', 'フロントグリルとバンパーを改良', '内装色・装備を見直し'] },
  },
  {
    numeral: 'III', era: '3代目', title: '30系', code: 'ZVW30', comparisonCodes: ['ZVW35'],
    startYear: '2009', yearRange: '2009–2015', period: '2009年5月〜2015年12月',
    image: '/images/cars/prius/gen3-2009-zvw30.png',
    annotations: [
      { x: 55, y: 30, label: '先代を磨いた<wbr>低空気抵抗シルエット', dir: 'top', labelX: 60 },
      { x: 34, y: 59, label: '鋭いランプと<wbr>台形ロアグリル', dir: 'bottom', labelX: 28 },
    ],
    facelift: { fromYear: '2009', toYear: '2011', points: ['ヘッドランプとフロントバンパーを刷新', 'テールランプの意匠を変更', 'ボディ剛性と乗り心地を改良'] },
  },
  {
    numeral: 'IV', era: '4代目', title: '50系', code: 'ZVW50 / ZVW51 / ZVW55', comparisonCodes: ['ZVW52'],
    startYear: '2015', yearRange: '2015–2023', period: '2015年12月〜2023年1月',
    image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png',
    annotations: [
      { x: 53, y: 31, label: 'TNGAが生んだ<wbr>低重心プロポーション', dir: 'top', labelX: 60 },
      { x: 40, y: 55, label: '縦へ伸びる<wbr>稲妻形ヘッドランプ', dir: 'bottom', labelX: 31 },
    ],
    facelift: { fromYear: '2015', toYear: '2018', note: '掲載Assetは2015年発売時の前期型。後期型との詳細比較は別Asset案件です。', points: ['前後ランプの造形を親しみやすい意匠へ変更', 'フロントバンパーを刷新', 'Toyota Safety Senseを全車標準化'] },
  },
  {
    numeral: 'V', era: '現行モデル', title: '60系', code: 'MXWH60 / MXWH61 / MXWH65 / ZVW60 / ZVW65',
    startYear: '2023', yearRange: '2023–現在', period: '2023年1月〜現在',
    image: '/images/cars/prius/gen5-2023-mxwh60.png',
    annotations: [
      { x: 55, y: 30, label: 'さらに低く長くなった<wbr>モノフォルム', dir: 'top', labelX: 61 },
      { x: 37, y: 54, label: '低い前面と<wbr>薄い灯火の構図', dir: 'bottom', labelX: 29 },
    ],
  },
]

export default {
  eyebrow: 'CARVISTA',
  vehicleName: 'PRIUS',
  references: { checkedAt: '2026年11月28日', items: [
    { generations: '歴代10〜60系', label: 'Toyota公式 プリウス車種ギャラリー', url: 'https://global.toyota/jp/mobility/toyota-brand/gallery/prius.html' },
    { generations: '50系・2015年発売', label: 'Toyota公式 50系発売資料', url: 'https://global.toyota/jp/detail/10418906' },
    { generations: '50系・2018年改良', label: 'Toyota公式 2018年マイナーチェンジ資料', url: 'https://global.toyota/jp/newsroom/toyota/25674138.html' },
    { generations: '60系・2023年発売', label: 'Toyota公式 60系HEV発売資料', url: 'https://global.toyota/jp/newsroom/toyota/38482486.html' },
    { generations: '60系・2025年7月仕様', label: 'Toyota公式 2025年7月主要諸元表（車両型式・動力）', url: 'https://toyota.jp/pages/contents/prius/005_p_001/pdf/prius_spec_202507.pdf#page=1' },
  ] },
  brand: 'トヨタ',
  maker: 'Toyota',
  order: 5,
  designRole: 'The hybrid pioneer.',
  designIdentity: ['Innovative', 'Aerodynamic', 'Progressive'],
  designAvoid: ['SUV-like', 'Retro', 'Ornate'],
  representativeGrade: '各世代の通常販売HEV代表仕様',
  representativeColor: 'Toyota公式で確認したライトニュートラル系純正色',
  heroScrim: '10, 13, 15',
  referenceLengthMm: 4600,
  tagline: '先駆けは、かたちを変え続ける。',
  heroImage: '/images/cars/prius/gen5-2023-mxwh60.png',
  homeCardImage: null,
  generationGuide: {
    title: '10・20・30・50・60系を見分ける代表ポイント',
    intro: '掲載の60系制作画像は外観の照合資料が不足しており、灯火内構造・MXWH60型式・Zグレードを証明しません。実車のハンマーヘッド意匠は2023年のToyota公式写真で確認してください。プリウスの歴代モデルは、初代10系だけが独立トランクの4ドアセダンです。2代目以降はトライアングルシルエットの5ドアへ移行し、30系、低重心の50系、さらに低くワイドな60系へ進化しました。まず外観で世代を絞り、販売期間と車検証の型式で確定します。',
    items: [
      { title: '10系', description: '独立したトランクと丸いキャビンを持つ、唯一の4ドアセダン。', meta: '1997年〜2003年 · NHW10 / NHW11' },
      { title: '20系', description: 'トライアングルシルエットを初採用した5ドア。2009年以降はEXとして継続しました。', meta: '2003年〜2011年 · NHW20' },
      { title: '30系', description: '先代の輪郭を鋭く整え、台形の大きな下部開口を採用。', meta: '2009年〜2015年 · ZVW30' },
      { title: '50系', description: 'TNGAによる低重心ボディ。前期は縦へ伸びる稲妻形ランプで判別。', meta: '2015年〜2023年 · ZVW50 / ZVW51 / ZVW55' },
      { title: '60系', description: '低く長いモノフォルムと、薄いハンマーヘッドランプを採用。', meta: '2023年〜現在 · MXWH60 / MXWH65 / ZVW60 / ZVW65' },
    ],
  },
  quickGuide: {
    title: '30系・50系・60系の違いを見落とさない',
    intro: '写真で世代を絞り、車検証の型式と改良時期で確定します。60系の2023年発売時はHEVが1月、PHEVが3月で、同じ顔でも駆動方式と充電環境を別に検討します。',
    items: [
      { title: '30系', text: 'ZVW30。2011年12月の改良で前後ランプとバンパーが変化。前後期は同じ世代です。' },
      { title: '50系｜2018年12月の境界', text: 'ZVW50／51／55。改良でランプなどの意匠が変わり、Toyota Safety Senseが全車標準に。写真だけで前後期を決めず、運転支援の採否、駆動用電池の診断・保証、整備記録と支払総額を車両ごとに比べます。' },
      { title: '60系｜HEVとPHEVを分ける', text: '2023年発売時のHEVは1月、PHEVは3月に登場し、PHEVはZグレードに設定。薄いハンマーヘッドランプだけでは動力を見分けられません。2025年7月のトヨタ主要諸元表では2WDのMXWH60は2.0L HEV、ZVW60は1.8L HEV、MXWH61は2.0L PHEVです。3型式は同じ60系で、型式の差を世代や改良の差とみなしません。実車は発売・改良時期、型式、グレード、充電口、装備表を照合し、自宅・外出先の充電可否と支払総額を比べます。' },
    ],
    links: [
      { href: '/prius-60-hev-vs-phev-choice.html', label: '60系HEVとPHEVの充電・購入条件を比較' },
      { href: '/prius-30-vs-50.html', label: '30系と50系の世代比較' },
      { href: '/prius-30-50-used-check.html', label: '30系・50系の中古車確認順' },
      { href: '/prius-50-vs-60.html', label: '50系と60系の世代比較' },
      { href: '/prius-60-hev-vs-phev-choice.html', label: '60系HEVとPHEVの充電条件を比較' },
    ],
  },
  evolutionNotes: [
    { title: '初代・10系', text: '量産ハイブリッド乗用車として登場。独立トランクの4ドアセダンで、電動化を日常の車へ持ち込みました。', meta: '1997年 · THS' },
    { title: '2代目・20系', text: '5ドアへ転換し、空力を意識したトライアングルシルエットを確立。室内と荷室の使い勝手も広げました。', meta: '2003年 · THS II' },
    { title: '3代目・30系', text: 'シルエットを継承しつつ1.8L化。ハイブリッド専用車としての効率と実用性を磨きました。', meta: '2009年 · 1.8L hybrid' },
    { title: '4代目・50系', text: 'TNGAを初採用し、低重心化と走行性能を強化。E-Fourも設定し、選択肢を広げました。', meta: '2015年 · TNGA / E-Four' },
    { title: '5代目・60系', text: 'モノフォルムを低くワイドに再構成。環境性能に加え、デザインと走りの魅力を前面に出しました。', meta: '2023年 · 2.0L / 1.8L hybrid' },
  ],
  guides: [
    { href: '/prius-60-hev-vs-phev-choice.html', label: '60系HEVとPHEVを充電環境で比較', description: '2023年の発売期・型式を固定し、充電費用と車両総額を分ける。', image: '/images/cars/prius/gen5-2023-mxwh60.png' },
    { href: '/prius-30-50-used-check.html', label: '30系・50系の中古車確認', description: '改良年、運転支援、電池の診断・保証と支払総額を比べる。', image: '/images/cars/prius/gen4-2015-zvw51-pre-facelift.png' },
    { href:'/prius-30-zenki-kouki.html', label:'プリウス 30系 前期・後期の違い', description:'2011年12月改良前後をS・2WDの同条件画像で比較する。', image:'/images/cars/prius/zvw30-post-facelift-comparison-v1.png' },
    { href:'/prius-30-vs-50.html', label:'プリウス 30系・50系の違い', description:'3代目と4代目を画像、型式、サイズで比較する。', image:'/images/cars/prius/gen4-2015-zvw51-pre-facelift.png' },
    {
      eyebrow: '50 VS 60 · GENERATION GUIDE', title: '50系と60系の違い', description: '4代目と5代目を外観・サイズ・ハイブリッドで比較。',
      href: '/prius-50-vs-60.html', cta: '世代の違いを見る', image: '/images/cars/prius/gen5-2023-mxwh60.png',
    },
    {
      eyebrow: '50 SERIES · FACELIFT GUIDE',
      title: '50系 前期・後期の違い',
      description: '2018年改良で変わったヘッドランプ、グリル、バンパーをToyota公式資料で確認。後期の制作画像は公式写真との不一致で掲載を保留しています。',
      href: '/prius-50-zenki-kouki.html',
      cta: '前期・後期を見分ける',
      image: null,
    },
  ],
  seo: {
    title: 'プリウス歴代・型式の見分け方｜30・50・60系、MXWH60とZVW60 | CarVista',
    description: 'プリウス歴代30・50・60系の外観・型式・改良年を整理。2025年7月のMXWH60（2.0L HEV）とZVW60（1.8L HEV）、PHEVの違い、運転支援と中古車の確認順も解説。',
  },
  defaultIndex: 4,
  generations,
}


