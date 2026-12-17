// Distinct ownership decisions. All measured values below are pinned to the cited manufacturer grade/year.
const honda2015 = 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const honda2017 = 'https://www.honda.co.jp/factbook/auto/nbox/201708/P26.pdf#page=1'
const honda2023 = 'https://www.honda.co.jp/factbook/auto/nbox/202310/4231005-n-box.pdf#page=37'
const mazda2023 = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=1'
const mazda2023Equipment = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=6'
const mazda2026 = 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=63'

export const phaseTNboxCx5Buyers = [
  {
    slug: 'nbox-jf2-2015-gl-4wd-vs-jf6-2023-winter-garage', car: 'n-box',
    title: 'N-BOX JF2からJF6へ｜4WDの車高と冬の買い替え費用',
    lead: '2015年の初代G・L 4WDと2023年の3代目標準4WDで、立体駐車場と冬タイヤの適合を先に確認します。旧車を売る予算と新しい中古車の支払総額を混ぜません。',
    answer: 'Honda個別諸元の2015年2月G・L（スライドリアシート装着）4WDは全高1800mm、1010kg、最小回転半径4.7m。2023年10月標準N-BOX 4WDは1815mm、980kg、4.8mです。全高1800mm制限なら旧型も数値上の余裕はゼロ、新型は15mm超過します。JC08とWLTCの燃費値は直接比較できません。',
    image: '/images/cars/n-box/jf1-2015-post-facelift-v1.png', imageLabel: '初代2015年改良型を題材とした制作画像。JF6・4WDの純正外装や全高は示しません。',
    facts: [['2015年対象', 'G・L／4WD／DBA-JF2／後席スライド装着時の個別値。3395×1475×1800mm、JC08 23.6km/L'], ['2023年対象', '標準N-BOX／4WD／6BA-JF6。3395×1475×1815mm、WLTC 19.4km/L'], ['回転半径', '4.7m対4.8mはカタログ値であり、狭い出入口の通過を保証しない'], ['燃費の境界', 'JC08とWLTC、旧車と中古個体の実燃費を引き算しない'], ['資金の順序', '下取り・売却額を受取時期で区別し、旧車残債と新車頭金の二重計上を防ぐ']],
    inspection: '車検証・車台番号でJF2/JF6と4WDを照合。2015年車の後席スライドはメーカーオプションなので実車で左右操作を確認し、2023年車の装備は発売時のグレード票で確認します。下回りの腐食、冬タイヤ、補機電池、整備・保証書は個体ごとに点検してください。',
    fieldCheck: '実車のタイヤとルーフ用品込みの高さを設備管理者に示し、停止位置・ゲート開閉・乗降を確認。家族が乗った状態で後席とベビーカーの荷室を試し、冬用タイヤ交換と納車時整備を別々に見積もります。',
    decision: '車庫全高の条件を満たさない個体は候補から外します。両方使用可能なら2015年車の残りの整備費と2023年車の取得費を同じ期間で比べ、売却代金が入る月と支払月がずれる場合は必要な現金を別に用意します。',
    sources: [['Honda 2015年 N-BOX個別諸元', honda2015], ['Honda 2023年 N-BOX主要諸元', honda2023], ['Honda 2023年新型発売資料', 'https://global.honda/jp/news/2023/4231005-n-box.html']],
    next: '/sale-loan-balance-purchase-cash.html', action: '下取り・残債と購入現金を分ける',
  },
  {
    slug: 'nbox-jf3-2017-custom-gl-vs-jf5-2023-custom-turbo-cost', car: 'n-box',
    title: 'N-BOX Custom JF3とJF5｜2017年NAから2023年ターボへの買い替え',
    lead: '同じCustomでも2017年G・L Honda SENSING自然吸気と2023年Customターボは別世代・別動力です。通勤と子どもの送迎で必要な加速、整備、保証を分けます。',
    answer: 'Honda個別資料では2017年Custom G・L Honda SENSING・FFはDBA-JF3、900kg、全高1790mm、JC08 27.0km/L。2023年Customターボ・FFは6BA-JF5、940kg、全高1790mm、WLTC 20.3km/Lです。測定方式が違うため27.0と20.3を燃料費差として扱えません。',
    image: '/images/cars/n-box/jf3-custom-pre-facelift-v1.png', imageLabel: '2017年Customを題材とした制作画像。2023年Customターボの外装と装備を証明しません。',
    facts: [['2017年車', 'G・L Honda SENSING／FF／DBA-JF3／自然吸気、標準900kg、全高1790mm'], ['2023年車', 'Customターボ／FF／6BA-JF5、標準940kg、全高1790mm'], ['測定方式', '2017年のJC08 27.0km/Lと2023年のWLTC 20.3km/Lは直接の節約比較に使わない'], ['後席', '同じ軽規格4人でも実車の後席スライド、チャイルドシート、荷室の残りを試す'], ['支出', '新旧の車検・タイヤ・保証・ターボ関連点検費を個体別の書面見積りで比べる']],
    inspection: '車検証のJF3/JF5と正式グレード、Honda SENSINGの世代と取扱説明書を照合。JF3のカメラやガラス交換後校正、JF5のターボ系・冷却系整備、両車のCVT・ブレーキ点検履歴を販売店に確認。衝突回避機能を危険な方法で試しません。',
    fieldCheck: '同じ坂道・合流の使用場面を安全な試乗で比べ、運転者の許容範囲を確認します。後席にチャイルドシートを置き、足元と荷室を実際に試し、購入時点の走行距離、タイヤと保証残期間を紙に並べます。',
    decision: 'ターボの余裕が必要ならJF5を候補にしますが、価格差をJC08とWLTCの差で回収できると見積もりません。JF3の整備状態と残る保証が十分なら継続利用の現金支出と新車両の購入諸費用を比較して買い替え時期を決めます。',
    sources: [['Honda 2017年N-BOX諸元', honda2017], ['Honda 2017年N-BOX発売', 'https://global.honda/jp/news/2017/4170831-n-box.html'], ['Honda 2023年N-BOX諸元', honda2023], ['Honda 2023年発売', 'https://global.honda/jp/news/2023/4231005-n-box.html']],
    next: '/new-vs-used-ownership-cost.html', action: '保有期間の総費用を試算する',
  },
  {
    slug: 'cx5-kf-2023-25s-sports-ff-vs-4wd-tire-budget', car: 'cx-5',
    title: 'CX-5 KF型25S Sports Appearance｜2023年FFと4WDのタイヤ・燃料費',
    lead: '同じ2023年5月のガソリン25S・19インチ・6ATに固定し、FF/4WDを雪の使用路面、タイヤ費、購入総額で選びます。25TターボやディーゼルXDの数値は使いません。',
    answer: 'マツダの同年次個別諸元では25S Sports Appearance FFは1590kg、WLTC 13.8km/L、4WDは1650kg、13.0km/L。両車は4575×1845×1690mmで、車庫の公表外寸差はありません。0.8km/Lの試験値差を実燃費や購入価格の回収期間として保証しません。',
    image: '/images/cars/cx-5/kf5p-sports-appearance.webp', imageLabel: 'KF型25S Sports Appearanceを題材とした制作画像。FF/4WDの識別や純正タイヤの状態は実車で確認します。',
    facts: [['対象', '2023年5月型25S Sports Appearance、6BA-KF5P、2.5Lガソリン、6EC-AT、5人'], ['FF', '1590kg、WLTC 13.8km/L、19インチ'], ['4WD', '1650kg、WLTC 13.0km/L、19インチ'], ['外寸', '両車4575×1845×1690mm、最小回転半径5.5m。駆動は型式だけで判別しない'], ['費用', '冬用タイヤ、納車時点検、車両保険は見積書へ別項目として加える']],
    inspection: '車台番号と正式グレード、メーカー諸元表の2WD/4WD列を照合。4WDであることを中古広告の外装やホイールから推測せず、下回りの損傷、タイヤ4本の銘柄と残溝、整備記録を確認します。',
    fieldCheck: '雪道を使う頻度と冬用タイヤの予算を先に書き、駐車場の幅とドア開放の余裕を家族で確認。年走行距離とガソリン単価を同じ条件で置き、燃料代は実際の使用経路で変わる幅を持たせます。',
    decision: '4WDが必要な地域なら冬用タイヤも含む個体を検討。日常の舗装路中心でFFで足りるなら状態と保証を優先し、車両本体、登録、タイヤ、納車整備を分けた総額で比較します。',
    decisionExample: {
      heading: 'タイヤ4本の交換総額と燃料費を比較する例',
      intro: '19インチという情報だけでは製品の適合を確定できません。現車のタイヤ側面（幅・扁平率・リム径・荷重指数・速度記号）、指定空気圧と取扱説明書、純正指定、ホイール条件を販売店・交換店へ確認します。以下は見積書を比較するための仮定で、実売価格や適合確認済み商品ではありません。',
      rows: [['見積A', 'タイヤ18,000円×4本＋取付11,000円＋バルブ2,200円＋廃タイヤ2,200円＝87,400円'], ['見積B', 'タイヤ20,000円×4本＋取付4,400円＋バルブ2,200円＋廃タイヤ0円＝86,600円'], ['交換総額の差', '同一条件ならBが800円安い。送料、工賃に含まれる項目、持込料金、ゴムバルブの要否を確認。'], ['年間燃料費の仮定', '年10,000km、170円/L、WLTC公表値でFFは約123,200円、4WDは約130,800円、差は約7,600円。実燃費によって変わります。']],
      conclusion: '4WDの購入差額を燃料費だけで回収できるとは考えず、雪道の必要性、冬タイヤ購入・交換・保管、整備、売却時の見込み額も同じ保有年数で比較します。すでに納車費用に含まれるタイヤ交換を重複計上しません。',
    },
    updatedAt: '2026年12月17日',
    sources: [['マツダ2023年型主要諸元・25S Sports Appearance列', mazda2023], ['マツダ同年次装備表・Sports Appearance列', mazda2023Equipment], ['マツダCX-5 2023年商品改良', 'https://newsroom.mazda.com/ja/publicity/release/2023/202309/230904a.html']],
    next: '/used-car-estimate-compare.html', action: '見積と維持費を比べる',
  },
  {
    slug: 'cx5-kf-2023-sports-vs-km-2026-l-ff-family-budget', car: 'cx-5',
    title: 'CX-5 KF中古25SとKM新型L｜家族の車庫と初年度現金の比較',
    lead: '2023年KFの25S Sports Appearance・FF中古車と2026年KMのL・FFを、同じ車名でも世代と動力が異なる2候補として比較します。',
    answer: '2023年KFの25S Sports Appearance・FF公表寸法は4575×1845×1690mm、WLTC 13.8km/L。2026年KMのL・FF（サンルーフなし）は4690×1860×1695mm、WLTC 15.2km/L。KMは代表値で全長115mm、全幅15mm、全高5mm大きいです。旧KFの中古価格、KMの新車見積、税・オプション・整備費を同一価格とみなしません。',
    image: '/images/cars/cx-5/kf5p-sports-appearance.webp', imageLabel: '2023年KF型25S Sports Appearanceを題材とする制作画像。2026年KM系の外装を示しません。',
    secondImage: '/images/cars/cx-5/kmysdp-2026-l.webp', secondImageLabel: '2026年KM型Lを題材とする制作画像。実寸と装備は公式資料と現車で照合してください。',
    facts: [['KF中古の条件', '2023年5月25S Sports Appearance・FF・6AT・5人、6BA-KF5P、1590kg、WLTC 13.8km/L'], ['KM新車の条件', '2026年5月L・FF・6AT・5人、マイルドハイブリッド、サンルーフなし1670kg、WLTC 15.2km/L'], ['車庫', 'KMは代表値で115mm長く15mm幅広く5mm高い。ミラー、ドア、ゲート、タイヤは別に照合'], ['現金化', 'KF中古購入時の初回整備とKM新車の登録・用品・保証条件を月別支払へ分ける'], ['値落ち', '未知の将来売却額を同じ金額で固定せず、感度別に自分で入力する']],
    inspection: 'KFは現車の事故・修復歴、保証、タイヤと整備記録を確認。KMは注文書でL・FF、サンルーフの有無、納車時期、支払月を確認します。KM型式の公表欄に表示揺れがあるため、購入個体の車検証で型式を確定します。',
    fieldCheck: '家族の後席とベビーカーを両車で試し、自宅車庫の幅・長さとバックゲートの開放を測ります。中古車の初回整備、新車の用品費は販売個体と注文内容で変わるため、実際の2枚の見積書を用意します。',
    decision: 'KFが家族と車庫に十分なら状態の良い中古個体を、新型KMの広さが必要なら追加の現金負担を確認します。費用は購入時・毎年・売却時を分けて同じ保有年数で比較し、試験燃費差だけで新型の有利不利を決めません。',
    sources: [['マツダ2023年KF主要諸元', mazda2023], ['マツダ2026年KM公式諸元', mazda2026], ['マツダ2026年KM発売', 'https://newsroom.mazda.com/ja/publicity/release/2026/202605/260521a.html']],
    next: '/new-vs-used-ownership-cost.html', action: '新車と中古車の保有費を入力する',
  },
  {
    slug: 'cx5-km-2026-s-ff-vs-l-4wd-sunroof-budget', car: 'cx-5',
    title: '新型CX-5 KMのS FFとL 4WD｜屋根・タイヤと購入額を分ける',
    lead: '2026年KM系でS FFとL 4WDを選ぶなら、グレード・駆動・サンルーフ有無の3条件を一度に混ぜず、見積書を同じ設備条件で照合します。',
    answer: 'マツダ2026年主要諸元ではS・FFは1640kg、WLTC 15.2km/L、L・4WDサンルーフなしは1740kg、WLTC 14.2km/L。両車4690×1860×1695mmで公表外寸は同じです。Lのメーカー装着サンルーフ有無で重量・室内高が変わるため、標準ルーフの値を全個体へ転記しません。',
    image: '/images/cars/cx-5/kmysdp-2026-l.webp', imageLabel: '2026年KM型Lを題材とする制作画像。Sの外装やサンルーフの有無を示しません。',
    facts: [['S・FF', '2026年5月、e-SKYACTIV G 2.5・6EC-AT、1640kg、WLTC 15.2km/L'], ['L・4WD', '同年次・同動力、サンルーフなし標準1740kg、WLTC 14.2km/L'], ['外寸', '両代表値は4690×1860×1695mm、最小回転半径5.6m'], ['サンルーフ', 'Lの有無で重量と室内高の公表列が変わる。装着時の保証・故障費を標準車へ推測しない'], ['意思決定', '駆動方式、グレード用品、冬タイヤと車庫を別の見積行に分ける']],
    inspection: '注文書にS/L、FF/4WD、サンルーフの有無、タイヤサイズと納車予定を明記。現車確認ではミラーを含む幅とゲートの開放高さ、後席・荷室を家族で試し、型式は個別の車検証で確定します。',
    fieldCheck: '自宅の車庫に幅1860mmの代表値をそのまま当てず、ドアを開けた時の通路を測ります。雪道の使用頻度と冬タイヤ・保管料を先に決め、オプション・保証・登録諸費用と年間距離を販売店の書面へ落とします。',
    decision: '4WDが必要ならLだけでなくS・4WDも同条件の見積り対象に残し、上級装備の価値を明確にします。FFで足りるならSの現金支出を基準に、L・4WDの増額を駆動と装備の二つの理由に分けて判断してください。',
    sources: [['マツダ2026年KM車種別諸元・S/L列', mazda2026], ['マツダ2026年KM環境仕様と型式注記', 'https://www.mazda.co.jp/content/dam/mazda/official/mazda-co-jp/cars/passenger/cx-5/catalog_spec/cx-5_catalog.pdf#page=74'], ['マツダ2026年CX-5発売資料', 'https://newsroom.mazda.com/ja/publicity/release/2026/202605/260521a.html']],
    next: '/first-year-car-cash-calendar.html', action: '購入初年度の現金を並べる',
  },
]
