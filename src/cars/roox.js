const generations = [
  { numeral: 'III', era: '3代目', title: 'B4系', code: 'B44A / B45A / B47A / B48A', startYear: '2020', yearRange: '2020–2025', period: '2020年3月〜2025年', image: '/images/cars/roox/b45a-2023-highway-star.webp', annotations: [{ x: 30, y: 44, label: '2023年改良の<wbr>V字グリル', dir: 'top', labelX: 27 }, { x: 70, y: 49, label: '縦長の<wbr>灯火まわり', dir: 'top', labelX: 72 }], facelift: { fromYear: '2020', toYear: '2023', note: '2023年は同じB4系内の外観改良。2025年のBB系とは別です。', points: ['2020年：ルークス名で登場', '2023年：フロント意匠を変更', '標準系とハイウェイスターで顔が異なる'] } },
  { numeral: 'IV', era: '4代目', title: 'BB系', code: 'BB1A / BB2A / BB5A / BB6A', startYear: '2025', yearRange: '2025–現在', period: '2025年10月〜現在', image: '/images/cars/roox/bb2a-2025-highway-star.webp', annotations: [{ x: 30, y: 43, label: 'かどまる四角の<wbr>グリル', dir: 'top', labelX: 28 }, { x: 68, y: 48, label: '四角い<wbr>キャビン', dir: 'top', labelX: 70 }], facelift: { fromYear: '2025', toYear: '現行', note: '掲載車はハイウェイスターGターボ・2WD代表です。', points: ['BB系へフルモデルチェンジ', 'カメラ表示と室内機能を刷新', '標準車・AUTECH LINEは別外装', '2026年11月：XターボとROCK CREEKを追加'] } },
  // Append heritage models so established B4/BB selection keys remain valid.
  { numeral: 'I', era: '初代', title: 'ML21S', code: 'ML21S', startYear: '2009', yearRange: '2009–2013', period: '2009年12月〜2013年', facelift: { fromYear: '2009', toYear: '2013', note: 'スズキ供給の初代。掲載比較値は日産2013年1月版E・CVTの個別諸元で、2009年発売車すべての燃費ではありません。画像は未掲載です。', points: ['2009年12月：初代ルークス発売', 'ML21Sは2WDと4WDを同じ型式で識別', '後席両側スライドドア'] } },
  { numeral: 'II', era: '2代目', title: 'DAYZ ROOX B21A', code: 'B21A', startYear: '2014', yearRange: '2014–2020', period: '2014年2月〜2020年', facelift: { fromYear: '2014', toYear: '2020', note: '2014年にデイズ ルークス名で登場。掲載比較値は2016年10月版S・CVTの個別諸元で、後年の改良型へ転用しません。画像は未掲載です。', points: ['2014年2月：デイズ ルークス発売', '同じB21Aでも2WDと4WDを区別', '2020年B4系でルークス名に戻る'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'ROOX', brand: '日産', maker: 'Nissan', order: 20, aliases: ['ルークス', 'デイズ ルークス', 'ML21S', 'B21A', 'B44A', 'B45A', 'B47A', 'B48A', 'BB1A', 'BB2A', 'BB5A', 'BB6A'], variantAliasEvidence: { 'デイズ ルークス': 'DAYZ ROOX' }, designRole: 'Nissan’s family super-height kei.', designIdentity: ['Slide doors', 'Tall cabin', 'Urban'], designAvoid: ['AUTECH-only', 'DAYZ', 'Modified aero'], representativeGrade: '2025年 ハイウェイスターGターボ・2WD', representativeColor: 'Sorbet Blue', heroScrim: '9, 12, 16', referenceLengthMm: 3395,
  references: { checkedAt: '2026年12月16日', items: [
    { generations: '初代ML21S', label: '日産 2009年初代ルークス発売資料', url: 'https://global.nissannews.com/ja-JP/releases/091201-01-j' },
    { generations: '初代ML21S', label: '日産 ルークス2013年1月版主要諸元表', url: 'https://history.nissan.co.jp/ROOX/VA0/0912/PDF/roox_specification.pdf' },
    { generations: '2代目B21A', label: '日産 2014年デイズ ルークス発売資料', url: 'https://global.nissannews.com/ja-JP/releases/140213-01-j' },
    { generations: '2代目B21A', label: '日産 デイズ ルークス2016年10月版主要諸元表', url: 'https://history.nissan.co.jp/DAYZROOX/BA0/1402/PDF/dayzroox_specification.pdf' },
    { generations: '初代から3代目', label: '日産 2020年新型ルークス発表', url: 'https://global.nissannews.com/ja-JP/releases/200225-01-j' },
    { generations: '3代目B4系', label: '日産 2023年ルークス改良', url: 'https://global.nissannews.com/ja-JP/releases/230417-01-j' },
    { generations: '4代目BB系', label: '日産 2025年新型ルークス発表', url: 'https://global.nissannews.com/ja-JP/releases/250919-01-j' },
    { generations: '4代目BB系', label: '日産 新型ルークス機能紹介', url: 'https://global.nissannews.com/ja-JP/releases/250822-01-j' },
    { generations: '4代目BB系・2026年11月仕様向上', label: '日産 2026年11月19日仕様向上・グレード追加・希望小売価格', url: 'https://global.nissannews.com/ja-JP/releases/261119-01-j' },
    { generations: '4代目BB系', label: '日産 2025年ルークス主要諸元表', url: 'https://history.nissan.co.jp/ARCHIVES/PDF/ROOX/BA2/20250919/roox_specsheet.pdf' },
  ] },
  tagline: 'ルークス、デイズ ルークス、再びルークス。名前と型式を分ける。', heroImage: '/images/cars/roox/bb2a-2025-highway-star.webp', homeCardImage: '/images/cars/roox/top-card-front-right-v1.png',
  generationGuide: { title: 'ルークスの4世代と名称の変化', intro: '日産は2009年のOEMモデルを初代と数え、2014年は「デイズ ルークス」、2020年に再び「ルークス」、2025年にBB系へ世代交代しました。初代・2代目は画像なしで年式固定の諸元を比較できます。掲載画像は3代目2023年改良後と4代目のハイウェイスターGターボ・2WD代表です。', layout: 'chronology', items: [
    { title: '2009年：初代ML21S', description: 'スズキからOEM供給を受けた初代。後のデイズ ルークスやB4系とは開発背景も型式体系も異なります。', meta: 'ML21S · 初代' },
    { title: '2014年：デイズ ルークス B21A', description: '車名に「デイズ」が付きました。中古車サイトで単にルークスと表示される場合があるため、正式車名と型式を確認します。', meta: 'B21A · 2代目' },
    { title: '2020年：ルークス B4系', description: '車名をルークスへ戻し、B44A／B45A等を設定。2023年のV字グリルは同世代内の改良で、標準系とハイウェイスターの外装差もあります。', meta: 'B44A〜B48A · 3代目' },
    { title: '2025年：ルークス BB系', description: 'BB1A／BB2A等へフルモデルチェンジ。かどまる四角の意匠が目印ですが、標準車、ハイウェイスター、AUTECH LINEを同じ顔として扱いません。', meta: 'BB1A〜BB6A · 4代目' },
    { title: '2026年11月19日：BB系の仕様向上', description: '新たにXターボ（2WD・4WD）とROCK CREEKが発売されました。Xターボの発表時税込希望小売価格は2WDが198万2,200円、4WDが213万8,400円。ROCK CREEKは専用内外装や防水シート等を備え、4WDには大径タイヤを採用しています。掲載画像は2025年発売時仕様のため、この改良後の外観・装備や価格を全BB系に適用しないでください。', meta: '4代目の仕様向上・グレード追加' },
    { title: '中古車の確認順', description: '正式車名、型式、NA／ターボ、2WD／4WD、標準系／ハイウェイスターを照合。2025年登録だけでBB系と決めず、製造時期と車台番号を販売店へ確認します。', meta: '名称 → 型式 → 動力 → 外装系統' },
  ] },
  quickGuide: {
    title: 'ルークスは名前・B4/BB・動力を順に確認',
    intro: '2009年ML21S、2014年デイズ ルークスB21A、2020年B4系、2025年BB系は4世代。2025年登録でもB4とBBの両方を候補に残し、車検証の型式で分けます。',
    items: [
      { title: 'B4の2023年改良', text: '2020年B4系内の外観改良は2025年BB系への世代交代と別です。ハイウェイスターのV字グリルと標準車を混同せず、型式、NA／ターボ、2WD／4WD、装備年次を確認します。' },
      { title: 'BB系の外装と安全支援', text: '掲載画像はハイウェイスターGターボ・2WD代表。標準S／XやAUTECH LINEへその装備を広げず、車両別の運転支援、後席と電動ドア、タイヤ条件を販売店の装備表で照合します。' },
      { title: '軽の車庫と支払総額', text: '2WD／4WDでは公式諸元の全高・燃費が異なる条件があります。実車のミラー、駐車枠と後席開口を測り、燃料費、タイヤ、納車整備、保証、下取り手取りを同じ使用期間で比べます。' },
    ],
    links: [
      { href: '/roox-b4-vs-bb.html', label: 'B4系とBB系の代表値を比較' },
      { href: '/roox-bb-standard-vs-highwaystar.html', label: 'BB系の標準車とハイウェイスター' },
    ],
  },
  guides: [{ href: '/roox-bb-standard-vs-highwaystar.html', label: 'BB系標準車とハイウェイスター', description: '2025年型のS／XとGターボ、運転支援仕様を分けて確認。', image: '/images/cars/roox/bb2a-2025-highway-star.webp' }, { href: '/roox-b4-vs-bb.html', label: 'ルークスB4系・BB系の違い', title: 'ルークス旧型と新型の違い', description: 'ハイウェイスターGターボ・2WDで新旧を比較。', image: '/images/cars/roox/bb2a-2025-highway-star.webp' }],
  seo: { title: 'ルークス歴代型式｜ML21S・B21A・B4系・BB系 | CarVista', description: '日産ルークス4世代の名称と型式、2023年B4改良と2025年BBへの交代を分ける。NA／ターボと駆動、後席・車庫・保証を中古個体で確認します。' }, defaultIndex: 1, generations,
}

