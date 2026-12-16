// Each question fixes the manufacturer year, grade, seating and drive before discussing costs.
// Historical MSRP is deliberately omitted: only a current written used-car quote can price a vehicle.
const toyota2019 = 'https://global.toyota/jp/newsroom/toyota/25996186.html'
const noahX = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201901/10119418/'
const noahHybridX = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-NOAH/201901/10119407/'
const voxyZS = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201901/10119385/'
const voxyKirameki = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201901/10119403/'
const voxyKirameki4wd = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-VOXY/201901/10119405/'
const voxyEquipment = 'https://toyota.jp/pages/contents/voxy/003_p_007/pdf/spec/voxy_special_equipment_list_201901.pdf#page=1'
const honda2011 = 'https://www.honda.co.jp/factbook/auto/nbox/201111/P20.pdf#page=1'
const honda2015 = 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/performance/spec/pdf/spec_nbox.pdf#page=1'
const honda2015Release = 'https://global.honda/jp/news/2015/4150205-n-box.html'
const mazda2023 = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=1'
const mazdaEquipment = 'https://www.mazda.co.jp/globalassets/assets/cars/cx-5/common/pdf/cx-5_specification_202210.pdf#page=6'
const mazdaRelease = 'https://newsroom.mazda.com/ja/publicity/release/2023/202309/230904a.html'

export const phaseTNextBuyers = [
  {
    slug: 'noah-80-2019-x-gas-eight-vs-hybrid-x-seven-family-cash', car: 'noah',
    title: 'ノア80系Xの2019年型｜ガソリン8人とハイブリッド7人の家計判断',
    intro: '2019年1月型のX同士に限定し、燃料代の試算より先に8人席が必要かを決めます。ハイブリッドXを8人乗りと読み替えない比較です。',
    answer: 'トヨタの個別諸元ではガソリンX・FF・8人はDBA-ZRR80G、1570kg、JC08 16.0km/L。ハイブリッドX・FF・7人はDAA-ZWR80G、1610kg、JC08 23.8km/Lです。両車は4695×1695×1825mmですが、席数と動力系が違います。燃費の試験差だけから中古購入差額の回収年数を約束できません。',
    image: '/images/cars/noah/gen3-2017-zwr80g-post-facelift.png', imageLabel: '80系ノア2017年改良型を題材とする制作画像。2019年Xの7／8席や動力・実車装備は示しません。',
    facts: [['ガソリンX', '2019年1月FF・8人、DBA-ZRR80G、1570kg、JC08 16.0km/L'], ['ハイブリッドX', '同月FF・7人、DAA-ZWR80G、1610kg、JC08 23.8km/L'], ['車庫', '両方4695×1695×1825mm。ミラー、後方ゲート、用品はこの公表外寸に含めて判定しない'], ['後席', '8人のベンチと7人の独立席では3列目への通路とチャイルドシート配置が変わる'], ['資金', 'ハイブリッドの駆動用電池診断と保証を別見積にし、購入時支出と給油費を混ぜない']],
    inspection: '車検証のZRR80G／ZWR80G、7／8人定員を確認。後席、スライドドア、整備記録と修復歴を現車で調べ、ハイブリッドは駆動用電池の診断書と保証条件を販売店に求めます。安全装備の作動を危険な方法で試しません。',
    fieldCheck: '家族の人数とチャイルドシートの位置を決め、2列目を固定した状態で3列目に乗り降りします。自宅の車庫ではゲート開放とドアの通路を実測。年間走行距離と燃料単価を同一にし、実燃費の幅を自分で入力してください。',
    decision: '8席が必須ならガソリンXが対象です。7席で足りるなら個体別の購入総額、保証、電池診断と整備見積を揃え、同じ保有年数で比較します。JC08は実使用の支出を保証しません。',
    checkSteps: ['2019年1月XのFFと7／8人を装備票で固定する。', '2列目、3列目、電池診断と保証を現車・書面で確認する。', '支払総額と年ごとの燃料・整備費を別行で比較する。'],
    sources: [['トヨタ ノアXガソリン8人個別諸元', noahX], ['トヨタ ノアハイブリッドX 7人個別諸元', noahHybridX], ['トヨタ 2019年1月改良', toyota2019]],
    related: '/noah-80-2019-x-eight-vs-si-wxb2-eight-used.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '8人と7人の実見積を入力する',
  },
  {
    slug: 'noah-x-vs-voxy-kirameki-2019-eight-winter-garage', car: 'noah',
    title: 'ノアXとヴォクシー煌IIの2019年8人乗り｜幅と冬の車庫条件',
    intro: '2019年1月のノアX・FFとヴォクシーZS煌II・4WDを8人席で比較。中古の候補が別の駆動・外装のとき、車庫幅と高さの両方から絞ります。',
    answer: 'トヨタ個別諸元ではノアX・FFは4695×1695×1825mm、1570kg、JC08 16.0km/L。ヴォクシーZS煌II・4WDは4710×1735×1870mm、1690kg、JC08 14.8km/L。後者は15mm長く40mm幅広く45mm高い代表値です。幅1700mm・高1850mmの設備なら煌IIは両方の上限を公表値で超えます。',
    image: '/images/cars/noah/gen3-2017-zwr80g-post-facelift.png', imageLabel: '80系ノアを題材とする制作画像。ヴォクシー煌II・4WDの外装や公表全高は示しません。',
    facts: [['ノアX', '2019年1月ガソリンFF・8人、DBA-ZRR80G、4695×1695×1825mm、1570kg'], ['ヴォクシー煌II', '同月ガソリン4WD・8人、DBA-ZRR85W、4710×1735×1870mm、1690kg'], ['車庫の差', '煌IIは代表値で＋15mm長く＋40mm幅広く＋45mm高い。ミラーと用品は別に確認'], ['燃費', '同じJC08でも16.0対14.8km/Lは実燃費・中古車の価格差を保証しない'], ['冬の装備', '4WDの利点と冬タイヤは別の条件。下回り腐食と保管費も確認']],
    inspection: '型式ZRR80GとZRR85W、8人定員、2019年1月の改良年月と正式グレードを照合。煌IIは両側パワードア、ノアXはICSのオプション有無を個体ごとに確認し、錆、タイヤ、修復歴、保証を販売店の書面で確かめます。',
    fieldCheck: '設備の幅・高さと測定方法を管理者に確認し、ゲート、ミラー、用品込みで実車の通行・乗降を試します。雪の頻度、坂道、冬タイヤの保管場所を先に決め、FFと4WDの違いだけで安全性を断定しません。',
    decision: '公表寸法の上限超過がある煌II・4WDはその車庫では候補から外します。別の駐車場を確保できる場合は冬タイヤ、錆の点検、ドア機構と保証を含む中古支払総額をノアXと比べます。',
    checkSteps: ['両車の2019年1月型、8人、FF／4WDを確認する。', '車庫幅・高さ、左右ドアとタイヤを実車で確認する。', '冬支出と整備・保証を別行にした見積で決める。'],
    sources: [['トヨタ ノアX FF 8人個別値', noahX], ['トヨタ ヴォクシー煌II 4WD 8人個別値', voxyKirameki4wd], ['トヨタ 2019年改良とICS範囲', toyota2019]],
    related: '/noah-80-2019-x-gas-eight-vs-hybrid-x-seven-family-cash.html', actionHref: '/parking-clearance.html', actionLabel: '車庫の実測余裕を確認する',
  },
  {
    slug: 'voxy-80-2019-zs-vs-kirameki2-eight-power-door-repair', car: 'voxy',
    title: 'ヴォクシー80系ZSと煌IIの8人乗り｜両側ドア修理を含む購入判断',
    intro: '2019年1月・FF・ガソリン8人の同じエアロ車で、煌IIの追加装備に対する中古購入と将来の修理を比べます。',
    answer: 'トヨタの同月個別諸元でZSは1600kg、ZS煌IIは1610kg、いずれもDBA-ZRR80W、4710×1735×1825mm、JC08 16.0km/Lです。煌IIには両側パワースライドドアなどの特別装備が発表されています。装備の価値はドアの実動作と保証を含む個体の見積で判断します。',
    image: '/images/cars/voxy/80-zs-post-facelift-v1.png', imageLabel: '80系ヴォクシーZS改良型を題材とする制作画像。煌II専用装備やドア機構の状態は示しません。',
    facts: [['標準ZS', '2019年1月FF・8人、DBA-ZRR80W、4710×1735×1825mm、1600kg'], ['ZS煌II', '同月FF・8人、DBA-ZRR80W、同じ公表外寸、1610kg'], ['燃料', '両車JC08 16.0km/L。同じ試験値でも中古個体の燃料費は走行条件による'], ['特別装備', '煌IIはリヤオートエアコンとワンタッチ付デュアルパワースライドドアなどを発表'], ['修理予算', 'ドア機構、センサー、エアコン、タイヤと保証免責を購入総額から独立した見積行にする']],
    inspection: 'ZSと煌IIは同じ型式なので車検証だけで特別仕様車を断定しません。当時の正式グレード票と販売個体の装備を照合し、左右の電動ドアを乗降位置で片側ずつ操作します。レール、挟み込み防止、異音と修理履歴を確認します。',
    fieldCheck: '子どもが使う側でチャイルドシートを設置し、雨天の送迎で両側の電動化が必要か確認。車庫では全幅1735mmに加え開扉・通路幅、ゲート後方の余裕を測ります。長期の保有なら保証期間内外でドア修理の扱いを販売店に聞きます。',
    decision: '両側電動ドアと後席空調が必須なら煌IIで作動と保証が確認できる個体を優先。不要ならZSの整備状態と支払総額を比較し、発売時の本体価格差を現在の中古差額に代入しません。',
    checkSteps: ['ZS／煌IIの正式グレードとFF・8人を特定する。', '両側ドアとリヤ空調、保証範囲を現車で確認する。', '実見積に初回整備と用品を分けて比較する。'],
    sources: [['トヨタ ZS 8人FF個別諸元', voxyZS], ['トヨタ ZS煌II 8人FF個別諸元', voxyKirameki], ['トヨタ 煌II装備一覧', voxyEquipment], ['トヨタ 2019年特別仕様', toyota2019]],
    related: '/voxy-80-2019-kirameki2-eight-gas-vs-seven-hybrid.html', actionHref: '/used-car-estimate-compare.html', actionLabel: 'ドア整備を含む総額を比較する',
  },
  {
    slug: 'voxy-80-2019-kirameki2-ff-vs-4wd-eight-snow-roof', car: 'voxy',
    title: 'ヴォクシー煌IIの2019年8人乗り｜FFと4WDの冬タイヤ・車庫高',
    intro: '同じ年次と煌II・ガソリン8人を固定し、雪の使用条件と1870mmの全高を先に判定します。別グレードやハイブリッドの数値は混ぜません。',
    answer: 'トヨタの個別諸元ではFFはDBA-ZRR80W、1610kg、4710×1735×1825mm、JC08 16.0km/L。4WDはDBA-ZRR85W、1690kg、4710×1735×1870mm、JC08 14.8km/Lです。4WDは代表値で45mm高く、全高1850mm制限の車庫なら公表値で20mm超過します。',
    image: '/images/cars/voxy/80-zs-post-facelift-v1.png', imageLabel: '80系ZS改良型を題材とする制作画像。FF／4WDの区別や実際の全高は示しません。',
    facts: [['FF', '2019年1月煌II・ガソリン8人、DBA-ZRR80W、1610kg、1825mm高、JC08 16.0km/L'], ['4WD', '同月同グレード8人、DBA-ZRR85W、1690kg、1870mm高、JC08 14.8km/L'], ['共通外寸', '全長4710mm、全幅1735mm。ミラー、ルーフ用品、ゲートを別に実測'], ['全高の境界', '4WDはFFより45mm高い。1850mm規約なら4WDは公表値で20mm超過'], ['冬の支出', '駆動方式だけで雪道の安全を約束せず、適切な冬タイヤと保管・交換費を別計上']],
    inspection: '車検証ZRR80W／ZRR85Wと販売時の装備票で年次、8人、4WDを照合。下回りの錆や修復歴、足回り、冬用タイヤ4本の状態、両側パワードアの動作を確認します。JC08差を実際の年間燃料代と同一視しません。',
    fieldCheck: '車庫上限とアンテナ・ルーフ用品・路面傾斜を管理者の規約で確認。送迎経路に雪や坂があるか、タイヤ保管場所と交換頻度を家族で整理。冬タイヤの購入・保管と納車整備の見積を別々に取ります。',
    decision: '4WDの車庫適合が取れなければ対象から外します。適合するなら冬タイヤと個体の下回り状態を含め、FFと4WDの同条件の支払総額と使用経路を比べます。公表燃費だけで価格差回収を見積もりません。',
    checkSteps: ['ZRR80W／ZRR85Wと同年次の8人を確定する。', '車庫全高、錆、冬タイヤ、ドア機構を確認する。', '冬用タイヤと燃料・整備費を別見積にする。'],
    sources: [['トヨタ 煌II FF 8人個別諸元', voxyKirameki], ['トヨタ 煌II 4WD 8人個別諸元', voxyKirameki4wd], ['トヨタ 煌II装備一覧', voxyEquipment]],
    related: '/voxy-80-2019-zs-vs-kirameki2-eight-power-door-repair.html', actionHref: '/parking-clearance.html', actionLabel: '車庫高と用品の余裕を確認する',
  },
  {
    slug: 'nbox-jf1-2011-g-vs-2015-gl-slide-family-repair', car: 'n-box',
    title: '初代N-BOXの2011年Gと2015年G・L｜後席スライドと修理予算',
    intro: '同じJF1の自然吸気FFでも、発売初期Gと2015年改良G・Lの後席スライド装着車では年次・装備が違います。登録年だけから後席が動くと考えないための比較です。',
    answer: 'Honda公式の2011年11月G・FF標準値は1770mm高、930kg。2015年2月G・L・FFでスライドリアシート装着時は1780mm高、960kg、JC08 25.6km/Lです。2011年Gのオプション装着時重量は別列のため、930kgと混ぜません。後席を前後に動かしたい場合は2015年車の装着票と現車で確定します。',
    image: '/images/cars/n-box/gen1-2011.webp', imageLabel: '初代N BOX発売時を題材とする制作画像。2015年G・Lの後席オプションは示しません。',
    facts: [['2011年G', '2011年11月発売・FF・DBA-JF1、標準値930kg、3395×1475×1770mm'], ['2015年G・L', '2015年2月改良・FF・DBA-JF1、スライドリアシート装着時960kg、3395×1475×1780mm'], ['装備の確認', '2015年の後席スライドはメーカーオプション。年式とG・L名だけで装着済みとは判定しない'], ['車庫の確認', '代表値で2015年装着車は10mm高い。アンテナや設備上限は実車で確認'], ['支出の順序', '低年式の車両代だけで決めず、初回整備・タイヤ・保証・シート可動部を分けて見積もる']],
    inspection: '双方とも車検証がJF1でも発売時期とG／G・Lを照合。2015年車は後席左右の前後移動と固定、4段リクライニング、装備票を確認します。2011年車はシートベルト、エアコン、スライドドアの作動と修復歴、全車の点検記録を販売店に確認します。',
    fieldCheck: 'チャイルドシートとベビーカーを置き、2011年Gの固定位置で足元と荷室が足りるか、2015年装着車の後席を前後させて試します。幼児の乗降側のドア、車庫の高さ、保証の対象部品を同じ用紙に記録してください。',
    decision: '固定後席で足りるなら個体状態と保証が良い2011年Gも残します。後席スライドが必要なら2015年G・Lの装着個体に絞り、可動部の整備費と購入総額を確認。異なる年次のJC08を将来の実燃費や中古価値として保証しません。',
    checkSteps: ['JF1と発売年月、G／G・Lと後席オプションを分けて確認する。', 'チャイルドシートと荷室、シート固定と車庫を試す。', '現見積に整備・タイヤ・保証を別行で加える。'],
    sources: [['Honda 2011年発売時N BOX G個別諸元', honda2011], ['Honda 2015年改良後G・L個別諸元', honda2015], ['Honda 2015年改良と後席オプション', honda2015Release]],
    related: '/nbox-jf1-2015-gl-na-slide-vs-custom-family.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '初回整備と車両代を比較する',
  },
  {
    slug: 'nbox-jf1-2015-gl-slide-ff-vs-4wd-winter-height', car: 'n-box',
    title: '2015年N-BOX G・Lの後席スライド車｜FFと4WDの冬と車高',
    intro: '2015年2月改良・自然吸気G・Lの後席スライド装着車だけに絞り、4WDの冬使用と1800mmの立体車庫を判断します。',
    answer: 'Honda個別諸元の装着車はFFのJF1が960kg・全高1780mm・JC08 25.6km/L、4WDのJF2は1010kg・1800mm・23.6km/L。全高1800mm上限なら4WDの公表値に余裕はありません。装備を装着しない標準車の重量をこの比較に混ぜません。',
    image: '/images/cars/n-box/jf1-2015-post-facelift-v1.png', imageLabel: '初代2015年改良型を題材とする制作画像。後席スライド装着やFF／4WDは示しません。',
    facts: [['FF装着車', '2015年2月G・L・DBA-JF1、960kg、3395×1475×1780mm、JC08 25.6km/L'], ['4WD装着車', '同月G・L・DBA-JF2、1010kg、3395×1475×1800mm、JC08 23.6km/L'], ['後席', '両方ともメーカーオプション装着車に限定。5:5分割の前後スライドとリクライニングを現車で操作'], ['車庫', '4WDはFFより20mm高い。1800mm上限の設備なら4WDは公表値と一致'], ['冬の予算', '冬用タイヤ、下回り防錆・整備の実見積を車両本体と分ける']],
    inspection: '車検証JF1/JF2、駆動、後席スライドのオプション票を照合します。4WDは下回りの錆と足回り、冬用タイヤの状態と保管状況を、両車は後席固定部とスライドドア、整備記録を確認します。冬道の安全を駆動方式だけから断定しません。',
    fieldCheck: '設備管理者に車高制限の測定方法とルーフ用品の扱いを確認。家族の乗降・荷室を後席の前後位置で試し、冬用タイヤ交換と保管を含む実支出を見積書で別行にします。',
    decision: '高さ1800mm制限で管理者の実車確認ができない4WD個体は見送ります。FFが使用地域に足りるか雪道と坂を考え、両車が使える場合は冬タイヤ、錆の修理、保証を含めた総額で比較します。JC08差は実燃費差ではありません。',
    checkSteps: ['2015年2月G・L、スライド装着とJF1/JF2を固定する。', '車庫、後席、錆、タイヤと保証を現車で確認する。', '冬費用と車両購入総額を分けて比べる。'],
    sources: [['Honda 2015年G・L後席装着別諸元', honda2015], ['Honda 2015年改良の発表', honda2015Release], ['Honda 2015年装備一覧', 'https://www.honda.co.jp/auto-archive/nbox/2015-10/webcatalog/equipment/list/']],
    related: '/nbox-jf1-2015-gl-na-slide-vs-custom-family.html', actionHref: '/parking-clearance.html', actionLabel: '1800mm車庫の余裕を確認する',
  },
  {
    slug: 'cx5-kf-2023-20s-vs-xd-proactive-4wd-fuel-inspection', car: 'cx-5',
    title: '2023年CX-5 Proactive 4WD｜20SガソリンとXD軽油の整備判断',
    intro: '2023年5月時点のProactive・4WD・6AT・19インチを揃え、燃料方式を選ぶときに点検すべき中古個体と年間の支出を分けます。',
    answer: 'マツダ年次諸元は20S Proactive 4WD・ATを1610kg、WLTC 14.0km/L、XD Proactive 4WD・ATを1710kg、16.6km/Lと掲載します。燃料は前者がガソリン、後者が軽油です。異なる燃料の単価と実燃費を同一にせず、燃料費差で車両価格差を自動的に回収すると見積もりません。',
    image: '/images/cars/cx-5/kf5p-sports-appearance.webp', imageLabel: '同世代KF型のSports Appearanceを題材とする制作画像。Proactiveの外観・燃料方式や個体の点検履歴は示しません。',
    facts: [['20S Proactive', '2023年5月4WD・6AT・19インチ、6BA-KFEP、1610kg、WLTC 14.0km/L'], ['XD Proactive', '同月4WD・6AT・19インチ、3DA-KF2P、1710kg、WLTC 16.6km/L'], ['外寸', '両車4575×1845×1690mm。装着用品と車庫・ゲートの余裕を別に測る'], ['燃料', '20Sは無鉛レギュラー、XDは軽油。給油単価と年間距離は利用者の実条件を入力'], ['整備', 'XDの排気系・短距離使用の点検記録、両車のタイヤ・保証を個体別に確認']],
    inspection: '車台番号、KFEP／KF2P、AT・4WD、メーカー諸元の年次を照合。XDの排気系や定期整備の履歴を販売店に説明してもらい、ガソリン車も冷却、駆動、ブレーキを省略しません。煤や故障を走行距離だけから断定しません。',
    fieldCheck: '普段の短距離と長距離の割合、年間距離、2種類の燃料単価を記録します。幅1845mmの車庫でドアとゲート、家族の後席・荷室を試し、両車の同じサイズの冬タイヤや保証を見積書に含めます。',
    decision: '普段の使い方と点検履歴がXDに適し、書面の保証条件に納得できるならXDを候補に残します。短距離中心なら20Sも比較し、購入・整備・燃料を別々の実見積で同じ保有期間に揃えます。',
    checkSteps: ['2023年5月・4WD・6AT・19インチの両Proactiveを確定する。', 'XDの整備履歴と両車の保証・タイヤを照合する。', '異なる燃料単価と実使用距離で総額を試算する。'],
    sources: [['マツダ2023年CX-5主要諸元・20S列', mazda2023], ['マツダ同諸元・XD列', mazda2023.replace('#page=1', '#page=2')], ['マツダ2023年商品改良', mazdaRelease]],
    related: '/cx5-kf-gas-vs-diesel-2020.html', actionHref: '/used-car-estimate-compare.html', actionLabel: '燃料方式別の総費用を比較する',
  },
  {
    slug: 'cx5-kf-2023-xd-smart-mt-vs-proactive-at-ff-used', car: 'cx-5',
    title: '2023年CX-5 XDのMTとAT｜Smart EditionとProactiveの中古確認',
    intro: '2023年5月時点のディーゼルXD・FFに固定し、Smart Edition 17インチ6MTとProactive 19インチ6ATを、変速機・タイヤと運転者の使い方で比較します。',
    answer: 'マツダ諸元のXD Smart Edition・FF・6MT・17インチは1620kg、WLTC 19.5km/L。XD Proactive・FF・6AT・19インチは1650kg、17.4km/Lです。MTとATに加えタイヤ・グレードも異なるため、試験燃費の2.1km/L差を変速機だけの効果とは言えません。',
    image: '/images/cars/cx-5/kf5p-sports-appearance.webp', imageLabel: '同世代KF型のSports Appearanceを題材とする制作画像。Smart EditionとProactiveの装備、変速機、タイヤを示しません。',
    facts: [['Smart Edition', '2023年5月XD・FF・6MT・17インチ、3DA-KF2P、1620kg、WLTC 19.5km/L'], ['Proactive', '同月XD・FF・6AT・19インチ、3DA-KF2P、1650kg、WLTC 17.4km/L'], ['型式', '同じKF2PでもMT/ATとグレードを識別できない。個体の装備票を照合'], ['燃費', '同一WLTCでも変速機・タイヤ・装備が変わるため差をMT単独の節約額にしない'], ['取得後', 'タイヤ交換、クラッチ又はAT関連の個体整備と保証範囲を別見積にする']],
    inspection: 'Smart Editionの6MTとProactiveの6AT、実際に装着する17／19インチ、2019年以前の類似グレードを区別。変速時の異音・引っ掛かり、タイヤ4本の状態、整備記録、保証の対象を試乗と書面で確認します。',
    fieldCheck: '家族の運転者全員がMT免許と運転予定を持つかを先に確認。普段の渋滞、坂道、駐車条件で合法かつ安全に試乗し、タイヤの次回交換時期と整備費を同じ年数で比べます。',
    decision: '運転者がMTを使わないならSmart Edition 6MTの公表燃費が高くても候補から外します。双方使えるなら個体の整備・タイヤ・保証と支払総額を比較し、MTの実燃費や将来の売却額を公表値から断定しません。',
    checkSteps: ['2023年5月XD・FF、MT/ATと17／19インチを確定する。', '運転者の免許と試乗、変速機・タイヤの状態を確認する。', '整備とタイヤ交換を実見積に含める。'],
    sources: [['マツダ2023年CX-5 XD個別諸元', mazda2023.replace('#page=1', '#page=2')], ['マツダ同年次装備一覧', mazdaEquipment], ['マツダ2023年商品改良・MT廃止の時期', mazdaRelease]],
    related: '/cx5-kf-2023-mt-discontinued-used-check.html', actionHref: '/used-car-estimate-compare.html', actionLabel: 'MTとATの支出を比較する',
  },
  {
    "slug": "rav4-50-2019-x-vs-gz-tire-replacement-cost",
    "car": "rav4",
    "title": "RAV4 50系タイヤサイズ｜2019年17・18・19インチの違いと交換費",
    "intro": "2019年RAV4のグレード別純正タイヤを17・18・19インチで整理します。交換費の主比較は2019年4月発売のX・ガソリン4WDとG“Z package”・ガソリン4WD。18インチのG／HYBRID Gは同世代の参考仕様とし、動力の異なるHYBRID Gをガソリン2車と同じ保有費条件とはみなしません。6代目の60系や別年式の装備は含みません。",
    "answer": "トヨタの2019年RAV4装備表ではXは225/65R17・17×7J、G“Z package”は235/55R19・19×7.5Jです。同年装備表にはG／HYBRID Gの225/60R18・18×7Jもあります。主比較のXとG“Z package”は2019年4月の個別諸元で同じ6BA-MXAA54・2.0Lガソリン4WDでも標準タイヤが異なります。中古車の実装着や交換品の適合、価格・寿命はこのサイズだけから確定できません。購入個体の車両指定とタイヤ側面を照合してから交換総額の書面を取ります。",
    "facts": [
      [
        "2019年X・ガソリン4WD",
        "6BA-MXAA54、2.0L M20A-FKS、5人。2019年装備表の標準タイヤは225/65R17、ホイールは17×7J。"
      ],
      [
        "2019年G／HYBRID G・18インチの参考仕様",
        "2019年装備表は225/60R18・18×7J。HYBRID G（6AA-AXAH54）は2.5L A25A-FXS・E-Four・5人で、主比較2車の2.0Lガソリンとは別仕様。"
      ],
      [
        "2019年G“Z package”・ガソリン4WD",
        "同じ6BA-MXAA54、2.0L M20A-FKS、5人。2019年装備表の標準タイヤは235/55R19、ホイールは19×7.5J。"
      ],
      [
        "型式と装着の違い",
        "同じ型式・ガソリン4WDのXとG Zパッケージでも標準装備が異なります。18インチの設定があるG／HYBRID Gを含め、車名やホイール径だけを根拠に別年次、特別仕様、社外品の適合判断には流用しません。"
      ],
      [
        "出典の照合",
        "2019年4月のX、G Zパッケージ、HYBRID Gの個別諸元のタイヤ欄は「‐」。サイズは同年トヨタ公式主要装備表のグレード別タイヤ＆ホイール欄で確認し、個別諸元だけからサイズを補完しません。"
      ],
      [
        "交換費の整理",
        "同じ用途（夏用同士・冬用同士）、数量、見積日、税、作業込みの条件を揃えます。タイヤ単価、交換工賃、処分などの付随費、別途必要なホイールを重複なく記録。"
      ]
    ],
    "inspection": "車検証と正式なグレード、製造時期を販売店に照合してもらい、四輪の側面表示で実装着サイズを確認します。カタログ標準と異なる場合は、指定サイズ、必要な荷重・速度記号、ホイール条件、干渉等を専門店または販売店に確認し、径が近いことだけで合うと判断しません。残溝、ひび、偏摩耗、製造時期と納車前交換の要否・費用を点検票に残し、交換歴や付属の冬用セットは別に扱います。 HYBRID G・18インチの候補が加わった場合は、画像ではなく6AA-AXAH54の個別諸元と当時の装備表、実車の装着を照合し、X／G Zパッケージの部品見積を転用しないでください。",
    "fieldCheck": "同じカテゴリのタイヤを同じ本数で、候補それぞれの指定条件に適合する製品として専門店に書面見積を依頼します。工賃、廃タイヤ処分、バランスやバルブなどの付随費が含まれるかを確認し、冬用ホイールが別途必要な場合の費用とタイヤのみの交換費を混ぜません。",
    "decision": "4本すべて交換するという同一条件なら、単価表示のタイヤ費×4本＋交換作業・処分等の確定費用を計算します。セット価格には4本分を再加算しません。購入時点のタイヤ状態から販売店が納車前の交換を必要と判断した場合、購入見積に含まれる費用は重ねて加えず、含まれない費用のみ追加。保有中は、同じ予定期間で必要と見込む交換回数とその根拠を記録し、合計を実際の車両購入見積に並べます。価格、交換時期・回数、製品適合、安全性能の数値を径だけから推測しません。",
    "decisionTable": {
      "title": "交換見積を同じ費用範囲で比べる",
      "columns": [
        "購入候補に記録する欄",
        "X・17インチ",
        "G“Z package”・19インチ"
      ],
      "rows": [
        [
          "2019年装備表の指定条件",
          "225/65R17・17×7J",
          "235/55R19・19×7.5J"
        ],
        [
          "納車時の交換",
          "点検結果と購入見積への包含を確認",
          "同じ条件で点検結果と見積を確認"
        ],
        [
          "同じ用途・本数の別書面見積",
          "タイヤ本体、作業、処分等の含有を確認",
          "同じ項目を別の適合品で見積"
        ],
        [
          "保有中の別費用",
          "冬用セットや保管費等は必要な場合だけ",
          "同じ期間で必要条件を揃える"
        ]
      ],
      "body": "書面の税込合計を記録し、片方がタイヤ＋ホイール、もう片方がタイヤのみの見積のまま価格差を出しません。18インチのG／HYBRID Gを候補に加えるなら、その個体の指定と実装着を確定した別の見積を取ります。未確認の費用は0円とせず確認を続けます。"
    },
    "checkSteps": [
      "2019年のグレード別装備表と購入個体の型式・車両指定・四輪側面を照合する。",
      "納車時の交換要否、車両見積への包含、夏・冬それぞれの必要本数を確認する。",
      "同じ用途・本数・費用範囲の書面見積を保有期間の費用と合わせて比較する。"
    ],
    "sources": [
      [
        "トヨタ2019年RAV4アーカイブ主要装備表・タイヤ＆ホイール（PDF 9ページ目）",
        "https://toyota.jp/pages/contents/carlineup/archive/rav4/2019-04/pdf/rav4_main_s_201904.pdf#page=9"
      ],
      [
        "2019年4月X・ガソリン4WD個別諸元",
        "https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/10120927/"
      ],
      [
        "2019年4月G Zパッケージ・ガソリン4WD個別諸元",
        "https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/10120925/"
      ],
      [
        "2019年4月HYBRID G E-Four・18インチ参考仕様の個別諸元",
        "https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/201904/10120929/"
      ],
      [
        "トヨタ2019年RAV4発売発表",
        "https://global.toyota/jp/newsroom/toyota/27546080.html"
      ]
    ],
    "related": "/rav4-50-2019-x-vs-gz-parking-safety.html",
    "actionHref": "/used-car-estimate-compare.html",
    "actionLabel": "車両価格と確定整備費を二台分比較",
    "image": "/images/cars/rav4/axah54-2019-hybrid-g.webp",
    "imageLabel": "2019年発売のHYBRID G E-Four（6AA-AXAH54）を題材にした既存制作画像。18インチの設定がある参考グレードの識別文脈のみに使用し、主比較のX／G Zパッケージの姿ではありません。タイヤサイズ・実装着・適合は画像から判定せず、公式装備表と現車の側面表示で確認します。",
    "decisionNote": {
      "title": "18インチのHYBRID G候補は購入時の条件も分ける",
      "intro": "参考仕様の2019年HYBRID Gは6AA-AXAH54・2.5LハイブリッドE-Four。2019年主要装備表の225/60R18・18×7Jであることは、17・19インチのガソリン4WDへの流用を許す意味ではありません。",
      "body": "中古のHYBRID Gを候補に加えるならタイヤだけでなく、駆動用電池の状態と保証、整備履歴を販売店から書面で確認し、駆動や動力の異なる3仕様の購入負担を単純なタイヤ代だけで順位付けしません。",
      "href": "/rav4-50-hybrid-vs-phv-choice.html",
      "label": "50系ハイブリッド・PHVの購入条件を確認"
    }
  },
]
