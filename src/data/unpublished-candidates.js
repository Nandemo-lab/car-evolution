// Editorial-only candidates. Never import this module into the public catalogue.
// Each comparison freezes a reference year and trim before visual production.
// Codes marked pending must be established from a grade-specific official specification.
const brief = (slug, name, stages, sources) => ({
  status: 'missing', count: 2,
  format: '1600×900, 16:9, same front-right three-quarter camera, scale, neutral studio floor and light',
  subjects: stages.map(stage => stage.subject),
  plannedFiles: stages.map((stage, index) => ({
    filename: `${slug}-${index + 1}-draft.webp`,
    subject: stage.subject,
    generationOrPhase: stage.label,
    referenceYear: stage.period.match(/\d{4}/)?.[0] ?? '未確認',
    referenceCode: stage.code,
    grade: stage.grade || '制作前に公式グレード別写真で固定（未確定）',
    bodyColor: '両段階で公式設定の同一色を確認して固定（未確定）',
    distinguishingCues: stage.appearance,
    referenceURL: sources[index],
    capture: '左前方からの斜め3/4、同一視点・車体占有率・影・床面。背景は無地の暗いスタジオ。',
    review: 'グレード・年次・車体色を公式写真と照合してから制作。制作画像は実車仕様の証拠として扱わない。',
  })),
  instruction: `${name}の2段階を同条件で個別制作する。国内向け標準グレードの前面、灯火、グリル、側面形状を参考資料に照合。撮影角度、サイズ、背景は既存比較画像と統一し、他グレードの専用外装を混ぜない。型式未確定の対象は型式やグレードを断定する画像を制作しない。`,
})
const draft = ({ slug, name, maker, category, uniqueQuestion, stages, sources }) => ({
  slug, name, maker, category, uniqueQuestion,
  generations: stages.map(({ label, period, code, appearance }) => ({ label, period, exampleCode: code, appearance })),
  sources,
  images: brief(slug, name, stages, sources),
})

export const nextUnpublishedVehicles = [
  draft({
    slug: 'civic', name: 'シビック', maker: 'Honda', category: 'コンパクト',
    uniqueQuestion: '2017年型と2021年型の国内向けハッチバックを比較し、セダンとTYPE Rの専用外装を混ぜない。',
    stages: [
      { label: '2017年発売型', period: '2017年9月〜2021年', code: 'DBA-FK7（HATCHBACK CVT・FF）', appearance: '低く幅広い前面とハッチバックの後部形状を確認。TYPE Rの大きな翼とバンパーを除く。', subject: '2017年発売時のシビック HATCHBACK CVT・FF' },
      { label: '11代目', period: '2021年9月〜', code: '6BA-FL1（LX CVT・FF）', appearance: '水平基調の前面と長いボンネットの輪郭を確認。2024年改良後の外装と分ける。', subject: '2021年発売時のシビック LX CVT・FF' },
    ],
    sources: ['https://global.honda/jp/news/2017/4170727-civic.html', 'https://global.honda/jp/news/2021/4210805-civic.html', 'https://www.honda.co.jp/factbook/auto/CIVIC/201707/20170727_civic-sedan_hatchback_p28.pdf', 'https://www.honda.co.jp/factbook/auto/CIVIC/202108/202108_CIVIC.pdf'],
  }),
  draft({
    slug: 'leaf', name: 'リーフ', maker: 'Nissan', category: '電気自動車',
    uniqueQuestion: '2010年型と2017年型の世代差を比較し、2012年・2015年の初代改良を世代交代として扱わない。2026年国内投入の3代目は別の比較対象とする。',
    stages: [
      { label: '初代発売時', period: '2010年12月〜2017年9月', code: 'ZAA-ZE0（2010年G・FF）', grade: '2010年12月 G・FF', appearance: '丸い灯火と高い屋根の輪郭を確認。2015年改良車の装備を発売時仕様に混ぜない。', subject: '2010年発売時の初代リーフG' },
      { label: '2代目発売時', period: '2017年10月〜2025年（国内3代目投入前）', code: 'ZAA-ZE1（2017年G・FF）', grade: '2017年10月 G・FF', appearance: 'より薄い灯火とVモーションの前面を確認。後年のe+と2026年の3代目を発売時仕様として扱わない。', subject: '2017年発売時の2代目リーフG' },
    ],
    sources: ['https://global.nissannews.com/ja-JP/releases/101203-01-j', 'https://global.nissannews.com/ja-JP/releases/170906-01-j', 'https://history.nissan.co.jp/LEAF/ZE0/1012/PDF/leaf_specification.pdf'],
  }),
  draft({
    slug: 'mazda3', name: 'MAZDA3', maker: 'Mazda', category: 'コンパクト',
    uniqueQuestion: '2013年アクセラスポーツと2019年MAZDA3 FASTBACKのデザインを、セダンを混ぜずに比較する。名称変更と世代交代を区別する。',
    stages: [
      { label: '3代目アクセラ', period: '2013年11月〜2019年5月', code: 'DBA-BM5FS（15S FF 6MT）', grade: '2013年11月 アクセラスポーツ15S・FF・6MT', appearance: '5ドア車体のサイドとリヤ形状を確認。セダンや2016年改良型を発売時写真に代用しない。', subject: '2013年発売時のアクセラスポーツ15S FF 6MT' },
      { label: 'MAZDA3 FASTBACK', period: '2019年5月〜', code: '6BA-BP5P（15S FF 6MT）', grade: '2019年5月 FASTBACK 15S・FF・6MT', appearance: '滑らかな側面と絞り込まれた後部形状を確認。SEDANやSKYACTIV-X後発仕様と分ける。', subject: '2019年発売時のMAZDA3 FASTBACK 15S FF 6MT' },
    ],
    sources: ['https://newsroom.mazda.com/ja/publicity/release/2013/201310/131009a.html', 'https://newsroom.mazda.com/ja/publicity/release/2019/201905/190524a.html'],
  }),
  draft({
    slug: 'yaris-cross', name: 'ヤリスクロス', maker: 'Toyota', category: 'SUV',
    uniqueQuestion: '2020年発売型と2024年改良型を同一世代の改良として比較する。ヤリスのハッチバックと混同しない。',
    stages: [
      { label: '発売時', period: '2020年8月〜2024年1月', code: '5BA-MXPB10（G・ガソリンFF）', appearance: '台形の前面開口部と前後フェンダーの張り出しを基準に確認。', subject: '2020年発売時のヤリスクロスG・ガソリンFF' },
      { label: '2024年改良後', period: '2024年1月〜', code: '5BA-MXPB10（G・ガソリンFF）', appearance: '改良は世代交代ではない。フロントと灯火、グレード別外装の差を個別照合。', subject: '2024年改良後のヤリスクロスG・ガソリンFF' },
    ],
    sources: ['https://global.toyota/jp/newsroom/toyota/33516865.html', 'https://global.toyota/jp/newsroom/toyota/40332710.html', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS_CROSS/202008/10130868/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-YARIS_CROSS/202401/10152013/'],
  }),
  draft({
    slug: 'x-trail', name: 'エクストレイル', maker: 'Nissan', category: 'SUV',
    uniqueQuestion: 'T32とT33の外観差を、T32の2017年改良による前面差と分けて判別する。',
    stages: [
      { label: '3代目', period: '2013年12月〜2022年', code: 'DBA-T32（20X 2列5人・FF）', grade: '2013年12月 20X・2列5人・FF', appearance: '先代の角ばった外観から丸みを増した前面。2017年の改良前後は別に確認。', subject: '2013年発売時の3代目20X・2列5人・FF' },
      { label: '4代目', period: '2022年7月〜', code: '6AA-T33（X e-POWER・2WD）', appearance: '上下に分かれる前照灯と幅広いVモーショングリル。e-4ORCEとの駆動差に注意。', subject: '2022年発売時の4代目X e-POWER・2WD' },
    ],
    sources: ['https://global.nissannews.com/ja-JP/releases/131024-01-j', 'https://global.nissannews.com/ja-JP/releases/220720-01-j', 'https://history.nissan.co.jp/ARCHIVES/PDF/X-TRAIL/T33/20220720/x-trail_specsheet.pdf'],
  }),
  draft({
    slug: 'alto', name: 'アルト', maker: 'Suzuki', category: '軽自動車',
    uniqueQuestion: '2014年型と2021年型を標準車同士で比較し、アルトワークスの専用外装を混ぜない。',
    stages: [
      { label: '8代目', period: '2014年12月〜2021年', code: 'DBA-HA36S（L CVT・FF）', grade: '2014年12月 L CVT・FF', appearance: '直線的なボディと丸みのあるヘッドライト。ワークスの前面と区別。', subject: '2014年発売時の標準アルトL・2WD' },
      { label: '9代目', period: '2021年12月〜', code: 'HA37S（標準車2WD代表）', appearance: 'より高いルーフと丸みのある全体形状。HYBRIDの型式とは区別。', subject: '2021年発売時の標準アルトL・2WD' },
    ],
    sources: ['https://www.suzuki.co.jp/release/a/2014/1222/index.html', 'https://www.suzuki.co.jp/release/a/2021/1210/', 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/alto/28.pdf'],
  }),
  draft({
    slug: 'outlander-phev', name: 'アウトランダーPHEV', maker: 'Mitsubishi', category: 'SUV',
    uniqueQuestion: '2013年型と2021年型の車体・前面の違いを、旧型の途中改良と切り離して見る。',
    stages: [
      { label: '初代PHEV', period: '2013年1月〜2021年', code: 'DLA-GG2W（G・4WD）', grade: '2013年1月 G・4WD・5人', appearance: '初期型は2015年のダイナミックシールド導入前。後期型の前面を代用しない。', subject: '2013年発売時の初代PHEV G・4WD' },
      { label: '2代目PHEV', period: '2021年12月〜', code: '5LA-GN0W（M・4WD）', grade: '2021年12月 M・4WD・5人', appearance: '大型のダイナミックシールドと上下に分かれた前照灯。', subject: '2021年発売時の2代目PHEV M・4WD' },
    ],
    sources: ['https://www.mitsubishi-motors.com/jp/newsroom/stories/phev1/index.html', 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2021/20211028_1.html'],
  }),
  draft({
    slug: 'impreza', name: 'インプレッサ', maker: 'Subaru', category: 'コンパクト',
    uniqueQuestion: '2016年型のSPORTと2023年型を比較する。セダンG4やXVを混ぜない。',
    stages: [
      { label: '5代目SPORT', period: '2016年10月〜2023年', code: 'DBA-GT6（2.0i-L EyeSight・FF）', grade: '2016年10月 SPORT 2.0i-L EyeSight・FF', appearance: 'ハッチバック車体を固定。セダンG4とは後部形状が異なる。', subject: '2016年発売時のインプレッサSPORT 2.0i-L・FF' },
      { label: '6代目', period: '2023年4月〜', code: 'GU系（STの詳細型式照合待ち）', appearance: 'ハッチバックの新しい前面と灯火。CROSSTREKの樹脂フェンダーと混ぜない。', subject: '2023年発売時のインプレッサST' },
    ],
    sources: ['https://www.subaru.co.jp/press/news/2016_10_13_3045/', 'https://www.subaru.co.jp/news/2023_04_20_132329/'],
  }),
  draft({
    slug: 'brz', name: 'BRZ', maker: 'Subaru', category: 'スポーツ',
    uniqueQuestion: 'ZC6とZD8のフロントとサイドの変化を、STI Sport専用部品と切り離して比較する。',
    stages: [
      { label: '初代', period: '2012年3月〜2020年', code: 'ZC6（標準車）', appearance: '低いノーズと初代の灯火。後期型の灯火・バンパーを初期型の代用にしない。', subject: '2012年発売時の初代標準車' },
      { label: '2代目', period: '2021年7月〜', code: 'ZD8（標準車）', appearance: '拡大した前面開口と張り出したフェンダー。限定仕様の加飾を除く。', subject: '2021年発売時の2代目標準車' },
    ],
    sources: ['https://www.subaru.co.jp/news/archives/12_01_03/12_02_03.html', 'https://www.subaru.co.jp/press/news/2021_07_29_10329/'],
  }),
  draft({
    slug: 'odyssey', name: 'オデッセイ', maker: 'Honda', category: 'ミニバン',
    uniqueQuestion: '国内5代目の発売時と2023年再発売型は世代交代ではないことを明示して比較する。',
    stages: [
      { label: '5代目発売時', period: '2013年11月〜', code: 'DBA-RC1（G・FF・8人）', grade: '2013年11月 G・FF・8人', appearance: '低床のスライドドア車体。ABSOLUTE専用グリルを標準車へ混ぜない。', subject: '2013年発売時の5代目G・FF・8人' },
      { label: '2023年再発売時', period: '2023年12月〜', code: 'RC5（e:HEV ABSOLUTE・FF代表）', appearance: '同じ5代目系の改良。e:HEV ABSOLUTEの外装と発売時Gを同一条件と誤認しない。', subject: '2023年再発売時のe:HEV ABSOLUTE' },
    ],
    sources: ['https://global.honda/jp/news/2013/4131031-odyssey.html', 'https://global.honda/jp/news/2023/4231207-odyssey.html'],
  }),
  draft({
    slug: 'mira-es', name: 'ミラ イース', maker: 'Daihatsu', category: '軽自動車',
    uniqueQuestion: '初代と2代目のヘッドライト、前面、側面を同じ標準グレードで比較する。',
    stages: [
      { label: '初代', period: '2011年9月〜2017年5月', code: 'LA300S（2WD代表）', appearance: '丸みのあるフードと低いシルエット。2013年改良時の差も確認。', subject: '2011年発売時の初代L・2WD' },
      { label: '2代目', period: '2017年5月〜', code: 'LA350S（2WD代表）', appearance: '直線的な灯火とシンプルな前面。スマートアシスト有無の差に注意。', subject: '2017年発売時の2代目L・2WD' },
    ],
    sources: ['https://www.daihatsu.com/jp/news/2011/20110920-01.html', 'https://www.daihatsu.com/jp/news/2017/20170509-1.html'],
  }),
  draft({
    slug: 'wagon-r', name: 'ワゴンR', maker: 'Suzuki', category: '軽自動車',
    uniqueQuestion: '標準ワゴンRの5代目・6代目を、スティングレーやワゴンRスマイルと混同せず比べる。',
    stages: [
      { label: '5代目', period: '2012年9月〜2017年1月', code: 'DBA-MH34S（FX CVT・FF）', grade: '2012年9月 FX CVT・FF', appearance: '標準FXの灯火・グリルを固定。スティングレーの専用フェイスを除く。', subject: '2012年発売時の5代目FX・2WD' },
      { label: '6代目', period: '2017年2月〜', code: 'DBA-MH35S（FA CVT・FF）', grade: '2017年2月 FA CVT・FF', appearance: '標準FAの矩形の灯火。HYBRID FZ、スティングレーの異なる前面を除く。', subject: '2017年発売時の6代目FA・2WD' },
    ],
    sources: ['https://www.suzuki.co.jp/release/a/2012/0906/index.html', 'https://www.suzuki.co.jp/release/a/2016/0201/', 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonr/72.pdf', 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/wagonr/74_75.pdf'],
  }),
  draft({
    slug: 'corolla-touring', name: 'カローラ ツーリング', maker: 'Toyota', category: 'ワゴン',
    uniqueQuestion: '2019年国内発売時のハイブリッドG-Xと2022年改良後のハイブリッドGを同じ世代の別グレードとして比較し、カローラスポーツと区別する。',
    stages: [
      { label: '国内発売時', period: '2019年9月〜2022年9月', code: '6AA-ZWE211W（2019年10月 ハイブリッドG-X・FF）', grade: '2019年10月 ハイブリッド G-X・FF', appearance: '国内向けワゴンの長いルーフとリヤ形状を固定。セダンとハッチバックを代用しない。', subject: '2019年10月型のツーリング ハイブリッドG-X・FF' },
      { label: '2022年改良後', period: '2022年10月〜', code: '6AA-ZWE219W（2022年10月 ハイブリッドG・FF）', grade: '2022年10月 ハイブリッド G・FF', appearance: 'パワートレーンと装備の改良は世代交代ではない。G-XとGは同一グレードではなく、外装差は公式写真で個別照合。', subject: '2022年10月型のツーリング ハイブリッドG・FF' },
    ],
    sources: ['https://global.toyota/jp/newsroom/toyota/29375724.html', 'https://global.toyota/jp/newsroom/toyota/37986465.html', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_TOURING/201910/10124325/', 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-COROLLA_TOURING/202210/10145591/'],
  }),
]
