// Cross-brand decisions use a fixed manufacturer grade and publication year.
// Catalogue figures are screening conditions, never a quote for a used vehicle.
const hondaNbox = 'https://www.honda.co.jp/factbook/auto/nbox/202310/4231005-n-box.pdf#page=37'
const suzukiSolio = 'https://www.suzuki.co.jp/car/accessory/webbook/solio/data/all_page.pdf#page=26'
const subaruForester = 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10116369'
const mazdaCx5 = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_201810.pdf#page=1'
const nissanKicks = 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2'
const hondaVezel = 'https://www.honda.co.jp/factbook/auto/VEZEL/202104/P29.pdf#page=1'

export const phaseUCrossBrandBuyers = [
  {
    slug: 'nbox-jf5-2023-vs-solio-mg-2025-fifth-seat-garage', car: 'n-box',
    title: 'N-BOXからソリオへ｜5人目の席と車庫幅で買い替え判断',
    intro: '2023年N-BOX標準FFと2025年ソリオHYBRID MG・FFを比較。軽の4人定員では足りない家庭が、5人目の席、車庫の通路、買い替えの現金を順に決めます。',
    answer: 'Hondaの2023年標準N-BOXは4人・3395×1475×1790mm、スズキの2025年HYBRID MG・FFは5人・3810×1645×1745mm。ソリオは全長415mm、全幅170mm大きく、全高は45mm低い公表値です。5人を合法的に乗せる必要があるならN-BOXの荷室を工夫しても定員は増えません。一方で幅1700mm制限の車庫ではソリオの公表値との差は55mmにすぎず、ミラーと開扉は別に確認します。',
    imageOmittedReason: '照合済み制作画像はありません。2023年標準車と2025年MGの外装を同縮尺で示す画像は未制作です。両社の写真と現車で照合してください。',
    facts: [
      ['N-BOX・2023年標準FF', '6BA-JF5、4人、3395×1475×1790mm。軽自動車の後席を5人目の席と数えない'],
      ['ソリオ・2025年HYBRID MG FF', '5AA-MAD7S、5人、3810×1645×1745mm、WLTC 22.0km/L。駆動・グレード・年次を固定'],
      ['駐車枠の差', 'ソリオは公表値で長さ＋415mm、幅＋170mm、高さ−45mm。ミラー、開扉、ゲート、ルーフ用品は含まない'],
      ['燃料代の境界', 'N-BOXとソリオのWLTCは車両・動力が違う。年走行距離と両車の現実的な給油量を同じ期間で記録して見積もる'],
      ['買い替え現金', 'N-BOXの査定額から残債を分け、ソリオの登録・初回整備・保険・保証を加えた見積と受払時期を照合'],
    ],
    inspection: 'ソリオのMGは上級MZの右側電動スライドドアや停止保持機能付ACCを備えると決めつけません。正式グレードとオプション票、左側パワードアの有無、装備の作動と整備履歴を個体ごとに確認します。N-BOX側もJF5と4人定員を車検証で確定し、買い替え元の査定は有効期限と残債精算日を確かめます。',
    fieldCheck: '家族5人が座った状態でシートベルトとチャイルドシート、荷室に必要な荷物が収まるかを現車で試します。自宅と送迎先の車庫長・幅・高さ、開扉側の障害物を測り、ソリオの幅1645mmだけで適合と判定しません。',
    decision: '常時5人が必要ならソリオの5人席が使えるかを優先します。4人までで足りるならN-BOXを維持した場合の修理費と、ソリオ購入時の差額現金を実見積で比較。査定を頭金と購入額控除に二重計上せず、保険、税、タイヤ、保証の条件を揃えてください。',
    decisionTable: { title: '家族と車庫の条件で候補を絞る', columns: ['先に確かめる条件', 'N-BOX標準FF', 'ソリオMG FF'], rows: [['乗車定員', '4人。5人が乗る用途には不適合', '5人。チャイルドシート位置も実車確認'], ['全幅1600mm制限', '公表幅との差125mm', '公表幅が45mm超過。管理者に確認'], ['全幅1700mm制限', '公表幅との差225mm', '公表幅との差55mm。ミラー・開扉は別確認']], body: '幅の差は公表車体幅と設備表示の単純差です。設備の測定基準と安全余白、実車のミラー・ドア・タイヤを必ず確認してください。' },
    checkSteps: ['JF5標準FF・4人と2025年MG FF・5人の車検証・個別諸元を照合する。', '家族全員の席、荷物、車庫の開扉・ゲートを現車で試す。', '査定手取り・残債・購入支払総額と初回整備を月別に並べる。'],
    sources: [['Honda 2023年N-BOX発売・実車写真', 'https://global.honda/jp/news/2023/4231005-n-box.html'], ['Honda 2023年N-BOX主要諸元', hondaNbox], ['スズキ2025年ソリオ改良・装備と写真', 'https://www.suzuki.co.jp/release/a/2025/0116/'], ['スズキ2025年ソリオ主要諸元', suzukiSolio]],
    related: '/solio-2025-hybrid-mg-vs-mz-ff-two-door-budget.html', actionHref: '/sale-loan-balance-purchase-cash.html', actionLabel: '売却手取りと購入現金を分ける',
  },
  {
    slug: 'forester-sk9-2018-xbreak-vs-cx5-kf-xd-proactive-2018-winter', car: 'forester',
    title: '2018年フォレスターX-BREAKとCX-5 XD｜冬道と整備費を分けて選ぶ',
    intro: '2018年フォレスターSK9 X-BREAKのガソリンAWDと、同年10月改良CX-5 KF XD PROACTIVEディーゼル4WDを、冬のタイヤ・車庫・整備履歴で比較します。',
    answer: 'SUBARUの個別諸元ではX-BREAKは4625×1815×1730mm、17インチ・レギュラーガソリン・AWD。マツダ2018年10月諸元のXD PROACTIVE 4WDは4545×1840×1690mm、2.2Lディーゼルです。CX-5は公表値で80mm短く25mm幅広く40mm低い。フォレスターのJC08とマツダのWLTCを直接引き算して燃料代差にせず、軽油とガソリン、タイヤ、DPF等の整備履歴を個体別に確認します。',
    imageOmittedReason: '照合済み制作画像はありません。両車の年次とグレードを一致させた画像は未制作です。発売写真と販売個体の現車を照合してください。',
    facts: [
      ['フォレスター・2018年7月X-BREAK', '5BA-SK9、2498ccガソリン、AWD・CVT・5人、4625×1815×1730mm、225/60R17。JC08 14.6km/L'],
      ['CX-5・2018年10月XD PROACTIVE 4WD', '3DA-KF2P、2188ccディーゼル、5人、4545×1840×1690mm。AT／MTと17／19インチの選択は注文票で別確認'],
      ['駐車と乗降', 'CX-5は80mm短いが25mm幅広い。駐車枠の長さだけで選ばず、冬の除雪幅とドアを開ける通路を測る'],
      ['異なる燃費試験', 'フォレスターのJC08 14.6km/LとCX-5のWLTCは試験方式が異なる。差額回収の根拠には使わない'],
      ['冬の実支出', '車両ごとの冬タイヤ、下回り防錆、法定点検、燃料単価、ディーゼル排気系の診断・保証を別行に置く'],
    ],
    inspection: 'CX-5はXD PROACTIVEでもAT・MT、4WD、17インチへの変更、19インチ、サンルーフ等の組合せがあり、広告の写真でタイヤと装備を固定しません。車検証KF2P、注文票、実車タイヤのサイズと残溝、DPF警告・再生履歴、エンジンオイル管理を確認。SK9もAWD系、CVT、EyeSightの整備・校正、下回り腐食を販売店の点検記録で照合します。',
    fieldCheck: '実際の雪道・坂を使う頻度と冬タイヤ交換・保管の負担を先に書きます。自宅車庫で幅1840mm側の開扉、ミラーと雪かきの余地を測り、家族と荷物を両車へ載せて後席・ゲートの動線を試します。',
    decision: '片方を冬道で優位と決めつけず、双方の4WD機構とタイヤ状態を確かめます。短距離走行が中心ならディーゼル排気系の診断内容と保証を重視し、長距離中心でも軽油代の節約を保証しません。個別の購入総額、冬タイヤ、最初の整備、保証を同期間で見積もってください。',
    decisionTable: { title: '冬の購入候補を現車で減らす', columns: ['条件', 'フォレスターSK9', 'CX-5 KF2P'], rows: [['全幅1830mm制限', '1815mm・公表差15mm', '1840mm・公表値で10mm超過'], ['燃料と整備', 'レギュラーガソリン・CVT／EyeSight点検', '軽油・ディーゼル排気系とAT／MTの確認'], ['冬タイヤ', '225/60R17の装着状態と保管費を見積もる', '17／19インチの現車装着サイズを確認して見積もる']], body: '公表幅はミラー、開扉、積雪を含みません。狭い設備では諸元上の余白だけで適合を断定しないでください。' },
    checkSteps: ['SK9 X-BREAKと2018年10月KF2P XD PROACTIVE 4WDの年次・変速機を照合する。', 'タイヤ、下回り、排気系・EyeSight整備、車庫の開扉を現車で確認する。', '燃料、冬タイヤ、整備、保証を同じ期間で実見積から比べる。'],
    sources: [['SUBARU 2018年新型フォレスター発表・写真', 'https://www.subaru.co.jp/press/news/2018_06_20_5987/'], ['SUBARU 2018年X-BREAK個別諸元', subaruForester], ['マツダ2018年CX-5商品改良・写真', 'https://newsroom.mazda.com/ja/publicity/release/2018/201810/181011a.html'], ['マツダ2018年10月CX-5主要諸元・XD PROACTIVE列', mazdaCx5]],
    related: '/cx5-kf-2023-20s-vs-xd-proactive-4wd-fuel-inspection.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '冬の整備費と購入総額を比べる',
  },
  {
    slug: 'kicks-p15-2022-x-vs-vezel-rv5-2021-ehev-x-garage', car: 'kicks',
    title: 'キックスe-POWERとヴェゼルe:HEV｜車庫と中古電池保証の比較',
    intro: '2022年7月改良キックスX・2WDと2021年ヴェゼルe:HEV X・FFに限定し、都市部の車庫、家族の荷物、ハイブリッドの保証・支払総額を調べます。',
    answer: '日産2022年7月主要諸元のキックスX・2WDは4290×1760×1605mm・5人、Honda 2021年ヴェゼルe:HEV X・FFは4330×1790×1580mm・5人。ヴェゼルは公表値で40mm長く30mm幅広く25mm低い。両車とも電動駆動を含みますが方式と保証条件を同一視せず、WLTC値だけで中古車の燃料費と電池交換費を決めません。',
    imageOmittedReason: '照合済み制作画像はありません。2022年Xと2021年e:HEV Xを同縮尺で照合した画像は未制作です。両社の公式写真と現車を確認してください。',
    facts: [
      ['キックスX・2022年7月・2WD', '6AA-RP15、e-POWER、5人、4290×1760×1605mm。2020年発売型と改良後の諸元を混同しない'],
      ['ヴェゼルe:HEV X・2021年4月・FF', '6AA-RV5、5人、4330×1790×1580mm、WLTC 25.0km/L。Z・4WDの公表値を転用しない'],
      ['車庫の目安', 'ヴェゼルは公表値で長さ＋40mm・幅＋30mm・高さ−25mm。ミラー、ドア、ゲート、用品と管理規約は別確認'],
      ['動力と電池', '日産e-POWERとHonda e:HEVの構成は異なる。駆動用・補機電池、診断書、残保証を個別に確認する'],
      ['購入総額', '年式と走行距離だけで中古価格や電池交換を推測しない。整備、タイヤ、保険、保証を2枚の見積書へ分ける'],
    ],
    inspection: 'キックスの2022年7月改良後X・RP15とヴェゼルの2021年4月RV5を車検証・装備票で確認。2020年キックスの旧仕様やヴェゼルZの大型タイヤを同じグレードと扱いません。試乗前に駆動用電池・補機電池の診断可否、メーター警告、リコール対応、カメラ校正・タイヤと事故修復歴、保証の対象と期限を販売店に書面で求めます。',
    fieldCheck: '駐車場の幅・高さ、ドアを開けた歩行空間、ベビーカーを積んだときの後席とゲートを両方の実車で試します。年走行距離と給油単価を共通にし、試験WLTCをそのまま実燃費へ転用しない感度幅を設けます。',
    decision: '狭い車庫では公表幅30mm差よりミラー・乗降・ゲートの実測が先です。両方入庫可能なら電池診断と保証、整備履歴が確認できる個体を優先し、取得費と毎年の燃料・タイヤ・保険を同じ保有年数で比べます。発売時の新車価格から中古の値引きや将来売却額は推測しません。',
    decisionTable: { title: '駐車条件と電池保証を別々に判定', columns: ['確認条件', 'キックスX・2022年', 'ヴェゼルe:HEV X・2021年'], rows: [['全幅1780mm制限', '1760mm・公表差20mm', '1790mm・公表値で10mm超過'], ['車高1600mm制限', '1605mm・公表値で5mm超過', '1580mm・公表差20mm'], ['電池と保証', 'e-POWERの駆動用・補機電池診断と保証期限', 'e:HEVの駆動用・補機電池診断と保証期限']], body: '数値上の差は入庫許可を意味しません。タイヤ、アンテナ、ミラー、床勾配、設備規約と販売個体の実寸を確認してください。' },
    checkSteps: ['キックス2022年X・RP15とヴェゼル2021年e:HEV X・RV5を固定する。', '車庫、荷室、電池診断、リコール・整備履歴と保証を確認する。', '同じ走行距離・保有期間で実見積の取得費と維持費を比較する。'],
    sources: [['日産2022年キックス改良・参考写真（掲載車のグレードに注意）', 'https://global.nissannews.com/ja-JP/releases/220719-01-j'], ['日産2022年7月キックスX個別諸元', nissanKicks], ['Honda 2021年ヴェゼル発売・参考写真', 'https://global.honda/jp/news/2021/4210422-vezel.html'], ['Honda 2021年e:HEV X個別諸元', hondaVezel]],
    related: '/vezel-rv-2021-ehev-x-vs-z-ff.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '電池保証と総額を比べる',
  },
]
