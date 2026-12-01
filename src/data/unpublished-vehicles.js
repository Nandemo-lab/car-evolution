// Editorial staging only. These entries are deliberately outside src/cars and
// cars/: neither the home catalogue nor the sitemap can publish them.
// Generate review-only HTML with scripts/render-unpublished-vehicles.mjs.
import { nextUnpublishedVehicles } from './unpublished-candidates.js'
import { queuedImageHistory } from './queued-image-history.js'
import { unpublishedStageSpecs } from './unpublished-stage-specs.js'

const imageBrief = (model, left, right, codeLeft, codeRight) => ({
  status: 'missing', count: 2, format: '1600×900, 16:9, front-right three-quarter, identical camera/lens/lighting/scale',
  subjects: [left, right],
  instruction: `${model}の${left}（${codeLeft}）と${right}（${codeRight}）を別々の比較用画像として制作。国内仕様の標準グレード・2WD・同一カラーを公式資料で特定し、同じ左前方3/4視点、車体占有率と床面を統一。ナンバー・ロゴ・余分な部品を追加しない。前後期やグレード専用パーツを世代差として混ぜない。画像は実車写真・仕様証明ではない旨を掲載する。制作後にメーカー写真と車体、灯火、グリル、ドア形状を一枚ずつ人手照合。`,
})

const firstFiveUnpublishedVehicles = [
  {
    slug: 'fit', name: 'フィット', maker: 'Honda', category: 'コンパクト',
    uniqueQuestion: '2013年型と2020年型は顔と視界がどう違うか。標準車とCROSSTARを混ぜずに確認する。',
    generations: [
      { label: '3代目', period: '2013年9月〜2020年1月', exampleCode: 'GK3（ガソリンFF代表）', appearance: '鋭いヘッドライトとウェッジ状の側面。2017年改良前後も区別する。' },
      { label: '4代目', period: '2020年2月〜', exampleCode: 'GR1（ガソリンFF代表）／GR3（e:HEV FF代表）', appearance: '丸みのある前面と視界を意識した前柱。HOMEとCROSSTARの外装を混ぜない。' },
    ],
    sources: ['https://global.honda/jp/news/2013/4130905-fit.html', 'https://global.honda/jp/news/2020/4200213-fit.html', 'https://www.honda.co.jp/factbook/auto/fit/202002/P32.pdf'],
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
    sources: ['https://global.nissannews.com/ja-JP/releases/130606-01-j', 'https://global.nissannews.com/ja-JP/releases/190328-00-j', 'https://www.nissan.co.jp/RECALL/DATA/info230512.html'],
    images: imageBrief('デイズ', '2013年発売時初代X FF', '2019年発売時2代目X FF', 'B21W', 'B43W'),
  },
  {
    slug: 'swift', name: 'スイフト', maker: 'Suzuki', category: 'コンパクト',
    uniqueQuestion: '2017年型から2023年型へ、外観と動力の変化をSPORT専用外装を除いて読む。',
    generations: [
      { label: '2017年型', period: '2017年1月〜2023年', exampleCode: 'ZC83S（ガソリンFF代表）', appearance: '標準車XGのフェイスを固定し、SPORTの専用バンパーを比較に混ぜない。' },
      { label: '2023年型', period: '2023年12月〜', exampleCode: 'ZCEDS（HYBRID MZ FF代表）', appearance: 'ボディを包むラウンド形状と新しい前面。旧型RSを比較対象にしない。' },
    ],
    sources: ['https://www.suzuki.co.jp/release/a/2016/1227/', 'https://www.suzuki.co.jp/release/a/2023/1206/', 'https://www.suzuki.co.jp/car/swift/detail/pdf/detail.pdf'],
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

// Match all sixteen existing jobs by their original filenames. The two-stage
// examples above are retained as the comparison question, not extra images.
const queuedWithImagePlans = firstFiveUnpublishedVehicles.map(item => {
  const stages = queuedImageHistory.filter(stage => stage.slug === item.slug)
  if (stages.length < 2) throw Error(`Missing original image plan: ${item.slug}`)
  return {
    ...item,
    generations: stages.map(stage => {
      const detailed = item.generations.find(generation => generation.period.startsWith(stage.period.match(/\d{4}/)?.[0] ?? '----'))
      return { label: stage.label, period: detailed?.period ?? stage.period,
        exampleCode: stage.exampleCode, appearance: stage.appearance }
    }),
    sources: [...new Set([...stages.map(stage => stage.source), ...item.sources])],
    images: {
      ...item.images,
      count: stages.length,
      subjects: stages.map(stage => stage.subject),
      instruction: `${item.name}の既存制作仕様${stages.length}枚を、一枚ずつ同じ視点・車体占有率・床面・光で制作する。歴代と改良段階を混ぜず、各画像の年次・グレード・駆動方式を公式資料と照合。画像は実車の仕様証明にしない。`,
      plannedFiles: stages.map(stage => ({
        filename: stage.filename,
        subject: stage.subject,
        generationOrPhase: stage.label,
        referenceYear: stage.period.match(/\d{4}/)?.[0] ?? '未確認',
        referenceCode: stage.exampleCode,
        grade: stage.grade,
        bodyColor: item.slug === 'fit' && stage.filename === 'fit-gd1-2001-a-ff-review.png'
          ? 'タフタホワイト（2001年Honda発売情報でAに選択可能。写真の色と同一とは断定しない）'
          : '白は比較表現色。正式な塗色名・装着可能色は公式資料で照合待ち',
        distinguishingCues: stage.appearance,
        referenceURL: item.slug === 'fit' && stage.filename === 'fit-gd1-2001-a-ff-review.png'
          ? 'https://global.honda/jp/news/2001/4010621-fit/image_download.html'
          : stage.source,
        capture: '左前方斜め3/4。各世代で同じ画角、車体占有率、床面、光で制作。',
        review: item.slug === 'fit' && stage.filename === 'fit-gd1-2001-a-ff-review.png'
          ? '2001年A正面写真とFパッケージ斜め写真を分けて参照。A標準車にはFのルーフセンターアンテナと後部プライバシーガラスを入れない。制作後に未装着の側面を個別に照合。'
          : '公式写真と灯火・グリル・側面・年次・グレードを照合。制作画像を実車仕様の証拠にしない。',
      })),
    },
  }
})

// Only already published destinations can be offered as related comparisons.
// These links are editorial preparation; this module is excluded from Vite.
const relatedPublished = {
  fit: ['yaris', 'aqua'], note: ['aqua', 'yaris'], dayz: ['n-box', 'tanto'],
  swift: ['yaris', 'aqua'], 'c-hr': ['vezel', 'corolla-cross'],
  civic: ['yaris', 'insight'], leaf: [], mazda3: ['yaris', 'insight'],
  'yaris-cross': ['raize', 'corolla-cross'], 'x-trail': ['rav4', 'forester'],
  alto: ['n-one', 'move'], 'outlander-phev': ['rav4', 'forester'],
  impreza: ['crosstrek', 'yaris'], brz: [], odyssey: ['stepwgn', 'serena'],
  'mira-es': ['n-one', 'move'], 'wagon-r': ['wagon-r-smile', 'solio'],
  'corolla-touring': ['levorg'],
}

export const unpublishedVehicles = [...queuedWithImagePlans, ...nextUnpublishedVehicles]
  .map(item => ({ ...item,
    plannedRoute: `/cars/${item.slug}.html`,
    relatedPublished: relatedPublished[item.slug] || [],
    generations: item.generations.map((generation, index) => ({ ...generation,
      verifiedSpec: unpublishedStageSpecs.find(spec => spec.slug === item.slug && spec.generationIndex === index) ?? null,
    })),
    sources: [...new Set([...item.sources, ...unpublishedStageSpecs.filter(spec => spec.slug === item.slug).flatMap(spec => [spec.source, ...(spec.supportingSources || [])])])],
  }))

// Editorial search only. The live search deliberately imports src/cars instead.
export function findUnpublishedCandidates(query) {
  const terms = String(query || '').normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return unpublishedVehicles.filter(item => {
    const haystack = [item.name, item.slug, item.maker, item.category, ...item.generations.flatMap(stage => [stage.label, stage.exampleCode])].join(' ').normalize('NFKC').toLowerCase()
    return terms.every(term => haystack.includes(term))
  })
}
