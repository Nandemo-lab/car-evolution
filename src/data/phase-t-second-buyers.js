// Grade-year-specific questions from recorded GSC demand, without treating historical MSRP as a used quote.
const tantoXsa = 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10085041/'
const tantoXsa4wd = 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10085047/'
const tantoXturbo = 'https://u-catch.daihatsu.co.jp/catalog/TANTO/GRADE__10086163/'
const tanto2013 = 'https://www.daihatsu.com/jp/news/2013/20131003-1.html'
const tantoTurbo2013 = 'https://www.daihatsu.com/jp/news/2013/20131212-1.html'
const solioSpec = 'https://www.suzuki.co.jp/car/accessory/webbook/solio/data/all_page.pdf#page=26'
const solioRelease = 'https://www.suzuki.co.jp/release/a/2025/0116/'
const solioInterior = 'https://www.suzuki.co.jp/car/solio/interior/'
const spaciaSpec = 'https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf'
const spaciaRelease = 'https://www.suzuki.co.jp/release/a/2023/1109/'
const spaciaLibrary = 'https://www.suzuki.co.jp/suzuki_digital_library/1_auto/palette.html'

export const phaseTSecondBuyers = [
  {
    slug: 'tanto-la600-2013-x-sa-vs-x-turbo-safety-hill', car: 'tanto',
    title: '2013年タントX SAとXターボ｜坂道の加速と安全装備を分けて選ぶ',
    intro: '2013年10月X SA・FFと12月Xターボ・FFを比較します。ターボの有無だけでなく、SA表記の有無を販売個体の注文書で確認する購入判断です。',
    answer: 'ダイハツ個別諸元のX SA・FFはDBA-LA600S、930kg、JC08 28.0km/L。12月追加のXターボ・FFは同型式940kg、JC08 26.0km/Lです。両車3395×1475×1750mm、4人乗り。XターボとXターボ SAは別グレードで、名称がXターボだけの個体へスマートアシスト装着を推測しません。',
    image: '/images/cars/tanto/gen3-2013-la600s.png', imageLabel: '2013年LA600Sの制作画像。X SAと12月Xターボの装備・エンジン状態を写真から確定しません。',
    facts: [['X SA', '2013年10月自然吸気・FF・DBA-LA600S、930kg、JC08 28.0km/L'], ['Xターボ', '2013年12月ターボ・FF・DBA-LA600S、940kg、JC08 26.0km/L'], ['公表外寸', '両車3395×1475×1750mm。車庫のミラー・ドア開度は別測定'], ['安全装備の名前', '2013年12月にはXターボとXターボ SAの両方が追加された。SA表示を現車・書類で照合'], ['購入後', 'ターボ系整備、タイヤ、保証とスライドドアの作動を車両本体と別に見積もる']],
    inspection: '中古広告の「ターボ」だけでSA付と判断せず、販売当時の正式グレード、車台番号、装備票、作動表示を照合します。ターボ側は冷却・吸気系の点検、両車はCVT、ブレーキ、スライドドアと修復歴を販売店の書面で確認。安全装備を危険な方法で試しません。',
    fieldCheck: '家族が普段使う坂や合流を安全な試乗で比べます。チャイルドシートを装着し、左側の乗降と荷物の置き方を実車で確認。年走行距離と給油単価を同じ条件で入力し、JC08の2.0km/L差を実燃費と決めつけないでください。',
    decision: 'SAが必要ならXターボ SA装着個体を別に探し、Xターボの名称を誤認しない。自然吸気で坂道の使用に足りればX SAの整備状態と保証を優先します。ターボが必要なら個体の整備履歴と購入総額を同じ保有年数で比較します。',
    checkSteps: ['2013年10月X SAと12月Xターボの正式名・FFを固定する。', 'SA有無、坂道、ドア・CVT・ターボの整備を現車と書面で確認する。', '支払総額と年間燃料・整備費を分ける。'],
    sources: [['ダイハツ2013年X SA個別諸元', tantoXsa], ['ダイハツ2013年Xターボ個別諸元', tantoXturbo], ['ダイハツXターボ／Xターボ SA追加発表', tantoTurbo2013], ['ダイハツ2013年新型発売', tanto2013]],
    related: '/tanto-la600s-zenki-kouki.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '整備と燃料を別に比較する',
  },
  {
    slug: 'tanto-la600-2013-x-sa-ff-4wd-winter-door', car: 'tanto',
    title: '2013年タントX SA｜FFと4WDの冬用タイヤ・中古車状態',
    intro: '2013年10月発売のX SA・自然吸気・4人に固定し、雪の使用路面と下回りの状態でFFと4WDを選びます。ターボや2015年SAIIは含めません。',
    answer: 'ダイハツ個別諸元ではFFのDBA-LA600Sは930kg、JC08 28.0km/L、4WDのDBA-LA610Sは980kg、25.8km/L。両車3395×1475×1750mmで、公表全高は同じです。駆動の違いだけで冬道の安全を保証せず、タイヤと下回りの状態を確かめます。',
    image: '/images/cars/tanto/gen3-2013-la600s.png', imageLabel: '2013年3代目タントの制作画像。LA600S／LA610Sの駆動や下回り状態は示しません。',
    facts: [['FF', '2013年10月X SA自然吸気・DBA-LA600S、930kg、JC08 28.0km/L'], ['4WD', '同月同グレード・DBA-LA610S、980kg、JC08 25.8km/L'], ['車体', '両車3395×1475×1750mm・4人。後付け用品を含む入庫可否は現車で確認'], ['安全', '双方X SAに固定。後年のSAII・SAIIIを同一機能と扱わない'], ['冬の費用', '冬タイヤ4本、交換・保管、下回り整備と保証の実見積を分ける']],
    inspection: '車検証と現車のLA600S／LA610S、X SAと発売年月を照合。4WDは下回り・足回りの錆と損傷、タイヤの銘柄・残溝を確認。両車のスライドドア、空調、CVT、ブレーキ、安全支援の整備履歴を販売店へ書面で尋ねます。',
    fieldCheck: '自宅と送迎先の坂・雪の頻度を記録し、冬用タイヤを使う期間と保管場所を決めます。車庫ではアンテナやドアを開けた乗降幅を確認。子どもを乗せて後席と荷室を試し、駆動方式だけで使い勝手を決めません。',
    decision: '雪の頻度が低くFFで足りるなら状態と保証が良い個体を優先します。4WDが必要なら錆、タイヤと整備費を含む支払総額を先に確認。JC08の試験値の差を実際のガソリン代の確定差にしません。',
    checkSteps: ['同じ2013年10月X SAの型式と駆動を確定する。', '雪道、タイヤ、錆、ドアと車庫を現車で調べる。', '冬タイヤ・整備・保証を別行の見積へ加える。'],
    sources: [['ダイハツX SA FF個別諸元', tantoXsa], ['ダイハツX SA 4WD個別諸元', tantoXsa4wd], ['ダイハツ2013年発売・安全機能', tanto2013]],
    related: '/tanto-la600s-zenki-kouki.html', actionHref: '/parking-clearance.html', actionLabel: '車庫と用品の余裕を確認する',
  },
  {
    slug: 'solio-2025-hybrid-mg-vs-mz-ff-two-door-budget', car: 'solio',
    title: '2025年ソリオHYBRID MGとMZ｜同じ燃費で両側電動ドアを選ぶ',
    intro: '2025年1月のZ12E・FF・CVT同士に限定し、後席左のみと両側パワースライドドア、停止保持機能の必要性から中古候補を選びます。',
    answer: 'スズキ公式諸元ではMG・FFは1000kg、MZ・FFは1030kgで、両方3810×1645×1745mm、WLTC 22.0km/Lです。公式の室内装備説明はMGの左側パワードア、MZの両側パワードアを区別します。MZの停止保持機能付ACCもMGへ転記しません。同じ試験燃費から装備差の費用回収は計算できません。',
    image: '/images/cars/solio/gen4-2020.webp', imageLabel: '同じ4代目ソリオの制作画像。2025年改良後MG／MZの顔やドア装備を示しません。',
    facts: [['HYBRID MG・FF', '2025年1月・5AA-MAD7S、1000kg、WLTC 22.0km/L'], ['HYBRID MZ・FF', '同月・同型式、1030kg、WLTC 22.0km/L'], ['外寸', '両車3810×1645×1745mm、5人。車庫のドア開口とミラーは別確認'], ['パワードア', 'MGは左側、MZは両側標準。MGには左側非装着の受注生産設定もあるため装備票で照合'], ['停止保持', '2025年発表の停止保持機能付ACCはMZとBandit MVのみと明記']],
    inspection: 'MAD7Sの型式だけではMG/MZを識別できないため正式グレード・メーカーオプション票、2025年改良時期を照合します。左右のドアを安全な位置で開閉し、挟み込み防止の点検、センサーやカメラの修理履歴、保証の対象を確認します。',
    fieldCheck: '家族が左右どちらから乗降するか、車庫の左右の障害物と歩道への開閉動線を実車で調べます。渋滞の停止保持機能が必要なら取扱説明書と機能表示を確認。実際の2台の見積書でタイヤ、ドア修理、保証を別に並べます。',
    decision: '右側の電動ドアや停止保持が必要ならMZの装備が実在し、保証が付く個体を選びます。左側だけで十分ならMGの整備状態を比べます。現行カタログ本体価格やWLTCが等しいことを中古価格差・総費用の証明にしません。',
    checkSteps: ['2025年1月・FF・MG/MZの正式名とオプションを確認する。', '左右のドア、停止保持、車庫の動線を試す。', '販売個体の支払総額とドア保証を分けて比較する。'],
    sources: [['スズキ2025年改良発表・グレード別機能', solioRelease], ['スズキ2025年主要諸元', solioSpec], ['スズキ後席パワードアのグレード別説明', solioInterior]],
    related: '/solio-2025-standard-vs-bandit.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '装備と保証を含む総額を比べる',
  },
  {
    slug: 'solio-2025-hybrid-mz-ff-4wd-winter-camera', car: 'solio',
    title: '2025年ソリオHYBRID MZのFFと4WD｜冬の装備・全方位ナビ',
    intro: '同じ2025年1月MZ・Z12E・CVTでFFと4WDを比較。冬の使用と全方位モニターナビの標準／オプション条件を別々に確認します。',
    answer: 'スズキ公式諸元ではMZ・FFは1030kg、WLTC 22.0km/L、4WDは1070kg、20.7km/L。両車3810×1645×1745mmです。2025年発売資料ではMZの4WDは全方位モニター付メモリーナビと通信機が標準、FFはメーカーオプション設定です。装着差を駆動の燃費差に混ぜません。',
    image: '/images/cars/solio/gen4-2020.webp', imageLabel: '4代目ソリオの制作画像。2025年MZのFF／4WDやナビ装着の判定には使いません。',
    facts: [['MZ・FF', '2025年1月・5AA-MAD7S、1030kg、WLTC 22.0km/L、全方位ナビはメーカーオプション'], ['MZ・4WD', '同月・同型式、1070kg、WLTC 20.7km/L、全方位ナビは標準'], ['車体', '両方3810×1645×1745mm・5人。ルーフ用品と車庫の余裕は別測定'], ['安全・便利', '停止保持機能付ACCはMZの機能。ナビ装着有無と混同しない'], ['冬の支出', '4WDでも冬タイヤの銘柄・残溝、交換・保管と下回りの整備を個体別に見積もる']],
    inspection: '車検証と注文書でMZ・FF／4WDと発売年月を照合。同じ型式MAD7Sでも駆動は確定できません。全方位カメラの表示、四隅と配線の修理履歴、左右パワードア、下回りの錆、タイヤを現車と整備記録で確認します。',
    fieldCheck: '冬の道路と坂の使用頻度、タイヤ保管場所を決めます。車庫の幅1645mm・高さ1745mmは代表値で、ミラーや用品込みで管理者に適合を確認。FFのナビ装着個体も候補に残し、装備を揃えた中古見積書を取ります。',
    decision: '4WDが必要な地域なら冬タイヤと下回り状態を最優先します。FFで足りるなら全方位ナビ装着の実車を比較し、装備なしFFと標準ナビ4WDの価格差を駆動だけの差と扱いません。WLTCを実燃費と断定せず支払総額を比べます。',
    checkSteps: ['同じ2025年1月MZの駆動とナビ装着票を確認する。', 'カメラ、下回り、冬タイヤと車庫を実車で確かめる。', 'ナビ有無を揃えた見積に冬費用を加える。'],
    sources: [['スズキ2025年MZ駆動・ナビ条件', solioRelease], ['スズキ2025年主要諸元', solioSpec], ['スズキ室内装備・カメラ案内', solioInterior]],
    related: '/solio-2025-hybrid-mg-vs-mz-ff-two-door-budget.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '装備を揃えた冬費用を比べる',
  },
  {
    slug: 'spacia-mk94-2023-custom-gs-vs-xs-turbo-ff-family', car: 'spacia',
    title: '2023年スペーシア カスタムGSとXSターボ｜送迎と坂道の購入費',
    intro: '2023年11月のカスタム・FF・CVTで、自然吸気GSとXSターボを比較。送迎の後席、加速、タイヤと保証を一つの中古候補表にします。',
    answer: 'スズキ2023年資料ではカスタムHYBRID GS・FFは5AA-MK94S、890kg、WLTC 23.9km/L。HYBRID XSターボ・FFは4AA-MK54S、910kg、21.9km/L。両車3395×1475×1785mmです。後席マルチユースフラップはGSで同等と推測せず、公式発表の適用対象はXSとXSターボを確認します。',
    image: '/images/cars/spacia/gen3-2023.webp', imageLabel: '2023年3代目標準系を題材とする制作画像。カスタムGS・XSターボの外装、後席フラップは示しません。',
    facts: [['カスタムGS', '2023年11月・自然吸気FF・5AA-MK94S、890kg、WLTC 23.9km/L'], ['カスタムXSターボ', '同月・ターボFF・4AA-MK54S、910kg、WLTC 21.9km/L'], ['車庫', '両方3395×1475×1785mm・4人。タイヤや用品を含む実車で確認'], ['後席', 'マルチユースフラップはメーカー発表でXS／XSターボ対象。GSに装着済みと推定しない'], ['装備と費用', 'XS系の15インチホイールとターボ整備を実車・見積書で確認し、カタログ価格から中古差額を推定しない']],
    inspection: '車検証MK94S／MK54S、2023年発売時の正式グレードを照合。ターボの冷却・吸気、両車のCVT、タイヤ4本、スライドドアと整備・保証履歴を確認します。後席フラップを各モードで操作し、シート固定部の損傷も調べます。',
    fieldCheck: '送迎で使う席とベビーカーを現車に載せ、後席の姿勢や荷室との両立を試します。坂道と合流の加速を安全な試乗で比べ、車庫の全高上限が1785mmに近ければ用品と設備規約を管理者と確認してください。',
    decision: '後席フラップやターボの余裕が必要ならXSターボの機能と保証を確認します。GSで足りるなら個体状態とタイヤ・保証を優先。WLTC 2.0km/L差を実際の支払額とせず、現行の中古見積と整備費を同じ保有期間で比べます。',
    checkSteps: ['2023年11月カスタムGS／XSターボの型式を確定する。', '後席フラップ、坂道、タイヤとターボの履歴を実車で確認する。', '実見積に整備・保証とタイヤ交換費を分ける。'],
    sources: [['スズキ2023年スペーシア発売・装備条件', spaciaRelease], ['スズキ2023年カスタム個別諸元', spaciaSpec], ['スズキ公式デジタルライブラリー', spaciaLibrary]],
    related: '/spacia-mk94-2023-multi-use-flap.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '後席と維持費を比べる',
  },
]
