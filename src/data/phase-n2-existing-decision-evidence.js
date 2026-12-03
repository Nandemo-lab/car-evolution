// Contract-ready evidence for existing purchase guides. These notes never infer
// equipment or used prices from a representative image; the renderer also
// resolves the exact manufacturer specification rows before writing a page.
export const phaseN2ExistingDecisionEvidence = {
  'forester-sl-premium-vs-sport-powertrain': {
    record: '見積書にPremium S:HEV／SPORT、発売年月、型式、駆動方式を同じ順で転記し、EX装備は車台番号に対応する装備表で有無を確認します。',
    inspection: '同じ乗員と荷物で発進、後席、荷室を試し、装着タイヤと保証対象を撮影ではなく販売書面へ残します。',
    href: '/used-car-estimate-compare.html', label: '2台の支払条件を同じ欄で比較',
  },
  'levorg-vn-2021-gth-vs-sti-sport-r': {
    record: 'GT-H EXの1.8LとSTI Sport R EXの2.4Lを車検証・初度登録年・正式グレードで固定し、後年装備を2020年車へ遡らせません。',
    inspection: 'タイヤ銘柄と残溝、足回りの交換記録、保証の対象部品を候補別に保存し、試乗は同じ経路と乗員で行います。',
    href: '/car-loan-three-five-ten-year-ownership.html', label: '整備費を含む借入条件を比較',
  },
  'vellfire-40-z-premier-vs-executive-lounge': {
    record: 'HEV・FF・7人の対象行を注文書に記し、Executive Loungeの2列目装備とメーカーオプションを現車のスイッチと装備表で照合します。',
    inspection: '家族が2列目へ乗り、3列目への移動、荷物、車庫でのドア開閉を試した結果を、用品・保証の見積明細と一緒に残します。',
    href: '/used-car-condition-checklist.html', label: '中古個体の装備と状態を確認',
  },
  'roox-bb-standard-vs-highwaystar': {
    record: 'S自然吸気とハイウェイスターGターボの正式名称、駆動、初度登録年を販売票と車検証で照合し、後年の追加グレードを混ぜません。',
    inspection: '左右ドアの電動設定、運転支援の警告表示、ターボ系の整備記録、タイヤを個別に確認し、送迎側のドアで乗降を再現します。',
    href: '/used-power-sliding-door-check.html', label: '電動ドアの現車点検へ',
  },
  'tanto-la650-standard-vs-custom': {
    record: 'XターボとカスタムRSをFFターボ同士で固定し、型式、発売年月、ドア装備を注文書と年次別公式資料へ対応させます。',
    inspection: '助手席側開口で家族が乗降し、左右ドアの作動、外装交換歴、タイヤと保証を候補ごとの点検票へ記録します。',
    href: '/rainy-day-child-boarding-doors.html', label: '送迎時の乗降を再現',
  },
  'rav4-50-adventure-vs-gz-face': {
    record: 'AdventureとG Z packageの2019年ガソリン4WDを正式グレードと型式で固定し、用品を含む全幅・全高を車庫条件へ照合します。',
    inspection: '同じ駐車枠で前後左右の余白、ドア開口、タイヤ、駐車支援の装着を確認し、後付け外装は別寸法として実測します。',
    href: '/parking-clearance.html', label: '車庫寸法へ候補値を入力',
  },
  'corolla-cross-2021-hybrid-g-vs-z': {
    record: '2021年HEV・FFのGとZを注文書へ記載し、電動バックドアなどが標準かオプションかを車台番号に対応する装備表で確認します。',
    inspection: '後席を普段の位置に固定し、ゲート後方余白、荷物の積み方、タイヤと保証を両車で同じ順に試します。',
    href: '/minivan-back-gate-parking-space.html', label: 'ゲート後方の必要空間を確認',
  },
  'hustler-mr92-2020-hybrid-g-vs-x': {
    record: '2020年HYBRID G／Xの自然吸気FFを車検証と装備表で固定し、安全支援の非装着仕様を外観だけで装着済みにしません。',
    inspection: '冬用を含むタイヤ、内装、シート操作、安全支援の警告表示、納車整備と保証範囲を候補別に記録します。',
    href: '/winter-family-suv-checklist.html', label: '冬の使用条件と装備を整理',
  },
  'spacia-mk94-hybrid-g-vs-x-2023': {
    record: '2023年標準スペーシアのHYBRID G／X・FFを固定し、カスタム系列や異なる駆動の装備を見積書へ混ぜません。',
    inspection: '後席を子どもの位置に置き、左右スライドドア、チャイルドシート適合、荷物、タイヤと保証を両候補で確認します。',
    href: '/stroller-and-shopping-cargo-plan.html', label: '後席と荷物を同時に試す',
  },
  'serena-c28-luxion-vs-highwaystar-v': {
    record: 'e-POWER・FFでもLUXION 7人とハイウェイスターV 8人を別候補として、定員、型式、運転支援の装着条件を注文書へ残します。',
    inspection: '全員着座で3列目への通路と荷物を試し、タイヤ、後席装備、保証を候補別に確認して定員不足を価格差で代用しません。',
    href: '/eight-passenger-minivan-seat-plan.html', label: '7人・8人の席と荷物を配置',
  },
  'freed-gb3-2008-seven-eight-seat-school-run': {
    record: 'GB3・FFのG 7人とG Lパッケージ8人を車検証と公式対象行へ対応させ、後席中央ベルトと定員を販売書面へ残します。',
    inspection: '通学用品を積んだまま全席のベルト、3列目への移動、空調とシート可動部を試し、保証対象を見積書へ分けます。',
    href: '/eight-passenger-minivan-seat-plan.html', label: '8席を実際の乗員へ割り当て',
  },
  'freed-gb3-2008-ff-4wd-height-1730-garage': {
    record: 'GB3 FFとGB4 4WDの7人仕様を分け、公表全高1715／1745mmと車庫規約の測定条件を同じ確認票へ記します。',
    inspection: '用品・アンテナ込みの最高点、入口勾配、冬タイヤ、下回りと駆動系の整備記録を現車で確認します。',
    href: '/parking-clearance.html', label: '車庫高と候補車を照合',
  },
  'stepwgn-rf1-1996-n-five-vs-w-eight-seat': {
    record: 'E-RF1のN 5人／W 8人、座席仕様、後席空調を車検証と発売時資料へ対応させ、未確認のW燃費を補完しません。',
    inspection: '全席を使う状態で荷物、シート固定、ベルト、後席空調を試し、部品供給と保証の回答を販売書面へ残します。',
    href: '/used-car-estimate-repair-warranty-total.html', label: '修理・保証を購入総額へ追加',
  },
  'stepwgn-rg-2007-g-side-lift-seven-vs-eight': {
    record: '通常G 8人とサイドリフト車7人を型式・定員・装置名で分け、利用者、介助者、残る乗員を注文書の席へ割り当てます。',
    inspection: '自宅と通院先で座面の可動範囲、介助者の位置、装置の点検履歴、交換部品と保証を販売店立会いで確認します。',
    href: '/wheelchair-passenger-slope-vehicle.html', label: '介助動線と車両仕様を確認',
  },
  'sienta-2015-g-ff-seven-4wd-six-seat-snow': {
    record: '2015年GガソリンのFF 7人／4WD 6人を車検証へ対応させ、公表全高1675／1695mmと車庫上限を記録します。',
    inspection: '必要人数を乗せて荷物と通路を試し、冬タイヤ、駆動系、保険、保証を別明細にして定員差を燃料費へ置き換えません。',
    href: '/third-row-everyday-or-occasional.html', label: '必要な席数と3列利用を整理',
  },
  'stepwgn-rf1-1999-g-speedy-roof-1900-parking': {
    record: 'GF-RF1の通常G／スピーディーと公表全高1830／1915mmを固定し、1900mm制限に用品・入口勾配を含むか管理者へ確認します。',
    inspection: '屋根とスポイラーの交換歴、後席空調、全席使用時の荷物、屋外駐車へ変える契約費を候補別に記録します。',
    href: '/parking-height-1900-minivan.html', label: '1900mm車庫の確認順へ',
  },
  'harrier-30-2003-airs-ff-4wd-1800-weight-limit': {
    record: 'AIRS 3.0LのFF 1730kg／4WD 1830kgを公式対象行で固定し、1800kg上限が車両重量か積載込みか管理規約で確定します。',
    inspection: '足回りと駆動系の修理歴、タイヤ、用品、車幅とドア開口を現車で確認し、車庫変更費を片側だけへ加えます。',
    href: '/parking-weight-2000-minivan.html', label: '機械式車庫の重量条件を読む',
  },
  'forester-sj-2012-2015-height-1700-garage': {
    record: 'SJ5の2012年2.0i／2015年2.0i-Lと公表全高1695／1715mmを分け、1700mm制限へ年式とグレードを固定して照合します。',
    inspection: 'ルーフ用品、タイヤ、入口勾配、足回り、安全装備の装着状態と保証を年次別に確認し、5mm余白を入庫保証にしません。',
    href: '/parking-clearance.html', label: '高さ制限を実寸で判定',
  },
  'sienta-2015-g-wheelchair-five-vs-seven-estimate': {
    record: 'NSP170G通常G 7人／NSP172G車いす仕様5人を型式・定員・固定方式で分け、利用する車いすと乗員を注文書へ記載します。',
    inspection: '自宅でスロープ、固定具、介助者の立ち位置、可動部の点検履歴と保証を販売店立会いで確認します。',
    href: '/wheelchair-passenger-slope-vehicle.html', label: '車いすと介助動線を現車確認',
  },
  'prius-30-2011-g-vs-2012-phv-s-home-charging-estimate': {
    record: '2011年Gと2012年PHV Sの正式型式・電池保証を固定し、自宅と日常駐車先で充電契約が成立する日を別条件で記録します。',
    inspection: '充電ケーブル、設備工事、契約費、電池保証と車体状態を確認し、充電不能期間を電気走行の節約へ算入しません。',
    href: '/used-car-estimate-compare.html', label: '設備費を含む支払総額へ',
  },
}
