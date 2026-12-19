const generations = [
  { numeral: 'II', era: '2代目', generationLabel: '2代目', title: 'KF系', code: 'KFEP / KF5P / KF2P', startYear: '2017', yearRange: '2017–2026', period: '2017年2月〜2026年', image: '/images/cars/cx-5/kf5p-sports-appearance.webp', annotations: [{ x: 29, y: 45, label: '低いヘッドランプと<wbr>大型グリル', dir: 'top', labelX: 26 }, { x: 71, y: 48, label: '流れる<wbr>ボディ面', dir: 'top', labelX: 72 }], facelift: { fromYear: '2017', toYear: '2021', note: '2021年の商品改良で前後意匠を変更。エンジンと特別仕様を混同しません。', points: ['2021年：前後バンパーと灯火意匠を変更', 'ガソリン／ディーゼルで型式が異なる', 'Sports Appearance等はグレード固有外装'] } },
  { numeral: 'III', era: '3代目', generationLabel: '3代目', title: 'KM系', code: 'KMYSDP', startYear: '2026', yearRange: '2026–現在', period: '2026年5月〜現在', image: '/images/cars/cx-5/kmysdp-2026-l.webp', annotations: [{ x: 29, y: 43, label: '幅広いグリルと<wbr>分離感のある灯火', dir: 'top', labelX: 26 }, { x: 70, y: 49, label: '長い軸距と<wbr>大きなキャビン', dir: 'top', labelX: 72 }], facelift: { fromYear: '2026', toYear: '現行', note: '掲載車は国内L・e-SKYACTIV G 2.5・4WD代表です。', points: ['3代目へフルモデルチェンジ', '2.5Lマイルドハイブリッドを採用', 'グレードで画面サイズや装備が異なる'] } },
  { numeral: 'I', era: '初代', generationLabel: '初代', title: 'KE系', code: 'KEEFW / KEEAW / KE2FW / KE2AW', startYear: '2012', yearRange: '2012–2017', period: '2012年2月〜2017年', facelift: { fromYear: '2012', toYear: '2015', note: '初代KE系はガソリンとディーゼルの型式を分けて確認します。掲載画像はありません。', points: ['2012年：CX-5初代を発売', '2015年：商品改良による前後意匠・装備の変更', 'KE2FW／KE2AWはディーゼル、KEEFWはガソリン'] } },
]

export default {
  eyebrow: 'CARVISTA', vehicleName: 'CX-5', brand: 'マツダ', maker: 'Mazda', order: 23, aliases: ['CX5', 'シーエックスファイブ'],
  designRole: 'Mazda’s core crossover SUV.', designIdentity: ['Kodo', 'Skyactiv', 'Daily SUV'], designAvoid: ['CX-60', 'Overseas-only grade', 'Modified aero'], representativeGrade: '2026年 L・4WD', representativeColor: 'Soul Red Crystal Metallic', heroScrim: '10, 12, 15', referenceLengthMm: 4690,
  references: { checkedAt: '2026年12月2日', items: [
    { generations: '全世代', label: 'Mazda CX-5車種情報・系図', url: 'https://newsroom.mazda.com/ja/cars/1171/index.html' },
    { generations: '初代・2代目・3代目', label: 'Mazda CX-5累計500万台・沿革', url: 'https://newsroom.mazda.com/ja/publicity/release/2026/202601/260129a.html' },
    { generations: '初代KE系・2012年発売', label: 'Mazda CX-5発売資料・主要諸元', url: 'https://newsroom.mazda.com/ja/publicity/release/2012/201202/120216a.html' },
    { generations: '初代KE系・登録型式', label: 'Mazda KE型式の公式届出資料', url: 'https://www2.mazda.co.jp/service/recall/ima/20151203113/' },
    { generations: '初代KE系・2代目KF系の車台番号', label: 'Mazda CX-5公式取扱説明書・対象車台番号', url: 'https://www.mazda.co.jp/owner_support/manual/cx-5/' },
    { generations: '2代目KF系', label: 'Mazda 2021年商品改良資料', url: 'https://newsroom.mazda.com/ja/publicity/release/2021/202111/211108a.html' },
    { generations: '3代目KM系', label: 'Mazda 新型CX-5国内発売資料', url: 'https://newsroom.mazda.com/ja/publicity/release/2026/202605/260521a.html' },
  ] },
  tagline: '2012年、2017年、2026年。型式と動力をそろえて読む。', heroImage: '/images/cars/cx-5/kmysdp-2026-l.webp', homeCardImage: '/images/cars/cx-5/top-card-front-right-v2.png',
  generationGuide: { title: 'CX-5は国内3世代。KF後期とKMを混同しない', intro: 'CX-5は2012年の初代KE、2017年の2代目KF、2026年の3代目KMへ移行しました。掲載画像は2代目後期25S Sports Appearanceと3代目L・4WDで、グレード外装を世代全体へ一般化しません。', layout: 'chronology', items: [
    { title: '2012年：初代KE系', description: 'SKYACTIV技術と魂動デザインを全面採用した最初の量産車。ガソリンとディーゼル、2WDと4WDで型式が分かれます。', meta: 'KE系 · 初代' },
    { title: '2017年：2代目KF系', description: '低い灯火と大型グリルへ進化。2021年の商品改良で前後意匠が変わったため、初期KFと後期KFを別世代と誤認しないようにします。', meta: 'KFEP／KF5P／KF2P' },
    { title: '2026年：3代目KM系', description: '国内で9年ぶりにフルモデルチェンジ。車体とホイールベースを拡大し、2.5Lマイルドハイブリッドを採用しました。旧型ディーゼルとの比較では燃料と動力の条件が一致しません。', meta: 'KM系 · e-SKYACTIV G 2.5' },
    { title: '写真で迷う条件', description: 'KF後期のSports Appearanceは黒い外装部品が特徴ですが、それ自体は世代判定ではなくグレード条件です。グリル、灯火、車体寸法候補を見た後に型式を確認します。', meta: '世代差とグレード差を分離' },
    { title: '中古車の確認順', description: '型式、初度登録、燃料、駆動方式、グレード、商品改良時期を車両情報と整備記録で照合。ディーゼルとガソリンの維持条件も同じ表に混ぜません。', meta: '型式 → 燃料 → 駆動 → 改良時期' },
  ] },
  quickGuide: {
    expanded: true,
    title: 'CX-5のKE・KF・KMの違いは型式と改良年で確認',
    intro: 'KEは2012年発売の初代、KFは2017年発売の2代目、KMは2026年発売の3代目です。マツダの取扱説明書一覧は対象車台番号をKE系・KF系で分けています。中古車では年式や顔だけで世代を確定せず、車検証の型式と車台番号を照合してください。',
    items: [
      { title: 'KE系：初代', text: '2012年発売の初代。公式取扱説明書にはKEEFW・KE2FW・KE2AWなどの対象車台番号が載っています。2015年の商品改良車もKE系なので、2015年式というだけでKFとは判断しません。' },
      { title: 'KF系：2代目', text: '2017年2月発売の2代目。公式取扱説明書にはKFEP・KF5P・KF2Pの対象車台番号が載っています。2017年式は登録月だけで世代を推定せず、車検証と現車の番号を照合します。中古KFは普段の移動距離と整備履歴を確かめ、ガソリンとディーゼルの支払総額・燃料代・整備費を同じ保有年数で比較してください。' },
      { title: 'KM系：2026年発売の3代目', text: '国内の2026年5月発売車はKMYSDPを確認します。2.5Lマイルドハイブリッドの新型KMと、2021年改良後のKFは別世代です。2026年登録だけを理由にKMとみなさず、型式とグレードを先に確定します。KF後期とKMを購入候補にする場合は実際の車庫の開口部、ミラー・ドアの余裕、同じ装備条件の支払総額を比較します。' },
      { title: '写真で比べる前に', text: 'KEの2015年改良、KFの2021年改良はそれぞれ同じ世代内の変更です。外観や装備を比べるときは、KE／KF／KMの世代を特定した後に発売時期・グレードをそろえます。' },
    ],
    links: [
      { href: '/cx-5-kf-vs-km.html', label: 'KF後期と新型KMの世代差・車庫条件を比較' },
      { href: '/cx5-kf-gas-vs-diesel-2020.html', label: '中古KFのガソリン・ディーゼルの維持条件を比較' },
      { href: '/cx5-ke-2012-vs-2015-front-face.html', label: 'KE系の2012年型と2015年改良を確認' },
      { href: '/cx5-kf-2017-vs-2021-face.html', label: 'KF系の2017年型と2021年改良を確認' },

    ],
  },
  guides: [{ href: '/cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget.html', label: '中古KFと新型KMの家族予算', description: '2023年KFと2026年KMの候補で、車庫・初年度の必要現金・実車確認条件を比べる。' }, { href: '/cx5-ke-2012-vs-2015-front-face.html', label: 'KE系の2012年型と2015年改良', description: '同じ初代の改良前後を外観と型式の条件で識別する。' }, { href: '/cx5-kf-2017-vs-2021-face.html', label: 'KF系の2017年型と2021年改良', description: '同じ2代目の改良前後を比較して中古車の候補を確認する。' }, { href: '/cx5-km-2026-g-2wd-4wd-cost-parking.html', label: '新型GのFFと4WD', title: '2026年CX-5 Gの駐車・燃料費', description: '同じGで駆動だけを変え、全幅・重量・WLTCの条件を比較。掲載カード画像はLの制作画像でGの外装証拠ではありません。', image: '/images/cars/cx-5/kmysdp-2026-l.webp' }, { href: '/rav4-60-cx5-km-2026-new-suv.html', label: '新型RAV4 60系とCX-5 KM', description: '2025〜26年の新型SUVで後席・動力と車庫を比べる。', image: '/images/cars/cx-5/kmysdp-2026-l.webp' }, { href: '/cx5-kf-gas-vs-diesel-2020.html', label: 'KF系ガソリンとディーゼル', description: '2020年Smart Edition・FF・6ATを固定し、WLTCと燃料を比較。', image: '/images/cars/cx-5/kf5p-sports-appearance.webp' }, { href: '/cx-5-kf-vs-km.html', label: 'CX-5 KF系・KM系の違い', title: 'CX-5 KF系とKM系の違い', description: '2.5L・4WDでそろえ、サイズと装備を比較。', image: '/images/cars/cx-5/kmysdp-2026-l.webp' }],
  seo: { title: 'CX-5 歴代・型式一覧｜KE・KF・KM系の違い・改良年 | CarVista', description: 'マツダCX-5は初代KE（2012年）、2代目KF（2017年）、3代目KM（2026年・KMYSDP）。2015年KE改良と2021年KF改良を世代交代と分け、型式、外観、動力・駆動、中古車での確認順を整理します。' }, defaultIndex: 1, generations,
}


