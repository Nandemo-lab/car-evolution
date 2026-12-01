// Existing used-car pages: one specific pair, one document check, and one
// purchase-cost question per page. Prices and repair probabilities are never
// inferred from manufacturer dimensions or fuel-economy figures.
export const phase20UsedPurchaseFollowups = {
  'freed-gb5-used-check': {
    left: ['freed', 1, 'honda-201609-freed-g-sensing-6-ff'], right: ['freed', 1, 'honda-202206-freed-archive-1'],
    heading: 'GB5でも2016年車と2022年車の書面を分ける',
    inspection: '同じ6人乗りのG系FFでも、車検証のDBA-GB5と5BA-GB5、初度登録、Honda SENSINGの装着を現車と注文書で照合します。後席を使う日はチャイルドシート設置後の通路を両車で試します。',
    budget: '見積りにはスライドドアの作動点検、後席の可動部、納車時に必要な整備、保証の対象と期限を車両別に記入します。年式差を未確認の将来修理額や下取り額へ置き換えません。',
  },
  'noah-70-used-check': {
    left: ['noah', 1, 'representative'], right: ['noah', 1, 'toyota-201004-noah-g-ff-seven'],
    heading: '同じ70系Gでも8人と7人の見積りを混ぜない',
    inspection: '2007年G・FFの8人と2010年G・FFの7人は同じZRR70G系でも定員が違います。車検証の人数と2列目中央席、シートベルト、3列目を起こした荷室を候補ごとに確認します。',
    budget: '年式と座席数を別列にして、タイヤ・納車整備・スライドドア修理歴・保証の実見積りを並べます。8人が必要な日に7人車は使えず、値札の差を燃費だけで正当化しません。',
  },
  'stepwgn-rp-family-used-check': {
    left: ['stepwgn', 4, 'honda-201504-stepwgn-launch-3'], right: ['stepwgn', 4, 'honda-202001-spada-ff-seven'],
    heading: 'RP3の2015年車と2020年車を同じSPADAとして買う前に',
    inspection: '両方FF・7人のRP3 SPADAを例にします。初度登録と型式だけで2017年の改良後装備を決めず、後部ドアの開閉範囲、2列目の動き、安全支援の装着条件を個体の資料で確認します。',
    budget: '後部ドア・電動スライドの作動整備、タイヤ、保証の対象部品と納車前整備が支払総額に入るかを2通の見積書で確認します。外装の年式差を修理リスクの金額に変換しません。',
  },
  'solio-family-used-check': {
    left: ['solio', 2, 'suzuki-201508-solio-hybrid-mx-ff'], right: ['solio', 2, 'suzuki-201611-solio-hybrid-sz-ff-5ags'],
    heading: 'MA36SのCVTとMA46Sの5AGSを中古見積りで分ける',
    inspection: '2015年HYBRID MXはマイルド方式・CVT、2016年HYBRID SZはパラレル方式・5AGSです。車検証のMA36S／MA46Sと機種記号、変速操作、整備履歴を照合し、同じ「ハイブリッド」で統合しません。',
    budget: '変速機とハイブリッド系の点検記録、スライドドア、保証範囲、購入総額を別欄で比較します。異なる年と方式の公表燃費から、片方の将来整備費や売却額を推定しません。',
  },
  'spacia-mk53s-used-check': {
    left: ['spacia', 1, 'suzuki-201712-spacia-normal-1'], right: ['spacia', 1, 'suzuki-201712-spacia-custom-3'],
    heading: 'MK53Sの標準XとカスタムXSを同じ動力で照合',
    inspection: '2017年発売時のFF・自然吸気・4人乗り同士を固定します。車検証のMK53Sに加え、機種記号ZBXB-JとZSXB-J、左右スライドドアの操作、後席スライドを販売個体で確認します。',
    budget: '外装の好みで差額を決める前に、ドア駆動部・後席レールの点検、タイヤと保証を両方の見積書に書きます。カスタムのターボ車の燃費・用品価格をこの自然吸気の比較に混ぜません。',
  },
  'n-box-jf3-used-check': {
    left: ['n-box', 1, 'honda-201708-nbox-g-sensing-ff'], right: ['n-box', 1, 'honda-201708-nbox-second-4'],
    heading: 'JF3の標準GとG・Lターボを別の中古候補に',
    inspection: '2017年のFF・4人乗りでも、G Honda SENSINGとG・Lターボ Honda SENSINGは動力と装備条件が異なります。型式JF3、正式タイプ、ドアの電動化、Honda SENSINGの実車装着を照合します。',
    budget: 'ターボ系の点検履歴、スライドドアの作動、納車前整備と保証を候補別に見積ります。グレードの違いを「走行距離が同じなら整備費も同じ」と扱わず、実際の販売書面で比較します。',
  },
  'n-box-jf5-used-check': {
    left: ['n-box', 2, 'honda-202310-nbox-standard-ff'], right: ['n-box', 2, 'honda-202310-nbox-standard-4wd'],
    heading: 'JF5／JF6を標準車のFFと4WDで買い分ける',
    inspection: '2023年の標準N-BOX同士でも、車検証のJF5とJF6を分けます。雪道を走る日と車庫の高さを先に確認し、4WDは冬タイヤの状態、下回りの整備記録を販売個体で見ます。',
    budget: 'タイヤ交換、下回り点検、保証と諸費用込みの支払額を別々に記録します。4WDの公表燃費だけから雪道での実燃費や修理費、将来売却額を決めません。',
  },
  'noah-80-used-check': {
    left: ['noah', 2, '2014-10090269'], right: ['noah', 2, 'catalog-201901-10119408'],
    heading: '80系Siの前後期は登録年と個体装備を固定する',
    inspection: '2014年と2019年のSi・FF・7人を一例に、ZRR80Wと登録年月を照合します。2017年の外装改良を年式だけで決めず、灯火・安全支援の装着、スライドドア、修復歴を現車で確認します。',
    budget: '外装補修歴、灯火とドアの整備、タイヤと保証を納車時の見積書へ分けて記入します。前期と後期の価格差をメーカー諸元や制作画像から算出しません。',
  },
  'sienta-10-seats-used-check': {
    left: ['sienta', 2, 'representative'], right: ['sienta', 2, '2022-hybrid-z-7-ff'],
    heading: '10系Zの7人ガソリンとHEVを保有費まで分ける',
    inspection: '2022年のFF・7人Zを動力別に選び、MXPC10GとMXPL10Gを車検証で照合します。3列目使用時に必要な荷物、スライドドア、実車の装着オプションを同じ使い方で試します。',
    budget: '個体ごとの整備記録、駆動用電池の保証条件、保険、タイヤと諸費用を見積書で分けます。公表燃費の差だけで購入価格差を回収できると決めず、年間距離を変えて総額を試算します。',
  },
  'prius-30-50-used-check': {
    left: ['prius', 2, 'representative'], right: ['prius', 3, 'representative'],
    heading: '30系Sと50系Sの中古価格差は点検書面から判断',
    inspection: '2009年ZVW30と2015年ZVW50のS・FFを例にします。車検証の型式と登録時期を確認し、安全支援の対象年式と装着、駆動用電池の点検・保証を販売個体ごとに照合します。',
    budget: 'タイヤ、納車整備、電池保証の対象期間、税・保険と売却予定時期を両方の見積書へ。異なる公表燃費測定方式をそのまま引き算し、燃料費の差と呼ばないでください。',
  },
}
