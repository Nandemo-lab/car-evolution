// Editorial staging only. These entries are deliberately outside src/cars and
// cars/: neither the home catalogue nor the sitemap can publish them.
// Generate review-only HTML with scripts/render-unpublished-vehicles.mjs.
const imageBrief = (model, left, right, codeLeft, codeRight) => ({
  status: 'missing', count: 2, format: '1600×900, 16:9, front-right three-quarter, identical camera/lens/lighting/scale',
  subjects: [left, right],
  instruction: `${model}の${left}（${codeLeft}）と${right}（${codeRight}）を別々の比較用画像として制作。国内仕様の標準グレード・2WD・同一カラーを公式資料で特定し、同じ左前方3/4視点、車体占有率と床面を統一。ナンバー・ロゴ・余分な部品を追加しない。前後期やグレード専用パーツを世代差として混ぜない。画像は実車写真・仕様証明ではない旨を掲載する。制作後にメーカー写真と車体、灯火、グリル、ドア形状を一枚ずつ人手照合。`,
})

export const unpublishedVehicles = [
  {
    slug: 'fit', name: 'フィット', maker: 'Honda', category: 'コンパクト',
    uniqueQuestion: '2013年型と2020年型は顔と視界がどう違うか。標準車とCROSSTARを混ぜずに確認する。',
    generations: [
      { label: '3代目', period: '2013年9月〜2020年1月', exampleCode: 'GK3（ガソリンFF代表）', appearance: '鋭いヘッドライトとウェッジ状の側面。2017年改良前後も区別する。' },
      { label: '4代目', period: '2020年2月〜', exampleCode: 'GR1（ガソリンFF代表）／GR3（e:HEV FF代表）', appearance: '丸みのある前面と視界を意識した前柱。HOMEとCROSSTARの外装を混ぜない。' },
    ],
    sources: ['https://www.honda.co.jp/auto-archive/fit/', 'https://www.honda.co.jp/Fit/webcatalog/type/new_old_compare/', 'https://www.honda.co.jp/factbook/auto/fit/202002/P32.pdf'],
    images: imageBrief('フィット', '2013年発売時の3代目13G・F FF', '2020年発売時の4代目HOMEガソリンFF', 'GK3', 'GR1'),
  },
  {
    slug: 'note', name: 'ノート', maker: 'Nissan', category: 'コンパクト',
    uniqueQuestion: 'E12とE13の世代差を、e-POWER導入時期と混同せずに見分ける。',
    generations: [
      { label: '2代目', period: '2012年9月〜2020年', exampleCode: 'E12（ガソリンFF代表）', appearance: '2012年型の前面を基準にする。2016年のe-POWER追加は世代交代ではない。' },
      { label: '3代目', period: '2020年12月〜', exampleCode: 'E13（e-POWER FF代表）', appearance: '横に広いVモーショングリルと薄い灯火。AURAの専用外装とは分ける。' },
    ],
    sources: ['https://global.nissannews.com/ja-JP/releases/120828-01-j', 'https://global.nissannews.com/ja-JP/releases/201124-01-j', 'https://www2.nissan.co.jp/INFO/E_NOTE/NOTE/index.html'],
    images: imageBrief('ノート', '2012年発売時2代目XガソリンFF', '2020年発売時3代目X e-POWER FF', 'E12', 'E13'),
  },
  {
    slug: 'dayz', name: 'デイズ', maker: 'Nissan', category: '軽自動車',
    uniqueQuestion: '初代と2019年型の世代差を、ハイウェイスター専用フェイスと分離して比べる。',
    generations: [
      { label: '初代', period: '2013年〜2019年3月', exampleCode: 'B21W（代表）', appearance: '標準車のグリル・ヘッドライトを確認。ハイウェイスターは別の前面。' },
      { label: '2代目', period: '2019年3月〜', exampleCode: 'B43W（標準車FF代表）', appearance: '標準Xとハイウェイスターのバンパー・グリルを同列に置かない。' },
    ],
    sources: ['https://global.nissannews.com/ja-JP/releases/190328-00-j', 'https://www2.nissan.co.jp/INFO/E_NOTE/DAYZ/index.html', 'https://www.nissan.co.jp/RECALL/DATA/info230512.html'],
    images: imageBrief('デイズ', '2013年発売時初代X FF', '2019年発売時2代目X FF', 'B21W', 'B43W'),
  },
  {
    slug: 'swift', name: 'スイフト', maker: 'Suzuki', category: 'コンパクト',
    uniqueQuestion: '2017年型から2023年型へ、外観と動力の変化をSPORT専用外装を除いて読む。',
    generations: [
      { label: '2017年型', period: '2017年1月〜2023年', exampleCode: 'ZC83S（ガソリンFF代表）', appearance: '標準車XGのフェイスを固定し、SPORTの専用バンパーを比較に混ぜない。' },
      { label: '2023年型', period: '2023年12月〜', exampleCode: 'ZCEDS（HYBRID MZ FF代表）', appearance: 'ボディを包むラウンド形状と新しい前面。旧型RSを比較対象にしない。' },
    ],
    sources: ['https://www.suzuki.co.jp/suzuki_digital_library/1_auto/swift.html', 'https://www.suzuki.co.jp/release/a/2023/1206/', 'https://www.suzuki.co.jp/car/swift/detail/pdf/detail.pdf'],
    images: imageBrief('スイフト', '2017年発売時標準XG FF', '2023年発売時HYBRID MZ FF', 'ZC83S', 'ZCEDS'),
  },
  {
    slug: 'c-hr', name: 'C-HR', maker: 'Toyota', category: 'SUV',
    uniqueQuestion: '国内初代の2016年発売時と2019年改良を比べ、世代交代と誤認しない。',
    generations: [
      { label: '発売時', period: '2016年12月〜2019年9月', exampleCode: 'ZYX10（HYBRID G FF代表）', appearance: 'ヘッドライトとグリル、スポイラーを標準Gで確認する。' },
      { label: '2019年改良後', period: '2019年10月〜2023年の国内生産終了', exampleCode: 'ZYX11等（年式と車検証で確認）', appearance: 'フロント・リヤの改良とGR SPORTの新設定。GR専用装備をGの改良差と混ぜない。' },
    ],
    sources: ['https://global.toyota/jp/newsroom/toyota/21821172.html', 'https://global.toyota/jp/newsroom/toyota/30070314.html', 'https://manual.toyota.jp/c-hr/', 'https://toyota.jp/news/end_product/20230310/'],
    images: imageBrief('C-HR', '2016年発売時GハイブリッドFF', '2019年改良後GハイブリッドFF', 'ZYX10', 'ZYX11（要年次照合）'),
  },
]
